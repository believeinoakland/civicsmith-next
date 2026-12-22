// What contracts states of its exported rows, held to the tables it declares.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CONTRACTS_PACKAGE, CONTRACTS_READINGS } from "../contract.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("every table whose rows travel in an export has a reading, and no other does", () => {
  const travelling = CONTRACTS_PACKAGE.tables
    .filter(({ exportClass, derivedFrom }) => exportClass !== "never" && derivedFrom.length === 0)
    .map((table) => table.name);
  assert.equal(CONTRACTS_READINGS.owner, CONTRACTS_PACKAGE.name);
  assert.deepEqual(Object.keys(CONTRACTS_READINGS.tables).sort(), [...travelling].map(String).sort());
});

// canon:hv0erp — An export carries its own manifest and is checked on both sides
test("a contract's versions are read as its history, each over the one before", () => {
  const read = CONTRACTS_READINGS.tables.version?.read;
  assert.ok(read);
  assert.deepEqual(read({ entity: "ENT-2026-0001", version: 1 }, "meaning")?.history, [
    { item: "contract:ENT-2026-0001", entry: "1", place: 1, base: null },
  ]);
  assert.deepEqual(read({ entity: "ENT-2026-0001", version: 2 }, "meaning")?.history, [
    { item: "contract:ENT-2026-0001", entry: "2", place: 2, base: "1" },
  ]);
  assert.equal(read({ entity: "ENT-2026-0001", version: 0 }, "meaning"), null);
});
