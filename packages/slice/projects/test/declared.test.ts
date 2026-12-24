// What projects declares of its tables and its acts, held to what its contract says may leave, be told and be undone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.PROJECTS_PACKAGE;

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
test("no reminder, position or word a member kept for themself leaves, and all else has a reading", () => {
  const named = (isKept: boolean) =>
    tables.filter(({ exportClass }) => (exportClass === "never") === isKept).map(({ name }) => String(name));
  assert.deepEqual(named(true).sort(), ["at", "gap", "moved", "news", "own", "own_words", "read_from", "reminder"]);
  assert.deepEqual(Object.keys(contract.PROJECTS_READINGS.tables).sort(), named(false).sort());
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
// canon:r615w4 — An op declares which classes of caller may call it; the assistant's class reaches only ops that look or propose
test("each act weighs what the contract says, and three reads are a member's session's alone", () => {
  const acts = described.filter(({ nature }) => nature === "authored");
  const at = (rung: string) => names(acts.filter(({ weight }) => weight?.rung === rung));
  assert.deepEqual(at("terminal"), ["expunge_from_project"]);
  assert.deepEqual(at("reasoned"), [
    "close_project",
    "conclude_in_project",
    "declare_bar",
    "looked_again",
    "looked_at_flag",
    "reopen_project",
    "set_condition",
    "set_stance",
    "state_objective",
    "take_off_milestone",
    "withdraw_project_conclusion",
  ]);
  assert.deepEqual(names(acts.filter(({ weight }) => weight?.neverUndone)), ["expunge_from_project"]);
  const looks = described.filter(({ nature }) => nature === "look");
  assert.deepEqual(names(looks.filter(({ classes }) => !classes.includes("assistant"))), [
    "if_they_leave",
    "own_words",
    "project_skeleton",
  ]);
});
