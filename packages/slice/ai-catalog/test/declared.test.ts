// What the package declares of its tables and ops, held to what may leave the team, what a purge clears, and who may
// call.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { AI_CATALOG_PACKAGE, AI_CATALOG_READINGS } = contract;
const { tables } = AI_CATALOG_PACKAGE;

const TRAVEL = [
  "own_ai",
  "own_ai_test",
  "own_ai_test_text",
  "project_setting",
  "team_check",
  "team_check_answer",
  "team_setting",
];

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("only the team's and its projects' settings, the checks the team wrote, its own AIs and their tests travel, to administrators, and each has a reading", () => {
  const travelling = tables.filter((table) => table.exportClass !== "never");
  assert.deepEqual(travelling.map((table) => String(table.name)).sort(), TRAVEL);
  assert.ok(travelling.every((table) => table.exportClass === "administrators_only"));
  assert.equal(AI_CATALOG_READINGS.owner, AI_CATALOG_PACKAGE.name);
  assert.deepEqual(Object.keys(AI_CATALOG_READINGS.tables).sort(), TRAVEL);
});

test("a purge clears a project's settings and their history with the project, and nothing else", () => {
  const cleared = tables.filter((table) => table.purge === "clear");
  assert.deepEqual(
    cleared.map((table) => [String(table.name), String(table.bundleColumn)]),
    [
      ["project_setting", "owner"],
      ["project_change", "owner"],
    ],
  );
});

test("every op is a member's own session's to call, and no assistant's", () => {
  const ops = Object.values(contract as Record<string, unknown>).filter(
    (item): item is Op<unknown, JsonValue, string, "look"> =>
      typeof item === "object" && item !== null && "description" in item,
  );
  assert.equal(ops.length, 18);
  for (const op of ops) assert.deepEqual(describeOp(op).classes, ["interface"]);
});

// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
test("each act by which something leaves the team for good says so, and one that sends nothing does not", () => {
  const outside = (op: object) => describeOp(op as Op<unknown, JsonValue, string, "authored">).weight?.effectOutside;
  assert.deepEqual([outside(contract.sendTestResults), outside(contract.switchRetests)], [true, false]);
});
