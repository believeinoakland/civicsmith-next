// What this package declares of its tables and its acts, held to what its contract says may leave and be undone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.IMPORT_ARRIVALS_PACKAGE;

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("what is under way never leaves, and every table that travels has a reading", () => {
  const travels = tables.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => String(name));
  for (const table of ["bringing", "given", "given_piece", "coming", "docket", "secret"])
    assert.ok(!travels.includes(table), table);
  const { tables: readings } = contract.IMPORT_ARRIVALS_READINGS;
  assert.deepEqual(Object.keys(readings).sort(), travels.sort());
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" &&
  value !== null &&
  Object.hasOwn((value as { readonly description?: object }).description ?? {}, "nature");

// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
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
  // canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
  const forGood = acts.filter(({ weight }) => weight?.rung !== "reversible");
  assert.deepEqual(
    forGood.map(({ name, weight }) => [String(name), weight?.rung, weight?.neverUndone]),
    [["expunge_docket_entry", "terminal", true]],
  );
});
