import assert from "node:assert/strict";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";

function written(tables: readonly C.WriteTable[], steps: C.WriteSteps | null = null): C.Written {
  const w = C.writeSpreadsheet(tables, steps);
  assert.equal(w.ok, true, JSON.stringify(w));
  return w as C.Written;
}

test("a written spreadsheet opens as an XLSX workbook holding each table as a sheet, values typed as given", async () => {
  const w = written([
    {
      name: "Inputs",
      rows: [
        [{ text: "name" }, { text: "amount" }, { text: "paid" }],
        [{ text: " Smith & <Co> " }, { number: "-12.50" }, { boolean: true }],
        [null, { number: "1E-3" }, { boolean: false }],
      ],
    },
  ]);
  assert.equal(w.mediaType, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  const r = await C.readCells(w.bytes, { sheet: "Inputs", range: null });
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.deepEqual(r.rows, [
    ["name", "amount", "paid"],
    [" Smith & <Co> ", "-12.50", "TRUE"],
    [null, "1E-3", "FALSE"],
  ]);
});

// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
test("named steps are written on the last sheet, each name beside its formula and the value cached for it; nothing is computed", async () => {
  const w = written([{ name: "T", rows: [[{ number: "2" }], [{ number: "3" }]] }], {
    sheet: "Steps",
    steps: [
      { name: "total", result: { formula: "SUM(T!A1:A2)", cached: { number: "5" } } },
      { name: "label", result: { formula: 'IF(T!A1>1,"big","small")', cached: { text: "big" } } },
      { name: "check", result: { formula: "T!A1=2", cached: { boolean: true } } },
      { name: "open", result: { formula: "NOW()", cached: null } },
      { name: "given", result: { text: "computed elsewhere" } },
    ],
  });
  const b = await C.readWorkbook(w.bytes);
  assert.equal(b.ok, true);
  if (!b.ok) return;
  assert.deepEqual(b.sheets, [
    { name: "T", state: "visible" },
    { name: "Steps", state: "visible" },
  ]);
  assert.deepEqual(
    b.formulas.map((f) => [f.sheet, f.cell, f.formula, f.cached, f.cachedKind, f.volatile]),
    [
      ["Steps", "B1", "SUM(T!A1:A2)", "5", null, false],
      ["Steps", "B2", 'IF(T!A1>1,"big","small")', "big", null, false],
      ["Steps", "B3", "T!A1=2", "TRUE", "boolean", false],
      ["Steps", "B4", "NOW()", null, null, true],
    ],
  );
  assert.deepEqual(
    b.constants.filter((c) => c.sheet === "Steps").map((c) => [c.cell, c.value]),
    [
      ["A1", "total"],
      ["A2", "label"],
      ["A3", "check"],
      ["A4", "open"],
      ["A5", "given"],
      ["B5", "computed elsewhere"],
    ],
  );
});

test("a sheet name a spreadsheet cannot hold, or one already taken without regard to case, is refused", () => {
  for (const name of ["", "x".repeat(32), "a/b", "a[1]", "q?", "'quoted", "end'"])
    assert.deepEqual(C.writeSpreadsheet([{ name, rows: [] }], null), {
      ok: false,
      code: "sheet-name-invalid",
      sheet: name,
      cell: null,
    });
  assert.deepEqual(C.writeSpreadsheet([{ name: "Data", rows: [] }], { sheet: "DATA", steps: [] }), {
    ok: false,
    code: "sheet-name-taken",
    sheet: "DATA",
    cell: null,
  });
  assert.equal(C.writeSpreadsheet([{ name: "x".repeat(31), rows: [] }], null).ok, true);
});

test("a number that is not a decimal numeral, a formula written with its `=` or empty, and text XML cannot carry are refused at their cell", () => {
  const one = (cell: C.WriteCell): C.Written | C.WriteRefused | C.OverLimit =>
    C.writeSpreadsheet([{ name: "S", rows: [[null, cell]] }], null);
  for (const n of ["1,000", "NaN", "Infinity", "0x10", "", " 1", "+1", "01"])
    assert.deepEqual(one({ number: n }), { ok: false, code: "number-invalid", sheet: "S", cell: "B1" }, n);
  assert.deepEqual(one({ formula: "=A1", cached: null }), {
    ok: false,
    code: "formula-invalid",
    sheet: "S",
    cell: "B1",
  });
  assert.deepEqual(one({ formula: "", cached: null }), { ok: false, code: "formula-invalid", sheet: "S", cell: "B1" });
  assert.deepEqual(one({ formula: "A1", cached: { number: "x" } }), {
    ok: false,
    code: "number-invalid",
    sheet: "S",
    cell: "B1",
  });
  for (const t of ["a\u0001b", "\uffff", "\ud800 lone"])
    assert.deepEqual(one({ text: t }), { ok: false, code: "text-unwritable", sheet: "S", cell: "B1" });
  assert.deepEqual(C.writeSpreadsheet([{ name: "a\u0007", rows: [] }], null), {
    ok: false,
    code: "text-unwritable",
    sheet: "a\u0007",
    cell: null,
  });
  assert.equal(one({ text: "😀 tab\tand\nbreak" }).ok, true);
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("more rows or columns than the grid, a cell over a sheet's characters, too many sheets or too many bytes are refused", () => {
  const rows: C.WriteCell[][] = new Array(1_048_577).fill([]);
  assert.deepEqual(C.writeSpreadsheet([{ name: "S", rows }], null), {
    ok: false,
    code: "rows-over-grid",
    sheet: "S",
    cell: null,
  });
  const cols = readBounds.sheet.columns.standard;
  assert.deepEqual(C.writeSpreadsheet([{ name: "S", rows: [new Array(cols + 1).fill(null)] }], null), {
    ok: false,
    code: "over-limit",
    key: "limit.sheet.columns",
    limit: cols,
    size: cols + 1,
  });
  const chars = readBounds.sheet.cell_chars.standard;
  assert.equal(C.writeSpreadsheet([{ name: "S", rows: [[{ text: "a".repeat(chars) }]] }], null).ok, true);
  assert.deepEqual(C.writeSpreadsheet([{ name: "S", rows: [[{ text: "a".repeat(chars + 1) }]] }], null), {
    ok: false,
    code: "over-limit",
    key: "limit.sheet.cell_chars",
    limit: chars,
    size: chars + 1,
  });
  const many = readBounds.sheet.sheets.standard;
  const sheets = Array.from({ length: many + 1 }, (_v, i) => ({ name: `s${i}`, rows: [] }));
  assert.deepEqual(C.writeSpreadsheet(sheets, null), {
    ok: false,
    code: "over-limit",
    key: "limit.sheet.sheets",
    limit: many,
    size: many + 1,
  });
  const bytes = readBounds.workbook.bytes.standard;
  const big = C.writeSpreadsheet(
    [{ name: "S", rows: Array.from({ length: Math.ceil(bytes / chars) + 1 }, () => [{ text: "a".repeat(chars) }]) }],
    null,
  );
  assert.equal(big.ok, false);
  if (!big.ok) {
    assert.equal(big.code, "over-limit");
    if (big.code === "over-limit") {
      assert.equal(big.key, "limit.workbook.bytes");
      assert.equal(big.limit, bytes);
      // Refused at the row that crossed the limit: the size is the package so far, over it by less than one row.
      const row = new TextEncoder().encode(
        `<row r="${Math.ceil(bytes / chars)}"><c r="A1" t="inlineStr"><is><t xml:space="preserve">${"a".repeat(chars)}</t></is></c></row>`,
      ).length;
      assert.ok((big.size ?? 0) > bytes && (big.size ?? 0) <= bytes + row, String(big.size));
    }
  }
});

// ---- the verifier's findings ----

test("no table and no steps is refused: a workbook holds at least one sheet", () => {
  assert.deepEqual(C.writeSpreadsheet([], null), { ok: false, code: "sheets-none", sheet: null, cell: null });
});

test("a carriage return and an underscore that would begin an _xHHHH_ escape are written so every program reads the text back as given", async () => {
  const texts = ["a\r\nb", "_x0041_", "_x005F_x0041_", "_xZZ_ and _x12_"];
  const w = written([{ name: "S", rows: [texts.map((text) => ({ text }))] }], {
    sheet: "Steps",
    steps: [{ name: "x", result: { formula: '"a"', cached: { text: "_x000D_\r" } } }],
  });
  const xml = new TextDecoder().decode(w.bytes);
  assert.ok(xml.includes("a&#13;\nb"), "a carriage return is a character reference");
  assert.ok(xml.includes('<t xml:space="preserve">_x005F_x0041_</t>'), "the underscore is escaped");
  assert.ok(xml.includes("_x005F_x000D_&#13;</v>"), "a cached text is escaped as a cell's text is");
  const r = await C.readCells(w.bytes, { sheet: "S", range: null });
  assert.equal(r.ok, true);
  if (r.ok) assert.deepEqual(r.rows, [texts]);
  const steps = await C.readCells(w.bytes, { sheet: "Steps", range: null });
  assert.equal(steps.ok, true);
  if (steps.ok) assert.deepEqual(steps.rows, [["x", "_x000D_\r"]]);
});
