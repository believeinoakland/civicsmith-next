// What an act is called, and what moved of a norm's list since a look: both by what they are given alone.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { ActNamed, ThingNamed } from "@civicsmith/found-rule-questions";
import type { ActDated } from "@civicsmith/slice-norm-answers";
import { answersStirred } from "../src/answers.ts";
import { actCalled, daysCalled } from "../src/called.ts";

const bare: ActNamed = {
  ...{ kind: "award", days: null, office: { name: "City Council", numbers: [] } },
  ...{ concerned: [], parties: [], within: null, rows: [], settles: true },
};
const day = (on: string) => ({ first: on, last: on });

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
test("an act is called by all that is told of it, and what is missing of the three that tell two apart is said", () => {
  const no = (value: string) => [{ scheme: "test/contract/####-##", value }];
  const acme: ThingNamed = { name: "Acme Paving", numbers: [] };
  const harbour: ThingNamed = { name: "Harbour resurfacing", numbers: no("2041-17") };
  const pier: ThingNamed = { name: "Contract 2041-18", numbers: no("2041-18") };
  const on = day("2041-05-03");
  const all: ActNamed = {
    ...{ ...bare, parties: [acme], concerned: [harbour] },
    within: { kind: "meeting", days: on, rows: [] },
  };
  const known =
    "An award of 2041-05-03 to Acme Paving, concerning Harbour resurfacing (number 2041-17), at a meeting of";
  assert.equal(actCalled(all, on, on, []), `${known} the same day`);
  assert.equal(actCalled(all, on, day("2041-05-02"), []), `${known} 2041-05-02`);
  const vote: ActNamed = {
    ...{ ...bare, kind: "vote", concerned: [harbour, pier], parties: [{ name: null, numbers: [] }] },
    rows: [{ scheme: "legistar", value: "41-203" }],
  };
  assert.equal(
    actCalled(vote, on, null, []),
    "A vote of 2041-05-03 with a person, concerning Harbour resurfacing (number 2041-17) and Contract 2041-18, entered as 41-203 in legistar",
  );
  const lacks = ["concerned", "party", "within"] as const;
  assert.equal(actCalled(bare, on, null, lacks), "An award of 2041-05-03 (what it concerned isn't given here)");
  assert.equal(
    actCalled({ ...bare, kind: null }, null, null, ["kind", "day", ...lacks]),
    "An act (its kind, its day and what it concerned aren't given here)",
  );
});

// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
// canon:exh7c2 — Every world date-time is held with its precision and its zone
test("an act is called by its day in the zone of the outcome, and by none that would be read as the day and isn't", () => {
  const zone = "America/Los_Angeles";
  const called = (value: string | null, dated: ActDated | null = { zone, days: null }, held = zone) => {
    const precision = value?.includes("T") ? "second" : value?.length === 10 ? "day" : "edtf";
    const when = value === null ? null : { value, precision, zone: held };
    return actCalled({ ...bare, kind: "signing" }, daysCalled(when as never, dated), null, []);
  };
  // An evening in Oakland, in winter and in summer time, is held in UTC as of the next day.
  assert.equal(called("2026-03-04T05:30:00", undefined, "UTC"), "A signing of 2026-03-03");
  assert.equal(called("2026-07-08T06:30:00", undefined, "UTC"), "A signing of 2026-07-07");
  assert.equal(called("2026-03-04T05:30:00", null, "UTC"), "A signing");
  // Where another paper gives another day, the outcome goes by both, and so does the name.
  const both = { zone, days: { first: "2026-03-10", last: "2026-03-11" } };
  assert.equal(called("2026-03-11", both), "A signing of 2026-03-10 to 2026-03-11");
  assert.equal(called("2026-03", { zone, days: { first: "2026-03-01", last: "2026-03-31" } }), "A signing of 2026-03");
  for (const [given, of] of [
    ["2026-03-10T19:00:00", " of 2026-03-10"],
    ["2026-03-10", " of 2026-03-10"],
    ["2026-03", " of 2026-03"],
    ["2026-03-10/2026-03-12", " of 2026-03-10 to 2026-03-12"],
    ["2026-03-10/..", ""],
    ["2026-03-10~", ""],
    ["2026-21", ""],
    [null, ""],
  ] as const)
    assert.equal(called(given), `A signing${of}`, String(given));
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
