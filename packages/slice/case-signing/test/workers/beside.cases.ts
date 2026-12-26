// What stands beside the act: askings, what was judged of a project's thinking, what is held to be linked, and who is told.
import assert from "node:assert/strict";
import * as store from "@civicsmith/kernel-store";
import { setDraftAside, startDraft, takeUpDraft } from "@civicsmith/slice-case-drafts";
import type { DividedFrom } from "@civicsmith/slice-case-facts";
import { divideQuestion } from "@civicsmith/slice-citing";
import { rewordQuestion } from "@civicsmith/slice-inquiry";
import { gate, tellsOfSource } from "@civicsmith/slice-project-stances";
import { publishedEdition } from "@civicsmith/slice-publication";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import { DUES, member, project, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { cited, opened } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { stancesOf } from "@civicsmith/world-stances";
import * as C from "../../contract.ts";
import { fileNow, moveFile, moveFilesOf, oweFiles } from "../../src/files.ts";
import { type FileEvent, type FileState, State } from "../../src/state.ts";
import type { Case } from "./stand-in/case-preparation.ts";
import { filesOf, named, papersOf, prepared, signed, toSign, WAITS } from "./support.ts";
import { preparingOf, signingOf, world } from "./world.ts";

const SOURCE = { a: "a".repeat(64) as never, b: "b".repeat(64) as never };
const told = async (w: World, who: Who, its: Case, things: readonly string[]) =>
  w.done(who, C.thinkingJudged, { ...named(its), things });
/** Has a member judge these over a case, by the stamps they read just before. */
async function judges(w: World, its: Case, things: Readonly<Record<string, boolean>>, who: Who = "ann") {
  const read = await told(w, who, its, Object.keys(things));
  const given = read.map(({ thing, stamp }) => ({ thing, stamp, tells: things[thing] ?? false }));
  return (await w.done(who, C.judgeThinking, { ...named(its), things: given })).map((one) => one.stands);
}
/** Whether something of the project's thinking is kept back from whoever a published case let in. */
const isKept = (w: World, thing: string, composing: readonly never[] = []) =>
  tellsOfSource(stancesOf(w), TIPS, thing, composing);
/** A signing under way that waits for a file. */
async function waiting(w: World, its: Case) {
  for (const file of filesOf(its)) its.files.set(file, "files_unavailable");
  return w.done("ann", C.signCase, await toSign(w, its));
}
const pageOf = async (w: World, who: Who, after: string | null = null, limit = 200) =>
  w.done(who, C.signings, { project: TIPS, after, limit });
const itemsOf = async (w: World, who: Who) =>
  (await w.items(who, C.CASE_SIGNING_PACKAGE)).map(({ detail, options, subject }) => [
    detail.code,
    subject.id,
    options.map(({ op }) => op.name),
  ]);

export const Cases = casesObject({
  // canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
  // canon:zmshqf — A finding signed before its evidence is linked to it once that evidence is published
  "a finding divided from a question is linked to it, and to those beside it, once each is published, and nobody is told before":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.org/minutes", "The lease was billed twice.");
      const parent = await opened(w, "Was the lease billed as agreed?", { project: TIPS });
      const leg = await cited(w, parent, { document, place: null });
      const { seen } = await w.done("ann", readQuestion, { question: parent });
      const part = (question: string) => ({ question, drafted: null, about: [], legs: [leg] });
      const { parts } = await w.done("ann", divideQuestion, {
        ...{ question: parent, seen, reason: "It asks two things.", acknowledged: [] },
        parts: [part("Was the lease billed twice?"), part("Who asked for the bill?")],
      });
      const [first = assert.fail(), second = assert.fail()] = parts;
      const unsaid: DividedFrom = { parent: "not_published", siblings: [], othersNotPublished: true };
      const links = (its: Case) =>
        value(publishedEdition(publicationOf(w), its.as)).links.map(({ as, to }) => [as, to.finding, to.case]);

      // Signed first, and still waiting for a file as the others come out.
      const late = await prepared(w, { question: second, dividedFrom: unsaid, papers: papersOf(1, "late") });
      const { stamp } = await waiting(w, late);
      const one = await prepared(w, { question: first, dividedFrom: unsaid, papers: papersOf(1, "one") });
      assert.equal((await signed(w, one)).stands.is, "published");
      await w.settle();
      assert.deepEqual(links(one), []);
      const read = JSON.stringify([await pageOf(w, "ann"), await w.items("ann", C.CASE_SIGNING_PACKAGE)]);
      for (const held of [parent, second]) assert.ok(!read.includes(held));

      const whole = await prepared(w, { question: parent, papers: papersOf(1, "whole") });
      await signed(w, whole);
      await w.settle();
      assert.deepEqual(links(one), [["parent", parent, whole.as.case]]);
      // What was published already as this one comes out is linked then, and it to the one beside it.
      late.files.clear();
      assert.equal((await w.done("ann", C.goOnPublishing, { ...named(late), stamp })).stands.is, "published");
      await w.settle();
      assert.deepEqual(links(late).sort(), [
        ["parent", parent, whole.as.case],
        ["sibling", first, one.as.case],
      ]);
      assert.deepEqual(links(one).slice(1), [["sibling", second, late.as.case]]);
    },

  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  // canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
  "what is opened of a project's thinking is what an owner cleared of every source its editions withhold": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const reads = async () => {
      const opening = gate(stancesOf(w), await w.as("cy"), TIPS);
      return opening.ok ? opening.value.reads : opening.code;
    };
    const question = await opened(w, "Was the lease put to a vote?", { project: TIPS });
    const first = await prepared(w, { papers: papersOf(1, "first"), over: { opens: "team", withheld: [SOURCE.a] } });
    assert.deepEqual(await judges(w, first, { "st-1": false, "st-2": true, [question]: false }), [
      "tells_of_none",
      "tells",
      "tells_of_none",
    ]);
    // Nothing is opened by a case that isn't out.
    assert.notEqual(await reads(), "opened");
    await signed(w, first);
    assert.equal(await reads(), "opened");
    const kept = () => ["st-1", "st-2", "st-3", question].map((thing) => isKept(w, thing));
    assert.deepEqual(kept(), [false, true, true, false]);
    // A case being composed that withholds another source is told of nothing that was cleared of the first alone.
    assert.ok(isKept(w, "st-1", [SOURCE.b]));

    const second = await prepared(w, { papers: papersOf(1, "second"), over: { withheld: [SOURCE.b] } });
    await signed(w, second);
    // It keeps the rest closed, which takes nothing back; but what it withholds nobody has cleared anything of.
    assert.equal(await reads(), "opened");
    assert.deepEqual(kept(), [true, true, true, true]);
    const [stood] = await told(w, "ann", second, ["st-1"]);
    assert.deepEqual([stood?.stands, stood?.last?.by], ["not_judged", "ann"]);
    // Judged over the second alone, it stands against both; and over either case it is told so.
    assert.deepEqual(await judges(w, second, { "st-1": false }), ["tells_of_none"]);
    assert.equal(isKept(w, "st-1"), false);
    assert.equal((await told(w, "ann", first, ["st-1"]))[0]?.stands, "tells_of_none");
    // Judged to tell and then not to, only what it was cleared of since counts.
    await judges(w, second, { "st-1": true });
    assert.deepEqual(await judges(w, second, { "st-1": false }), ["not_judged"]);

    // Words that changed were judged by nobody, and nobody's judgment passes to them.
    await judges(w, first, { [question]: false });
    assert.deepEqual(await judges(w, second, { [question]: false }), ["tells_of_none"]);
    const [before = assert.fail()] = await told(w, "ann", second, [question]);
    const { seen } = await w.done("ann", readQuestion, { question });
    await w.done("ann", rewordQuestion, {
      ...{ question, seen, words: "Was the lease ever put to a vote?", reason: "It is plainer.", drafted: null },
      acknowledged: [],
    });
    assert.ok(isKept(w, question));
    const [now = assert.fail()] = await told(w, "ann", second, [question]);
    assert.equal(now.stands, "not_judged");
    assert.notEqual(now.stamp, before.stamp);
    const [act = assert.fail()] = await told(w, "ann", second, ["st-9"]);
    const stale = [act, before].map(({ thing, stamp }) => ({ thing, stamp, tells: false }));
    const refused = await w.ask("ann", C.judgeThinking, { ...named(second), things: stale });
    assert.ok(!refused.ok && refused.code === "thinking_moved");
    assert.deepEqual(refused.facts, [{ name: "place", value: 1 }]);
    assert.ok(isKept(w, "st-9"), "all are judged or none");
  },

  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  "only an owner who may read all of a case judges over it, and of what they aren't given they are told nothing":
    async (state, env) => {
      const w = world(state, env);
      w.here.members.set("dee", member({ administers: true }));
      const its = await prepared(w);
      const things = ["st-1"];
      const codes = async (who: Who) => [
        await w.refused(who, C.thinkingJudged, { ...named(its), things }),
        await w.refused(who, C.judgeThinking, { ...named(its), things: [] }),
      ];
      const both = (code: string) => [code, code];
      assert.deepEqual(await codes("dee"), both("preparation_unknown"));
      assert.deepEqual(await codes("bo"), both("not_an_owner"));
      assert.deepEqual(await codes({ unsigned: "ann" }), both("not_a_session"));
      its.unseen = true;
      assert.deepEqual(await codes("ann"), both("case_unseen"));
      its.unseen = false;
      its.withheld = null;
      assert.deepEqual(await codes("ann"), both("not_held"));
      its.withheld = [];

      // A document limited to a project that this owner is not in answers as one that isn't there.
      w.here.projects.set(DUES, project(["cy"]));
      const { document: hidden } = await bring(w, "What they told me.", { limitedTo: [DUES] }, "cy");
      const absent = "INFO-2026-zzzzzzzzzzzzzzzz";
      const [one = assert.fail(), other = assert.fail()] = await told(w, "ann", its, [hidden, absent]);
      assert.deepEqual([one.stands, one.last, other.stands, other.last], ["not_judged", null, "not_judged", null]);
      assert.deepEqual(await judges(w, its, { [hidden]: false, [absent]: false }), ["not_judged", "not_judged"]);
      assert.ok(isKept(w, hidden) && isKept(w, absent));

      const many = Array.from({ length: C.THINKING_AT_ONCE + 1 }, (_, n) => `st-${n}`);
      const facts = async (given: readonly string[]) => {
        const answer = await w.ask("ann", C.thinkingJudged, { ...named(its), things: given });
        return answer.ok ? null : answer.facts;
      };
      assert.deepEqual(await facts(many), [
        { name: "size", value: 201 },
        { name: "bound", value: 200 },
      ]);
      assert.deepEqual(await facts(["st-1", "words of somebody"]), [{ name: "place", value: 1 }]);
    },

  // canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
  // canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
  "a thing judged to tell of a source stops a case that opens it, and only an owner is told why": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.here.members.set("dee", member({ administers: true }));
    const over = { opens: "public" } as const;
    const team = await prepared(w, { papers: papersOf(1, "team"), over: { opens: "team" } });
    const its = await prepared(w, { papers: papersOf(1, "its"), over });
    const { stamp } = await waiting(w, its);
    const unsigned = await prepared(w, { papers: papersOf(1, "unsigned"), over });
    assert.deepEqual(await itemsOf(w, "ann"), []);
    await judges(w, its, { "st-1": true });
    assert.equal(await w.refused("ann", C.whatToSign, named(unsigned)), "thinking_judged_since");
    assert.ok((await w.done("ann", C.whatToSign, named(team))).ready);
    its.files.clear();
    const { stands } = await w.done("ann", C.goOnPublishing, { ...named(its), stamp });
    assert.ok(stands.is === "stopped" && stands.why === "thinking_judged_since");

    // A member is told of every reason but two alike, in the read and in the item, and an outsider nothing.
    const [shown = assert.fail()] = (await pageOf(w, "bo")).items;
    assert.ok(shown.stands.is === "stopped" && shown.stands.why === "case_not_ready" && shown.stands.failed === null);
    assert.deepEqual(await itemsOf(w, "ann"), [["thinking_judged_since", its.draft, ["prepare_case", "sign_case"]]]);
    assert.deepEqual(await itemsOf(w, "bo"), [["case_not_ready", its.draft, ["prepare_case", "sign_case"]]]);
    assert.deepEqual(await itemsOf(w, "dee"), []);
    assert.equal(await w.refused("dee", C.signings, { project: TIPS, after: null, limit: 1 }), "project_unknown");

    await w.pass(SECOND);
    // Prepared after it was judged, the next one is signed, and the To-do goes by itself.
    const again = await prepared(w, { of: its.as.case, papers: papersOf(1, "again"), over });
    assert.deepEqual(
      (await itemsOf(w, "bo")).map(([, , options]) => options),
      [["prepare_case"]],
    );
    assert.equal((await signed(w, again)).stands.is, "published");
    assert.deepEqual(await itemsOf(w, "ann"), []);
  },

  // canon:cg6zej — Publication ceremony
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  "an owner is asked to sign a draft once, until it is signed or the asking is taken back": async (state, env) => {
    const w = world(state, env);
    const { draft } = await w.done("bo", startDraft, { project: TIPS, case: null, title: null });
    const ask = async (who: Who, isAsked = true, of: string = draft) =>
      (await w.done(who, C.askToSign, { project: TIPS, draft: of, ask: isAsked })).asked?.by ?? null;
    const refused = (who: Who, of: string = draft) =>
      w.refused(who, C.askToSign, { project: TIPS, draft: of, ask: true });
    assert.equal(await refused("cy"), "draft_unknown");
    assert.equal(await refused("ann", "DRAFT-2026-zzzzzzzzzzzzzzzz"), "draft_unknown");
    w.here.members.set("bo", member({ contributes: false }));
    assert.equal(await refused("bo"), "capability_missing");
    w.here.members.set("bo", member());

    assert.deepEqual([await ask("bo"), await ask("ann")], ["bo", "bo"], "it is asked once, by whoever asked first");
    const [item = assert.fail()] = await w.items("ann", C.CASE_SIGNING_PACKAGE);
    assert.deepEqual(
      [item.detail, item.addressed],
      [{ code: "asked_to_sign", values: { by: "bo" } }, [{ to: "owners", project: TIPS }]],
    );
    assert.equal(await ask("ann", false), null);
    assert.deepEqual(await itemsOf(w, "ann"), []);
    await ask("ann");
    const [next = assert.fail()] = await w.items("ann", C.CASE_SIGNING_PACKAGE);
    assert.notEqual(next.id, item.id, "one put away hides none that comes after");
    await w.done("ann", setDraftAside, { project: TIPS, draft });
    assert.equal(await refused("bo"), "draft_aside");
    assert.deepEqual(await itemsOf(w, "ann"), []);
    await w.done("ann", takeUpDraft, { project: TIPS, draft });
    assert.equal((await itemsOf(w, "ann")).length, 1);

    // A signing that is recorded ends it for good, though it stops: that has a To-do of its own.
    const its = await prepared(w);
    assert.equal(await ask("bo", true, its.draft), "bo");
    const { stamp } = await waiting(w, its);
    const ofIts = async () => (await itemsOf(w, "ann")).filter(([, on]) => on === its.draft).map(([code]) => code);
    assert.deepEqual(await ofIts(), []);
    its.files.clear();
    its.failsLast = WAITS;
    await w.done("ann", C.goOnPublishing, { ...named(its), stamp });
    assert.deepEqual(await ofIts(), ["case_not_ready"]);
    its.failsLast = null;
    await signed(w, its);
    assert.equal(await refused("bo", its.draft), "draft_published");
  },

  // canon:2dg6xp — The record states both the signer and the session that delivered an attested act
  "a project's signings are read a page at a time, newest first, those stopped included": async (state, env) => {
    const w = world(state, env);
    const all: Case[] = [];
    for (const word of ["one", "two", "three"]) all.push(await prepared(w, { papers: papersOf(1, word) }));
    const [one = assert.fail(), two = assert.fail(), three = assert.fail()] = all;
    await signed(w, one);
    two.files.set(filesOf(two)[0] ?? "", "file_absent");
    await signed(w, two);
    await waiting(w, three);
    const first = await pageOf(w, "bo", null, 2);
    assert.deepEqual(
      first.items.map(({ preparation, stands }) => [preparation, stands.is]),
      [
        [three.preparation, "publishing"],
        [two.preparation, "stopped"],
      ],
    );
    const second = await pageOf(w, "bo", first.next, 0);
    assert.deepEqual([second.items.map(({ stands }) => stands.is), second.next], [["published"], null]);
    assert.equal(await w.refused("bo", C.signings, { project: TIPS, after: "9", limit: 1 }), "position_malformed");
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a file of a signing is moved as the table of its states says, and by nothing else": async (state, env) => {
    const w = world(state, env);
    await w.ready();
    const its = State.of(signingOf(w));
    const EVENTS: readonly FileEvent[] = ["begun", "stored", "lost", "stopped", "published", "dropped"];
    // How a file comes into each state, and where each event then takes it. What isn't named leaves it as it is.
    const rows: Readonly<Record<FileState, readonly [readonly FileEvent[], Partial<Record<FileEvent, string>>]>> = {
      owed: [[], { begun: "being_put", stopped: "gone", published: "gone" }],
      owed_again: [["begun", "lost"], { begun: "being_put", stopped: "to_drop", published: "gone" }],
      being_put: [["begun"], { stored: "held", lost: "owed_again", stopped: "to_drop", published: "to_drop" }],
      held: [["begun", "stored"], { lost: "owed_again", stopped: "to_drop", published: "gone" }],
      to_drop: [["begun", "stopped"], { dropped: "gone" }],
    };
    let place = 0;
    for (const [from, [way, to]] of Object.entries(rows))
      for (const event of EVENTS) {
        place += 1;
        const of = { project: TIPS, place };
        const digest = SOURCE.a;
        its.transact(TIPS, null, (tx) => {
          oweFiles(tx, of, [digest]);
          for (const one of [...way, event])
            if (one === "stopped" || one === "published") moveFilesOf(tx, of, one);
            else moveFile(its, tx, of, digest, one);
          return { ok: true, value: true } as const;
        });
        assert.equal(fileNow(its, of, digest)?.state ?? "gone", to[event] ?? from, `${from}, ${event}`);
      }
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:8ghvb1 — Undetermined is a first-class answer
  "in a copy put back what was cleared of a project's thinking is judged again, and what tells of a source still does":
    async (state, env) => {
      const w = world(state, env);
      const its = await prepared(w, { over: { opens: "team" } });
      assert.deepEqual(await judges(w, its, { "st-1": false, "st-2": true }), ["tells_of_none", "tells"]);
      await signed(w, its);
      assert.equal(isKept(w, "st-1"), false);
      const taken = takeCopy(store as never, state, w.store, C.CASE_SIGNING_PACKAGE.name);
      const { cases } = preparingOf(w);
      await state.storage.deleteAll();
      const again = world(state, env);
      await again.ready();
      putBack(store as never, again.store, C.CASE_SIGNING_PACKAGE.name, taken);
      for (const [preparation, one] of cases) preparingOf(again).cases.set(preparation, one);
      rebuilt(C.caseSigningRebuild(signingOf(again)));
      const stands = await told(again, "ann", its, ["st-1", "st-2"]);
      assert.deepEqual(
        stands.map((one) => [one.stands, one.last?.by]),
        [
          ["not_judged", "ann"],
          ["tells", "ann"],
        ],
      );
      assert.deepEqual(await judges(again, its, { "st-1": false }), ["tells_of_none"]);
      assert.equal(isKept(again, "st-1"), false);
    },
});
