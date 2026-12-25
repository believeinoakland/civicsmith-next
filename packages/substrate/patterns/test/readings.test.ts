// What patterns states of its exported rows, held to the tables it declares.
import assert from "node:assert/strict";
import { test } from "node:test";
import { PATTERNS_PACKAGE, PATTERNS_READINGS } from "../contract.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("every table whose rows travel in an export has a reading, and no other does", () => {
  const travelling = PATTERNS_PACKAGE.tables
    .filter(({ exportClass, derivedFrom }) => exportClass !== "never" && derivedFrom.length === 0)
    .map((table) => table.name);
  assert.equal(PATTERNS_READINGS.owner, PATTERNS_PACKAGE.name);
  assert.deepEqual(Object.keys(PATTERNS_READINGS.tables).sort(), [...travelling].map(String).sort());
});
