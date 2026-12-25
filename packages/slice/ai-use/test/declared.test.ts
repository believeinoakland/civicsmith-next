// What the package declares of its tables and ops, held to what may leave the team, what a purge clears, and who may
// call.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { AI_USE_PACKAGE, AI_USE_READINGS } = contract;
const { tables } = AI_USE_PACKAGE;

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("only whether counts are shared travels, to administrators, and has a reading", () => {
  const travelling = tables.filter((table) => table.exportClass !== "never");
  assert.deepEqual(
    travelling.map((table) => [String(table.name), table.exportClass]),
    [["team_setting", "administrators_only"]],
  );
  assert.equal(AI_USE_READINGS.owner, AI_USE_PACKAGE.name);
  assert.deepEqual(Object.keys(AI_USE_READINGS.tables), ["team_setting"]);
});

test("a purge of a project clears no table, since what members used of its account stays theirs", () => {
  assert.ok(tables.every((table) => table.purge === "exempt"));
});

const ops = Object.values(contract as Record<string, unknown>).filter(
  (item): item is Op<unknown, JsonValue, string, "look"> =>
    typeof item === "object" && item !== null && "description" in item,
);

test("every op is a member's own session's to call, and no assistant's", () => {
  assert.equal(ops.length, 6);
  for (const op of ops) assert.deepEqual(describeOp(op).classes, ["interface"]);
});

// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
test("sharing counts, by which something leaves the team for good, says so", () => {
  assert.equal(describeOp(contract.shareCounts).weight?.effectOutside, true);
});
