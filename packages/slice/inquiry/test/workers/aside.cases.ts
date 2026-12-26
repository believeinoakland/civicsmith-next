import assert from "node:assert/strict";
import { actsHeld } from "@civicsmith/slice-question-keeping";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  questionBegun,
  questionOf,
  questionsChangedAfter,
  reopenQuestion,
  setQuestionAside,
  surfaceQuestion,
} from "../../contract.ts";
import { asked, cited, surfaced } from "./support.ts";
import { AI, aiIn, id, MINE, QUIET, value, world } from "./world.ts";

export const Cases = casesObject({
  // canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
  // canon:gse9ge — Retirement is refused while a live edge cites the item
  "a question is set aside and reopened over what the member saw, each with who and why, and one relied on is only deferred":
    async (state, env) => {
      const w = await world(state, env);
      const beneath = await asked(w, "ann");
      await cited(w, "ann", await asked(w, "ann", { question: "Was it lawful?" }), beneath);
      const { seen } = await w.read("bo", beneath);
      const aside = { question: beneath, seen, to: "deferred", reason: "Nobody can tell yet" } as const;
      assert.equal(await w.refused("bo", setQuestionAside, { ...aside, seen: "earlier" }), "question_moved");
      assert.equal(await w.refused("bo", setQuestionAside, { ...aside, reason: "" }), "text_malformed");
      assert.equal(await w.refused("bo", setQuestionAside, { ...aside, to: "dismissed" }), "rested_on");
      const after = await w.done("bo", setQuestionAside, aside);
      const held = await w.read("ann", beneath);
      assert.deepEqual([held.seen, held.state, held.aside?.by], [after.seen, "deferred", "bo"]);
      assert.equal(held.aside?.reason, aside.reason);
      const reopen = { question: beneath, reason: "The minutes came", acknowledged: [] };
      assert.equal(await w.refused("ann", reopenQuestion, { ...reopen, seen }), "question_moved");
      const open = await w.done("ann", reopenQuestion, { ...reopen, seen: after.seen });
      assert.equal((await w.read("bo", beneath)).state, "open");
      const [line] = actsHeld(w.held, beneath, null, 1);
      assert.deepEqual([line?.did, line?.by, line?.reason], ["reopened", "ann", reopen.reason]);
      assert.equal(await w.refused("ann", reopenQuestion, { ...reopen, seen: open.seen }), "nothing_to_reopen");
    },

  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  "whoever reopens a question nobody had asked is warned of whom it names, and asks it by that": async (state, env) => {
    const w = await world(state, env);
    const jane = await w.entity("person", "Jane Q. Smith");
    const question = await surfaced(w, AI, "Did Jane Q. Smith sign the lease?");
    const { seen } = await w.read("ann", question);
    const aside = { question, seen, to: "dismissed", reason: "No" } as const;
    const reopen = { question, seen: (await w.done("ann", setQuestionAside, aside)).seen, reason: "It matters" };
    const warned = await w.ask("bo", reopenQuestion, { ...reopen, acknowledged: [] });
    assert.deepEqual(warned.ok ? "accepted" : [warned.code, warned.items], ["person_unacknowledged", [jane]]);
    const { seen: now } = await w.done("bo", reopenQuestion, { ...reopen, acknowledged: [jane] });
    assert.equal((await w.read("ann", question)).askedBy, "bo");
    // Of one that was asked, reopening warns of nobody.
    const again = await w.done("ann", setQuestionAside, { ...aside, seen: now });
    await w.done("ann", reopenQuestion, { ...reopen, seen: again.seen, acknowledged: [] });
  },

  // canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
  "a package above is given a question as its caller may see it, and when it began and what changed as they are":
    async (state, env) => {
      const w = await world(state, env);
      const mine = await asked(w, "bo", { project: MINE, about: [{ document: await w.document([MINE], "bo") }] });
      const [bo, cy] = [await w.as("bo"), await w.as("cy")];
      const {
        id: _,
        words,
        state: stands,
        origin,
        limitedTo,
        about,
        concludedBy,
      } = value(questionOf(w.inquiries, bo, mine));
      assert.deepEqual(
        [words, stands, origin, limitedTo, about.length, concludedBy],
        ["Was the harbor lease put to a vote?", "open", { from: "member" }, [MINE], 1, null],
      );
      for (const unseen of [mine, "INQ-2026-aaaaaaaaaaaaaaaa", null])
        assert.deepEqual(questionOf(w.inquiries, cy, unseen), { ok: false, code: "question_unknown" });
      assert.equal(questionBegun(w.inquiries, mine), (await w.read("bo", mine)).at);
      assert.equal(questionBegun(w.inquiries, id("INQ-2026-aaaaaaaaaaaaaaaa") as never), null);
      const { changes, next } = questionsChangedAfter(w.inquiries, null, 10);
      assert.deepEqual(
        changes.map(({ question, what }) => [question, what]),
        [[mine, "state"]],
      );
      assert.deepEqual(questionsChangedAfter(w.inquiries, next, 10), { changes: [], next });
    },

  // canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
  // canon:yhdy2t — One check across many instances is one item with many instances
  // canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
  "each question the machine raised is one item to whoever sees it, until a member judges it": async (state, env) => {
    const w = await world(state, env);
    const team = await surfaced(w);
    await surfaced(w);
    await w.pass(1000);
    const quiet = await surfaced(w, aiIn(QUIET), "Who signed the lease?");
    const mine = await surfaced(w, aiIn(MINE, "bo"), "Who owns the pier?");
    const told = async (who: string) =>
      (await w.items(who)).map(({ subject, door, options, instances }) => [
        subject.id,
        [...(door as readonly { op: { name: string } }[]), ...options].map(({ op }) => op.name),
        instances.length,
      ]);
    const one = [team, ["take_up_question", "set_question_aside"], 2];
    const two = [quiet, ["take_up_for_team", "set_question_aside"], 1];
    assert.deepEqual(await told("cy"), [one]);
    assert.deepEqual(await told("ann"), [one, two]);
    // Two raised at one instant stand in the order of their ids.
    const three = [mine, ["take_up_question", "set_question_aside"], 1];
    assert.deepEqual(new Set(await told("bo")), new Set([one, two, three]));
    const { seen } = await w.read("ann", quiet);
    await w.done("ann", setQuestionAside, { question: quiet, seen, to: "dismissed", reason: "Known" });
    await w.publish(team);
    assert.deepEqual(await told("ann"), [[team, ["take_up_question"], 2]]);

    // What one was raised from is named as it is called.
    const [question, document] = [await asked(w, "ann"), await w.document(null)];
    const from = { instances: [question, document], why: "They differ" };
    const raised = value(await w.ask(AI, surfaceQuestion, { question: "Which holds?", about: [], from }));
    const item = (await w.items("cy")).find(({ subject }) => subject.id === raised.question);
    const names = item?.instances.map(({ id, kind, title }) => [id, kind, title]);
    assert.deepEqual(
      new Set(names),
      new Set([
        [question, "question", "Was the harbor lease put to a vote?"],
        [document, "document", "A document"],
      ]),
    );
  },
});
