// The days that an act is called by, and what moved of a norm's list since a look: both by what they are given alone.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { ActDated } from "@civicsmith/slice-norm-answers";
import { answersStirred } from "../src/answers.ts";
import { daysCalled } from "../src/called.ts";

// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
// canon:exh7c2 — Every world date-time is held with its precision and its zone
test("an act is called by its day in the zone of the outcome, and by none that would be read as the day and isn't", () => {
  const zone = "America/Los_Angeles";
  const called = (value: string | null, dated: ActDated | null = { zone, days: null }, held = zone) => {
    const precision = value?.includes("T") ? "second" : value?.length === 10 ? "day" : "edtf";
    const when = value === null ? null : { value, precision, zone: held };
    const days = daysCalled(when as never, dated);
    return days === null ? null : days.first === days.last ? days.first : `${days.first} to ${days.last}`;
  };
  // An evening in Oakland, in winter and in summer time, is held in UTC as of the next day.
  assert.equal(called("2026-03-04T05:30:00", undefined, "UTC"), "2026-03-03");
  assert.equal(called("2026-07-08T06:30:00", undefined, "UTC"), "2026-07-07");
  assert.equal(called("2026-03-04T05:30:00", null, "UTC"), null);
  // Where another paper gives another day, the outcome goes by both, and so does the name.
  const both = { zone, days: { first: "2026-03-10", last: "2026-03-11" } };
  assert.equal(called("2026-03-11", both), "2026-03-10 to 2026-03-11");
  assert.equal(
    called("2026-03", { zone, days: { first: "2026-03-01", last: "2026-03-31" } }),
    "2026-03-01 to 2026-03-31",
  );
  for (const [given, of] of [
    ["2026-03-10T19:00:00", "2026-03-10"],
    ["2026-03-10", "2026-03-10"],
    ["2026-03", "2026-03-01 to 2026-03-31"],
    ["2026-03-10/2026-03-12", "2026-03-10 to 2026-03-12"],
    ["2026-03-10/..", null],
    ["2026-03-10~", null],
    ["2026-21", null],
    [null, null],
  ] as const)
    assert.equal(called(given), of, String(given));
});

// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("a corrected list stirs whoever looked by the one before it, and tells nobody from whom something is withheld", () => {
  const pin = JSON.stringify({ had: 1, list: { list: "a-list", version: 1 }, unread: [], told: true });
  const read = (version: number, over: object = {}) =>
    ({ had: [{}], answers: [], shows: { by: { list: "a-list", version } }, withheld: false, ...over }) as never;
  assert.deepEqual(answersStirred(read(1), pin), []);
  assert.deepEqual(answersStirred(read(2), pin), ["list_corrected"]);
  assert.deepEqual(answersStirred(read(2, { withheld: true }), pin), []);
  assert.deepEqual(answersStirred(read(2, { shows: { none: "no_list" } }), pin), []);
});
