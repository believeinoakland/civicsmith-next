// What analysis states of its exported rows, held to the tables it declares.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Row } from "@civicsmith/kernel-store";
import { ANALYSIS_PACKAGE, ANALYSIS_READINGS } from "../contract.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("every table whose rows travel in an export has a reading, and no other does", () => {
  const travelling = ANALYSIS_PACKAGE.tables
    .filter(({ exportClass, derivedFrom }) => exportClass !== "never" && derivedFrom.length === 0)
    .map((table) => table.name);
  assert.equal(ANALYSIS_READINGS.owner, ANALYSIS_PACKAGE.name);
  assert.deepEqual(Object.keys(ANALYSIS_READINGS.tables).sort(), [...travelling].map(String).sort());
});

// canon:hv0erp — An export carries its own manifest and is checked on both sides
test("a table, a workbook and a proposed structure name the capture they are read from, and a frozen table of uses none", () => {
  const capture = "a".repeat(64);
  const named = [{ held: "file", files: "captured", sha256: capture, size: null }];
  const read = (table: string, row: Row) => ANALYSIS_READINGS.tables[table]?.read(row, "meaning");
  assert.deepEqual(read("data_table", { capture, document: "DOC-1" })?.names, named);
  assert.deepEqual(read("data_table", { capture, document: null })?.names, []);
  assert.equal(read("data_table", { capture: "short", document: "DOC-1" }), null);
  assert.deepEqual(read("workbook", { capture })?.names, named);
  assert.deepEqual(read("calculation", { workbook: capture })?.names, named);
  assert.deepEqual(read("calculation", { workbook: null })?.names, []);
  assert.deepEqual(read("proposal", { proposal: JSON.stringify({ structure: { capture } }) })?.names, named);
  assert.deepEqual(read("proposal", { proposal: JSON.stringify({ types: { table: capture } }) })?.names, []);
  assert.equal(read("proposal", { proposal: "not json" }), null);
});
