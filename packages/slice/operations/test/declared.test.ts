// What operations declares of its tables, its acts and its items, held to what its contract says may leave, who may act
// and what is told.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { OPERATIONS_BUNDLES, OPERATIONS_ITEMS, OPERATIONS_PACKAGE, OPERATIONS_READINGS } = contract;
const { tables } = OPERATIONS_PACKAGE;
const namesOf = (which: (table: (typeof tables)[number]) => boolean): readonly string[] =>
  tables
    .filter(which)
    .map(({ name }) => String(name))
    .sort();

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
test("proposals and what is under way never leave, closed addresses go to administrators alone, and every table that travels has a reading", () => {
  assert.deepEqual(
    namesOf(({ exportClass }) => exportClass === "never"),
    ["open", "proposal", "reached", "under_hold"],
  );
  assert.deepEqual(
    namesOf(({ exportClass }) => exportClass === "administrators_only"),
    ["closed"],
  );
  assert.deepEqual(
    Object.keys(OPERATIONS_READINGS.tables).sort(),
    namesOf(({ exportClass }) => exportClass !== "never"),
  );
});

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
test("an act's history is only added to", () => {
  assert.deepEqual(
    namesOf(({ mode }) => mode === "append-only"),
    ["declined", "entry"],
  );
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" && value !== null && "description" in value && "nature" in (value.description as object);
const described = Object.values(contract as Readonly<Record<string, unknown>>)
  .filter(isOp)
  .map((op) => describeOp(op));

// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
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
test("the acts whose fetches cannot be taken back outside the record say so", () => {
  assert.deepEqual(
    described
      .filter(({ weight }) => weight?.effectOutside === true)
      .map(({ name }) => String(name))
      .sort(),
    ["check_now", "ratify_sweep"],
  );
});

// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
test("expunging alone can never be undone, says so, and asks for the password", () => {
  assert.deepEqual(
    described
      .filter(({ weight, asksPassword }) => weight?.neverUndone === true || asksPassword !== "never")
      .map(({ name, weight, asksPassword }) => [String(name), weight, asksPassword]),
    [["expunge_standing_words", { rung: "irreversible", neverUndone: true, effectOutside: false }, "always"]],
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
test("the eight kinds of item, each of its class, and only what moved asserts something of a public body", () => {
  assert.deepEqual(
    OPERATIONS_ITEMS.map(({ description: { name, class: of, aboutBody } }) => [String(name), of, aboutBody]),
    [
      ["source_moved", "noticed", true],
      ["act_paused", "to_do", false],
      ["act_stopped_with_document", "noticed", false],
      ["source_unwatched", "to_do", false],
      ["look_owed", "status", false],
      ["source_out_of_reach", "status", false],
      ["archive_fallback_due", "status", false],
      ["sweep_condition", "status", false],
    ],
  );
});
