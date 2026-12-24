// What authority states of its exported rows, held to the tables it declares.
import assert from "node:assert/strict";
import { test } from "node:test";
import { AUTHORITY_PACKAGE, AUTHORITY_READINGS } from "../contract.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("every table whose rows travel in an export has a reading, and no other does", () => {
  const travelling = AUTHORITY_PACKAGE.tables
    .filter((table) => table.exportClass !== "never")
    .map((table) => table.name);
  assert.equal(AUTHORITY_READINGS.owner, AUTHORITY_PACKAGE.name);
  assert.deepEqual(Object.keys(AUTHORITY_READINGS.tables).sort(), [...travelling].map(String).sort());
});

// canon:5eypw9 — Your account
test("no export carries what members chose for themselves, which nobody else reads", () => {
  const settings = AUTHORITY_PACKAGE.tables.find((table) => String(table.name) === "member_settings");
  assert.equal(settings?.exportClass, "never");
});
