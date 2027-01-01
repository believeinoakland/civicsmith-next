// What people states of its exported rows, held to the tables it declares.
import assert from "node:assert/strict";
import { test } from "node:test";
import { PEOPLE_EXPORT_CLASSES, PEOPLE_PACKAGE, PEOPLE_READINGS } from "../contract.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("every table whose rows travel in an export has a reading, and no other does", () => {
  const travelling = PEOPLE_PACKAGE.tables
    .filter(
      ({ exportClass, derivedFrom }) =>
        exportClass !== "never" && exportClass !== "leaves_locked" && derivedFrom.length === 0,
    )
    .map((table) => table.name);
  assert.equal(PEOPLE_READINGS.owner, PEOPLE_PACKAGE.name);
  assert.deepEqual(Object.keys(PEOPLE_READINGS.tables).sort(), [...travelling].map(String).sort());
});

// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
test("source links alone leave locked, and each kind of record leaves as its table says", () => {
  const classes = new Map(PEOPLE_PACKAGE.tables.map((table) => [String(table.name), table.exportClass]));
  assert.deepEqual(
    [...classes].filter(([, exportClass]) => exportClass === "leaves_locked").map(([name]) => name),
    ["source_link", "source_link_replaced", "source_link_removed", "source_link_read"],
  );
  for (const [kind, exportClass] of Object.entries(PEOPLE_EXPORT_CLASSES))
    assert.equal(classes.get(kind), exportClass, kind);
});
