// Whose a day is called in the working of one time a duty falls due: nobody's, where the words cited for it, or for the day
// of the event that it is counted from, were found not to give it. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading } from "@civicsmith/ui-shell";
import { dueDate } from "../src/due-date.ts";
import type { Names } from "../src/parts.ts";
import { shown } from "./shown.ts";

const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const DAY = { value: "2026-03-01", precision: "day", zone: "America/Los_Angeles" };
const NAMES: Names = {
  entity: () => ({ label: "The City", kind: "institution" }),
  document: () => "unseen",
  event: () => "unseen",
};
const NONE = { occurrences: [], undated: [], outside: [], notOwed: [], unread: [], removed: [] };
const LAW = { due: DAY, basisKind: "rule", lawSet: true, statedBy: "law", trace: {} };
const SAID = [
  ...["civil-time.law", "screen.subject.day-not-found", "screen.subject.day-untold"],
  "screen.due-date.day-not-found",
];

/** The page of the one time. */
function page(dueInText: boolean | null | undefined, time: object = {}) {
  const given = {
    ...{ id: "DUT-1", passagesRemoved: [], withdrawn: null },
    versions: [{ version: 1, ...(dueInText !== undefined && { dueInText }) }],
    fields: {
      ...{ modality: "duty", obligor: "ENT-2", performance: { act: "Answer it" }, matter: null, reported: [] },
      source: { kind: "practice", statement: "Letters are answered.", cites: [] },
      trigger: { kind: "date", date: DAY },
      due: { basis: "rule", statedBy: "law", norm: null, date: null },
    },
    adoption: { by: "ana", at: "2026-10-05T10:00:00.000Z", clause: "paragraph 4", inText: true },
  };
  const one = {
    ...{ key: "OCC-1", triggerRemoved: [], matchRemoved: [], state: "pending", reason: null },
    ...{ met: null, match: null, evidence: [], due: LAW },
    trigger: { kind: "event", ref: "EVT-1", when: DAY, label: null },
    derivation: { sourceInForce: { source: "practice", heldAs: "practice" }, level: "meaning" },
    ...time,
  };
  const draw = (view: Parameters<typeof dueDate.draw>[0]) =>
    dueDate.draw({ ...view, address: { ...view.address, within: "OCC-1" } });
  return shown({ memory: dueDate.memory, draw }, "DUT-1", {
    facts: yes({ items: [], next: null, removed: [], read: { sources: 1, refused: [] } }),
    duty: yes({ given, names: NAMES }),
    beside: yes({ given, more: { ahead: yes({ ahead: NONE }) } }),
    occurrences: yes({ ...NONE, occurrences: [one] }),
  });
}
/** How often it says whose its day is, and each doubt of it. */
const told = (...given: Parameters<typeof page>) => SAID.map(page(...given).says);
const UNFOUND = { isDueUnfound: true };

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:fgdedr — Only a rule may be called a deadline the law sets
test("a day that wasn't found in the words cited for it is called no law's on the duty's page, and its doubt alone is said", () => {
  assert.deepEqual([told(undefined), told(true)], Array(2).fill([1, 0, 0, 0]));
  // Its own day, where a day is told and where nothing is owed.
  assert.deepEqual(told(false, UNFOUND), [0, 1, 0, 0]);
  const owed = { nothingOwed: "event_canceled", basisKind: "rule", lawSet: true, statedBy: "law" };
  assert.deepEqual(told(false, { due: owed, state: "discharged" }), [0, 1, 0, 0]);
  // The day of the event that it is counted from: beside how it stands, and in the working; or as why it is undetermined.
  assert.deepEqual(told(undefined, UNFOUND), [0, 0, 0, 2]);
  assert.deepEqual(told(undefined, { ...UNFOUND, state: "undetermined", reason: "due_day_not_found" }), [0, 0, 0, 0]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("where it can't be told whether the words give the day, whose it is stays, unless the event's day wasn't found", () => {
  assert.deepEqual(told(null), [1, 0, 1, 0]);
  assert.deepEqual(told(null, UNFOUND), [0, 0, 1, 1]);
});

// canon:9080e6 — The member sees the due date's basis
test("that a day comes before something else, and is no deadline the law sets, is said however its day was found", () => {
  const trace = {
    ...{ precedes: DAY, why: "It comes first.", anchor: DAY, amount: 1, units: "days", count: "calendar" },
    ...{ skipped: [], roll: [], notes: [] },
  };
  const due = { due: DAY, basisKind: "dependency", lawSet: false, trace };
  assert.deepEqual(told(undefined, { due, ...UNFOUND }), [0, 0, 0, 2]);
  for (const found of [{}, UNFOUND])
    assert.equal(page(undefined, { due, ...found }).says("screen.due-date.set-by-dependency"), 1);
});
