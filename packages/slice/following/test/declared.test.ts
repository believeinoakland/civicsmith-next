// What following declares of its tables, its acts and its items, held to what its contract says may leave, who may act
// and what is told.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { FOLLOW_BUNDLE, FOLLOWING_ITEMS, FOLLOWING_PACKAGE, FOLLOWING_READINGS } = contract;
const { tables } = FOLLOWING_PACKAGE;
const namesOf = (which: (table: (typeof tables)[number]) => boolean): readonly string[] =>
  tables
    .filter(which)
    .map(({ name }) => String(name))
    .sort();

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:25nyjs — A watch mark is read back only to the member who set it
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
test("a member's marks, proposals and what is under way never leave, and every table that travels has a reading", () => {
  assert.deepEqual(
    namesOf(({ exportClass }) => exportClass === "never"),
    ["mark", "meeting", "open", "proposal", "reached", "shelf", "under_hold"],
  );
  assert.deepEqual(
    Object.keys(FOLLOWING_READINGS.tables).sort(),
    namesOf(({ exportClass }) => exportClass !== "never"),
  );
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" && value !== null && "description" in value && "nature" in (value.description as object);
const described = Object.values(contract as Readonly<Record<string, unknown>>)
  .filter(isOp)
  .map((op) => describeOp(op));

// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:25nyjs — A watch mark is read back only to the member who set it
test("every act is a member's session's alone, and a machine only looks and proposes, and never at a member's marks", () => {
  const acts = described.filter(({ nature }) => nature === "authored");
  assert.ok(acts.length > 0);
  for (const { name, classes } of acts) assert.deepEqual([...classes], ["interface"], String(name));
  assert.deepEqual(
    described.filter(({ nature }) => nature === "propose").map(({ name }) => String(name)),
    ["propose_follow"],
  );
  const looks = described.filter(({ nature }) => nature === "look");
  assert.deepEqual(
    looks.filter(({ classes }) => !classes.includes("assistant")).map(({ name }) => String(name)),
    ["watch_marks"],
  );
});

// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
test("reading a source there and then says that it reaches outside, and the acts of no rung say on what ground", () => {
  const acts = described.filter(({ nature }) => nature === "authored");
  assert.deepEqual(
    acts.filter(({ weight }) => weight?.effectOutside === true).map(({ name }) => String(name)),
    ["read_follow_now"],
  );
  assert.deepEqual(
    acts
      .filter(({ weight }) => weight?.rung === null)
      .map(({ name, weight }) => [String(name), weight !== null && "ground" in weight ? weight.ground : null])
      .sort(),
    [
      ["give_reading", "observation"],
      ["mark_watched", "own_settings"],
      ["read_follow_now", "observation"],
    ],
  );
});

// canon:97q32s — A member authors every transition that binds
test("setting a follow going binds, and stopping it does not", () => {
  assert.deepEqual(
    FOLLOW_BUNDLE.schemas[0]?.machine.transitions.map(({ from, to, binds }) => [String(from), String(to), binds]),
    [
      ["stopped", "standing", true],
      ["standing", "stopped", false],
    ],
  );
});

// canon:k96jgc — Following watches and captures, and never says what a change means
test("the seven kinds of item, each of its class, and only what changed asserts something of a public body", () => {
  assert.deepEqual(
    FOLLOWING_ITEMS.map(({ description: { name, class: of, aboutBody } }) => [String(name), of, aboutBody]),
    [
      ["follow_changed", "noticed", true],
      ["policy_changed", "noticed", true],
      ["marked_changed", "noticed", true],
      ["follow_paused", "to_do", false],
      ["keep_or_stop", "to_do", false],
      ["copy_due", "status", false],
      ["follow_unread", "status", false],
    ],
  );
});
