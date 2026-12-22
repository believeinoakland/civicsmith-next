// What obligations states of its exported rows, held to the tables it declares.
import assert from "node:assert/strict";
import { test } from "node:test";
import { OBLIGATIONS_PACKAGE, OBLIGATIONS_READINGS } from "../contract.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("every table whose rows travel in an export has a reading, and no other does", () => {
  const travelling = OBLIGATIONS_PACKAGE.tables
    .filter(({ exportClass, derivedFrom }) => exportClass !== "never" && derivedFrom.length === 0)
    .map((table) => table.name);
  assert.equal(OBLIGATIONS_READINGS.owner, OBLIGATIONS_PACKAGE.name);
  assert.deepEqual(Object.keys(OBLIGATIONS_READINGS.tables).sort(), [...travelling].map(String).sort());
});

// canon:hv0erp — An export carries its own manifest and is checked on both sides
test("an obligation's versions are read as its history, each over the one before", () => {
  const read = OBLIGATIONS_READINGS.tables.version?.read;
  assert.ok(read);
  assert.deepEqual(read({ obligation: "OBL-1", version: 1 }, "meaning")?.history, [
    { item: "obligation:OBL-1", entry: "1", place: 1, base: null },
  ]);
  assert.deepEqual(read({ obligation: "OBL-1", version: 2 }, "meaning")?.history, [
    { item: "obligation:OBL-1", entry: "2", place: 2, base: "1" },
  ]);
  assert.equal(read({ obligation: "OBL-1", version: 0 }, "meaning"), null);
});

// canon:hv0erp — An export carries its own manifest and is checked on both sides
test("an obligation stands at one of the versions its history holds", () => {
  const stands = OBLIGATIONS_READINGS.tables.obligation?.read({ id: "OBL-1", version: 2 }, "meaning");
  assert.deepEqual(stands?.standsAt, [{ item: "obligation:OBL-1", entry: "2" }]);
  assert.equal(OBLIGATIONS_READINGS.tables.obligation?.read({ id: "OBL-1", version: null }, "meaning"), null);
});
