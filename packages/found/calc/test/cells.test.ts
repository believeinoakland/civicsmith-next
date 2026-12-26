// A spreadsheet's cell against its source, and against what is stated of it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { PHONE_LEFT_OUT } from "@civicsmith/found-jurisdictions";
import { type CellSource, type Figure, parseFigure, sameCell, sameStated, type TableField } from "../contract.ts";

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
  each({ value: "93.50", field: { name: "amount", type: "number" } }, ["93.5"], ["$93.5"]);
  // A cell's own mark wins over its column's.
  each({ value: "€93.50", field: dollars }, ["93.5", "€93.5"], ["$93.5"]);
});

test("a range agrees by both its ends, and a table's text that could be one only as the text it is", () => {
  each({ value: range, field: null }, ["93.5 to 500"], ["93.5", "500", "93.5 to 501"]);
  each({ value: "10-20", field: dollars }, ["10-20"], ["10 to 20", "10"]);
});

test("text agrees exactly, and an empty cell with an empty one", () => {
  each({ value: "Fees", field: null }, ["Fees"], ["fees", " Fees", ""]);
  each({ value: null, field: dollars }, [""], ["0"]);
  each({ value: true, field: null }, ["TRUE"], ["true", "1"]);
});

test("a cell of a field of text, or a field's name, agrees only as the text it is, though it reads as a number", () => {
  const fields: readonly (TableField | null)[] = [
    null,
    { name: "account", type: "string" },
    { name: "day", type: "date" },
  ];
  for (const field of fields) {
    each({ value: "007", field }, ["007"], ["7", "7.0", "0007"]);
    each({ value: "1,050", field }, ["1,050"], ["1050"]);
    each({ value: 7, field }, ["7"], ["7.0", "007"]);
  }
  // What was left out of two cells written alike needn't be the same.
  each({ value: PHONE_LEFT_OUT, field: { name: "payee", type: "string" } }, [], [PHONE_LEFT_OUT]);
  each({ value: "007", field: { name: "count", type: "integer" } }, ["007", "7", "7.0"], ["70"]);
});

// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
test("a number is read as its field's locale writes it, and one read two ways only as its own text", () => {
  const euros: TableField = { name: "betrag", type: "number", currency: "EUR", locale: "de-DE" };
  each({ value: "1.050,00", field: euros }, ["1050", "1.050,00", "1050,0", "€1.050"], ["1.05", "1,050.00", "105000"]);
  // The file holds one and five hundredths, though its source's own characters say a thousand and fifty.
  each({ value: "1.050", field: euros }, ["1050", "1.050,0"], ["1.050", "1.05"]);
  each({ value: "1,050", field: { ...euros, locale: "en-US" } }, ["1050", "1,050", "1050.0"], ["1.05", "1.050"]);
  each({ value: "1 050,5", field: { ...euros, locale: "fr-FR" } }, ["1050.5", "1 050,5"], ["1050"]);
  each({ value: "k. A.", field: euros }, ["k. A."], ["", "0"]);
  const unstated: TableField = { name: "amount", type: "number" };
  each({ value: "1,050", field: unstated }, ["1,050"], ["1050", "1.05"]);
  each({ value: "1.050", field: unstated }, ["1.050"], ["1050", "1.05"]);
  each({ value: "1050", field: unstated }, ["1050", "1050.00"], ["1,050"]);
  // A number given as one was read already.
  each({ value: 1.234, field: unstated }, ["1.234", "1.2340"], ["1234"]);
  each({ value: { value: "1050", sign: "+", precision: "exact" }, field: null }, ["1050", "1,050.00"], ["1,050"]);
});

test("a figure read two ways agrees with the text it was read from, and with no other that reads two ways", () => {
  const figure = (text: string): CellSource => {
    const read = parseFigure(text);
    assert.ok(read.ok, text);
    const { ok: _, ...value } = read;
    return { value, field: null };
  };
  each(figure("$1,050"), ["$1,050", "$1050", "1050", "$1,050.00"], ["1,050", "€1,050", "$1.050", "1.050"]);
  each(figure("1,050"), ["1,050", "1050"], ["$1,050", "1.050"]);
  each(figure("$1.234"), ["$1.234", "1.234", "1.2340"], ["$1,234", "1234"]);
  each(figure("$1,050 to $2,100"), ["$1,050 to $2,100", "$1050 to $2100"], ["$1,050", "1,050 to 2,100"]);
  // A cell that reads one way is judged by its number, though its characters are the figure's.
  const read: Figure = { value: "1050", sign: "+", precision: "exact", asRead: "1.050" };
  each({ value: read, field: null }, ["1050"], ["1.050"]);
  each({ value: { ...read, asRead: "$99" }, field: null }, ["1050"], ["$99"]);
});

test("a number a file holds with an exponent is read exactly", () => {
  const small: TableField = { name: "rate", type: "number", locale: "de-DE" };
  each({ value: "0,0001", field: small }, ["1E-4", "1e-04", "0.0001", "10E-5"], ["1E-5", "-1E-4", "1E-4%"]);
  each({ value: { value: "0.0001", sign: "+", precision: "exact" }, field: null }, ["1E-4"], ["1E+4", "1E-40"]);
  each({ value: "150", field: dollars }, ["1.50E+2", "1.5e2", "0.15E3"], ["1.50E+3", "1.51E+2"]);
  each({ value: "-150", field: dollars }, ["-1.50E+2"], ["1.50E+2"]);
  each({ value: 1e-7, field: { name: "rate", type: "number" } }, ["1.0E-7", "0.0000001", "1e-7"], ["1E-8"]);
  each({ value: 1e21, field: dollars }, ["1E+21", `1${"0".repeat(21)}`], ["1E+20"]);
  // Text is text, and an exponent past any a number has is none.
  each({ value: "12E3", field: { name: "account", type: "string" } }, ["12E3"], ["12000"]);
  each({ value: "1E9999", field: dollars }, ["1E9999"], ["1E9998", "1"]);
});

test("what is stated of a cell says neither more nor less than the cell", () => {
  for (const stated of ["3000000", "3,000,000.0"]) assert.equal(sameStated("3000000", stated), true, stated);
  for (const stated of ["$3,000,000", "3000000%", "about 3,000,000", "3000000 to 4000000"]) {
    assert.equal(sameStated("3000000", stated), false, stated);
    assert.equal(sameStated(stated, "3000000"), false, stated);
  }
});
