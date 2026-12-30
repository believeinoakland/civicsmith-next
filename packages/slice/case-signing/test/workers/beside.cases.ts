// What stands beside the act: askings, what was judged of a project's thinking, what is held to be linked, and who is told.
import assert from "node:assert/strict";
import * as store from "@civicsmith/kernel-store";
import { setDraftAside, startDraft, takeUpDraft } from "@civicsmith/slice-case-drafts";
import { casePreparationRebuild, endHold, preparedWithheld } from "@civicsmith/slice-case-preparation";
import { divideQuestion } from "@civicsmith/slice-citing";
import { rewordQuestion } from "@civicsmith/slice-inquiry";
import { gate, tellsOfSource } from "@civicsmith/slice-project-stances";
import { publishedEdition } from "@civicsmith/slice-publication";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import { DUES, MINE, member, project, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { cited, opened } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { entity } from "@civicsmith/world/substrate-entities";
import { stancesOf } from "@civicsmith/world-stances";
import { checkedText } from "../../../case-checks/test/workers/checked-text.ts";
import * as C from "../../contract.ts";
import { ofPrepared } from "../../src/faults.ts";
import { fileNow, moveFile, moveFilesOf, oweFiles } from "../../src/files.ts";
import { type FileEvent, type FileState, State } from "../../src/state.ts";
import {
  answered,
  type Case,
  letter,
  named,
  paper,
  pause,
  prepare,
  prepared,
  signed,
  storeStands,
  toSign,
} from "./support.ts";
import { NOTHING_DETERMINED, preparationOf, signingOf, slotsOf, world } from "./world.ts";

const OTHER = "b".repeat(64) as never;
async function told(w: World, who: Who, its: Case, things: readonly string[]) {
  await pause();
  return w.done(who, C.thinkingJudged, { ...named(its), things });
}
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
  const signing = await toSign(w, its);
  storeStands(w, false);
  const shown = await w.done("ann", C.signCase, signing);
  storeStands(w, true);
  return shown;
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
  "a finding of a divided question is linked to the one beside it once both are published, and nobody is told before":
    async (state, env) => {
      const w = world(state, env);
      const document = await paper(w, "minutes");
      await checkedText(w, document, paragraph(0));
      const parent = await opened(w, "Was the lease billed as agreed?", { project: TIPS });
      const leg = await cited(w, parent, { document, place: paragraph(0) });
      const { seen } = await w.done("ann", readQuestion, { question: parent });
      const part = (question: string) => ({ question, drafted: null, about: [], legs: [leg] });
      const { parts } = await w.done("ann", divideQuestion, {
        ...{ question: parent, seen, reason: "It asks two things.", acknowledged: [] },
        parts: [part("Was the lease billed twice?"), part("Who asked for the bill?")],
      });
      const [first = assert.fail(), second = assert.fail()] = parts;
      for (const question of parts) await answered(w, question);
      const on = (question: string, word: string) => ({ word, rests: { question, document } });
      const links = (its: Case) =>
        value(publishedEdition(publicationOf(w), its.as)).links.map(({ as, to }) => [as, to.finding, to.case]);

      // Signed first, and still waiting for a file as the others come out.
      const late = await prepared(w, on(second, "late"));
      const unsaid = { parent: "not_published", siblings: [], othersNotPublished: true };
      assert.deepEqual(
        late.document.chain.map((of) => of.dividedFrom),
        [unsaid],
      );
      const { stamp } = await waiting(w, late);
      const one = await prepared(w, on(first, "one"));
      assert.equal((await signed(w, one)).stands.is, "published");
      await w.settle();
      assert.deepEqual(links(one), []);
      const read = JSON.stringify([await pageOf(w, "ann"), await w.items("ann", C.CASE_SIGNING_PACKAGE)]);
      for (const held of [parent, second]) assert.ok(!read.includes(held));

      // What was published already as this one comes out is linked then, and it to the one beside it.
      assert.equal((await w.done("ann", C.goOnPublishing, { ...named(late), stamp })).stands.is, "published");
      await w.settle();
      assert.deepEqual(links(late), [["sibling", first, one.as.case]]);
      assert.deepEqual(links(one), [["sibling", second, late.as.case]]);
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
    const first = await prepared(w, { word: "first", opens: "team", beside: await letter(w, "first") });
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
    assert.ok(isKept(w, "st-1", [OTHER]));

    const second = await prepared(w, { word: "second", beside: await letter(w, "second") });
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
    // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
    const names = preparedWithheld(preparationOf(w), await w.as("ann"), TIPS, second.preparation);
    const digests = (names.ok && names.value.withheld) || [];
    const { rows } = takeCopy(store as never, state, w.store, C.CASE_SIGNING_PACKAGE.name);
    const own = Object.entries(rows).filter(([name]) => name.includes("/slice-case-signing/"));
    assert.ok(own.some(([name, all]) => name.includes("withheld") && all.length > 0));
    assert.ok(digests.length > 0 && digests.every((digest) => !JSON.stringify(own).includes(digest)));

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
      // A document limited to a project that this owner is not in answers as one that isn't there.
      w.here.projects.set(DUES, project(["cy"]));
      const { document: hidden } = await bring(w, "What they told me.", { limitedTo: [DUES] }, "cy");
      const none = ["INFO-2026-zzzzzzzzzzzzzzzz", "ENT-2026-9999"];
      const ungiven = [hidden, ...none];
      for (const { stands, last } of await told(w, "ann", its, ungiven))
        assert.deepEqual([stands, last], ["not_judged", null]);
      const cleared = Object.fromEntries(ungiven.map((thing) => [thing, false]));
      assert.deepEqual(await judges(w, its, cleared), ["not_judged", "not_judged", "not_judged"]);
      for (const thing of ungiven) assert.ok(isKept(w, thing));
      const board = await entity(w, "body", "The Harbor Board");
      assert.deepEqual(await judges(w, its, { [board]: false }), ["tells_of_none"]);
      // A project's id is written like the record's and names nothing the record holds: it is judged as an act's is.
      assert.deepEqual(await judges(w, its, { [DUES]: false }), ["tells_of_none"]);
      assert.equal(isKept(w, DUES), false);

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

      // An owner who may not see all that a case rests on, though another could prepare it; and one that holds no more.
      w.here.projects.get(TIPS)?.owners.add("bo");
      const { document } = await bring(w, "The Board approved the lease in private.", { limitedTo: [MINE] });
      const question = await opened(w, "Was the lease put to a vote?", { project: MINE });
      await cited(w, question, { document, place: paragraph(0) });
      // Who gave the first isn't told, so by itself it would bear out no finding.
      const open = await paper(w, "kept");
      await checkedText(w, open, paragraph(0));
      await cited(w, question, { document: open, place: paragraph(0) });
      await answered(w, question);
      const kept = await prepared(w, { word: "kept", beside: { question, document } });
      assert.equal(await w.refused("bo", C.thinkingJudged, { ...named(kept), things }), "case_unseen");
      assert.equal(await w.refused("bo", C.judgeThinking, { ...named(kept), things: [] }), "case_unseen");
      // One refused to its preparer while it is held is told as one that can't be told, never as one that is held.
      const refusal = ofPrepared(State.of(signingOf(w)), its, { code: "not_held" });
      assert.deepEqual(refusal.facts, [
        { name: "state", code: "undetermined", owner: "@civicsmith/slice-case-preparation" },
      ]);
      const ended = await prepared(w, { word: "ended" });
      await w.done("ann", endHold, { ...named(ended), reason: "It has to wait." });
      assert.equal(await w.refused("ann", C.thinkingJudged, { ...named(ended), things }), "not_held");
    },

  // canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
  // canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
  "a thing judged to tell of a source stops a case that opens it, and only an owner is told why": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.here.members.set("dee", member({ administers: true }));
    const opens = "public" as const;
    const team = await prepared(w, { word: "team", opens: "team" });
    const its = await prepared(w, { word: "its", opens });
    const { stamp } = await waiting(w, its);
    const unsigned = await prepared(w, { word: "unsigned", opens });
    assert.deepEqual(await itemsOf(w, "ann"), []);
    await judges(w, its, { "st-1": true });
    // Cleared since over a case that withholds something else, it is in the text of these two all the same.
    assert.deepEqual(await judges(w, team, { "st-1": false }), ["tells_of_none"]);
    assert.equal(await w.refused("ann", C.whatToSign, named(unsigned)), "thinking_judged_since");
    assert.ok((await w.done("ann", C.whatToSign, named(team))).ready);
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
    const again = await prepare(w, { ...its, opens });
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
    const read = async (who: Who, of: string = draft) =>
      (await w.done(who, C.askedToSign, { project: TIPS, draft: of })).asked?.by ?? null;
    const refused = (who: Who, of: string = draft) =>
      w.refused(who, C.askToSign, { project: TIPS, draft: of, ask: true });
    assert.equal(await refused("cy"), "draft_unknown");
    assert.equal(await w.refused("cy", C.askedToSign, { project: TIPS, draft }), "draft_unknown");
    assert.equal(await refused("ann", "DRAFT-2026-zzzzzzzzzzzzzzzz"), "draft_unknown");
    w.here.members.set("bo", member({ contributes: false }));
    assert.equal(await refused("bo"), "capability_missing");
    assert.equal(await read("bo"), null, "whoever has joined reads it, without contribute too");
    w.here.members.set("bo", member());

    assert.deepEqual([await ask("bo"), await ask("ann")], ["bo", "bo"], "it is asked once, by whoever asked first");
    assert.deepEqual([await read("ann"), await read("bo")], ["bo", "bo"]);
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
    assert.equal(await read("ann"), null);
    assert.deepEqual(await itemsOf(w, "ann"), []);
    await w.done("ann", takeUpDraft, { project: TIPS, draft });
    assert.equal((await itemsOf(w, "ann")).length, 1);
    assert.equal(await read("bo"), "ann");

    // A signing that is recorded ends it for good, though it stops: that has a To-do of its own.
    const its = await prepared(w);
    assert.equal(await ask("bo", true, its.draft), "bo");
    const { stamp } = await waiting(w, its);
    const ofIts = async () => (await itemsOf(w, "ann")).filter(([, on]) => on === its.draft).map(([code]) => code);
    assert.deepEqual([await ofIts(), await read("ann", its.draft)], [[], null]);
    slotsOf(w).determined = { ...NOTHING_DETERMINED, unseen: true };
    await w.done("ann", C.goOnPublishing, { ...named(its), stamp });
    assert.deepEqual(await ofIts(), ["case_not_ready"]);
    slotsOf(w).determined = NOTHING_DETERMINED;
    await signed(w, its);
    assert.equal(await refused("bo", its.draft), "draft_published");
  },

  // canon:2dg6xp — The record states both the signer and the session that delivered an attested act
  "a project's signings are read a page at a time, newest first, those stopped included": async (state, env) => {
    const w = world(state, env);
    const all: Case[] = [];
    for (const word of ["one", "two", "three"]) all.push(await prepared(w, { word }));
    const [one = assert.fail(), two = assert.fail(), three = assert.fail()] = all;
    await signed(w, one);
    for (const { sha256: file } of two.document.materials)
      await env.FILES.delete(store.fileKey(w.filesName, "captured", file));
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

  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a case that a deletion bars is refused with the entry of the docket that stands in the way": async (state, env) => {
    const w = world(state, env);
    await w.ready();
    const its = { project: TIPS, preparation: "PREP-2026-zzzzzzzzzzzzzzzz" } as never;
    const bars = (entry: number) => ({
      ...{ check: "not_publishable", why: "material_unlawful", by: { case: "CASE-2026-0001", entry } },
      ...{ told: "owners", unmade: false },
    });
    // Two documents by one entry, and a third by another; and one of which the published record could not be asked.
    const unasked = { ...bars(3), why: null, by: null, unmade: true };
    // Nor could anybody ask whether a source consents, which is thus no check that failed.
    const unmade = { check: "source_not_consented", name: null, hour: null, told: "owners", unmade: true };
    const faults = [bars(3), bars(3), bars(5), unasked, unmade] as never;
    const { facts, reason } = ofPrepared(State.of(signingOf(w)), its, { code: "case_not_ready", faults });
    const entry = (value: number) => [
      { name: "case", value: "CASE-2026-0001" },
      { name: "entry", value },
    ];
    const why = { name: "why", code: "material_unlawful", owner: "@civicsmith/slice-publication" };
    assert.deepEqual(facts, [why, ...entry(3), ...entry(5)]);
    assert.deepEqual(reason?.failed, ["material_unlawful"]);
    // Of a member's words that accuse, which they are, each once.
    const accuse = (words: string) => ({
      ...{ check: "words_accuse", of: { at: "title", words }, name: null, hour: null },
      ...{ told: "readers", unmade: false },
    });
    const accusing = [accuse("violated"), accuse("broke the law"), accuse("violated")] as never;
    const refused = ofPrepared(State.of(signingOf(w)), its, { code: "case_not_ready", faults: accusing });
    assert.deepEqual(refused.facts, [
      { name: "check", code: "words_accuse", owner: "@civicsmith/slice-case-judging" },
      { name: "forbidden_word", value: "violated" },
      { name: "forbidden_word", value: "broke the law" },
    ]);
    assert.deepEqual(refused.reason?.failed, ["words_accuse"]);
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
        const digest = OTHER;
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
      const its = await prepared(w, { opens: "team" });
      assert.deepEqual(await judges(w, its, { "st-1": false, "st-2": true }), ["tells_of_none", "tells"]);
      await signed(w, its);
      assert.equal(isKept(w, "st-1"), false);
      // Each step ends what it stored: starting again and putting back would else be one write, too long for a slow machine.
      await pause();
      const taken = takeCopy(store as never, state, w.store, C.CASE_SIGNING_PACKAGE.name);
      await state.storage.deleteAll();
      await pause();
      const again = world(state, env);
      await again.ready();
      await pause();
      putBack(store as never, again.store, C.CASE_SIGNING_PACKAGE.name, taken);
      await pause();
      rebuilt(casePreparationRebuild(preparationOf(again)));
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
