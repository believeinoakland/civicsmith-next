// What contradiction declares of its tables and its acts, held to what its contract says.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.CONTRADICTION_PACKAGE;
const named = (exportClass: string) =>
  tables.filter((table) => table.exportClass === exportClass).map(({ name }) => String(name));

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
test("the run a candidate came from travels for administrators alone, and what is still to be removed never", () => {
  assert.deepEqual(named("administrators_only").sort(), ["passage_key", "run", "stood"]);
  assert.deepEqual(named("never").sort(), [
    "changed",
    "deletions_read",
    "gave_way",
    "gone",
    "lost",
    "lost_side",
    "reached",
    "secret",
  ]);
  const travels = tables.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => String(name));
  assert.deepEqual(Object.keys(contract.CONTRADICTION_READINGS.tables).sort(), travels.sort());
  for (const table of ["candidate", "side", "act", "words", "recommendation", "asking", "response", "hand_back"])
    assert.ok(named("exported").includes(table), table);
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" &&
  value !== null &&
  Object.hasOwn((value as { readonly description?: object }).description ?? {}, "nature");
const described = Object.values(contract as Readonly<Record<string, unknown>>)
  .filter(isOp)
  .map((op) => describeOp(op));

// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
test("every act is a member's at the rung its contract states, and the assistant only looks", () => {
  const acts = described.filter(({ nature }) => nature === "authored");
  assert.ok(acts.every(({ classes }) => classes.length === 1 && classes[0] === "interface"));
  const at = (rung: string) =>
    acts
      .filter(({ weight }) => weight?.rung === rung)
      .map(({ name }) => String(name))
      .sort();
  const terminal = ["ask_to_resolve", "expunge_from_candidate", "respond_to_conflict"];
  assert.deepEqual(at("terminal"), terminal);
  assert.equal(acts.length, terminal.length);
  assert.deepEqual(
    acts
      .filter(({ weight }) => weight?.neverUndone)
      .map(({ name }) => String(name))
      .sort(),
    terminal,
  );
  const others = described.filter(({ nature }) => nature !== "authored");
  assert.ok(others.every(({ nature }) => nature === "look"));
  assert.deepEqual(
    others
      .filter(({ classes }) => !classes.includes("assistant"))
      .map(({ name }) => String(name))
      .sort(),
    ["conflict_responses", "unseen_conflicts"],
  );
});
