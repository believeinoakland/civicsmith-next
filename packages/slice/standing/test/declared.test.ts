// What this package declares of its tables and its acts, held to what its contract says may leave and be undone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

// canon:yzad1w — The member stops it at any time
test("nothing of a standing question is ever exported, and what is known of a document goes with it", () => {
  const { tables } = contract.STANDING_PACKAGE;
  assert.ok(tables.every(({ exportClass, purge }) => exportClass === "never" && purge === "clear"));
  assert.deepEqual(
    tables.filter(({ bundleColumn }) => bundleColumn !== null).map(({ name }) => String(name)),
    ["known"],
  );
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" && value !== null && "description" in value && "nature" in Object(value.description);

// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
test("every op is a member's alone, each act is of their own settings, and clearing can never be undone", () => {
  const described = Object.values(contract as Readonly<Record<string, unknown>>)
    .filter(isOp)
    .map((op) => describeOp(op));
  assert.ok(described.every(({ classes }) => classes.join() === "interface"));
  assert.deepEqual(described.map(({ name, weight }) => [String(name), weight?.rung ?? weight?.ground ?? null]).sort(), [
    ["ask_standing", "own_settings"],
    ["change_standing", "own_settings"],
    ["clear_standing", "terminal"],
    ["read_standing", "own_settings"],
    ["standing_news", null],
    ["standing_questions", null],
    ["stop_standing", "own_settings"],
  ]);
  const irrevocable = described.filter(({ weight }) => weight?.neverUndone === true).map(({ name }) => String(name));
  assert.deepEqual(irrevocable, ["clear_standing"]);
});
