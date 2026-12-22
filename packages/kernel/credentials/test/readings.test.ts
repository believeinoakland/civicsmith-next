// What credentials states of its exported rows, held to the tables it declares.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CREDENTIALS_PACKAGE, CREDENTIALS_READINGS } from "../contract.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("every table whose rows travel in an export has a reading, and no other does", () => {
  const travelling = CREDENTIALS_PACKAGE.tables
    .filter((table) => table.exportClass !== "never")
    .map((table) => table.name);
  assert.equal(CREDENTIALS_READINGS.owner, CREDENTIALS_PACKAGE.name);
  assert.deepEqual(Object.keys(CREDENTIALS_READINGS.tables).sort(), [...travelling].map(String).sort());
});
