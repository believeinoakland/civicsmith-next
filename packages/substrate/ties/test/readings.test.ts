// What ties states of its exported rows, held to the tables it declares.
import assert from "node:assert/strict";
import { test } from "node:test";
import { TIES_PACKAGE, TIES_READINGS } from "../contract.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("every table whose rows travel in an export has a reading, and no other does", () => {
  const travelling = TIES_PACKAGE.tables
    .filter(({ exportClass, derivedFrom }) => exportClass !== "never" && derivedFrom.length === 0)
    .map((table) => table.name);
  assert.equal(TIES_READINGS.owner, TIES_PACKAGE.name);
  assert.deepEqual(Object.keys(TIES_READINGS.tables).sort(), [...travelling].map(String).sort());
});

// canon:hv0erp — An export carries its own manifest and is checked on both sides
test("a system rule's history begins with the first version a member wrote, the second", () => {
  const read = TIES_READINGS.tables.rule?.read;
  assert.ok(read);
  assert.deepEqual(read({ rule: "pair", version: 2 }, "meaning")?.history, [
    { item: "rule:pair", entry: "2", place: 1, base: null },
  ]);
  assert.deepEqual(read({ rule: "pair", version: 3 }, "meaning")?.history, [
    { item: "rule:pair", entry: "3", place: 2, base: "2" },
  ]);
  assert.equal(read({ rule: "pair", version: 1 }, "meaning"), null);
});
