// What each state of a stage does to an instance, and the share at its edges.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { InstanceRead } from "../contract.ts";
import { STAGE, shareRead } from "../src/instances.ts";

// canon:sjvtj7 — Showing that a rule was followed meets the objective as fully as showing it was broken
// canon:7t12ha — A skipped stage is a finding only without an exception document
test("a stage lawfully skipped or owing nothing counts as held, and one that can't be told is no gap", () => {
  assert.deepEqual(STAGE, {
    present: "held",
    skipped_with_exception: "discharged",
    owes_nothing: "discharged",
    not_yet_due: "lacking",
    overdue: "lacking",
    missing: "lacking",
    skipped_without_exception: "lacking",
    undetermined: "untold",
  });
});

// canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
// canon:8ghvb1 — Undetermined is a first-class answer
test("a share is met, unmet or not to be told exactly where its edge lies", () => {
  const of = (meets: number, short: number, undetermined: number, share: number, isCut = false) => {
    const many = (n: number, state: InstanceRead["state"]) => Array.from({ length: n }, () => state);
    const states = [...many(meets, "meets"), ...many(short, "short"), ...many(undetermined, "undetermined")];
    const { state, why } = shareRead(states, share, isCut);
    return [state, why];
  };
  assert.deepEqual(of(2, 1, 0, 66), ["met", null]);
  assert.deepEqual(of(2, 1, 0, 67), ["not_met", null]);
  assert.deepEqual(of(1, 1, 1, 66), ["undetermined", "some_undetermined"]);
  assert.deepEqual(of(1, 1, 1, 67), ["not_met", null]);
  assert.deepEqual(of(1, 1, 1, 33), ["met", null]);
  assert.deepEqual(of(7, 93, 0, 7), ["met", null]);
  assert.deepEqual(of(0, 0, 0, 1), ["not_met", "nothing_matched"]);
  assert.deepEqual(of(3, 0, 0, 100, true), ["undetermined", "cut_short"]);
});
