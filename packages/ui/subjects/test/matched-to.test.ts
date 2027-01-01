// What the page of a due date calls the event that a member matched to it: what met it, or what it is matched to where
// nothing met it yet.
import assert from "node:assert/strict";
import test from "node:test";
import type { Match, Occurrence, OccurrenceKey } from "@civicsmith/substrate-obligations";
import type { EventId } from "@civicsmith/substrate-time";
import { keysIn } from "@civicsmith/ui-shell";
import { metBy } from "../src/due-met.ts";

const day = (value: string) => ({ value, precision: "day", zone: "America/Halifax" }) as const;
const MATCH: Match = {
  ...{ occurrence: "OCC-1" as OccurrenceKey, version: 1, event: "EVT-1" as EventId, exception: null, payment: null },
  ...{ reason: "The minutes say so.", by: "ana" as Match["by"], at: "2026-02-10T16:00:00Z" as Match["at"] },
};
type Told = Pick<Occurrence, "state" | "reason" | "met" | "match" | "evidence">;
const FIGURE: Told["evidence"][number] = {
  ...{ source: "analysis", calculation: "CALC-1" as Told["evidence"][number]["calculation"], when: day("2026-02-20") },
  ...{ grade: { scale: "capture", letter: "B" }, current: true, meets: true },
};
const keysOf = (told: Partial<Told>) =>
  keysIn(
    metBy({ state: "pending", reason: null, met: null, match: MATCH, evidence: [], ...told }) ?? assert.fail("nothing"),
  )
    .filter((key) => /matched-to|met-by$|worked-out|met-by-calculation/.test(key))
    .sort();

// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
test("what a duty was matched to is called what met it only where it did", () => {
  const [to, by, out] = ["screen.due-date.matched-to", "screen.due-date.met-by", "screen.due-date.worked-out"];
  const calculation = "screen.due-date.met-by-calculation";
  assert.deepEqual(keysOf({}), [to]);
  assert.deepEqual(keysOf({ state: "undetermined", reason: "match_unsure" }), [to]);
  assert.deepEqual(keysOf({ state: "met", met: day("2026-02-20") }), [by]);
  assert.deepEqual(keysOf({ state: "discharged", match: { ...MATCH, event: null, exception: 0 } }), [by]);
  // Beside a match to something still to come, a calculation that meets the duty is what met it.
  assert.deepEqual(keysOf({ state: "met", met: day("2026-02-20"), evidence: [FIGURE] }), [to, by, calculation].sort());
  // One that measures days that aren't over is told beside a duty that stands, and doesn't say that it was met; nor is it
  // called one that doesn't say whether it is enough.
  const [soFar, unjudged] = ["screen.due-date.worked-out-so-far", "screen.due-date.worked-out-unjudged"];
  assert.deepEqual(keysOf({ evidence: [FIGURE] }), [to, out, soFar]);
  assert.deepEqual(keysOf({ match: null, evidence: [FIGURE] }), [out, soFar]);
  assert.deepEqual(keysOf({ match: null, evidence: [{ ...FIGURE, meets: null }] }), [out, unjudged]);
  // Once the event was withdrawn the member sees the match to take back, and what else was worked out.
  const withdrawn = {
    state: "undetermined",
    reason: "event_withdrawn",
    evidence: [{ ...FIGURE, meets: null }],
  } as const;
  assert.deepEqual(keysOf(withdrawn), [to, out, unjudged]);
});
