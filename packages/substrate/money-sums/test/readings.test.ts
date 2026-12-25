// What this package states of its exported rows, held to the tables it declares.
import assert from "node:assert/strict";
import { test } from "node:test";
import { MONEY_SUMS_PACKAGE, MONEY_SUMS_READINGS } from "../contract.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("every table whose rows travel in an export has a reading, and no other does", () => {
  const travelling = MONEY_SUMS_PACKAGE.tables
    .filter(({ exportClass, derivedFrom }) => exportClass !== "never" && derivedFrom.length === 0)
    .map((table) => table.name);
  assert.equal(MONEY_SUMS_READINGS.owner, MONEY_SUMS_PACKAGE.name);
  assert.deepEqual(Object.keys(MONEY_SUMS_READINGS.tables).sort(), [...travelling].map(String).sort());
});

// canon:hv0erp — An export carries its own manifest and is checked on both sides
test("a detector's versions are read as its history, each over the one before", () => {
  const read = MONEY_SUMS_READINGS.tables.detector_version?.read;
  assert.ok(read);
  assert.deepEqual(read({ detector: "DET-1", version: 1 }, "meaning")?.history, [
    { item: "detector:DET-1", entry: "1", place: 1, base: null },
  ]);
  assert.deepEqual(read({ detector: "DET-1", version: 2 }, "meaning")?.history, [
    { item: "detector:DET-1", entry: "2", place: 2, base: "1" },
  ]);
  assert.equal(read({ detector: "DET-1", version: 0 }, "meaning"), null);
});
