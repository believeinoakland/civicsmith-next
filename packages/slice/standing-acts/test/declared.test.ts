// What this package declares of its tables, its acts and its items, held to what its contract says may leave, who may act
// and what is told.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { OPERATIONS_BUNDLES, STANDING_ACTS_ITEMS, STANDING_ACTS_PACKAGE, STANDING_ACTS_READINGS } = contract;
const { tables } = STANDING_ACTS_PACKAGE;
const namesOf = (which: (table: (typeof tables)[number]) => boolean): readonly string[] =>
  tables
    .filter(which)
    .map(({ name }) => String(name))
    .sort();

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("who expunged words under a hold never leaves, closed addresses go to administrators alone, and every table that travels has a reading", () => {
  assert.deepEqual(
    namesOf(({ exportClass }) => exportClass === "never"),
    ["reached", "under_hold"],
  );
  assert.deepEqual(
    namesOf(({ exportClass }) => exportClass === "administrators_only"),
    ["closed"],
  );
  assert.deepEqual(
    Object.keys(STANDING_ACTS_READINGS.tables).sort(),
    namesOf(({ exportClass }) => exportClass !== "never"),
  );
});

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
test("an act's history is only added to", () => {
  assert.deepEqual(
    namesOf(({ mode }) => mode === "append-only"),
    ["entry"],
  );
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" && value !== null && "description" in value && "nature" in (value.description as object);
const described = Object.values(contract as Readonly<Record<string, unknown>>)
  .filter(isOp)
  .map((op) => describeOp(op));

// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
test("every act is a member's session's alone, and a machine only looks", () => {
  const acts = described.filter(({ nature }) => nature === "authored");
  assert.ok(acts.length > 0);
  for (const { name, classes } of acts) assert.deepEqual([...classes], ["interface"], String(name));
  assert.deepEqual(
    described.filter(({ nature }) => nature === "propose"),
    [],
  );
});

// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
test("expunging alone can never be undone, says so, and asks for the password", () => {
  assert.deepEqual(
    described
      .filter(({ weight, asksPassword }) => weight?.neverUndone === true || asksPassword !== "never")
      .map(({ name, weight, asksPassword }) => [String(name), weight, asksPassword]),
    [["expunge_standing_words", { rung: "terminal", neverUndone: true, effectOutside: false }, "always"]],
  );
});

// canon:97q32s — A member authors every transition that binds
test("setting an act going binds, and stopping it does not", () => {
  const moves = OPERATIONS_BUNDLES.map(({ name, schemas }) => [
    String(name),
    schemas[0]?.machine.transitions.map(({ from, to, binds }) => [String(from), String(to), binds]),
  ]);
  const stands = [
    ["stopped", "standing", true],
    ["standing", "stopped", false],
  ];
  assert.deepEqual(moves, [
    ["watch", stands],
    ["named_request", stands],
    [
      "sweep",
      [
        ["unratified", "in_force", true],
        ["in_force", "out_of_force", false],
        ["out_of_force", "in_force", true],
      ],
    ],
  ]);
});

// canon:qq843j — The items this construct generates
test("the three kinds of item, each of its class, and none asserts something of a public body", () => {
  assert.deepEqual(
    STANDING_ACTS_ITEMS.map(({ description: { name, class: of, aboutBody } }) => [String(name), of, aboutBody]),
    [
      ["act_paused", "to_do", false],
      ["act_stopped_with_document", "noticed", false],
      ["look_owed", "status", false],
    ],
  );
});
