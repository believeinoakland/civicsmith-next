// What steps declares of its tables and its acts, held to what its contract says may leave, be cleared and be undone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.STEPS_PACKAGE;
const named = (exportClass: string) =>
  tables.filter((table) => table.exportClass === exportClass).map(({ name }) => String(name));

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:ccqk4y — A step is seen wherever it is taken, and one in a hidden project names no project
test("no row that tells of a hidden project leaves but for administrators, none that is one member's own does, and every table that travels has a reading", () => {
  const never = named("never");
  for (const table of [
    ...["taken_in", "wait_in", "doing", "telling", "message", "message_words"],
    ...["reminder", "follow", "proposal", "proposal_words", "proposal_on"],
    "secret",
  ])
    assert.ok(never.includes(table), table);
  assert.deepEqual(named("administrators_only"), ["changed", "changed_on"]);
  const travels = tables.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => String(name));
  assert.deepEqual(Object.keys(contract.STEPS_READINGS.tables).sort(), travels.sort());
  for (const table of ["step", "reference", "outcome", "look", "product", "wait", "cost", "act", "words"])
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
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
test("every act is a member's at the rung its contract states, and the assistant only looks and proposes", () => {
  const acts = described.filter(({ nature }) => nature === "authored");
  assert.ok(acts.every(({ classes }) => classes.length === 1 && classes[0] === "interface"));
  const at = (rung: string) =>
    acts
      .filter(({ weight }) => (weight?.rung ?? weight?.ground) === rung)
      .map(({ name }) => String(name))
      .sort();
  assert.deepEqual(at("terminal"), ["decline_step", "delete_step", "expunge_from_step", "expunge_step_proposal"]);
  assert.deepEqual(at("own_settings"), ["follow_question", "remind_me_of_step"]);
  assert.deepEqual(at("observation"), ["record_step_look"]);
  assert.equal(at("reversible").length, acts.length - 7);
  assert.deepEqual(
    acts
      .filter(({ weight }) => weight?.neverUndone)
      .map(({ name }) => String(name))
      .sort(),
    ["expunge_from_step", "expunge_step_proposal"],
  );
  const others = described.filter(({ nature }) => nature !== "authored");
  assert.deepEqual(
    others.filter(({ nature }) => nature === "propose").map(({ name }) => String(name)),
    ["propose_step"],
  );
  assert.deepEqual(
    others
      .filter(({ classes }) => !classes.includes("assistant"))
      .map(({ name }) => String(name))
      .sort(),
    ["follow_choices", "shared_costs"],
  );
});
