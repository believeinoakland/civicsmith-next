// What this package declares of its tables and its ops, held to what its contract says may leave, what a purge clears and
// who may call.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

// canon:0c6kn6 — Purge
// canon:m3nb22 — A count is a disclosure
test("no row leaves with a team's copy, and a purge of a document takes what tools were used for it", () => {
  assert.deepEqual(
    contract.FILE_TOOLS_PACKAGE.tables.map(({ name, exportClass, bundleColumn }) => [
      String(name),
      exportClass,
      bundleColumn,
    ]),
    [
      ["tool", "never", null],
      ["spent", "never", null],
      ["used", "never", "document"],
      ["left_copy", "never", null],
    ],
  );
  assert.deepEqual(contract.FILE_TOOLS_READINGS.tables, {});
});

// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
test("no machine calls anything, and a tool's test alone is said not to come back", () => {
  const { toolCatalog, securityTools, addSecurityTool, testSecurityTool, removeSecurityTool } = contract;
  for (const op of [toolCatalog, securityTools, addSecurityTool, testSecurityTool, removeSecurityTool])
    assert.deepEqual(describeOp(op as never).classes, ["interface"]);
  assert.deepEqual(
    [addSecurityTool, testSecurityTool, removeSecurityTool].map((op) => {
      const { weight } = describeOp(op as never);
      return [weight?.rung, weight?.effectOutside];
    }),
    [
      ["reversible", false],
      [null, true],
      ["reversible", false],
    ],
  );
});
