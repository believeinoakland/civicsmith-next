// What determinations declares of its tables and its acts, held to what its contract says may leave and be undone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.DETERMINATIONS_PACKAGE;

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("every record and act travels with a reading, and no comparison does", () => {
  const never = tables.filter(({ exportClass }) => exportClass === "never").map(({ name }) => String(name));
  assert.deepEqual(never.sort(), ["changed", "comparison", "comparison_words", "reached", "secret"]);
  const travels = tables.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => String(name));
  assert.deepEqual(Object.keys(contract.DETERMINATIONS_READINGS.tables).sort(), travels.sort());
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" &&
  value !== null &&
  Object.hasOwn((value as { readonly description?: object }).description ?? {}, "nature");
const described = Object.values(contract as Readonly<Record<string, unknown>>)
  .filter(isOp)
  .map((op) => describeOp(op));

// canon:6yerxn — A member takes every act that commits the team
// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
test("every act is a member's at the rung its contract states, and only an expunging can never be undone", () => {
  const acts = described.filter(({ nature }) => nature === "authored");
  assert.ok(acts.every(({ classes }) => classes.length === 1 && classes[0] === "interface"));
  const at = (rung: string) =>
    acts
      .filter(({ weight }) => weight?.rung === rung)
      .map(({ name }) => String(name))
      .sort();
  assert.deepEqual(at("terminal"), ["expunge_from_determinations", "set_comparison_aside"]);
  assert.deepEqual(at("reasoned"), [
    "determine",
    "end_cure",
    "look_again_at_determination",
    "revise_consequence",
    "state_addressed",
    "supersede_determination",
  ]);
  assert.equal(at("reversible").length, acts.length - 8);
  const forGood = acts.filter(({ weight }) => weight?.neverUndone);
  assert.deepEqual(
    forGood.map(({ name, asksPassword }) => [String(name), asksPassword]),
    [["expunge_from_determinations", "always"]],
  );
});
