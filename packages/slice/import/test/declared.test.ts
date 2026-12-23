// What import declares of its tables and its acts, held to what its contract says may leave, be cleared and be undone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256 } from "@civicsmith/kernel-grammar";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import * as contract from "../contract.ts";

const { tables } = contract.IMPORT_PACKAGE;

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("what is under way never leaves, and every table that travels has a reading, which names each imported file", () => {
  const travels = tables.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => String(name));
  for (const table of ["bringing", "given", "given_piece", "coming", "checking", "progress", "docket", "secret"])
    assert.ok(!travels.includes(table), table);
  const { tables: readings } = contract.IMPORT_READINGS;
  assert.deepEqual(Object.keys(readings).sort(), travels.sort());
  const digest = sha256("a file");
  const named = (table: string, row: Row) => readings[table]?.read(row, "meaning")?.names;
  assert.deepEqual(named("held", { sha: digest, bytes: 6 }), [
    { held: "file", files: "imported", sha256: digest, size: 6 },
  ]);
  assert.deepEqual(named("edition", { manifest: digest }), [
    { held: "file", files: "imported", sha256: digest, size: null },
  ]);
  assert.equal(readings.held?.read({}, "meaning"), null);
});

// canon:yw3b6b — A hidden project answers as an id that names nothing
test("each row of a project's rerun or applied statement is marked with the project, and goes with its purge", () => {
  const bundled = tables.filter(({ bundleColumn }) => bundleColumn !== null);
  assert.deepEqual(bundled.map(({ name, bundleColumn }) => [String(name), String(bundleColumn)]).sort(), [
    ["applied", "project"],
    ["applied_words", "project"],
    ["paired", "project"],
    ["rerun", "project"],
  ]);
});

const isOp = (value: unknown): value is Op<unknown, never, string, "authored"> =>
  typeof value === "object" &&
  value !== null &&
  Object.hasOwn((value as { readonly description?: object }).description ?? {}, "nature");

// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
test("every act is a member's at the rung its contract states, and the assistant only looks", () => {
  const described = Object.values(contract as Readonly<Record<string, unknown>>)
    .filter(isOp)
    .map((op) => describeOp(op));
  const acts = described.filter(({ nature }) => nature === "authored");
  assert.ok(acts.every(({ classes }) => classes.length === 1 && classes[0] === "interface"));
  assert.ok(
    described
      .filter(({ nature }) => nature !== "authored")
      .every(({ nature, classes }) => nature === "look" && classes.join() === "interface,assistant"),
  );
  const at = (rung: string) =>
    acts
      .filter(({ weight }) => weight?.rung === rung)
      .map(({ name }) => String(name))
      .sort();
  assert.deepEqual(at("terminal"), ["expunge_imported"]);
  assert.deepEqual(at("reasoned"), [
    "accept_imported",
    "apply_own_statement",
    "clear_flag",
    "file_materials",
    "flag_imported",
    "keep_acceptance",
    "take_off_statement",
    "withdraw_acceptance",
  ]);
  assert.deepEqual(
    acts.filter(({ weight }) => weight?.neverUndone).map(({ name }) => String(name)),
    ["expunge_imported"],
  );
});
