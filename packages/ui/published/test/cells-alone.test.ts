// A place in a file of one table, as a CSV file is, told by its cells alone; and one in a sheet with a name of its own,
// with that name.
import assert from "node:assert/strict";
import test from "node:test";
import { type Said, say } from "@civicsmith/edge-words";
import type { Extent } from "@civicsmith/found-passages";
import { placeIn, readAlone } from "../src/rules.ts";

const ROSTER = "ab".repeat(32) as Parameters<typeof readAlone>[1]["passage"]["document"];
const CELL: Extent = { kind: "sheet-cell", ref: "csv!B2", sheet: "csv", cell: "B2" };
const RANGE: Extent = { kind: "sheet-range", ref: "csv!A1:C4", sheet: "csv", range: "A1:C4" };
const NAMED: Extent = { kind: "sheet-cell", ref: "Dues!B2", sheet: "Dues", cell: "B2" };
const placed = (extent: Extent): string => say(placeIn(extent) as Said);
/** A reading of words at a place, drawn as it stands beside an act. */
const read = (extent: Extent): string =>
  JSON.stringify(
    readAlone(
      { facts: { findings: [], chain: [], materials: [] }, gone: new Set(), published: false },
      { passage: { document: ROSTER, extent }, words: "40 dollars", text: "own" },
    ),
  );

// canon:ca9j12 — An extent names its kind and carries a form a person can read
test("cells of a CSV file are told alone, and a cell of a named sheet with its sheet", () => {
  assert.deepEqual([CELL, RANGE, { ...RANGE, run: 2 }, NAMED].map(placed), [
    "cell B2",
    "cells A1:C4",
    "cells A1:C4, run 2, counting the first as 0",
    "cell B2 of sheet Dues",
  ]);
  assert.ok([CELL, RANGE].every((extent) => !read(extent).includes("csv")));
  assert.ok(read(CELL).includes('"label":"B2"') && read(RANGE).includes('"label":"A1:C4"'));
  assert.ok(read(NAMED).includes('"label":"Dues!B2"'));
});
