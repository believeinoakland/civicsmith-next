// What goes for good, and what comes of it: no outcome that wasn't there before, whichever thing went and whenever that is
// noted; two events that turn out to be one; and a copy of the team's records put back.
import assert from "node:assert/strict";
import { transact } from "@civicsmith/kernel-store";
import { mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, project, TIPS } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import {
  keepNorms,
  leaveOut,
  NORM_ANSWERS_PACKAGE,
  normAnswersChangedAfter,
  normAnswersRebuild,
  normNamed,
  normStatement,
  normsHeld,
  stoodFor,
} from "../../contract.ts";
import {
  begun,
  certified,
  contract,
  eventAlso,
  eventOn,
  expunge,
  laid,
  laying,
  leaving,
  questionOf,
  read,
  tableIn,
  whyOf,
} from "./support.ts";
import { answersOf, storeOf, world } from "./world.ts";

const DAY = 24 * 60 * 60 * 1000;
type W = Parameters<typeof answersOf>[0];
const price = async (w: W, document: string) => laying(w, document, "signed_contract", 1, [0]);

export const Cases = casesObject({
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "a removal that changed nothing holds nothing, one that did holds, and another paper brought since ends it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    await laid(w, of, "over_limit", await price(w, paper));
    const bringing = async (first: string, sum: string) =>
      String((await bring(w, `${first}\n\nThe total price is ${sum}.`)).document);
    const same = await bringing("Signed as a second copy.", "£48,000");
    await laid(w, of, "over_limit", await price(w, same));
    await expunge(w, same);
    assert.equal((await read(w, of)).reads, "asked_nothing");
    await w.pass(DAY);
    // Of two that say the same and go together, with one that says otherwise left, no outcome comes.
    const [one, two] = [await bringing("Signed anew.", "£72,000"), await bringing("Signed once more.", "£72,000")];
    await laid(w, of, "over_limit", await price(w, one));
    assert.equal((await laid(w, of, "over_limit", await price(w, two))).norm.reads, "undetermined");
    await expunge(w, one);
    await expunge(w, two);
    await w.pass(1000);
    assert.deepEqual(whyOf(await read(w, of), "over_limit"), ["evidence_removed"]);
    // Nobody noted yet that they went; what is brought in between came after them all the same.
    const { document: scan } = await bring(
      w,
      "Signed on 3  March 2O26.\n\nThe total price is £48,000.\n\nThe Supplier is a private company.",
    );
    assert.equal(
      (await laid(w, of, "over_limit", await price(w, scan))).norm.reads,
      "undetermined",
      "a scan of what is left",
    );
    const fresh = await bringing("Signed in the hall, as the clerk attests.", "£48,000");
    await laid(w, of, "over_limit", await price(w, fresh));
    await w.settle();
    const ended = await read(w, of);
    assert.deepEqual([ended.reads, ended.removedSince], ["asked_nothing", 3]);
  },

  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "a copy of what was left ends no hold, though what it was copied from counts here no more": async (state, env) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    await laid(w, of, "over_limit", await price(w, paper));
    const { document: later } = await bring(w, "Signed anew.\n\nThe total price is £72,000.");
    await laid(w, of, "over_limit", await price(w, later));
    await expunge(w, later);
    await limit(w, paper, [MINE]);
    await w.pass(DAY);
    const { document: copy } = await bring(w, `${contract("£48,000")} `.replace("Signed on 3", "Signed on  3"));
    const { norm } = await laid(w, of, "over_limit", await price(w, copy));
    assert.deepEqual(whyOf(norm, "over_limit"), ["evidence_removed"]);
    // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
    // One was removed for good; the other was only limited, which gave the act's day and was laid before no other question.
    const lacks = stoodFor(answersOf(w), of, null, null)?.lacks;
    assert.deepEqual(lacks?.held, [
      { question: "", gone: false },
      { question: "over_limit", gone: true },
      { question: "with_public_body", gone: false },
    ]);
    assert.equal(JSON.stringify(lacks).includes(String(paper)), false);
  },

  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "a paper laid as several kinds went as the weightiest of them, and what ended its hold is judged again once it is left out":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w, contract("£48,000"));
      await laid(w, of, "over_limit", await price(w, paper));
      const { document: both } = await bring(
        w,
        "Officer's memorandum. Signed.\n\nThe contract price is £72,000.\n\nThe total price is £72,000.",
      );
      await laid(w, of, "over_limit", await laying(w, both, "officers_memorandum", 1, [0]));
      await laid(w, of, "over_limit", await laying(w, both, "signed_contract", 2, [0]));
      await expunge(w, both);
      await w.pass(DAY);
      assert.deepEqual(whyOf(await read(w, of), "over_limit"), ["evidence_removed"]);
      // A scan of what was left is a contract too, which counts for more than a memorandum and for no more than what went.
      const { document: scan } = await bring(
        w,
        "Signed on 3  March 2O26.\n\nThe total price is £48,000.\n\nThe Supplier is a private company.",
      );
      await laid(w, of, "over_limit", await price(w, scan));
      assert.deepEqual(whyOf(await read(w, of), "over_limit"), ["evidence_removed"]);

      const outcome = async () => (await read(w, of)).reads;
      const fresh = async (first: string) => {
        const { document } = await bring(w, `${first}\n\nThe total price is £48,000.`);
        const { norm } = await laid(w, of, "over_limit", await price(w, document));
        return questionOf(norm, "over_limit")?.laid.at(-1)?.laid;
      };
      const leaves = (its: string | undefined) =>
        w.done("ann", leaveOut, leaving(of, "over_limit", { laid: its }, "another_act", "It is for the quay."));
      const first = await fresh("Signed in the hall, as the clerk attests.");
      assert.equal(await outcome(), "asked_nothing");
      const second = await fresh("Signed on the quay, as the mayor attests.");
      await leaves(first);
      assert.equal(await outcome(), "asked_nothing", "the other ends it as well");
      await leaves(second);
      assert.deepEqual(whyOf(await read(w, of), "over_limit"), ["evidence_removed"]);
    },

  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  "what told that a rule wasn't in force, or bound the office, can't go and leave an outcome behind": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const answers = answersOf(w);
    const ends = "The bylaw on contracts is repealed from 1 February 2026.";
    const { of, contract: paper, adoption, repeal } = await begun(w, contract("£72,000"), "2026-03-03", ends);
    await laid(w, of, "over_limit", await price(w, paper));
    await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
    const { noVote, noOrder } = await certified(w);
    await laid(w, of, "approved_first", noVote);
    // The published list has the bylaw in force that day, and the team's record a repeal.
    const { norm } = await laid(w, of, "named_in_order", noOrder);
    assert.equal(norm.reads, "undetermined");
    const named = normNamed(answers, await w.as("ann"), of);
    assert.equal(named.ok ? "named" : named.code, "norm_not_in_force");
    for (const document of [String(repeal), adoption]) {
      await expunge(w, document);
      assert.equal((await read(w, of)).reads, "undetermined");
      await w.pass(DAY);
      assert.equal((await read(w, of)).reads, "undetermined", "noted, it is held still");
    }
  },

  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  "what was left out on a member's word alone stands in the way of a statement outside, more so once it is gone":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w, contract("£48,000"));
      await laid(w, of, "over_limit", await price(w, paper));
      await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
      const { document: other } = await bring(w, "Signed for the quay.\n\nThe total price is £72,000.");
      const { norm } = await laid(w, of, "over_limit", await price(w, other));
      const its = questionOf(norm, "over_limit")?.laid.at(-1)?.laid;
      const left = await w.done(
        "ann",
        leaveOut,
        leaving(of, "over_limit", { laid: its }, "another_act", "It is for the quay."),
      );
      assert.deepEqual(
        [left.norm.reads, questionOf(left.norm, "over_limit")?.leftOut[0]?.checked],
        ["asked_nothing", false],
      );
      const ann = await w.as("ann");
      const out = (kept: string | null) => {
        const asked: string[] = [];
        const stated = normStatement(
          answersOf(w),
          ann,
          of,
          (document) => asked.push(document) > 0 && document !== kept,
        );
        return stated.ok ? stated.value.states.leftOut.map(({ says }) => says.words) : stated.code;
      };
      assert.deepEqual(out(null), ["It is for the quay."]);
      assert.equal(out(other), "not_publishable");
      await expunge(w, other);
      await w.pass(1000);
      assert.equal((await read(w, of)).reads, "asked_nothing");
      assert.equal(out(null), "not_publishable");
      const { document: fresh } = await bring(
        w,
        "Signed in the hall, as the clerk attests.\n\nThe total price is £48,000.",
      );
      await laid(w, of, "over_limit", await price(w, fresh));
      assert.deepEqual(out(null), []);
    },

  // canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
  "two events that are one keep both histories, and what was laid for either counts for the one": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const answers = answersOf(w);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    await laid(w, of, "over_limit", await price(w, paper));
    const { document: other } = await bring(w, "Signed on 3 March 2026 again.\n\nThe total price is £72,000.");
    const twin = { ...of, event: await eventOn(w, other, "2026-03-03") };
    await laid(w, twin, "over_limit", await price(w, other));
    const { norm } = await laid(w, twin, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
    assert.equal(norm.reads, "undetermined");
    await w.done("ann", mergeEvents, { keep: twin.event, absorb: of.event, reason: "They are one signing." });
    const joined = await read(w, twin);
    assert.equal(joined.reads, "undetermined");
    assert.equal(questionOf(joined, "over_limit")?.laid.length, 2);
    const [before] = normsHeld(answers, [twin], null);
    assert.deepEqual(new Set(before?.noted.map((one) => one.reads)), new Set(["undetermined", "asked_nothing"]));
    await w.pass(DAY);
    for (const held of normsHeld(answers, [twin, of], null)) {
      assert.deepEqual([held?.reads, held?.mark], [before?.reads, before?.mark], "noted or not, by either name");
      assert.deepEqual(
        held?.noted.map((one) => one.reads),
        ["undetermined"],
      );
    }
    assert.deepEqual(
      (await read(w, twin)).had.map(({ outcome }) => outcome),
      ["asked_nothing"],
    );
    await expunge(w, other);
    assert.equal((await read(w, of)).reads, "undetermined", "noted for either, its going is noticed");
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy put back reads as it did, and its feed goes on past every position given": async (state, env) => {
    // More are held than one firing works out.
    const more = Array.from({ length: 23 }, (_, n) => `PROJ-2026-${String(n).padStart(16, "d")}`);
    const projects = Object.fromEntries([TIPS, ...more].map((one) => [one, project(["ann"])]));
    const w = world(state, env, { projects });
    const answers = answersOf(w);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    const { document: other } = await bring(w, "Signed again.\n\nThe total price is £72,000.");
    await laid(w, of, "over_limit", await price(w, paper));
    await laid(w, of, "over_limit", await price(w, other));
    await expunge(w, other);
    await w.pass(1000);
    const held = more.map((project) => ({ ...of, project }));
    const by = {
      producedBy: { component: NORM_ANSWERS_PACKAGE.name, version: "0" },
      actor: (await w.as("ann")).caller,
    };
    transact(storeOf(w), by, (tx) => ({ ok: true, value: keepNorms(answers, tx, held) }));
    const before = await read(w, of);
    assert.equal(before.reads, "undetermined");
    const last = normAnswersChangedAfter(answers, null, 500).next;
    const never = NORM_ANSWERS_PACKAGE.tables.filter(({ exportClass }) => exportClass === "never");
    assert.deepEqual(never.map(({ name }) => name).sort(), [
      "answers_changed",
      "answers_found",
      "answers_kept",
      "answers_noted",
    ]);
    for (const { name } of never) state.storage.sql.exec(`DELETE FROM ${tableIn(state, name)}`);
    assert.equal(normAnswersRebuild(answers).rebuild(null), null);
    assert.deepEqual(await read(w, of), before);
    // The first round notes each anew; and once the act came to be of two days the next tells each of them all.
    const { document: note } = await bring(w, "Countersigned on 5 March 2026.");
    assert.deepEqual(await read(w, of), before);
    await eventAlso(w, of.event, note, "2026-03-05");
    await w.pass(DAY + 60_000);
    const { changes } = normAnswersChangedAfter(answers, last, 500);
    assert.equal(new Set(changes.map((one) => one.of.project)).size, 24);
  },
});
