// What understanding declares of its tables and its acts, held to what its contract says.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Id } from "@civicsmith/kernel-grammar";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.UNDERSTANDING_PACKAGE;
const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" &&
  value !== null &&
  Object.hasOwn((value as { readonly description?: object }).description ?? {}, "nature");
const described = Object.values(contract as Readonly<Record<string, unknown>>)
  .filter(isOp)
  .map((op) => describeOp(op));
const named = (some: typeof described): readonly string[] => some.map(({ name }) => String(name)).sort();

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:nrsqcw — A member may keep their own notes, seen only by them, never cited or published
test("private notes and proposals never leave, and what was made from other packages leaves as its rule", () => {
  const never = tables.filter(({ exportClass }) => exportClass === "never").map(({ name }) => String(name));
  for (const table of ["note", "note_made", "proposal", "proposal_words", "proposal_decided"])
    assert.ok(never.includes(table), table);
  const made = tables.filter(({ derivedFrom }) => derivedFrom.length > 0).map(({ name }) => String(name));
  assert.deepEqual([...contract.UNDERSTANDING_REBUILD.tables].sort(), made.sort());
  const travels = tables.map(({ name }) => String(name)).filter((name) => ![...never, ...made].includes(name));
  assert.deepEqual(Object.keys(contract.UNDERSTANDING_READINGS.tables).sort(), travels.sort());
});

// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
test("every act is a member's at the rung its contract states, and only a loss for good asks for the password", () => {
  const acts = described.filter(({ nature }) => nature === "authored");
  assert.ok(acts.every(({ classes }) => classes.length === 1 && classes[0] === "interface"));
  const at = (rung: string) => named(acts.filter(({ weight }) => weight?.rung === rung));
  assert.deepEqual(at("reasoned"), ["depart_from_aspiration", "record_reevaluation", "take_up_hypothesis_for_team"]);
  const terminal = ["close_goal", "delete_note", "expunge_words", "retire_aspiration", "set_hypothesis_aside"];
  assert.deepEqual(at("terminal"), terminal);
  assert.deepEqual(
    named(acts.filter(({ weight }) => weight?.neverUndone)),
    [...terminal, "take_up_hypothesis_for_team"].sort(),
  );
  assert.deepEqual(named(acts.filter(({ asksPassword }) => asksPassword !== "never")), [
    "delete_note",
    "expunge_words",
  ]);
  const proposing = described.filter(({ nature }) => nature === "propose");
  assert.deepEqual(named(proposing), ["propose_hypothesis", "surface_noticed"]);
  const unasked = described.filter(({ nature, classes }) => nature === "look" && !classes.includes("assistant"));
  assert.deepEqual(named(unasked), ["notes"]);
});

// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
test("a hypothesis is told by the form of its id alone, held or not", () => {
  const is = (id: string) => contract.isHypothesis(id as Id<string>);
  assert.deepEqual(["HYP-2026-aaaaaaaaaaaaaaaa", "INQ-2026-aaaaaaaaaaaaaaaa", "HYP", ""].map(is), [
    true,
    false,
    false,
    false,
  ]);
});
