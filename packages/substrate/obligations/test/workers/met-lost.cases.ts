// A duty was met by an event, or paid at one, that Bo withdrew as recorded by mistake, and that somebody else reads by a
// paper that he can't see. Another event, which he reads, is joined into it: the duty reads to him as it did before.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { attest, bringEventBack, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type MeasuredEvidence, matchOccurrence, type Occurrence, occurrencesOf, standsOn } from "../../contract.ts";
import {
  act,
  at,
  day,
  declared,
  entity,
  event,
  fields,
  heldFact,
  looked,
  norm,
  PROJECT_A,
  payment,
  refusedWith,
  type World,
  world,
  wrote,
  ZONE,
} from "./support.ts";

/** A month after the duties here are due, on 20 February 2026. */
const AFTER = "2026-03-20T12:00:00Z";
const due = { basis: "window", date: day("2026-02-20") };
const reason = "I read the wrong line.";

/** The one occurrence of a duty, as Bo or another reads it. */
async function read(w: World, obligation: string, ctx = w.ctx.bo, asOf = AFTER): Promise<Occurrence> {
  const asked = { obligation, asOf, from: "2025-06-01", to: "2027-06-01" };
  const [one = assert.fail("it has no occurrence")] = (await looked(w, occurrencesOf, asked, ctx)).occurrences;
  return one;
}
const stands = ({ state, reason }: Occurrence) => [state, reason];
/** What matches the one occurrence of a duty, or takes that back where it is given nothing. */
async function matching(w: World, obligation: string, met: object) {
  const { key } = await read(w, obligation);
  return { obligation, occurrence: key, event: null, exception: null, payment: null, reason: "It was filed.", ...met };
}
/** An event that Ada reads by a paper of the project besides, and another of a few days before. */
async function two(w: World, kind: string, concerns: readonly string[]) {
  const one = (await event(w, kind, "2026-02-16", concerns)).id;
  const attestation = { datedFact: await heldFact(w, "2026-02-16", PROJECT_A), passage: null };
  await wrote(w, attest, { event: one, attestation }, w.ctx.ada);
  return { one, other: (await event(w, kind, "2026-02-10", concerns)).id };
}
/** Bo withdraws the one; and a day later the other is joined into it. */
async function withdrawnThenJoined(w: World, { one, other }: { readonly one: string; readonly other: string }) {
  at(w, "2026-02-18T12:00:00Z");
  await wrote(w, withdrawEvent, { event: one, reason }, w.ctx.bo);
  return async () => {
    at(w, "2026-02-19T12:00:00Z");
    await wrote(w, mergeEvents, { keep: one, absorb: other, reason: "They are one." }, w.ctx.ada);
    at(w, "2026-02-19T13:00:00Z");
  };
}

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a duty met by an event that was withdrawn for somebody isn't overdue to them once another is joined into that, and names neither":
    async (s) => {
      const w = await world(s);
      const { bo, ada } = w.ctx;
      at(w, "2026-02-17T12:00:00Z");
      const clerk = await entity(w);
      const obligation = await declared(w, fields(clerk, await norm(w), { due }));
      const events = await two(w, "filing", [clerk]);
      await wrote(w, matchOccurrence, await matching(w, obligation, { event: events.one }));
      const joined = await withdrawnThenJoined(w, events);
      const before = await read(w, obligation);
      assert.deepEqual([stands(before), before.match?.event], [["undetermined", "event_withdrawn"], events.one]);

      await joined();
      const after = await read(w, obligation);
      assert.deepEqual([stands(after), after.match], [["undetermined", "event_withdrawn"], null]);
      assert.ok(!Object.values(events).some((id) => JSON.stringify(after).includes(id)));
      assert.deepEqual(stands(await read(w, obligation, ada)), ["met", null]);
      refusedWith(await act(w, matchOccurrence, await matching(w, obligation, {}), bo), "nothing_matched");

      await wrote(w, bringEventBack, { event: events.one }, bo);
      assert.deepEqual(stands(await read(w, obligation)), ["met", null]);
    },

  // canon:rqr2w3 — A pay obligation cites money facts, and its discharge is recorded
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a payment at an event that was withdrawn for somebody isn't told as late to them once another is joined into that":
    async (s) => {
      const w = await world(s);
      at(w, "2026-02-17T12:00:00Z");
      const [clerk, vendor] = [await entity(w), await entity(w, "institution", "Harbour Waste Co.")];
      const events = await two(w, "communication", [clerk]);
      const fact = await payment(w, clerk, vendor, "$1,000.00", [events.one]);
      const performance = { act: "pay the hauler", moneyFacts: [fact], reaches: [] };
      const obligation = await declared(w, fields(clerk, await norm(w), { performance, due }));
      await wrote(w, matchOccurrence, await matching(w, obligation, { payment: [fact] }));
      const joined = await withdrawnThenJoined(w, events);
      assert.deepEqual(stands(await read(w, obligation)), ["undetermined", "event_withdrawn"]);
      await joined();
      assert.deepEqual(stands(await read(w, obligation)), ["undetermined", "event_withdrawn"]);
    },

  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a duty whose calculation goes by an event that was withdrawn for somebody names that event to them no more once another is joined into it, and is told to who sees it alone, due or not":
    async (s) => {
      const w = await world(s);
      const { bo } = w.ctx;
      at(w, "2026-02-17T12:00:00Z");
      const clerk = await entity(w);
      const obligation = await declared(w, fields(clerk, await norm(w), { due }));
      const events = await two(w, "filing", [clerk]);
      const joined = await withdrawnThenJoined(w, events);
      const measured: MeasuredEvidence = {
        calculation: "CALC-2026-0001" as Id<string>,
        when: { value: "2026-02-16", precision: "day", zone: ZONE },
        grade: { scale: "capture", letter: "B" },
        current: true,
        meets: null,
        withdrawn: [events.one],
      };
      const { key } = await read(w, obligation);
      w.fakes.evidence = new Map([[key, [measured]]]);
      const says = (one: Occurrence) => [
        ...stands(one),
        one.evidence.map(({ calculation, withdrawn }) => [calculation, withdrawn]),
      ];
      const on = (occurrence: Occurrence) => {
        const days = { earliest: "2026-02-16", latest: "2026-02-16" };
        const ids: readonly string[] = standsOn(w.obligations, bo, { obligation, days, occurrence }).on;
        return [measured.calculation, events.one].map((id) => ids.includes(id));
      };
      const before = await read(w, obligation);
      const told = [[measured.calculation, [events.one]]];
      assert.deepEqual(
        [says(before), on(before)],
        [
          ["undetermined", "event_withdrawn", told],
          [true, true],
        ],
      );

      await joined();
      const after = await read(w, obligation);
      const untold = [[measured.calculation, undefined]];
      assert.deepEqual(
        [says(after), on(after)],
        [
          ["undetermined", "event_withdrawn", untold],
          [true, true],
        ],
      );

      w.fakes.evidence = new Map([[key, [{ ...measured, withheld: true }]]]);
      const early = await read(w, obligation, bo, "2026-02-19T14:00:00Z");
      assert.deepEqual(
        [says(early), on(early)],
        [
          ["pending", null, []],
          [false, true],
        ],
      );
    },
});
