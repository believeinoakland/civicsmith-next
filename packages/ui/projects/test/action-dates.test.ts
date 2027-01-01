// What the list of a project's actions says of a date that no day can be told of, and of one whose day isn't in its paper.
import assert from "node:assert/strict";
import test from "node:test";
import type { Screen } from "@civicsmith/ui-shell";
import type { DashboardView } from "../src/dashboard-seen.ts";
import { whoseMove } from "../src/project-actions.ts";
import { AT, drawn, yes } from "./drawn.ts";

const SAID = ["screen.actions.no-date", "civil-time.uncovered_list", "screen.actions.day-not-found"];
const DATE = {
  ...{ says: { act: "a-1", words: "Their answer", drafted: null }, removed: [], stands: "undetermined" },
  due: {
    ...{ undetermined: true, code: "calendar_uncovered", basisKind: "rule", lawSet: true },
    why: { code: "uncovered_list", fills: { list: "town", year: "2027" } },
  },
};
/** The project with one action, by the date that comes next on it. */
function listed(next: object | null) {
  const action = {
    ...{ action: "ACT-1", name: { act: "a-2", words: "The lease of the pier", drafted: null }, move: "theirs" },
    ...{ kind: "records_request", label: null, resolution: null, state: "awaiting", withheld: false, at: AT, next },
  };
  const part = { memory: {}, draw: (view: DashboardView) => whoseMove(view) } as unknown as Screen<object, object>;
  const { says } = drawn(part, { subject: "PROJ-1", readings: { actions: yes({ items: [action], next: null }) } });
  return SAID.map(says);
}

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:9egx2d — The Action dashboard
test("a date that can't be reckoned is told as undetermined with why, and none only where there is none", () => {
  assert.deepEqual(listed(null), [true, false, false]);
  assert.deepEqual(listed(DATE), [false, true, false]);
  const day = { value: "2026-12-24", precision: "day", zone: "America/Halifax" };
  const due = { due: day, basisKind: "commitment", lawSet: false, statedBy: "body", trace: {} };
  assert.deepEqual(listed({ ...DATE, due, stands: "pending" }), [false, false, false]);
  assert.deepEqual(listed({ ...DATE, due, stands: "pending", isDueUnfound: true }), [false, false, true]);
});
