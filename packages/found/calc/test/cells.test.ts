// A spreadsheet's cell against its source, and against what is stated of it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type CellSource, type Figure, sameCell, sameStated, type TableField } from "../contract.ts";

const dollars: TableField = { name: "amount", type: "number", currency: "USD" };
const rate: Figure = { value: "93.5", sign: "+", precision: "exact", currency: "USD" };
const range: Figure = { low: "93.5", high: "500", sign: "+", precision: "range" };

const each = (source: CellSource, same: readonly string[], other: readonly string[]) => {
  for (const held of same) assert.equal(sameCell(held, source), true, held);
  for (const held of other) assert.equal(sameCell(held, source), false, held);
};

// canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
test("a number agrees by its value, and what a cell states beside it must be its source's", () => {
  each({ value: rate, field: null }, ["93.50", "$93.50", "93.5 USD"], ["€93.50", "93.5%", "about 93.5", "93.51", ""]);
  each({ value: "93.50", field: dollars }, ["93.5", "$93.5"], ["€93.5", "93.5%"]);
  each({ value: "93.50", field: null }, ["93.5"], ["$93.5"]);
  // A cell's own mark wins over its column's.
  each({ value: "€93.50", field: dollars }, ["93.5", "€93.5"], ["$93.5"]);
});

test("a range agrees by both its ends, and a table's text that could be one only as the text it is", () => {
  each({ value: range, field: null }, ["93.5 to 500"], ["93.5", "500", "93.5 to 501"]);
  each({ value: "10-20", field: null }, ["10-20"], ["10 to 20"]);
});

test("text agrees exactly, and an empty cell with an empty one", () => {
  each({ value: "Fees", field: null }, ["Fees"], ["fees", " Fees", ""]);
  each({ value: null, field: dollars }, [""], ["0"]);
  each({ value: true, field: null }, ["TRUE"], ["true", "1"]);
});

test("what is stated of a cell says neither more nor less than the cell", () => {
  for (const stated of ["3000000", "3,000,000.0"]) assert.equal(sameStated("3000000", stated), true, stated);
  for (const stated of ["$3,000,000", "3000000%", "about 3,000,000", "3000000 to 4000000"]) {
    assert.equal(sameStated("3000000", stated), false, stated);
    assert.equal(sameStated(stated, "3000000"), false, stated);
  }
});
