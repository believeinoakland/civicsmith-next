// What stands beside the day of a duty counted from an event whose paper wasn't found to give its day, and beside each
// time under the orders of a proceeding: why it can't be told how it stands, and what is doubtful of its day and of what
// it rests on. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading } from "@civicsmith/ui-shell";
import { dueDate } from "../src/due-date.ts";
import type { Names } from "../src/parts.ts";
import { proceeding } from "../src/proceeding.ts";
import { shown } from "./shown.ts";

const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const DAY = { value: "2026-03-01", precision: "day", zone: "America/Los_Angeles" };
const NAMES: Names = {
  entity: () => ({ label: "Superior Court", kind: "institution" }),
  document: () => "unseen",
  event: () => "unseen",
};
const PRACTICE = { source: "practice", heldAs: "practice" };
const UNTOLD = { source: "norm", answer: { answer: "undetermined", reason: { boundNotStated: "end" }, version: null } };
const TIME = {
  ...{ key: "OCC-1", triggerRemoved: [], matchRemoved: [], state: "overdue", reason: null },
  trigger: { kind: "event", ref: "EVT-1", when: DAY, label: null },
  due: { due: DAY, basisKind: "rule", lawSet: true, statedBy: "law", trace: {} },
};
const WHY = { state: "undetermined", reason: "due_day_not_found" };
const SAID = [
  ...["obligations.due_day_not_found", "screen.subject.day-not-found", "screen.subject.day-untold"],
  "screen.due-date.day-not-found",
];

/** A proceeding with one duty under its orders, which falls due once. */
const ordered = (time: object, more: object = {}) =>
  shown(proceeding, "ENT-5", {
    entity: yes({
      id: "ENT-5",
      kind: "proceeding",
      label: "Tenants v. City",
      aliases: [],
      identifiers: [],
      removed: [],
    }),
    read: yes({
      given: {
        facet: {
          ...{ proceeding: "ENT-5", forum: "ENT-9", number: "RG26-114502", kind: "writ", description: "the rent case" },
          ...{ caption: null, placeUndetermined: [], removed: [] },
        },
        parties: { parties: [], undetermined: [], truncated: false, removed: [] },
        judgments: [],
      },
      names: NAMES,
    }),
    orders: yes({
      given: {
        obligations: [
          {
            ...{ obligation: "DUT-1", obligor: "ENT-2", modality: "duty", unread: [], ...more },
            occurrences: [{ ...TIME, sourceInForce: PRACTICE, ...time }],
          },
        ],
      },
      more: {},
    }),
  });

// canon:8ghvb1 — Undetermined is a first-class answer
test("under a proceeding's orders each time says why it is undetermined and what is doubtful of its day, once", () => {
  const told = (time: object, more: object = {}) => SAID.map((key) => ordered(time, more).says(key));
  assert.deepEqual(told({}, { dueInText: null }), [0, 0, 1, 0]);
  assert.deepEqual(told({ ...WHY, isDueUnfound: true }, { dueInText: false }), [1, 0, 0, 0]);
  assert.deepEqual(told({ state: "pending", isDueUnfound: true }, { dueInText: false }), [0, 1, 0, 0]);
  // The day of an event and the one that the duty states are two.
  assert.deepEqual(told({ ...WHY, isDueUnfound: true }, { dueInText: null }), [1, 0, 1, 0]);
  assert.deepEqual([told({}), told({}, { dueInText: true })], [Array(4).fill(0), Array(4).fill(0)]);
  // Counted from an event, before its day too.
  assert.deepEqual(told({ state: "pending", isDueUnfound: true }), [0, 0, 0, 1]);
  assert.deepEqual(told({ ...WHY, isDueUnfound: true }), [1, 0, 0, 0]);
  // Where no day is told, nothing is said of it.
  const due = { nothingOwed: "event_canceled", basisKind: "rule", lawSet: true };
  assert.deepEqual(told({ due, state: "discharged" }, { dueInText: false }), [0, 0, 0, 0]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:tnxf4b — The removal of cited material is never silent
test("a late time under an order not known to have been in force says so, and tells what went of that answer", () => {
  const FORCE = ["screen.due-date.force-beside", "screen.standard.end-untold"];
  const told = (time: object) => FORCE.map((key) => ordered({ sourceInForce: UNTOLD, ...time }).says(key));
  assert.deepEqual(
    [told({}), told({ state: "met_late" }), told({ state: "pending" })],
    [
      [1, 1],
      [1, 1],
      [0, 0],
    ],
  );
  const removed = [{ went: "passage", document: "INFO-7", on: "2026-04-02" }];
  const sourceInForce = { ...UNTOLD, answer: { ...UNTOLD.answer, removed } };
  assert.ok(ordered({ sourceInForce }).text.includes("INFO-7") && !ordered({}).text.includes("INFO-7"));
});

// canon:9080e6 — The member sees the due date's basis
// canon:8ghvb1 — Undetermined is a first-class answer
test("a day counted from an event whose paper doesn't give its day is told so on the duty's page, before it comes", () => {
  const given = {
    ...{ id: "DUT-1", passagesRemoved: [], withdrawn: null, versions: [{ version: 1 }] },
    fields: {
      ...{ modality: "duty", obligor: "ENT-2", performance: { act: "Answer it" }, matter: null, reported: [] },
      source: { kind: "practice", statement: "Letters are answered.", cites: [] },
      trigger: { kind: "date", date: DAY },
      due: { basis: "rule", statedBy: "law", norm: null, date: null },
    },
    adoption: { by: "ana", at: "2026-10-05T10:00:00.000Z", clause: "paragraph 4", inText: true },
  };
  const none = { occurrences: [], undated: [], outside: [], notOwed: [], unread: [], removed: [] };
  const page = (within: string | null, time: object) => {
    const draw = (view: Parameters<typeof dueDate.draw>[0]) =>
      dueDate.draw({ ...view, address: { ...view.address, within } });
    const more = { met: null, match: null, evidence: [], derivation: { sourceInForce: PRACTICE, level: "meaning" } };
    const { says } = shown({ memory: dueDate.memory, draw }, "DUT-1", {
      facts: yes({ items: [], next: null, removed: [], read: { sources: 1, refused: [] } }),
      duty: yes({ given, names: NAMES }),
      beside: yes({ given, more: { ahead: yes({ ahead: none }) } }),
      occurrences: yes({ ...none, occurrences: [{ ...TIME, ...more, ...time }] }),
    });
    return says("screen.due-date.day-not-found");
  };
  const pending = { state: "pending", isDueUnfound: true };
  // In the list; and, of the one time, beside how it stands and in the working.
  assert.deepEqual([page(null, pending), page("OCC-1", pending)], [1, 2]);
  assert.deepEqual([page(null, { ...pending, ...WHY }), page("OCC-1", { ...pending, ...WHY })], [0, 0]);
  assert.deepEqual([page(null, {}), page("OCC-1", {})], [0, 0]);
});
