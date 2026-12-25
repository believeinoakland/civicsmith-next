// What the checks state of their exported rows, held to the tables they declare.
import assert from "node:assert/strict";
import { test } from "node:test";
import { INTEREST_CHECKS_PACKAGE, INTEREST_CHECKS_READINGS } from "../contract.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("every table whose rows travel in an export has a reading, and no other does", () => {
  const travelling = INTEREST_CHECKS_PACKAGE.tables
    .filter(({ exportClass, derivedFrom }) => exportClass !== "never" && derivedFrom.length === 0)
    .map((table) => table.name);
  assert.equal(INTEREST_CHECKS_READINGS.owner, INTEREST_CHECKS_PACKAGE.name);
  assert.deepEqual(Object.keys(INTEREST_CHECKS_READINGS.tables).sort(), [...travelling].map(String).sort());
});

// canon:hv0erp — An export carries its own manifest and is checked on both sides
test("an interest check's versions are read as its history, each over the one before", () => {
  const read = INTEREST_CHECKS_READINGS.tables.check_version?.read;
  assert.ok(read);
  assert.deepEqual(read({ check_id: "CHK-1", version: 1 }, "meaning")?.history, [
    { item: "interest_check:CHK-1", entry: "1", place: 1, base: null },
  ]);
  assert.deepEqual(read({ check_id: "CHK-1", version: 2 }, "meaning")?.history, [
    { item: "interest_check:CHK-1", entry: "2", place: 2, base: "1" },
  ]);
  assert.equal(read({ check_id: "CHK-1", version: 0 }, "meaning"), null);
});
