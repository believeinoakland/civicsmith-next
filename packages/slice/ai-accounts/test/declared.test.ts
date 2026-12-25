// What the package declares of its tables and ops, held to what may leave the team, what a purge clears, and who may
// call.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { AI_ACCOUNTS_PACKAGE, AI_ACCOUNTS_READINGS } = contract;
const { tables } = AI_ACCOUNTS_PACKAGE;

const TRAVEL = ["team_setting"];

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("only the team's settings travel, to administrators, and have a reading", () => {
  const travelling = tables.filter((table) => table.exportClass !== "never");
  assert.deepEqual(travelling.map((table) => String(table.name)).sort(), TRAVEL);
  assert.ok(travelling.every((table) => table.exportClass === "administrators_only"));
  assert.equal(AI_ACCOUNTS_READINGS.owner, AI_ACCOUNTS_PACKAGE.name);
  assert.deepEqual(Object.keys(AI_ACCOUNTS_READINGS.tables).sort(), TRAVEL);
});

test("a purge clears a project's history and what was lent to it with the project, and nothing else", () => {
  const cleared = tables.filter((table) => table.purge === "clear");
  assert.deepEqual(
    cleared.map((table) => [String(table.name), String(table.bundleColumn)]),
    [
      ["loan", "project"],
      ["project_change", "owner"],
    ],
  );
});

const ops = Object.values(contract as Record<string, unknown>).filter(
  (item): item is Op<unknown, JsonValue, string, "look"> =>
    typeof item === "object" && item !== null && "description" in item,
);

test("every op is a member's own session's to call, and no assistant's", () => {
  assert.equal(ops.length, 32);
  for (const op of ops) assert.deepEqual(describeOp(op).classes, ["interface"]);
});

// canon:7gsw18 — Connect an AI
test("the acts that connect an account ask for the member's password again, and no other does", () => {
  const asking = ops.map(describeOp).filter(({ asksPassword }) => asksPassword !== "never");
  assert.deepEqual(asking.map(({ name, asksPassword }) => [String(name), asksPassword]).sort(), [
    ["begin_ai_sign_in", "always"],
    ["connect_ai_account", "always"],
    ["reconnect_ai_account", "always"],
  ]);
});

// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
test("sharing counts, by which something leaves the team for good, says so", () => {
  assert.equal(describeOp(contract.shareCounts).weight?.effectOutside, true);
});
