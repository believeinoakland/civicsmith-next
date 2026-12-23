// What inquiry declares of its tables and its acts, held to what its contract says may leave, be cleared and be undone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.INQUIRY_PACKAGE;

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
test("no row that names a hidden project or a member's own reminder leaves, and every table that travels has a reading", () => {
  const never = tables.filter(({ exportClass }) => exportClass === "never").map(({ name }) => String(name));
  for (const table of ["asked_in", "suggested_in", "reminder", "drawing", "drawing_moved"])
    assert.ok(never.includes(table), table);
  const travels = tables.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => String(name));
  assert.deepEqual(Object.keys(contract.INQUIRY_READINGS.tables).sort(), travels.sort());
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
  assert.deepEqual(at("terminal"), ["divide_question", "expunge_from_question", "set_aside_suggested_version"]);
  assert.deepEqual(at("own_settings"), ["remind_me_of_wait"]);
  assert.deepEqual(
    acts
      .filter(({ weight }) => weight?.neverUndone)
      .map(({ name }) => String(name))
      .sort(),
    ["expunge_from_question", "make_team_question", "take_up_for_team"],
  );
  const proposes = described.filter(({ nature }) => nature === "propose");
  assert.deepEqual(proposes.map(({ name, classes }) => [String(name), [...classes]]).sort(), [
    ["suggest_version", ["interface", "assistant"]],
    ["surface_question", ["assistant"]],
  ]);
});

// canon:8tt2jx — An inquiry's states
// canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
test("every move among a question's states binds but the deferring of one nobody took up", () => {
  const types = new Map(contract.INQUIRY_TYPES.map((type) => [String(type.name), type.schemas[0]?.machine]));
  assert.deepEqual([...types.keys()], ["inquiry", "focus", "problem"]);
  for (const machine of types.values()) {
    const free = machine?.transitions.filter(({ binds }) => !binds).map(({ from, to }) => [String(from), String(to)]);
    assert.deepEqual(free, [["surfaced", "deferred"]]);
    assert.deepEqual(
      machine?.transitions.filter(({ from, to }) => String(from) === "divided" || String(to) === "published"),
      [],
    );
  }
});
