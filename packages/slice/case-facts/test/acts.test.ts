// What an act is called, by what is told of it alone.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { ActNamed, ThingNamed } from "@civicsmith/found-rule-questions";
import { actCalled, thingsUnnamed } from "../contract.ts";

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
    ...{ ...bare, days: on, parties: [acme], concerned: [harbour] },
    within: { kind: "meeting", days: on, rows: [] },
  };
  const known =
    "An award of 2041-05-03 to Acme Paving, concerning Harbour resurfacing (number 2041-17), at a meeting of";
  assert.equal(actCalled(all), `${known} the same day`);
  // One that is only a part of a number in the name is another number, and is told.
  const other: ActNamed = { ...bare, days: on, concerned: [{ name: "Contract 2041-17", numbers: no("41-17") }] };
  assert.equal(actCalled(other), "An award of 2041-05-03, concerning Contract 2041-17 (number 41-17)");
  const within = (name: string, value: string) =>
    actCalled({ ...bare, days: on, concerned: [{ name, numbers: no(value) }] });
  assert.match(within("Ordinance 13.04", "13"), /Ordinance 13\.04 \(number 13\)$/u);
  assert.match(within("Contract 1:41-203", "41-203"), /Contract 1:41-203 \(number 41-203\)$/u);
  assert.match(within("Contract 2041-17, 2nd phase", "2041-17"), /2nd phase$/u);
  assert.equal(
    actCalled({ ...all, within: { kind: "meeting", days: day("2041-05-02"), rows: [] } }),
    `${known} 2041-05-02`,
  );
  const vote: ActNamed = {
    ...{ ...bare, kind: "vote", days: on, concerned: [harbour, pier], parties: [{ name: null, numbers: [] }] },
    rows: [{ scheme: "legistar", value: "41-203" }],
  };
  assert.equal(
    actCalled(vote),
    "A vote of 2041-05-03 with a person, concerning Harbour resurfacing (number 2041-17) and Contract 2041-18, entered as 41-203 in legistar",
  );
  assert.equal(actCalled({ ...bare, days: on }), "An award of 2041-05-03 (what it concerned isn't given here)");
  assert.equal(
    actCalled({ ...bare, kind: null }),
    "An act (its kind, its day and what it concerned aren't given here)",
  );
  // A meeting is told by none of these.
  assert.equal(actCalled({ ...bare, kind: "meeting", days: on }), "A meeting of 2041-05-03");
  const many = { ...bare, days: on, concerned: [harbour, pier, pier, acme, { name: null, numbers: [] }] };
  assert.match(actCalled(many), /Contract 2041-18 and 2 more$/u);
  assert.deepEqual([thingsUnnamed(many), thingsUnnamed(all)], [["Acme Paving", "a person"], []]);
});

// canon:exh7c2 — Every world date-time is held with its precision and its zone
test("whole months and years are written as such, since a paper that gives a month gives no day", () => {
  for (const [first, last, of] of [
    ["2024-02-01", "2024-02-29", "2024-02"],
    ["2026-02-01", "2026-02-27", "2026-02-01 to 2026-02-27"],
    ["2026-03-01", "2026-04-30", "2026-03 to 2026-04"],
    ["2026-01-01", "2026-12-31", "2026"],
    ["2026-01-01", "2026-03-31", "2026-01 to 2026-03"],
    ["2026-03-10", "2026-03-11", "2026-03-10 to 2026-03-11"],
  ] as const)
    assert.equal(actCalled({ ...bare, kind: "meeting", days: { first, last } }), `A meeting of ${of}`);
});
