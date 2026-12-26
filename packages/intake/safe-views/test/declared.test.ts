// What this package declares of its tables, its ops and its limits, held to what its contract says may leave, what a purge
// clears and who may call.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

// canon:0c6kn6 — Purge
// canon:3yfz11 — A safe view and a safe copy are never captures, and cases cite the original only
test("no row leaves with a team's copy, and a purge of a document takes its views", () => {
  const { tables } = contract.SAFE_VIEWS_PACKAGE;
  assert.deepEqual(
    tables.map(({ name, exportClass, bundleColumn }) => [String(name), exportClass, bundleColumn]),
    [
      ["view", "never", "document"],
      ["derived_file", "never", null],
    ],
  );
  assert.deepEqual(contract.SAFE_VIEWS_READINGS.tables, {});
});

// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
test("no machine calls anything, and having a view made carries no rung, on the ground of machinery", () => {
  const { safeView, waitingView, askSafeView, askWaitingView } = contract;
  for (const op of [safeView, waitingView, askSafeView, askWaitingView])
    assert.deepEqual(describeOp(op as never).classes, ["interface"]);
  for (const op of [askSafeView, askWaitingView]) {
    const { weight } = describeOp(op as never);
    assert.equal(weight?.rung === null && weight.ground, "machinery");
  }
});

// canon:cvskqv — The safe view shows up to 500 pages, and says so when a document has more
test("a view shows at most 500 pages", () => {
  assert.equal(contract.VIEW_LIMITS.pages, 500);
});
