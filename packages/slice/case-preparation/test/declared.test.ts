// What case-preparation declares of its tables and its acts, held to what its contract says may leave and be undone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.CASE_PREPARATION_PACKAGE;

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
test("the text of a prepared case never leaves, and all else has a reading", () => {
  const named = (isKept: boolean) =>
    tables.filter(({ exportClass }) => (exportClass === "never") === isKept).map(({ name }) => String(name));
  assert.deepEqual(named(true), ["prepared_text"]);
  assert.deepEqual(Object.keys(contract.CASE_PREPARATION_READINGS.tables).sort(), named(false).sort());
  // Each row is its project's, which a purge clears and a litigation hold is asked of.
  assert.ok(tables.every(({ purge, bundleColumn }) => purge === "clear" && String(bundleColumn) === "project"));
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" &&
  value !== null &&
  Object.hasOwn((value as { readonly description?: object }).description ?? {}, "nature");
const described = Object.values(contract as Readonly<Record<string, unknown>>)
  .filter(isOp)
  .map((op) => describeOp(op));
const names = (all: typeof described) => all.map(({ name }) => String(name)).sort();

// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
test("each act weighs what the contract says, and nobody but a member at their own session does any", () => {
  assert.equal(described.length, 18);
  const acts = described.filter(({ nature }) => nature === "authored");
  const at = (rung: string) => names(acts.filter(({ weight }) => weight?.rung === rung));
  const gone = ["expunge_from_case_preparation", "expunge_my_case_credit"];
  assert.deepEqual(at("terminal"), gone);
  assert.deepEqual(at("reasoned"), [
    "acknowledge_for_case",
    "choose_case_credit",
    "end_case_hold",
    "leave_home_address_visible",
  ]);
  assert.equal(at("reversible").length, acts.length - 6);
  assert.deepEqual(names(acts.filter(({ weight }) => weight?.effectOutside)), ["ready_case_evidence"]);
  assert.deepEqual(names(acts.filter(({ weight }) => weight?.neverUndone)), gone);
  assert.ok(described.every(({ classes }) => classes.length === 1 && classes[0] === "interface"));
});
