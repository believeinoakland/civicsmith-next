// The page of one time a duty falls due leads to the order that the duty rests on and to the case that the duty arises in.
// Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading } from "@civicsmith/ui-shell";
import { dueDate } from "../src/due-date.ts";
import { type Names, proceedingAt, standardAt } from "../src/parts.ts";
import { shown } from "./shown.ts";

const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const DAY = { value: "2026-03-01", precision: "day", zone: "America/Los_Angeles" };
const NAMES: Names = {
  entity: (id) => ({ label: `Named ${id}`, kind: id === "ENT-5" ? "proceeding" : "institution" }),
  document: () => "unseen",
  event: () => "unseen",
};
const NONE = { occurrences: [], undated: [], outside: [], notOwed: [], unread: [], removed: [] };
const ORDER = { kind: "court", norm: "NORM-3", path: null };

/** The page of the one time that a duty falls due, by what the duty rests on and where it arises. */
function page(source: object, matter: object | null) {
  const given = {
    ...{ id: "DUT-1", passagesRemoved: [], withdrawn: null, versions: [{ version: 1 }] },
    fields: {
      ...{ modality: "duty", obligor: "ENT-2", performance: { act: "Answer it" }, matter, reported: [], source },
      trigger: { kind: "date", date: DAY },
      due: { basis: "rule", statedBy: "law", norm: null, date: null },
    },
    adoption: { by: "ana", at: "2026-10-05T10:00:00.000Z", clause: "paragraph 4", inText: true },
  };
  const time = {
    ...{ key: "OCC-1", triggerRemoved: [], matchRemoved: [], state: "pending", reason: null },
    ...{ met: null, match: null, evidence: [] },
    trigger: { kind: "event", ref: "EVT-1", when: DAY, label: null },
    due: { due: DAY, basisKind: "rule", lawSet: true, statedBy: "law", trace: {} },
    derivation: { sourceInForce: { source: "practice", heldAs: "practice" }, level: "meaning" },
  };
  const draw = (view: Parameters<typeof dueDate.draw>[0]) =>
    dueDate.draw({ ...view, address: { ...view.address, within: "OCC-1" } });
  const norm = { norm: { norm: { id: "NORM-3", citation: "Order of 1 March 2026" } } };
  return shown({ memory: dueDate.memory, draw }, "DUT-1", {
    facts: yes({ items: [], next: null, removed: [], read: { sources: 1, refused: [] } }),
    duty: yes({ given, names: NAMES }),
    beside: yes({ given, more: { ahead: yes({ ahead: NONE }), norm: yes(norm) } }),
    occurrences: yes({ ...NONE, occurrences: [time] }),
  });
}

// canon:9080e6 — The member sees the due date's basis
test("the page of a due date leads to the order it comes from and to its case, and names a case only where there is one", () => {
  const ways = ({ says, text }: ReturnType<typeof page>) => [
    text.includes(`"${standardAt("NORM-3")}"`),
    text.includes(`"${proceedingAt("ENT-5")}"`),
    says("screen.due-date.case"),
  ];
  const ordered = page(ORDER, { proceeding: "ENT-5" });
  assert.deepEqual(ways(ordered), [true, true, 1]);
  assert.ok(ordered.text.includes("Order of 1 March 2026") && ordered.text.includes("Named ENT-5"));
  assert.deepEqual(ways(page(ORDER, null)), [true, false, 0]);
  const practice = { kind: "practice", statement: "Letters are answered.", cites: [] };
  assert.deepEqual(ways(page(practice, { document: "INFO-1" })), [false, false, 0]);
});
