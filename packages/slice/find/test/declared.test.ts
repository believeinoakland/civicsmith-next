// What find declares of its tables and its acts, held to what its contract says may leave, be cleared and be undone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { FIND_PACKAGE } = contract;
const { tables } = FIND_PACKAGE;

// canon:4nrjbb — Every piece of data is marked authoritative or derived
// canon:sp4px8 — The text index is kept inside the protected store
test("nothing of find's is ever exported, and every row about a document or an item goes with it", () => {
  assert.ok(tables.every(({ exportClass }) => exportClass === "never"));
  assert.deepEqual(
    tables
      .filter(({ bundleColumn }) => bundleColumn === null)
      .map(({ name }) => String(name))
      .sort(),
    ["place", "secret", "selection"],
  );
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" && value !== null && "description" in value;
const described = Object.values(contract as Readonly<Record<string, unknown>>)
  .filter(isOp)
  .map((op) => describeOp(op));

// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
test("the acts are of a member's own settings or the operator's machinery, and every search is a look", () => {
  const weighed = described
    .filter(({ nature }) => nature === "authored")
    .map(({ name, weight, classes }) => [String(name), weight?.rung ?? weight?.ground, [...classes]]);
  assert.deepEqual(weighed.sort(), [
    ["hold_selection", "own_settings", ["interface"]],
    ["read_selection", "own_settings", ["interface"]],
    ["release_selection", "own_settings", ["interface"]],
    ["remake_index", "machinery", ["operator"]],
  ]);
  assert.deepEqual(
    described
      .filter(({ classes }) => classes.includes("assistant"))
      .map(({ name, nature }) => [String(name), nature])
      .sort(),
    ["browse", "count_matches", "count_values", "find_in_this", "search", "vocabulary"].map((name) => [name, "look"]),
  );
});
