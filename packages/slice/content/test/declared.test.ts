// What content declares of its tables and its acts, held to what its contract says may leave, be cleared and be undone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { CONTENT_PACKAGE, CONTENT_READINGS, affectedBy } = contract;
const { tables } = CONTENT_PACKAGE;
const namesOf = (which: (table: (typeof tables)[number]) => boolean): readonly string[] =>
  tables
    .filter(which)
    .map(({ name }) => String(name))
    .sort();

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("what waits to be made and the record of copies never leave, and every table that travels has a reading", () => {
  assert.deepEqual(
    namesOf(({ exportClass }) => exportClass === "never"),
    ["archive", "copy", "copy_file", "covered", "reached"],
  );
  assert.deepEqual(
    Object.keys(CONTENT_READINGS.tables).sort(),
    namesOf(({ exportClass }) => exportClass !== "never"),
  );
});

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:ymz66d — Content is never rewritten, and is removed only when its record is purged
test("every table about a document goes with it, and no piece, typing, attestation, account or mark is rewritten", () => {
  assert.deepEqual(
    namesOf(({ bundleColumn }) => bundleColumn === null),
    ["copy_file", "expunged", "reached"],
  );
  assert.deepEqual(
    namesOf(({ mode }) => mode === "mutable"),
    ["archive", "copy", "copy_file", "covered", "reached", "stale"],
  );
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" && value !== null && "description" in value;
const described = Object.values(contract as Readonly<Record<string, unknown>>)
  .filter(isOp)
  .map((op) => describeOp(op));

// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
// canon:zzyyeh — An attestation needs an extent, and a machine credential cannot attest
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
test("every act is a member's at its rung, an account on the ground of an observation, and the assistant proposes alone", () => {
  const acts = described.filter(({ nature }) => nature === "authored");
  assert.ok(acts.every(({ classes }) => classes.length === 1 && classes[0] === "interface"));
  const weighed = acts.map(({ name, weight }) => {
    if (weight === null || weight === undefined) throw new Error(`${name} has no weight`);
    return [String(name), weight.rung ?? weight.ground, weight.effectOutside];
  });
  assert.deepEqual(weighed.sort(), [
    ["attest_text", "reasoned", false],
    ["expunge_observation", "irreversible", false],
    ["mark_citable", "reversible", false],
    ["mark_photo", "reversible", false],
    ["open_observation", "reasoned", false],
    ["record_observation", "observation", false],
    ["translate_content", "reversible", true],
    ["type_part", "reversible", false],
    ["withdraw_attestation", "reasoned", false],
    ["withdraw_observation", "reasoned", false],
    ["withdraw_photo_mark", "reasoned", false],
  ]);
  // canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
  assert.deepEqual(
    acts
      .filter(({ weight }) => weight?.neverUndone)
      .map(({ name }) => String(name))
      .sort(),
    ["expunge_observation", "open_observation"],
  );
  assert.deepEqual(
    described.filter(({ nature }) => nature === "propose").map(({ name, classes }) => [String(name), [...classes]]),
    [["propose_citable", ["assistant"]]],
  );
});

// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
test("a grade says what it means for whoever cites the passage", () => {
  const at = { kind: "document", ref: "document" } as const;
  assert.deepEqual(
    [
      affectedBy({ grade: "A" }),
      affectedBy({ grade: "B", at }),
      affectedBy({ grade: "C", at, likeness: 0.8 }),
      affectedBy({ grade: "not_found" }),
      affectedBy({ grade: "undetermined", why: "typed" }),
    ],
    ["unaffected", "unaffected", "affected", "affected", "undetermined"],
  );
});
