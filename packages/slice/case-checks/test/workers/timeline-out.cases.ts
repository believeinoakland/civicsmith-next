// The events that a case's owners leave out of its timeline: what they are told of each before they choose, which the case
// names all the same, and what a copy for review gives of one that a paper nobody looked through dates.
import assert from "node:assert/strict";
import type { LeftOutOfCase } from "@civicsmith/slice-case-document";
import type { DraftCite } from "@civicsmith/slice-case-drafts";
import { drawCaseId } from "@civicsmith/slice-publication";
import { createEntity } from "@civicsmith/substrate-entities";
import { holdEventFound, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, value, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf } from "@civicsmith/world/slice-publication";
import * as C from "../../contract.ts";
import { composerOf } from "../../src/composer.ts";
import type { State } from "../../src/state.ts";
import { composed, drafted, finding, type Id, judged, kept, wants, worded, written } from "./support.ts";
import { checksOf, NOTHING_DETERMINED, slotsOf, world } from "./world.ts";

const MINUTES = [
  "The Harbor Board met on May 2, 2026.",
  "It met again on June 3, 2026.",
  "The meeting of May 2 was in the hall.",
].join("\n\n");
/** Has a member hold a meeting of a body that a paragraph of a document states with its day. */
async function meetingIn(w: World, document: string, para: number, about: string, on: string): Promise<Id<string>> {
  const passage = { document, extent: paragraph(para) };
  const when = { value: on, precision: "day", zone: "America/Los_Angeles" };
  const { id } = await w.done("ann", holdEventFound, {
    ...{ kind: "meeting", status: "scheduled", passage, directness: "direct" },
    date: { passage, kind: "meeting", value: when, method: "read" },
    ...{ where: null, concerns: [about], within: null },
  } as never);
  return id;
}
const boardOf = async (w: World) =>
  (await w.done("ann", createEntity, { kind: "office", label: "Harbor Board", aliases: [] })).entity;
/** The part of a draft that leaves these events out, as a draft has it once it is read. */
const leaving = (...events: readonly Id<string>[]) => ({
  timeline_out: events.map((event) => ({ key: `out ${event}`, event })),
});
/** What the owner is told of each event: whether it bears on a claim, and where it stands. */
async function told(w: World, of: C.CaseComposed) {
  const events = (await judged(w, of)).notices.flatMap((one) => (one.notice === "timeline_events" ? one.events : []));
  return events.map(({ event, bears, stands }) => [event, bears, stands]);
}
const wholeOf = (made: C.CaseComposed) => made.document ?? assert.fail(wants(made).join(", "));
const namedIn = (made: C.CaseComposed): LeftOutOfCase["events"] => wholeOf(made).leftOut?.events ?? [];

export const Cases = casesObject({
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  // canon:1xppq4 — Case
  // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
  "an event left out that bears on a claim is named as left out, and of one that bears on none the case says nothing":
    async (state, env) => {
      const w = world(state, env);
      const board = await boardOf(w);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const first = await meetingIn(w, document, 0, board, "2026-05-02");
      const second = await meetingIn(w, document, 1, board, "2026-06-03");
      const question = await finding(w, [{ document, place: paragraph(0) }], { about: [{ entity: board }] as never });
      const draft = await drafted(w, [question], [document]);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const cites: readonly DraftCite[] = [
        { to: "timeline", occurrence: first },
        { to: "finding", question: question as Id<"INQ"> } as DraftCite,
      ];
      const account = [{ text: "The lease was approved without a vote.", cites, as: "fact", framedBy: null }];
      const compose = async (words: Readonly<Record<string, unknown>>) => {
        await w.pass(SECOND);
        return composed(w, draft, { as }, "ann", { ...worded(question), account, ...words });
      };
      const cited = (made: C.CaseComposed) => wholeOf(made).account[0]?.cites.map(({ to }) => to);

      // Before they choose, its owners see which bears on a claim: the finding cites the place that dates the first.
      const all = await compose({});
      assert.deepEqual(await told(w, all), [
        [first, true, "in"],
        [second, false, "in"],
      ]);
      assert.deepEqual([wholeOf(all).leftOut, cited(all)], [undefined, ["timeline", "finding"]]);
      const [item] = wholeOf(all).timeline.theyDid;
      assert.equal(item?.what, "A meeting, concerning Harbor Board.");

      const without = await compose(leaving(second, first));
      assert.deepEqual([wholeOf(without).timeline.theyDid, namedIn(without)], [[], [item]]);
      assert.deepEqual(await told(w, without), [
        [first, true, "named"],
        [second, false, "out"],
      ]);
      // A sentence that cites it cites it no more.
      assert.deepEqual(cited(without), ["finding"]);

      // What was left out is kept with the case prepared, by which it is judged whatever its draft says since; no day is.
      const of = kept(without);
      const { eventsOut } = of.pins as unknown as { readonly eventsOut: readonly string[] };
      assert.deepEqual(eventsOut, [second, first]);
      assert.ok(!JSON.stringify(of.pins).includes("2026-05-02"));
      await w.pass(SECOND);
      const { faults } = await judged(w, of);
      assert.deepEqual(
        faults.filter(({ check }) => check.startsWith("left_out")),
        [],
      );
      assert.ok(!C.whatMoved(checksOf(w), of, null).causes.includes("left_out_changed"));

      // Nothing the case says of it has a word of a name that its owners keep inside.
      const people = [
        {
          ...{ key: "a", name: "Ann Harbor", basis: "act", beside: null },
          ...{ cites: [{ to: "finding", question }], told: { is: "by_title", title: "the clerk" } },
        },
      ];
      const inside = namedIn(await compose({ ...leaving(first), people }));
      assert.deepEqual(inside, [{ ...item, what: "A meeting." }]);
    },

  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  "an event told in the words of another that stays isn't named, and one that is the act of a determination bears on a claim":
    async (state, env) => {
      const w = world(state, env);
      const board = await boardOf(w);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const first = await meetingIn(w, document, 0, board, "2026-05-02");
      const alike = await meetingIn(w, document, 2, board, "2026-05-02");
      const second = await meetingIn(w, document, 1, board, "2026-06-03");
      const question = await finding(w, [{ document, place: paragraph(0) }], { about: [{ entity: board }] as never });
      const draft = await drafted(w, [question], [document]);
      const compose = (...events: readonly Id<string>[]) => composed(w, draft, {}, "ann", leaving(...events));
      const standing = async (made: C.CaseComposed) =>
        new Map((await told(w, made)).map(([id, ...rest]) => [id, rest]));

      const one = await compose(first);
      assert.deepEqual((await standing(one)).get(first), [true, "alike"]);
      assert.deepEqual(namedIn(one), []);
      const both = await compose(first, alike);
      const its = await standing(both);
      assert.deepEqual(
        [its.get(first), its.get(alike)],
        [
          [true, "named"],
          [false, "out"],
        ],
      );
      assert.equal(namedIn(both).length, 1);

      const determination = "DETR-2026-aaaaaaaaaaaaaaaa" as Id<string>;
      const acts = [{ determination, event: second, from: [], numbered: [], zone: null, fits: null }];
      slotsOf(w).determined = { ...NOTHING_DETERMINED, acts };
      assert.deepEqual((await standing(await compose(second))).get(second), [true, "named"]);

      // Where what was determined can't be told, a copy for review names those alone that are known to bear on one.
      slotsOf(w).determined = null;
      const untold = await compose(first, alike, second);
      assert.deepEqual(untold.evidence.facts.leftOut?.events, namedIn(both));
      assert.deepEqual([untold.document, (await standing(untold)).get(second)], [null, [true, "named"]]);
      slotsOf(w).determined = NOTHING_DETERMINED;

      // One merged into another since goes by the id under which the draft holds it, so that it can be put back.
      await w.done("ann", mergeEvents, { keep: first, absorb: alike, reason: "They are one meeting." });
      const merged = await standing(await compose(alike));
      assert.deepEqual([merged.get(alike), merged.has(first)], [[true, "named"], false]);
    },

  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  "a copy for review says nothing of an event left out that only a paper nobody looked through dates": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const board = await boardOf(w);
    const { document } = await bring(w, MINUTES);
    const first = await meetingIn(w, document, 0, board, "2026-05-02");
    const question = await finding(w, [{ document, place: paragraph(0) }], { about: [{ entity: board }] as never });
    const draft = await drafted(w, [question], []);
    const composer = composerOf(checksOf(w) as unknown as State);
    await written(w, draft, { timeline_out: [{ event: first }] });
    const made = await composed(w, draft);
    assert.equal(made.evidence.facts.leftOut?.events.length, 1);
    const { evidence } = value(await composer.compose(await w.as("ann"), made.asked.draft));
    assert.equal(evidence.facts.leftOut, undefined);
  },
});
