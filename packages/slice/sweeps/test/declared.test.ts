// What sweeps declares of its tables and its acts, held to what its contract says may leave, who may act
// and what is told.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { SWEEPS_PACKAGE, SWEEPS_READINGS } = contract;
const { tables } = SWEEPS_PACKAGE;
const namesOf = (which: (table: (typeof tables)[number]) => boolean): readonly string[] =>
  tables
    .filter(which)
    .map(({ name }) => String(name))
    .sort();

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
test("proposals and what is under way never leave, and every table that travels has a reading", () => {
  assert.deepEqual(
    namesOf(({ exportClass }) => exportClass === "never"),
    ["open", "proposal", "reached", "under_hold"],
  );
  assert.deepEqual(
    Object.keys(SWEEPS_READINGS.tables).sort(),
    namesOf(({ exportClass }) => exportClass !== "never"),
  );
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" && value !== null && "description" in value && "nature" in (value.description as object);
const described = Object.values(contract as Readonly<Record<string, unknown>>)
  .filter(isOp)
  .map((op) => describeOp(op));

// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
test("every act is a member's session's alone, and a machine only looks and proposes", () => {
  const acts = described.filter(({ nature }) => nature === "authored");
  assert.ok(acts.length > 0);
  for (const { name, classes } of acts) assert.deepEqual([...classes], ["interface"], String(name));
  assert.deepEqual(
    described.filter(({ nature }) => nature === "propose").map(({ name }) => String(name)),
    ["propose_standing"],
  );
});

// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
test("the act whose fetches cannot be taken back outside the record says so", () => {
  assert.deepEqual(
    described
      .filter(({ weight }) => weight?.effectOutside === true)
      .map(({ name }) => String(name))
      .sort(),
    ["ratify_sweep"],
  );
});
