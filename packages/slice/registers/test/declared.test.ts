// What registers declares of its tables and its acts, held to what its contract says may leave and who may act.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { REGISTERS_BUNDLES, REGISTERS_PACKAGE, REGISTERS_READINGS } = contract;
const { tables } = REGISTERS_PACKAGE;
const namesOf = (which: (table: (typeof tables)[number]) => boolean): readonly string[] =>
  tables
    .filter(which)
    .map(({ name }) => String(name))
    .sort();

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
test("plans, proposals, keys and what is made from files never leave, and every table that travels has a reading", () => {
  assert.deepEqual(
    namesOf(({ exportClass }) => exportClass === "never"),
    [
      "asked",
      "barring",
      "counting",
      "counting_file",
      "loose_file",
      "piece",
      "plan",
      "proposal",
      "segment_index",
      "service",
    ],
  );
  assert.deepEqual(
    Object.keys(REGISTERS_READINGS.tables).sort(),
    namesOf(({ exportClass }) => exportClass !== "never"),
  );
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" && value !== null && "description" in value && "nature" in (value.description as object);
const described = Object.values(contract as Readonly<Record<string, unknown>>)
  .filter(isOp)
  .map((op) => describeOp(op));

// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
test("every act is a member's session's alone, and a machine only looks and proposes", () => {
  for (const { name, nature, classes } of described)
    if (nature === "authored") assert.deepEqual([...classes], ["interface"], String(name));
  assert.deepEqual(
    described.filter(({ nature }) => nature === "propose").map(({ name }) => String(name)),
    ["propose_for_registers"],
  );
  assert.deepEqual(
    described
      .filter(({ nature, classes }) => nature === "look" && !classes.includes("assistant"))
      .map(({ name }) => String(name))
      .sort(),
    ["alert_services", "prefill_register_filter", "read_register_plan", "register_identifier_subject"],
  );
});

// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
test("asking a source there and then says that it reaches outside, and what is removed says it is for good", () => {
  const acts = described.filter(({ nature }) => nature === "authored");
  assert.deepEqual(
    acts
      .filter(({ weight }) => weight?.effectOutside === true)
      .map(({ name }) => String(name))
      .sort(),
    ["look_at_register", "measure_register", "plan_register_import"],
  );
  assert.deepEqual(
    acts
      .filter(({ weight }) => weight?.neverUndone === true)
      .map(({ name }) => String(name))
      .sort(),
    ["expunge_register_words", "remove_register_row"],
  );
});

// canon:97q32s — A member authors every transition that binds
test("watching an import and setting an alert going bind, and ending either does not", () => {
  assert.deepEqual(
    REGISTERS_BUNDLES.map(({ schemas }) =>
      schemas[0]?.machine.transitions.map(({ from, to, binds }) => [String(from), String(to), binds]),
    ),
    [
      [],
      [
        ["kept", "watched", true],
        ["watched", "kept", false],
      ],
      [
        ["stopped", "standing", true],
        ["standing", "stopped", false],
      ],
    ],
  );
});
