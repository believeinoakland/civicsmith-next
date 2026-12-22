// What bias states of its exported rows, held to the tables it declares.
import assert from "node:assert/strict";
import { test } from "node:test";
import { BIAS_PACKAGE, BIAS_READINGS } from "../contract.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("every table whose rows travel in an export has a reading, and no other does", () => {
  const travelling = BIAS_PACKAGE.tables
    .filter(({ exportClass, derivedFrom }) => exportClass !== "never" && derivedFrom.length === 0)
    .map((table) => String(table.name));
  assert.equal(BIAS_READINGS.owner, BIAS_PACKAGE.name);
  assert.deepEqual(Object.keys(BIAS_READINGS.tables).sort(), travelling.sort());
});

// canon:hv0erp — An export carries its own manifest and is checked on both sides
test("a revision is one entry of its set's history, and one expunged accounts for its gap", () => {
  const row = { set_id: "BIAS-2026-abcdefgh12345678", revision: 2 };
  const [entry] = BIAS_READINGS.tables.revision?.read(row, "meaning")?.history ?? [];
  assert.deepEqual(entry, { item: `bias_set:${row.set_id}`, entry: "2", place: 2, base: "1" });
  const marker = { table: "revision", key: row } as unknown as Parameters<typeof BIAS_READINGS.accounts>[0];
  assert.deepEqual(BIAS_READINGS.accounts(marker), { items: [entry?.item], texts: [] });
});
