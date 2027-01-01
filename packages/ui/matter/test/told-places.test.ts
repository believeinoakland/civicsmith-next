// What the matter's pages and the plan's tell of a place in a file of one table, as a CSV file is. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn } from "@civicsmith/ui-shell";
import { placeOf } from "../src/things.ts";

// canon:ca9j12 — An extent names its kind and carries a form a person can read
test("cells of a CSV file are told by themselves, and those of a workbook by their sheet too", () => {
  const range = { kind: "sheet-range", ref: "csv!A1:C3", sheet: "csv", range: "A1:C3" };
  const cell = { kind: "sheet-cell", ref: "csv!B2", sheet: "csv", cell: "B2" };
  assert.deepEqual(
    [range, cell, { ...range, ref: "Budget!A1:C3", sheet: "Budget" }].map((place) => keysIn(placeOf(place))),
    [["screen.document.cells"], ["screen.document.cell"], []],
  );
});
