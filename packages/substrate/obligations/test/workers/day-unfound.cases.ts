// A duty by an event whose day the passage cited for it was found not to give: it is told so before it is due, and by such
// a day nothing is overdue, nor owed no more.
import assert from "node:assert/strict";
import { attest, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { matchOccurrence, occurrencesOf } from "../../contract.ts";
import {
  at,
  captured,
  day,
  declared,
  entity,
  fields,
  heldFact,
  looked,
  norm,
  page,
  type World,
  world,
  wrote,
} from "./support.ts";

/** An event of a kind concerning somebody, by a paper that is said to give its day. */
const eventOn = async (w: World, kind: string, on: string, about: string) =>
  wrote(w, holdEvent, {
    ...{ kind, status: "scheduled", where: null, concerns: [about], within: null },
    attestation: { datedFact: await heldFact(w, on), passage: null },
  });
/** The one occurrence of a duty as of an instant, by which the clock is set. */
async function occurrenceAsOf(w: World, obligation: string, asOf: string) {
  at(w, asOf);
  const ask = { obligation, asOf, from: "2025-06-01", to: "2027-06-01" };
  const [one = assert.fail("it has no occurrence")] = (await looked(w, occurrencesOf, ask)).occurrences;
  return one;
}

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  "a duty counted from a day that no paper gives says so before it is due, and isn't told as owed no more once its law ended":
    async (s) => {
      const given: { gives: boolean | null } = { gives: false };
      const w = await world(s, { days: async () => given.gives });
      const cites = page(captured(w));
      const bound = (on: string) => ({ stated: true, date: day(on), cites });
      const period = { start: bound("2020-01-01"), end: bound("2026-03-31") };
      const clerk = await entity(w);
      const trigger = { kind: "event", eventKind: "communication", entity: clerk };
      const obligation = await declared(w, fields(clerk, await norm(w, { period }), { trigger }));
      const letter = await eventOn(w, "communication", "2026-03-20", clerk);
      const told = async (asOf: string) => {
        const { isDueUnfound, state, reason, derivation } = await occurrenceAsOf(w, obligation, asOf);
        return [isDueUnfound, state, reason, derivation.sourceEnded?.lastDay];
      };
      assert.deepEqual(await told("2026-03-25T12:00:00Z"), [true, "pending", null, undefined]);
      assert.deepEqual(await told("2026-04-05T12:00:00Z"), [true, "undetermined", "due_day_not_found", undefined]);

      // Another paper may give the same day, and then it is that paper's.
      given.gives = null;
      const attestation = { datedFact: await heldFact(w, "2026-03-20"), passage: null };
      await wrote(w, attest, { event: letter.id, attestation });
      assert.deepEqual(await told("2026-04-05T12:00:00Z"), [undefined, "discharged", null, "2026-03-31"]);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  "what a member says met a duty, on a day still to come that no paper gives, may have been, and nobody is overdue":
    async (s) => {
      const given: { gives: boolean | null } = { gives: null };
      const w = await world(s, { days: async () => given.gives });
      const clerk = await entity(w);
      const due = { basis: "window", date: day("2026-02-20") };
      const obligation = await declared(w, fields(clerk, await norm(w), { due }));
      const asOf = "2026-03-20T12:00:00Z";
      const { key: occurrence } = await occurrenceAsOf(w, obligation, asOf);
      const metOn = async (on: string) => {
        const { id: event } = await eventOn(w, "filing", on, clerk);
        const match = { event, exception: null, payment: null, reason: "It was filed." };
        await wrote(w, matchOccurrence, { obligation, occurrence, ...match });
        const { state, reason } = await occurrenceAsOf(w, obligation, asOf);
        return [state, reason];
      };
      assert.deepEqual(await metOn("2027-02-15"), ["overdue", null], "it is still to come");
      given.gives = false;
      assert.deepEqual(await metOn("2027-02-16"), ["undetermined", "match_unsure"]);
      assert.deepEqual(await metOn("2026-02-16"), ["undetermined", "due_day_not_found"]);
    },
});
