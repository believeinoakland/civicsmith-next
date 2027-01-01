// What this package states of its exported rows, held to the tables it declares.
import assert from "node:assert/strict";
import { test } from "node:test";
import { MEMBERS_PACKAGE, MEMBERS_READINGS } from "../contract.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("every table whose rows travel in an export has a reading, and no other does", () => {
  const travelling = MEMBERS_PACKAGE.tables
    .filter(({ exportClass }) => exportClass !== "never" && exportClass !== "leaves_locked")
    .map((table) => table.name);
  assert.equal(MEMBERS_READINGS.owner, MEMBERS_PACKAGE.name);
  assert.deepEqual(Object.keys(MEMBERS_READINGS.tables).sort(), [...travelling].map(String).sort());
});

// canon:5eypw9 — Your account
test("no export carries what members chose for themselves, which nobody else reads", () => {
  const settings = MEMBERS_PACKAGE.tables.find((table) => String(table.name) === "member_settings");
  assert.equal(settings?.exportClass, "never");
});
