// A case whose published editions were withdrawn, on the project's page and its dashboard.
import assert from "node:assert/strict";
import test from "node:test";
import type { CaseReadiness } from "@civicsmith/slice-projects";
import { keysIn } from "@civicsmith/ui-shell";
import { isWithdrawn, withdrawnOf } from "../src/project-cases.ts";

const one = (editions: number, withdrawn?: readonly number[]) =>
  ({ editions, ...(withdrawn !== undefined && { withdrawn }) }) as CaseReadiness;
const keys = (given: CaseReadiness): readonly string[] => {
  const view = withdrawnOf(given);
  return view === null ? [] : keysIn(view);
};

// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
test("a case is told as withdrawn once each of its editions is, and until then by those that are", () => {
  assert.deepEqual([keys(one(0)), keys(one(2)), isWithdrawn(one(0))], [[], [], false]);
  const some = keys(one(3, [1]));
  assert.ok(some.includes("screen.project.case-withdrawn-some") && some.includes("screen.published.edition"));
  assert.ok(!isWithdrawn(one(3, [1])) && isWithdrawn(one(3, [1, 2, 3])));
  assert.ok(keys(one(3, [1, 2, 3])).includes("screen.project.case-withdrawn"));
});
