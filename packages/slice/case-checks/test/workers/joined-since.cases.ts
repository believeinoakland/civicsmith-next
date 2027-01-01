// What a case makes of an event's id that was kept before the event was joined to another, and after the two are parted:
// one that its owners left out, one that a sentence cites, and one in the name of what an owner acknowledged.
import assert from "node:assert/strict";
import { sql } from "@civicsmith/kernel-store";
import type { DraftCite } from "@civicsmith/slice-case-drafts";
import { drawCaseId } from "@civicsmith/slice-publication";
import { draftFor } from "@civicsmith/slice-review-copies";
import { createEntity } from "@civicsmith/substrate-entities";
import { holdEventFound, mergeEvents, partEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { reviewCopiesOf } from "@civicsmith/world-drafts";
import * as C from "../../contract.ts";
import { keyBefore, keyNow } from "../../src/event-keys.ts";
import { acknowledgedAct } from "../../src/standing.ts";
import { keptUnder, runIn, type State } from "../../src/state.ts";
import { ACKNOWLEDGED, ACKNOWLEDGED_SALT } from "../../src/tables.ts";
import { lookedAt } from "./judged-act.ts";
import { conflicts, saysIt } from "./rules-by.ts";
import { composed, drafted, finding, type Id, judged, kept, pause, wants, worded, written } from "./support.ts";
import { checksOf, world } from "./world.ts";

const MINUTES = "The Harbor Board met on May 2, 2026.\n\nThe meeting of May 2 was in the hall.";
const ON = { value: "2026-05-02", precision: "day", zone: "America/Los_Angeles" };
/** A meeting of a body on that day, as a paragraph of a document states it. */
async function meetingIn(w: World, document: string, para: number, about: string): Promise<Id<string>> {
  const passage = { document, extent: paragraph(para) };
  const { id } = await w.done("ann", holdEventFound, {
    ...{ kind: "meeting", status: "scheduled", passage, directness: "direct" },
    date: { passage, kind: "meeting", value: ON, method: "read" },
    ...{ where: null, concerns: [about], within: null },
  } as never);
  return id;
}
/** A body, a page with its meeting, and a draft whose finding rests on that page. */
async function begun(w: World) {
  checksOf(w);
  const { entity: board } = await w.done("ann", createEntity, { kind: "office", label: "Harbor Board", aliases: [] });
  const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
  const first = await meetingIn(w, document, 0, board);
  const question = await finding(w, [{ document, place: paragraph(0) }], { about: [{ entity: board }] as never });
  const draft = await drafted(w, [question], [document]);
  const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
  const compose = async (who: Who = "ann", words: object = {}) => {
    await pause();
    await w.pass(SECOND);
    return composed(w, draft, { as }, who, { ...worded(question), ...words });
  };
  return { board, document, first, question, draft, compose };
}
const joined = async (w: World, keep: string, absorb: string) => {
  await w.pass(SECOND);
  await w.done("ann", mergeEvents, { keep, absorb, reason: "They are one meeting." });
  await w.settle();
};
/** What an owner is told of each event, by its id: where it stands, and by which ids more it is left out. */
async function told(w: World, made: C.CaseComposed, who: Who = "ann") {
  const { notices } = await judged(w, made, who);
  const events = notices.flatMap((one) => (one.notice === "timeline_events" ? one.events : []));
  return Object.fromEntries(
    events.map(({ event, stands, also }) => [event, also === undefined ? [stands] : [stands, also]]),
  );
}
const namedIn = ({ evidence }: C.CaseComposed): readonly object[] => evidence.facts.leftOut?.events ?? [];
/** The events that a draft leaves out, as somebody reads them. */
const outOf = async (w: World, draft: string, who: Who = "ann") =>
  (value(draftFor(reviewCopiesOf(w), await w.as(who), TIPS, draft)).draft.parts.timeline_out.words ?? []).map(
    ({ event }) => event,
  );

export const Cases = casesObject({
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  "an event left out stays out once it is joined to another, and is the one that its owner meant once the two are parted":
    async (state, env) => {
      const w = world(state, env);
      const { board, document, first, draft, compose } = await begun(w);
      const other = await meetingIn(w, document, 1, board);
      await written(w, draft, { timeline_out: [{ event: first }] });
      const apart = { [first]: ["alike"], [other]: ["in"] };
      assert.deepEqual(await told(w, await compose()), apart);

      await joined(w, other, first);
      const made = await compose();
      assert.deepEqual([await told(w, made), namedIn(made).length], [{ [first]: ["named"] }, 1]);
      assert.deepEqual([made.evidence.facts.timeline?.theyDid, await outOf(w, draft)], [[], [first]]);

      await w.pass(SECOND);
      await w.done("ann", partEvents, { event: first, theirs: [], reason: "They were two." });
      await w.settle();
      const parted = await compose();
      assert.deepEqual([await told(w, parted), await outOf(w, draft)], [apart, [first]]);
      assert.equal(parted.evidence.facts.timeline?.theyDid.length, 1);
    },

  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "two events left out that are one since are left out once, by both ids to who knew both and by one to who knew one, and a sentence that cites both cites one place":
    async (state, env) => {
      const w = world(state, env);
      const { board, document, first, question, draft, compose } = await begun(w);
      const same = await meetingIn(w, document, 1, board);
      const cites: readonly DraftCite[] = [
        { to: "timeline", occurrence: first },
        { to: "timeline", occurrence: same },
        { to: "finding", question: question as Id<"INQ"> } as DraftCite,
      ];
      const account = [{ text: "The lease was approved without a vote.", cites, as: "fact", framedBy: null }];
      const citing = async () => {
        const made = await compose("ann", { account });
        return (made.document ?? assert.fail(wants(made).join(", "))).account[0]?.cites.map(({ to }) => to);
      };
      assert.deepEqual(await citing(), ["timeline", "timeline", "finding"]);
      await joined(w, same, first);
      assert.deepEqual(await citing(), ["timeline", "finding"]);

      const { document: note } = await bring(w, "The Board met on May 2, 2026, as I was told.", { limitedTo: [DUES] });
      const hidden = await meetingIn(w, note, 0, board);
      await written(w, draft, { timeline_out: [{ event: first }, { event: hidden }] });
      const before = await told(w, await compose("bo"), "bo");
      assert.deepEqual(before, { [first]: ["named"] });
      await joined(w, same, hidden);
      const made = await compose();
      assert.deepEqual([await told(w, made), namedIn(made).length], [{ [first]: ["named", [hidden]] }, 1]);
      assert.deepEqual(await told(w, await compose("bo"), "bo"), before);
      assert.deepEqual(await outOf(w, draft, "bo"), [first, { unseen: true }]);
    },

  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  "what an owner acknowledged of an event under a name with a blank stands under the one without, in a case prepared before too":
    async (state, env) => {
      const w = world(state, env);
      const { first, question, draft, compose } = await begun(w);
      await saysIt(w, first, "2026-05-09", DUES);
      const [one] = conflicts(await compose());
      const name = `event|${first}`;
      assert.equal(one?.conflict, name);
      const act = { project: TIPS, draft, shown: String(one?.shown), of: { conflict: name, finding: question } };
      await w.done("ann", C.acknowledgeForCase, act);
      await w.settle();
      const made = await compose();
      assert.deepEqual(conflicts(made), []);

      // As it was kept before: under the name with a blank, and as it stood by that.
      const checks = checksOf(w) as unknown as State;
      const pins = made.pins as unknown as {
        readonly acknowledged: readonly number[];
        readonly findings: readonly { readonly version: string }[];
      };
      const [number = assert.fail("nothing was acknowledged")] = pins.acknowledged;
      const was = `event ${first}`;
      const { stood } = checks.how(TIPS, "conflict", [question, pins.findings[0]?.version, was]);
      checks.transact(null, TIPS, (tx) => {
        const [row] = runIn(tx, sql`SELECT salt FROM ${ACKNOWLEDGED_SALT} WHERE project = ${TIPS} AND act = ${number}`);
        const under = keptUnder(String(row?.salt), { stood });
        runIn(
          tx,
          sql`UPDATE ${ACKNOWLEDGED} SET thing = ${was}, stood = ${under} WHERE project = ${TIPS} AND act = ${number}`,
        );
        return { ok: true, value: true };
      });
      assert.equal(acknowledgedAct(checks, TIPS, number)?.thing, was);
      const again = await compose();
      assert.deepEqual([conflicts(again), (again.pins as unknown as typeof pins).acknowledged], [[], [number]]);

      const now = kept(again);
      const before = { ...now, pins: JSON.parse(JSON.stringify(now.pins).replaceAll(name, was)) as C.CasePins };
      assert.ok(JSON.stringify(before.pins).includes(was));
      assert.deepEqual(lookedAt(w, before), [[], false]);
      const { faults } = await judged(w, before);
      assert.ok(!faults.some(({ check }) => check === "contradiction_undisclosed"));
      // One given anew, under the name as it is now, takes its place.
      await w.done("ann", C.acknowledgeForCase, act);
      await w.settle();
      assert.deepEqual(lookedAt(w, before), [["conflict_moved"], false]);

      const [met, blank] = ["DUT-2026-aaaaaaaaaaaaaaaa|EVT-1", "DUT-2026-aaaaaaaaaaaaaaaa EVT-1"];
      assert.deepEqual([keyBefore(met), keyNow(blank), keyNow(met)], [blank, met, met]);
      for (const other of ["act DETR-1", "STD-1 ENT-1 leg", "DUT-1 OCC-1", "CTD-1"])
        assert.deepEqual([keyBefore(other), keyNow(other)], [null, other]);
    },
});
