// What import-lens declares of its tables and its acts, held to what its contract says may leave, be cleared and be undone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.IMPORT_LENS_PACKAGE;

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("what serves this copy alone never leaves, and every table that travels has a reading", () => {
  const never = tables.filter(({ exportClass }) => exportClass === "never").map(({ name }) => String(name));
  assert.deepEqual(never.sort(), ["reached", "secret"]);
  const travels = tables.map(({ name }) => String(name)).filter((name) => !never.includes(name));
  const { tables: readings } = contract.IMPORT_LENS_READINGS;
  assert.deepEqual(Object.keys(readings).sort(), travels.sort());
});

// canon:yw3b6b — A hidden project answers as an id that names nothing
test("each row of a project's rerun or applied statement is marked with the project, and goes with its purge", () => {
  const bundled = tables.filter(({ bundleColumn }) => bundleColumn !== null);
  assert.deepEqual(bundled.map(({ name, bundleColumn }) => [String(name), String(bundleColumn)]).sort(), [
    ["applied", "project"],
    ["applied_under_hold", "project"],
    ["applied_words", "project"],
    ["paired", "project"],
    ["rerun", "project"],
  ]);
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" &&
  value !== null &&
  Object.hasOwn((value as { readonly description?: object }).description ?? {}, "nature");

// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
test("every act is a member's at the rung its contract states, and the assistant only looks", () => {
  const described = Object.values(contract as Readonly<Record<string, unknown>>)
    .filter(isOp)
    .map((op) => describeOp(op));
  const acts = described.filter(({ nature }) => nature === "authored");
  assert.ok(acts.every(({ classes }) => classes.length === 1 && classes[0] === "interface"));
  assert.ok(
    described
      .filter(({ nature }) => nature !== "authored")
      .every(({ nature, classes }) => nature === "look" && classes.join() === "interface,assistant"),
  );
  const at = (rung: string) =>
    acts
      .filter(({ weight }) => weight?.rung === rung)
      .map(({ name }) => String(name))
      .sort();
  assert.deepEqual(at("terminal"), ["expunge_applied_words"]);
  assert.deepEqual(at("reasoned"), ["apply_own_statement", "take_off_statement"]);
  assert.deepEqual(
    acts
      .filter(({ weight }) => weight?.neverUndone)
      .map(({ name }) => String(name))
      .sort(),
    ["expunge_applied_words"],
  );
});
