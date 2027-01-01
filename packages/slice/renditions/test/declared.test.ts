// What renditions declares of its tables and its acts, held to what its contract says may leave, be cleared and be
// undone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256 } from "@civicsmith/kernel-grammar";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { RENDITIONS_PACKAGE, RENDITIONS_READINGS } = contract;
const { tables } = RENDITIONS_PACKAGE;
const namesOf = (which: (table: (typeof tables)[number]) => boolean): readonly string[] =>
  tables
    .filter(which)
    .map(({ name }) => String(name))
    .sort();

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("what waits to be made and the record of copies never leave, and every table that travels has a reading", () => {
  assert.deepEqual(
    namesOf(({ exportClass }) => exportClass === "never"),
    ["archive", "copy", "copy_file", "covered", "covered_text", "docket_copy", "reached", "unseen"],
  );
  assert.deepEqual(
    Object.keys(RENDITIONS_READINGS.tables).sort(),
    namesOf(({ exportClass }) => exportClass !== "never"),
  );
  const capture = sha256("the file a member opened");
  const said = RENDITIONS_READINGS.tables.sold_text_word?.read({ capture }, "corpus");
  assert.deepEqual(said?.names, [{ held: "file", files: "captured", sha256: capture, size: null }]);
});

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
test("every table about a document goes with it, and no mark and no seal is rewritten", () => {
  assert.deepEqual(
    namesOf(({ bundleColumn }) => bundleColumn === null),
    ["copy_file", "reached"],
  );
  assert.deepEqual(
    namesOf(({ mode }) => mode === "mutable"),
    ["archive", "copy", "copy_file", "covered", "covered_text", "docket_copy", "reached", "unseen"],
  );
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" && value !== null && "description" in value;

// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
test("every op is a member's in session, and each act has its rung, a translation's effect being outside", () => {
  const described = Object.values(contract as Readonly<Record<string, unknown>>)
    .filter(isOp)
    .map((op) => describeOp(op));
  assert.ok(described.every(({ classes }) => classes.length === 1 && classes[0] === "interface"));
  const weighed = described
    .filter(({ nature }) => nature === "authored")
    .map(({ name, weight }) => [String(name), weight?.rung, weight?.effectOutside, weight?.neverUndone]);
  assert.deepEqual(weighed.sort(), [
    ["mark_photo", "reversible", false, false],
    ["say_sold_text", "reversible", false, false],
    ["translate_content", "reversible", true, false],
    ["withdraw_photo_mark", "reasoned", false, false],
  ]);
});
