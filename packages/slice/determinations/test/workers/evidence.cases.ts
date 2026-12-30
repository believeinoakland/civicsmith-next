// What the evidence shows is read here as `slice/norm-answers` works it out: in every determination of one act alike, told
// to each once, and stated only while the determination stands. The rule is the bylaw on contracts of the place of tests.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { lay, leaveOut } from "@civicsmith/slice-norm-answers";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DUES, TIPS, type Who, type World } from "@civicsmith/world";
import { placed as entered } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import {
  beginDetermination,
  type ComparisonProposal,
  DETERMINATIONS_PACKAGE,
  determinations,
  determinationsChangedAfter,
  determinationsMark,
  expungeFromDeterminations,
  openComparisons,
  proposeComparison,
  statementOf,
  statementStands,
} from "../../contract.ts";
import { norm as another, bylaw, says, seenBy } from "./support.ts";
import { determinationsOf, world } from "./world.ts";

const begins = async (w: World, asked: object, who: Who = "ann") =>
  String((await w.done(who, beginDetermination, { project: TIPS, ...asked } as never)).determination);
const removed = (w: World, document: string) =>
  w.done("ann", expungeDocument, {
    ...{ document, ground: { ground: "unlawful_to_hold" }, reason: "It may not be held." },
  } as never);
const told = async (w: World, who: Who = "ann") =>
  (await w.items(who, DETERMINATIONS_PACKAGE)).map(({ subject, summary }) => [subject.id, summary.code]);
/** Every row that this package keeps, as text. */
const everyRow = (state: DurableObjectState): string =>
  [
    ...state.storage.sql.exec(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_determinations%'",
    ),
  ]
    .map(({ name }) => JSON.stringify([...state.storage.sql.exec(`SELECT * FROM "${name}"`)]))
    .join("\n");
/** What was laid before a question, as a page gives it. */
const laidAt = async (w: World, id: string, question: string) =>
  (await seenBy(w, id)).norms[0]?.answers.find((one) => one.question === question)?.laid ?? [];

export const Cases = casesObject({
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  // canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  "determinations of one act read alike, and each is told once of what was laid": async (state, env) => {
    const w = world(state, env);
    const { act, asked, paper, contracted, lays, edition, signed } = await bylaw(w, "£48,000");
    const [one, other] = [await begins(w, asked), await begins(w, asked, "bo")];
    const listed = async (reads: string) => {
      const any = { project: null, event: null, office: null, norm: null, finding: null, outcome: null };
      const page = await w.done("ann", determinations, {
        ...{ ...any, reads, superseded: false, after: null, limit: 10 },
      } as never);
      // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
      const parts = page.items.flatMap(({ norms }) => norms.map(({ part }) => part?.key));
      assert.deepEqual([...new Set(parts)], page.items.length === 0 ? [] : ["approval"]);
      return page.items.map(({ determination }) => determination);
    };
    const before = await seenBy(w, one);
    assert.deepEqual([before.norms[0]?.reads, before.norms[0]?.called], ["undetermined", "unclear"]);
    assert.match(before.norms[0]?.says ?? "", /A signing of 2026-03-03/);
    assert.match(before.norms[0]?.says ?? "", / Not looked at: whether the Town Clerk kept a copy of the contract\.$/);
    assert.deepEqual([await listed("undetermined"), await listed("asked_nothing")], [[other, one], []]);
    await contracted();
    await w.settle();
    for (const id of [one, other]) {
      const now = await seenBy(w, id);
      assert.deepEqual([now.norms[0]?.reads, now.norms[0]?.called], ["asked_nothing", null]);
      assert.ok(now.stirred.includes("outcome_moved"));
    }
    assert.deepEqual([await listed("undetermined"), await listed("asked_nothing")], [[], [other, one]]);
    const { changes } = determinationsChangedAfter(determinationsOf(w), null, 100);
    const restated = changes.filter(({ did }) => did === "restated");
    assert.deepEqual(restated.map(({ determination }) => determination).sort(), [one, other].sort());
    // Whoever laid it knows it, and whoever else looked last is told, until it reads as it did.
    assert.deepEqual(await told(w), [[other, "outcome_moved"]]);

    const of = { norm: before.norms[0]?.norm as never, portion: null };
    const stating = async () => statementOf(determinationsOf(w), await w.as("ann"), one, of, null);
    const stated = await stating();
    assert.ok(stated.ok);
    const stands = () => statementStands(determinationsOf(w), stated.value.mark);
    assert.equal(stands(), "same");
    // Another print says another price, so it isn't known which it was, until it is left out.
    const print = await bring(w, "Signed on 3 March 2026.\n\nThe total price is £72,000.\n\nA second print.");
    await lays("over_limit", print.document, 1, signed);
    await w.settle();
    assert.deepEqual([(await seenBy(w, other)).norms[0]?.reads, await told(w)], ["undetermined", []]);
    assert.notEqual(stands(), "same");
    // The same outcome on another part of the rule, as a corrected list may give, is another, and is told.
    const on = JSON.stringify({ key: "another", speaksOf: "the copy", notLookedAt: ["the vote"] });
    const [{ name: moved } = { name: "" }] = state.storage.sql.exec<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_determinations%restated'",
    );
    const parts = [...state.storage.sql.exec(`SELECT n, part FROM "${moved}"`)];
    assert.ok(parts.length > 0);
    state.storage.sql.exec(`UPDATE "${moved}" SET part = ?`, on);
    assert.deepEqual(await told(w), [[other, "outcome_moved"]]);
    for (const { n, part } of parts) state.storage.sql.exec(`UPDATE "${moved}" SET part = ? WHERE n = ?`, part, n);
    const its = (await laidAt(w, one, "over_limit")).find(({ documents }) => documents[0]?.document === print.document);
    await w.done("ann", leaveOut, {
      ...{ ...act, question: "over_limit", what: { laid: its?.laid }, why: "another_act", shownBy: [] },
      says: says("The Whistlejack told us of another price."),
    } as never);
    await w.settle();
    assert.equal((await stating()).ok, true);

    // Why something was left out is a member's words, which go for good like any other, but for a hold.
    const why = (await seenBy(w, one)).norms[0]?.answers.flatMap(({ leftOut }) => leftOut)[0]?.says.act;
    const removing = { what: [{ act: why }], reason: "It was told in confidence." };
    w.here.hold = true;
    const confidential = { ...removing, ground: { ground: "confidential" } } as never;
    assert.equal(await w.refused("ann", expungeFromDeterminations, confidential), "hold_in_place");
    w.here.hold = false;
    await w.done("ann", expungeFromDeterminations, confidential);
    assert.equal((await seenBy(w, one)).norms[0]?.answers.flatMap(({ leftOut }) => leftOut)[0]?.says.gone, "expunged");

    // Of one that reads undetermined by its findings nothing is stated, whatever the evidence shows.
    const withdrawal = { kind: "withdrawal", shelf: "listed", reason: "We misread the minutes." } as const;
    await entered(w, edition, withdrawal, null);
    const fallen = await stating();
    assert.deepEqual([fallen.ok, fallen.ok ? null : fallen.code], [false, "no_statement"]);
    const read = (await seenBy(w, one)).norms[0];
    assert.deepEqual([read?.reads, read !== undefined && "by" in read.shows], ["undetermined", true]);

    const { address } = asked.act.shownBy[0] ?? assert.fail("nothing shows the act");
    assert.ok(everyRow(state).includes(address));
    await removed(w, paper);
    await w.settle();
    assert.equal(everyRow(state).includes(address), false);
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "a page counts the papers left out as another act's that its reader is told of, each once": async (state, env) => {
    const w = world(state, env);
    const { act, asked, lays, signed, contracted } = await bylaw(w);
    await contracted();
    const id = await begins(w, asked);
    const counted = async (who: Who) => {
      const { says: said, shows } = (await seenBy(w, id, who)).norms[0] ?? assert.fail("no norm is read");
      const [, count = "0"] = /left out (\d+) document/.exec(said ?? "") ?? [];
      return ["aboutOthers" in shows ? shows.aboutOthers : null, Number(count)];
    };
    const paper = async (words: string) =>
      (
        await bring(
          w,
          `Signed on 4 May 2026.\n\nThe total price is £61,000.\n\nThe Supplier is a private company.\n\n${words}`,
        )
      ).document as string;
    const last = async (question: string, document: string) =>
      (await laidAt(w, id, question)).findLast(({ documents }) => documents.some((one) => one.document === document));
    const leaves = async (question: string, document: string, why: string, shownBy: readonly string[] = []) =>
      w.done("ann", leaveOut, {
        ...{ ...act, question, what: { laid: (await last(question, document))?.laid }, why },
        ...{
          says: says("It is of another contract."),
          shownBy: await Promise.all(shownBy.map((one) => passage(w, one))),
        },
      } as never);
    const both = async () => [await counted("ann"), await counted("bo")];
    assert.deepEqual(await both(), [
      [0, 0],
      [0, 0],
    ]);

    // One paper left out of two questions is one.
    const twice = await paper("The first.");
    await lays("over_limit", twice, 1, signed);
    await lays("with_public_body", twice, 2, signed);
    for (const question of ["over_limit", "with_public_body"]) await leaves(question, twice, "another_act");
    assert.deepEqual(await both(), [
      [1, 1],
      [1, 1],
    ]);
    // One laid again is none.
    const again = await paper("The second.");
    await lays("over_limit", again, 1, signed);
    await leaves("over_limit", again, "another_act");
    assert.deepEqual((await both())[0], [2, 2]);
    await lays("over_limit", again, 1, signed);
    assert.deepEqual((await both())[0], [1, 1]);
    await leaves("over_limit", again, "another_act");

    // One shown to be another's by a paper that bo doesn't see isn't told to him, but where another passage of it is too.
    const secret = (await bring(w, "The chair wrote of the other contract.")).document as string;
    const hidden = await paper("The third.");
    await lays("over_limit", hidden, 1, signed);
    await leaves("over_limit", hidden, "another_act", [secret]);
    const items = [5, 4].map((votes) => `Item 7: contract with Dray and Sons, approved, ${votes} votes to 0.`);
    const minutes = await bring(w, ["Minutes of the sitting. Confirmed.", "24 April 2026.", ...items].join("\n\n"));
    for (const [para, by] of [
      [2, []],
      [3, [secret]],
    ] as const) {
      await lays("approved_first", minutes.document, para, { as: "confirmed_minutes", mark: 0, dated: 1 });
      await leaves("approved_first", minutes.document, "another_act", by);
    }
    await limit(w, secret, [DUES]);
    assert.deepEqual(await both(), [
      [4, 4],
      [3, 3],
    ]);
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "what is laid before a norm marks a determination anew, though the norm before it was purged": async (state, env) => {
    const w = world(state, env);
    const { asked, contracted } = await bylaw(w);
    const gone = await another(w, "LP 303");
    const norms = [{ norm: gone.norm, portion: null, rows: [] }, ...asked.norms];
    const id = await begins(w, { ...asked, norms });
    await w.purge(gone.norm);
    const mark = () => determinationsMark(determinationsOf(w), [id as never]);
    const before = mark();
    assert.equal(mark(), before);
    await contracted();
    assert.notEqual(mark(), before);
  },

  // canon:dwfzth — An AI's comparison of an act against a norm settles nothing: that the norm was broken or followed is only a proposal
  // canon:bjt473 — A comparison prepared before a determination carries rows and never an outcome
  "what a comparison found is told until it is laid, and decides nothing": async (state, env) => {
    const w = world(state, env);
    const { act, asked, paper, laying, contracted, signed } = await bylaw(w);
    const { project, event, office, norm } = act;
    const found = [{ question: "over_limit", lays: await laying(paper, 1, signed) }];
    const proposal: ComparisonProposal = {
      ...{ project, event, office, unanswered: [] },
      norms: [{ norm, portion: null, rows: [], found }] as never,
    };
    const comparison = (await w.done("bo", proposeComparison, { request: null, proposal })).proposal;
    const id = await begins(w, { ...asked, comparison });
    const left = async () => {
      const { comparison: drawn, norms } = await seenBy(w, id);
      return [norms[0]?.reads, drawn?.found.map((one) => [one.question, one.lays])];
    };
    assert.deepEqual(await left(), ["undetermined", found.map((one) => [one.question, one.lays])]);
    await contracted();
    assert.deepEqual(await left(), ["undetermined", []]);
  },

  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:n6hchy — Reaching a determination: the evidence answers the norm's questions, and the outcome follows, norm by norm
  "what the assistant found is told as its draft, and once a member lays it so the record says where it began": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { act, asked, paper, laying, signed } = await bylaw(w);
    const { project, event, office, norm } = act;
    const found = [
      { question: "over_limit", lays: await laying(paper, 1, signed) },
      { question: "with_public_body", lays: await laying(paper, 2, signed) },
    ];
    const proposal = { project, event, office, unanswered: [], norms: [{ norm, portion: null, rows: [], found }] };
    const marks = async (who: Who) => {
      const sent = await w.done(who, proposeComparison, { request: null, proposal } as never);
      const [open] = (await w.done("ann", openComparisons, { request: null, after: null, limit: 1 })) ?? [];
      assert.deepEqual(open?.proposal.norms[0]?.found, found, "as it was sent");
      const id = await begins(w, { ...asked, comparison: sent.proposal });
      return { id, all: (await seenBy(w, id)).comparison?.found.map(({ drafted }) => drafted) ?? [] };
    };
    assert.deepEqual((await marks("bo")).all, [null, null]);
    const { id, all } = await marks(aiIn(TIPS));
    const [drafted] = all;
    assert.equal(new Set(all.map((one) => one?.draft)).size, 2);
    assert.equal(drafted?.edited, false);
    await w.done("ann", lay, { ...act, ...found[0], drafted } as never);
    assert.deepEqual(
      (await laidAt(w, id, "over_limit")).map((one) => one.drafted),
      [drafted],
    );
    // What began as a thing found is told no more, however the member changed it.
    const other = { ...found[1], lays: await laying(paper, 0, signed) };
    await w.done("ann", lay, { ...act, ...other, drafted: { ...all[1], edited: true } } as never);
    assert.deepEqual((await seenBy(w, id)).comparison?.found, []);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a comparison keeps no place in a document that went, where nothing was determined": async (state, env) => {
    const w = world(state, env);
    const { act, paper, text, laying, signed } = await bylaw(w);
    const { project, event, office, norm } = act;
    const lays = await laying(paper, 1, signed);
    const requires = await passage(w, paper, 2);
    const row = { requires: await passage(w, text, 0), did: { piece: requires } };
    const rows = [{ ...row, note: null, reading: "open" as const }];
    const proposal = {
      ...{ project, event, office, unanswered: [] },
      norms: [{ norm, portion: null, rows, found: [{ question: "over_limit", lays }] }],
    };
    await w.done("bo", proposeComparison, { request: null, proposal } as never);
    await w.settle();
    const isKept = () => [lays.shows.address, requires.address].map((address) => everyRow(state).includes(address));
    assert.deepEqual(isKept(), [true, true]);
    await removed(w, paper);
    await w.settle();
    assert.deepEqual(isKept(), [false, false]);
  },
});
