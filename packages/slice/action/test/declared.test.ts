// What action declares of its tables, its acts and who may call them, held to what its contract says.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.ACTION_PACKAGE;
const named = (exportClass: string) =>
  tables.filter((table) => table.exportClass === exportClass).map(({ name }) => String(name));

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
test("reminders and proposals never leave, and every table that travels is read", () => {
  for (const table of ["reminder", "proposal", "proposal_words"]) assert.ok(named("never").includes(table), table);
  for (const table of ["action", "entry", "clock", "promise", "pressure", "hold", "act", "words"])
    assert.ok(named("exported").includes(table), table);
  assert.deepEqual(Object.keys(contract.ACTION_READINGS.tables).sort(), named("exported").sort());
  // None is made from others, so there is none to rebuild.
  assert.deepEqual(
    tables.filter(({ derivedFrom }) => derivedFrom.length > 0),
    [],
  );
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" &&
  value !== null &&
  Object.hasOwn((value as { readonly description?: object }).description ?? {}, "nature");
const described = Object.values(contract as Readonly<Record<string, unknown>>)
  .filter(isOp)
  .map((op) => describeOp(op));
const namesOf = (found: typeof described) => found.map(({ name }) => String(name)).sort();

// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
test("every act is at the rung its contract states, and what goes for good asks for the password again", () => {
  const acts = described.filter(({ nature }) => nature === "authored");
  const at = (rung: string | null) => namesOf(acts.filter(({ weight }) => weight?.rung === rung));
  assert.deepEqual(at("reasoned"), [
    "accept_for_action",
    "change_with_reason",
    "end_promise",
    "move_action",
    "place_hold",
    "say_no_hold_needed",
    "take_back_entry",
  ]);
  assert.deepEqual(at("terminal"), ["expunge_from_action", "release_litigation_hold", "set_action_proposal_aside"]);
  assert.deepEqual(at(null), ["remind_me"]);
  assert.deepEqual(namesOf(acts.filter(({ asksPassword }) => asksPassword === "always")), [
    "expunge_from_action",
    "release_litigation_hold",
  ]);
});

// canon:rdgm2h — The machine may find, compare, compute, propose and draft, labeled, and never files or sends
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
test("the assistant looks and proposes alone, and never reads a member's own calendar file", () => {
  const admitted = described.filter(({ classes }) => (classes as readonly string[]).includes("assistant"));
  assert.ok(admitted.every(({ nature }) => nature !== "authored"));
  assert.deepEqual(
    namesOf(described.filter(({ nature }) => nature !== "authored")).filter(
      (name) => !namesOf(admitted).includes(name),
    ),
    ["deadlines_file"],
  );
});
