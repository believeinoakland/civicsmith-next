import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { REL, rels, sheet, sst, styles, xlsx, zip } from "./support/zip.ts";

const at = (sheet: string, range: string | null = null): C.CellsExtent => ({ sheet, range });

async function cells(b: Uint8Array, extent: C.CellsExtent): Promise<C.CellsRead> {
  const r = await C.readCells(b, extent);
  assert.equal(r.ok, true, JSON.stringify(r));
  return r as C.CellsRead;
}
async function book(b: Uint8Array): Promise<C.WorkbookRead> {
  const r = await C.readWorkbook(b);
  assert.equal(r.ok, true, JSON.stringify(r));
  return r as C.WorkbookRead;
}

const grid = xlsx({
  sheets: [
    {
      name: "Data",
      xml: sheet(
        `<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row>` +
          `<row r="2"><c r="A2" t="inlineStr"><is><t>north</t></is></c><c r="C2"><v>1.50E+2</v></c></row>` +
          `<row r="4"><c r="B4" t="b"><v>1</v></c><c r="C4" t="e"><v>#DIV/0!</v></c></row>`,
      ),
    },
    { name: "Other", xml: sheet(`<row r="1"><c r="A1" t="str"><f>Data!A1</f><v>region</v></c></row>`) },
  ],
  sharedStrings: sst(["region", "count"]),
});

test("several ranges of one workbook are read together, each as it is read alone, whatever another's answer is", async () => {
  const extents = [at("Data"), at("Other"), at("Gone"), at("Data", "A2:C4"), at("Data", "nowhere")] as C.SheetExtent[];
  const alone = await Promise.all(extents.map((one) => C.readCells(grid, one)));
  assert.deepEqual(await C.readSheets(grid, extents), alone);
  assert.deepEqual(
    alone.map((one) => (one.ok ? "read" : one.code)),
    ["read", "read", "sheet-absent", "read", "range-invalid"],
  );
  assert.deepEqual(await C.readSheets(new Uint8Array(), [at("Data")] as C.SheetExtent[]), [
    await C.readCells(new Uint8Array(), at("Data")),
  ]);
  assert.deepEqual(await C.readSheets(grid, []), []);
});

test("a constant stored as text that reads as a number is told, and nothing that rests on a country's way of writing", async () => {
  const texts = ["00123", " -1.5E+3 ", ".5", "1,234", "12 %", "1.2.3", "", "-"];
  const cell = (i: number): string => `<c r="A${i + 1}" t="s"><v>${i}</v></c>`;
  const rows = texts.map((_, i) => `<row r="${i + 1}">${cell(i)}</row>`).join("");
  const last = `<row r="9"><c r="A9"><v>7</v></c><c r="B9" t="inlineStr"><is><t>8</t></is></c><c r="C9" t="b"><v>1</v></c></row>`;
  const sharedStrings = sst(texts);
  const { constants } = await book(xlsx({ sheets: [{ name: "S", xml: sheet(rows + last) }], sharedStrings }));
  assert.deepEqual(
    constants.filter((c) => c.numberAsText).map((c) => c.cell),
    ["A1", "A2", "A3", "B9"],
  );
});

// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
test("a sheet's used cells are read from A1 as stored, an empty cell keeping its column and each row its number", async () => {
  const r = await cells(grid, at("Data"));
  assert.equal(r.format, "xlsx");
  assert.deepEqual(r.rowNumbers, [1, 2, 4]);
  assert.deepEqual(r.rows, [
    ["region", "count"],
    ["north", null, "1.50E+2"],
    [null, "TRUE", "#DIV/0!"],
  ]);
  assert.equal(r.firstColumn, 1);
  assert.equal(r.width, 3);
  assert.deepEqual(r.typed, [
    { row: 4, column: 2, kind: "boolean", stored: "1" },
    { row: 4, column: 3, kind: "error", stored: "#DIV/0!" },
  ]);
  assert.equal(r.dialect, null);
});

test("a range reads only its rectangle, its rows starting at the range's first column", async () => {
  const r = await cells(grid, at("Data", "$B$1:C4"));
  assert.equal(r.firstColumn, 2);
  assert.deepEqual(r.rows, [["count"], [null, "1.50E+2"], ["TRUE", "#DIV/0!"]]);
  assert.deepEqual(r.rowNumbers, [1, 2, 4]);
  const one = await cells(grid, at("Data", "a2"));
  assert.deepEqual(one.rows, [["north"]]);
});

test("a formula cell gives its cached value; one with none is undetermined, never computed", async () => {
  const r = await cells(grid, at("Other"));
  assert.deepEqual(r.rows, [["region"]]);
  const uncached = xlsx({
    sheets: [{ name: "S", xml: sheet(`<row r="1"><c r="A1"><f>1+1</f></c><c r="B1"><v>3</v></c></row>`) }],
  });
  const u = await cells(uncached, at("S"));
  assert.deepEqual(u.rows, [[null, "3"]]);
  assert.deepEqual(u.undetermined, [{ row: 1, column: 1, code: "formula-uncached" }]);
});

// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
test("an unknown sheet and a range that is not an A1 range on the grid are refused by name", async () => {
  assert.deepEqual(await C.readCells(grid, at("Nope")), {
    ok: false,
    code: "sheet-absent",
    at: null,
    extent: "Nope",
    sheets: 2,
  });
  for (const bad of ["A0:B2", "A1:B2:C3", "XFE1", "A1048577", "Sheet!A1", ""])
    assert.deepEqual(
      await C.readCells(grid, at("Data", bad)),
      { ok: false, code: "range-invalid", at: null, extent: bad, sheets: null },
      bad,
    );
});

// canon:m7p351 — A spreadsheet's date cells are read as dates, with the stored number kept beside
test("a number whose format is a date is read as its ISO date, the stored serial kept beside; times and plain numbers stay numbers", async () => {
  const b = xlsx({
    sheets: [
      {
        name: "S",
        xml: sheet(
          `<row r="1"><c r="A1" s="1"><v>45413</v></c><c r="B1" s="2"><v>45413</v></c><c r="C1" s="3"><v>45413.5</v></c>` +
            `<c r="D1" s="4"><v>0.5</v></c><c r="E1" s="5"><v>1.25</v></c><c r="F1" s="6"><v>45413</v></c><c r="G1"><v>45413</v></c>` +
            `<c r="H1" s="1" t="d"><v>2024-05-01T00:00:00Z</v></c></row>`,
        ),
      },
    ],
    styles: styles(
      { 164: "yyyy\\-mm\\-dd", 165: "d/m/yy\\ h:mm", 166: "[h]:mm:ss", 167: "0.00" },
      [0, 14, 164, 165, 21, 166, 167],
    ),
  });
  const r = await cells(b, at("S"));
  assert.deepEqual(r.rows[0], [
    "2024-05-01",
    "2024-05-01",
    "2024-05-01T12:00:00",
    "0.5",
    "1.25",
    "45413",
    "45413",
    "2024-05-01T00:00:00Z",
  ]);
  assert.deepEqual(r.typed, [
    { row: 1, column: 1, kind: "date", stored: "45413" },
    { row: 1, column: 2, kind: "date", stored: "45413" },
    { row: 1, column: 3, kind: "date", stored: "45413.5" },
    { row: 1, column: 8, kind: "date", stored: "2024-05-01T00:00:00Z" },
  ]);
});

test("the workbook's own date system: 1904 serials, and serials no date can express stay numbers", async () => {
  const mk = (cellsXml: string, pr = ""): Uint8Array =>
    xlsx({
      sheets: [{ name: "S", xml: sheet(`<row r="1">${cellsXml}</row>`) }],
      styles: styles({}, [14]),
      workbookPr: pr,
    });
  const b1904 = await cells(mk(`<c r="A1"><v>0</v></c><c r="B1"><v>44</v></c>`, '<workbookPr date1904="1"/>'), at("S"));
  assert.deepEqual(b1904.rows[0], ["1904-01-01", "1904-02-14"]);
  const odd = await cells(
    mk(
      `<c r="A1"><v>0</v></c><c r="B1"><v>60</v></c><c r="C1"><v>-5</v></c><c r="D1"><v>99999999</v></c><c r="E1"><v>1</v></c><c r="F1"><v>59</v></c><c r="G1"><v>61</v></c>`,
    ),
    at("S"),
  );
  assert.deepEqual(odd.rows[0], ["0", "60", "-5", "99999999", "1900-01-01", "1900-02-28", "1900-03-01"]);
});

test("a cell naming a shared string the workbook does not hold is undetermined, and a cell of an unknown type too", async () => {
  const b = xlsx({
    sheets: [{ name: "S", xml: sheet(`<row r="1"><c r="A1" t="s"><v>5</v></c><c r="B1" t="zz"><v>1</v></c></row>`) }],
    sharedStrings: sst(["only"]),
  });
  const r = await cells(b, at("S"));
  assert.deepEqual(r.rows, [[null, null]]);
  assert.deepEqual(r.undetermined, [
    { row: 1, column: 1, code: "shared-string-absent" },
    { row: 1, column: 2, code: "cell-type-unknown" },
  ]);
});

// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
test("a cell the file stores as a number is told from a text that reads as one, and from a date", async () => {
  const xml = sheet(
    `<row r="1"><c r="B1"><v>1.234</v></c><c r="C1" t="str"><v>1.234</v></c><c r="D1" s="1"><v>45000</v></c></row><row r="3"><c r="B3" t="inlineStr"><is><t>7</t></is></c><c r="C3"><f>1+1</f><v>2</v></c></row>`,
  );
  const read = await cells(xlsx({ sheets: [{ name: "S", xml }], styles: styles({}, [0, 14]) }), at("S"));
  assert.deepEqual(
    [read.rowNumbers, read.numbers],
    [
      [1, 3],
      [[2], [3]],
    ],
  );
});

test("phonetic runs are not a string's text, and rich text runs are joined", async () => {
  const b = xlsx({
    sheets: [{ name: "S", xml: sheet(`<row r="1"><c r="A1" t="s"><v>0</v></c></row>`) }],
    sharedStrings:
      '<?xml version="1.0"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><si><r><t>東</t></r><r><t>京</t></r><rPh sb="0" eb="1"><t>トウ</t></rPh></si></sst>',
  });
  assert.deepEqual((await cells(b, at("S"))).rows, [["東京"]]);
});

// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
test("a sheet part cut short, with rows out of order, or with a reference naming no character is refused, never read in part", async () => {
  for (const xml of [
    sheet(`<row r="1"><c r="A1"><v>1</v></c></row>`).slice(0, -30),
    sheet(`<row r="2"><c r="A2"><v>1</v></c></row><row r="1"><c r="A1"><v>1</v></c></row>`),
    sheet(`<row r="1"><c r="A1" t="inlineStr"><is><t>&#x110000;</t></is></c></row>`),
    sheet(`<row r="1"><c r="A2"><v>1</v></c></row>`),
  ]) {
    const r = await C.readCells(xlsx({ sheets: [{ name: "S", xml }] }), at("S"));
    assert.deepEqual(r, { ok: false, code: "part-malformed", part: "xl/worksheets/sheet1.xml", detail: null });
  }
  const noShared = xlsx({ sheets: [{ name: "S", xml: sheet("") }], sharedStrings: "<sst><si><t>x</si></sst>" });
  assert.deepEqual(await C.readCells(noShared, at("S")), {
    ok: false,
    code: "part-malformed",
    part: "xl/sharedStrings.xml",
    detail: null,
  });
});

test("a sheet whose part the package does not hold is refused as unreadable", async () => {
  const b = xlsx({ sheets: [{ name: "S", xml: sheet("") }] });
  const broken = zip([
    { name: "[Content_Types].xml", data: new TextDecoder().decode(unzipMember(b, "[Content_Types].xml")) },
    { name: "_rels/.rels", data: unzipMember(b, "_rels/.rels") },
    { name: "xl/workbook.xml", data: unzipMember(b, "xl/workbook.xml") },
    { name: "xl/_rels/workbook.xml.rels", data: unzipMember(b, "xl/_rels/workbook.xml.rels") },
  ]);
  const r = await C.readCells(broken, at("S"));
  assert.deepEqual(r, { ok: false, code: "part-unreadable", part: "xl/worksheets/sheet1.xml", detail: "part-absent" });
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("bytes that are not a ZIP, a ZIP of another office format and a ZIP claiming a type it does not prove are refused by code", async () => {
  assert.deepEqual(await C.readCells(new TextEncoder().encode("a,b\n"), at("S")), {
    ok: false,
    code: "not-a-workbook",
    detail: "not-a-zip",
  });
  const asDocx = zip([
    {
      name: "[Content_Types].xml",
      data:
        '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    },
    { name: "word/document.xml", data: "<w:document/>" },
  ]);
  assert.deepEqual(await C.readWorkbook(asDocx), { ok: false, code: "not-a-spreadsheet", detail: "docx" });
  const plain = zip([{ name: "a.txt", data: "x" }]);
  assert.deepEqual(await C.readWorkbook(plain), { ok: false, code: "not-a-spreadsheet", detail: "zip" });
  const unknown = xlsx({ sheets: [], mainType: "application/x-unknown+xml" });
  assert.deepEqual(await C.readWorkbook(unknown), {
    ok: false,
    code: "format-undetermined",
    detail: "opc-main-part-unrecognized",
  });
  assert.deepEqual(await C.readWorkbook(new Uint8Array(0)), { ok: false, code: "empty", at: null });
  assert.deepEqual(await C.readCells(new Uint8Array(0), at("S")), {
    ok: false,
    code: "empty",
    at: null,
    extent: null,
    sheets: null,
  });
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a workbook over the published spreadsheet limit is refused with its size; its declared sheet text over the limit too", async () => {
  const bound = readBounds.workbook.bytes.standard;
  const big = new Uint8Array(bound + 1);
  big.set([0x50, 0x4b, 0x03, 0x04]);
  assert.deepEqual(await C.readWorkbook(big), {
    ok: false,
    code: "over-limit",
    key: "limit.workbook.bytes",
    limit: bound,
    size: bound + 1,
  });
  const text = readBounds.xlsx.declared_text.standard;
  const claimed = xlsx({
    sheets: [{ name: "S", xml: sheet("") }],
    extra: [],
  });
  const swollen = zip(
    membersOf(claimed).map((m) => (m.name === "xl/worksheets/sheet1.xml" ? { ...m, declaredSize: text + 1 } : m)),
  );
  assert.deepEqual(await C.readCells(swollen, at("S")), {
    ok: false,
    code: "over-limit",
    key: "limit.xlsx.declared_text",
    limit: text,
    size: text + 1,
  });
});

test("more cells than a table holds in the range are refused with the count", async () => {
  const bound = readBounds.table.cells.standard;
  const rows: string[] = [];
  for (let r = 1; r <= bound / 4 + 1; r++)
    rows.push(
      `<row r="${r}"><c r="A${r}"><v>1</v></c><c r="B${r}"><v>1</v></c><c r="C${r}"><v>1</v></c><c r="D${r}"><v>1</v></c></row>`,
    );
  const r = await C.readCells(xlsx({ sheets: [{ name: "S", xml: sheet(rows.join("")) }] }), at("S"));
  assert.deepEqual(r, { ok: false, code: "over-limit", key: "limit.table.cells", limit: bound, size: bound + 4 });
});

// ---- the workbook's envelope ----

// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
test("a workbook's formulas are held beside their cached values, its constants by address, volatile calls marked", async () => {
  const b = xlsx({
    sheets: [
      {
        name: "In",
        xml: sheet(
          `<row r="1"><c r="A1"><v>10</v></c><c r="B1"><f>A1*2</f><v>20</v></c><c r="C1" t="str"><f>"NOW()"&amp;A1</f><v>NOW()10</v></c></row>` +
            `<row r="2"><c r="A2"><f>TODAY()</f><v>45413</v></c><c r="B2" t="b"><f>A1&gt;5</f><v>1</v></c><c r="C2"><f>rand ()</f></c></row>`,
        ),
      },
    ],
  });
  const w = await book(b);
  assert.equal(w.format, "xlsx");
  assert.equal(w.variant, null);
  assert.deepEqual(w.sheets, [{ name: "In", state: "visible" }]);
  assert.deepEqual(w.constants, [
    { sheet: "In", cell: "A1", value: "10", kind: null, stored: null, numberAsText: false },
  ]);
  assert.deepEqual(w.formulas, [
    {
      sheet: "In",
      cell: "B1",
      formula: "A1*2",
      cached: "20",
      cachedKind: null,
      cachedStored: null,
      cachedAsText: false,
      volatile: false,
      array: null,
    },
    {
      sheet: "In",
      cell: "C1",
      formula: '"NOW()"&A1',
      cached: "NOW()10",
      cachedKind: null,
      cachedStored: null,
      cachedAsText: true,
      volatile: false,
      array: null,
    },
    {
      sheet: "In",
      cell: "A2",
      formula: "TODAY()",
      cached: "45413",
      cachedKind: null,
      cachedStored: null,
      cachedAsText: false,
      volatile: true,
      array: null,
    },
    {
      sheet: "In",
      cell: "B2",
      formula: "A1>5",
      cached: "TRUE",
      cachedKind: "boolean",
      cachedStored: "1",
      cachedAsText: false,
      volatile: false,
      array: null,
    },
    {
      sheet: "In",
      cell: "C2",
      formula: "rand ()",
      cached: null,
      cachedKind: null,
      cachedStored: null,
      cachedAsText: false,
      volatile: true,
      array: null,
    },
  ]);
  assert.deepEqual(w.undetermined, []);
});

test("a shared formula's dependents carry their master's formula moved to their cell; an array formula's cells carry its range", async () => {
  const b = xlsx({
    sheets: [
      {
        name: "S",
        xml: sheet(
          `<row r="1"><c r="A1"><v>1</v></c><c r="B1"><f t="shared" ref="B1:B3" si="0">A1+$A$1+SUM(A:A)+"A1"</f><v>2</v></c></row>` +
            `<row r="2"><c r="A2"><v>2</v></c><c r="B2"><f t="shared" si="0"/><v>3</v></c></row>` +
            `<row r="3"><c r="A3"><v>3</v></c><c r="B3"><f t="shared" si="0"/><v>4</v></c>` +
            `<c r="C3"><f t="array" ref="C3:D3">A1:A2*2</f><v>2</v></c><c r="D3"><v>4</v></c></row>`,
        ),
      },
    ],
  });
  const w = await book(b);
  assert.deepEqual(
    w.formulas.map((f) => [f.cell, f.formula, f.cached, f.array]),
    [
      ["B1", 'A1+$A$1+SUM(A:A)+"A1"', "2", null],
      ["B2", 'A2+$A$1+SUM(A:A)+"A1"', "3", null],
      ["B3", 'A3+$A$1+SUM(A:A)+"A1"', "4", null],
      ["C3", "A1:A2*2", "2", "C3:D3"],
      ["D3", "A1:A2*2", "4", "C3:D3"],
    ],
  );
  assert.deepEqual(
    w.constants.map((c) => c.cell),
    ["A1", "A2", "A3"],
  );
});

test("hidden sheets, rows and columns are read as runs; defined names with their scope", async () => {
  const b = xlsx({
    sheets: [
      {
        name: "S",
        xml: sheet(
          `<row r="1"><c r="A1"><v>1</v></c></row><row r="2" hidden="1"/><row r="3" hidden="1"/><row r="5" hidden="true"/>`,
          `<cols><col min="2" max="4" hidden="1"/><col min="5" max="5"/></cols>`,
        ),
      },
      { name: "H", xml: sheet(""), state: "hidden" },
      { name: "V", xml: sheet(""), state: "veryHidden" },
    ],
    workbookExtra:
      '<definedNames><definedName name="Rate">S!$A$1</definedName><definedName name="Local" localSheetId="1">H!$B$2:$C$3</definedName></definedNames>',
  });
  const w = await book(b);
  assert.deepEqual(w.sheets, [
    { name: "S", state: "visible" },
    { name: "H", state: "hidden" },
    { name: "V", state: "very-hidden" },
  ]);
  assert.deepEqual(w.hidden, [
    { sheet: "S", what: "columns", first: 2, last: 4 },
    { sheet: "S", what: "rows", first: 2, last: 3 },
    { sheet: "S", what: "rows", first: 5, last: 5 },
    { sheet: "H", what: "sheet", state: "hidden" },
    { sheet: "V", what: "sheet", state: "very-hidden" },
  ]);
  assert.deepEqual(w.names, [
    { name: "Rate", sheet: null, refersTo: "S!$A$1" },
    { name: "Local", sheet: "H", refersTo: "H!$B$2:$C$3" },
  ]);
});

// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
test("a macro-enabled workbook's VBA project is read for its names, its macro sheets listed, and its external links recorded", async () => {
  const vba = new Uint8Array(readFileSync(new URL("./support/vba-sample.bin", import.meta.url)));
  const b = xlsx({
    mainType: "application/vnd.ms-excel.sheet.macroEnabled.main+xml",
    sheets: [
      {
        name: "S",
        xml: sheet(`<row r="1"><c r="A1"><f>[1]Other!A1</f><v>5</v></c></row>`),
        rels: rels([{ id: "rId1", type: `${REL}/hyperlink`, target: "https://example.org/", external: true }]),
      },
    ],
    extra: [
      { name: "xl/vbaProject.bin", data: vba },
      { name: "xl/macrosheets/sheet1.xml", data: "<xm:macrosheet/>" },
      { name: "xl/externalLinks/externalLink1.xml", data: "<externalLink/>" },
      {
        name: "xl/externalLinks/_rels/externalLink1.xml.rels",
        data: rels([{ id: "rId1", type: `${REL}/externalLinkPath`, target: "file:///C:/budget.xlsx", external: true }]),
      },
    ],
  });
  const w = await book(b);
  assert.equal(w.variant, "xlsm");
  assert.deepEqual(w.macros.parts, ["xl/vbaProject.bin", "xl/macrosheets/sheet1.xml"]);
  assert.deepEqual(w.macros.modules, ["ThisDocument", "Module1"]);
  assert.deepEqual(w.macros.autoRun, ["AutoOpen"]);
  assert.ok(w.macros.suspicious.includes("Shell"));
  assert.deepEqual(w.macros.unread, []);
  assert.deepEqual(w.externalLinks, [
    { part: "xl/worksheets/sheet1.xml", type: `${REL}/hyperlink`, target: "https://example.org/" },
    { part: "xl/externalLinks/externalLink1.xml", type: `${REL}/externalLinkPath`, target: "file:///C:/budget.xlsx" },
  ]);
  const plain = await book(grid);
  assert.deepEqual(plain.macros, { parts: [], modules: [], autoRun: [], suspicious: [], events: [], unread: [] });
  assert.deepEqual(plain.externalLinks, []);
});

test("a project that is not a compound file is listed as unread with its code", async () => {
  const b = xlsx({ sheets: [{ name: "S", xml: sheet("") }], extra: [{ name: "xl/vbaProject.bin", data: "not cfb" }] });
  const w = await book(b);
  assert.deepEqual(w.macros.unread, [{ part: "xl/vbaProject.bin", code: "cfb-invalid" }]);
});

test("a workbook with more cells than the workbook limit is refused with the count", async () => {
  const bound = readBounds.workbook.cells.standard;
  const rows: string[] = [];
  for (let r = 1; r <= bound / 2 + 1; r++)
    rows.push(`<row r="${r}"><c r="A${r}"><v>1</v></c><c r="B${r}"><v>2</v></c></row>`);
  const r = await C.readWorkbook(xlsx({ sheets: [{ name: "S", xml: sheet(rows.join("")) }] }));
  assert.deepEqual(r, { ok: false, code: "over-limit", key: "limit.workbook.cells", limit: bound, size: bound + 2 });
});

// ---- helpers reading the fixtures back, by node:zlib ----

import { inflateRawSync } from "node:zlib";

type RawMember = { name: string; data: Uint8Array };
function membersOf(b: Uint8Array): RawMember[] {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const out: RawMember[] = [];
  let at = 0;
  while (dv.getUint32(at, true) === 0x04034b50) {
    const method = dv.getUint16(at + 8, true);
    const csize = dv.getUint32(at + 18, true);
    const nlen = dv.getUint16(at + 26, true);
    const name = new TextDecoder().decode(b.subarray(at + 30, at + 30 + nlen));
    const raw = b.subarray(at + 30 + nlen, at + 30 + nlen + csize);
    out.push({ name, data: method === 8 ? new Uint8Array(inflateRawSync(raw)) : raw });
    at += 30 + nlen + csize;
  }
  return out;
}
function unzipMember(b: Uint8Array, name: string): Uint8Array {
  const m = membersOf(b).find((x) => x.name === name);
  assert.ok(m, name);
  return m.data;
}

// ---- the verifier's findings ----

const malformedPart = (part: string, detail: C.PartDetail | null = null): C.PartRefused => ({
  ok: false,
  code: "part-malformed",
  part,
  detail,
});
const one = (rows: string): Uint8Array => xlsx({ sheets: [{ name: "S", xml: sheet(rows) }] });

// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
test("an attribute holding an escaped < is read; a raw < in an attribute is malformed", async () => {
  const b = xlsx({
    sheets: [
      { name: "S", xml: sheet(`<row r="1"><c r="A1" s="1"><v>45413</v></c><c r="B1" s="2"><v>5</v></c></row>`) },
    ],
    styles: styles({ 164: "yyyy-mm-dd", 165: "[&lt;1000]0;0.0" }, [0, 164, 165]),
  });
  const r = await cells(b, at("S"));
  assert.deepEqual(r.rows, [["2024-05-01", "5"]]);
  const raw = one(`<row r="1"><c r="A1" t="str"><f>A2&lt;3</f><v>x</v></c></row>`);
  assert.deepEqual((await book(raw)).formulas[0]?.formula, "A2<3");
  const bad = one(`<row r="1"><c r="A<1"><v>1</v></c></row>`);
  assert.deepEqual(await C.readCells(bad, at("S")), malformedPart("xl/worksheets/sheet1.xml"));
});

test("a part declaring a document type is malformed, never read", async () => {
  const b = one(`<row r="1"><c r="A1"><v>1</v></c></row>`.replace("<row", "<row"));
  const typed = zipWith(b, "xl/worksheets/sheet1.xml", (x) =>
    x.replace('<?xml version="1.0"?>', '<?xml version="1.0"?><!DOCTYPE worksheet [<!ENTITY e "x">]>'),
  );
  assert.deepEqual(await C.readCells(typed, at("S")), malformedPart("xl/worksheets/sheet1.xml"));
});

test("each cell of an array formula is given its formula and range; arrays that overlap, or a range not at its own cell, are malformed", async () => {
  const w = await book(
    one(
      `<row r="1"><c r="A1"><f t="array" ref="A1:B2">ROW(A1:B2)</f><v>1</v></c><c r="B1"><v>1</v></c><c r="C1"><f t="array" ref="C1">1</f><v>1</v></c></row>` +
        `<row r="2"><c r="A2"><v>2</v></c><c r="B2"><v>2</v></c><c r="C2"><v>9</v></c></row>`,
    ),
  );
  assert.deepEqual(
    w.formulas.map((f) => [f.cell, f.formula, f.array]),
    [
      ["A1", "ROW(A1:B2)", "A1:B2"],
      ["B1", "ROW(A1:B2)", "A1:B2"],
      ["C1", "1", "C1"],
      ["A2", "ROW(A1:B2)", "A1:B2"],
      ["B2", "ROW(A1:B2)", "A1:B2"],
    ],
  );
  assert.deepEqual(
    w.constants.map((c) => c.cell),
    ["C2"],
  );
  const part = "xl/worksheets/sheet1.xml";
  const overlap = one(
    `<row r="1"><c r="A1"><f t="array" ref="A1:B2">1</f><v>1</v></c></row>` +
      `<row r="2"><c r="B2"><f t="array" ref="B2:C2">2</f><v>2</v></c></row>`,
  );
  assert.deepEqual(await C.readWorkbook(overlap), malformedPart(part));
  const elsewhere = one(`<row r="1"><c r="A1"><f t="array" ref="B1:C1">1</f><v>1</v></c></row>`);
  assert.deepEqual(await C.readWorkbook(elsewhere), malformedPart(part));
  const unstated = one(`<row r="1"><c r="A1"><f t="array">1</f><v>1</v></c></row>`);
  assert.deepEqual(await C.readWorkbook(unstated), malformedPart(part));
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a workbook part, its relationships or its styles declared over the structural limit are refused before inflation", async () => {
  const bound = readBounds.office.structural_part_bytes.standard;
  const over = (size: number): C.OverLimit => ({
    ok: false,
    code: "over-limit",
    key: "limit.office.structural_part_bytes",
    limit: bound,
    size,
  });
  for (const part of ["xl/styles.xml", "xl/workbook.xml", "xl/_rels/workbook.xml.rels"]) {
    const b = xlsx({ sheets: [{ name: "S", xml: sheet("") }], styles: styles({}, [0]) });
    const big = redeclare(b, part, bound + 1);
    assert.deepEqual(await C.readCells(big, at("S")), over(bound + 1), part);
    assert.deepEqual(await C.readWorkbook(big), over(bound + 1), part);
  }
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a relationships part that cannot be parsed refuses the workbook, never an incomplete list of links", async () => {
  const b = xlsx({ sheets: [{ name: "S", xml: sheet(""), rels: "<Relationships><broken" }] });
  assert.deepEqual(await C.readWorkbook(b), malformedPart("xl/worksheets/_rels/sheet1.xml.rels", "rels-unparseable"));
});

// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
test("macro parts are found by relationship, content type and root element, wherever they are stored", async () => {
  const vba = new Uint8Array(readFileSync(new URL("./support/vba-sample.bin", import.meta.url)));
  const ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
  const b = xlsx({
    mainType: "application/vnd.ms-excel.sheet.macroEnabled.main+xml",
    sheets: [
      { name: "S", xml: sheet(`<row r="1"><c r="A1"><v>1</v></c></row>`) },
      {
        name: "M",
        xml: `<?xml version="1.0"?><xm:macrosheet xmlns:xm="http://schemas.microsoft.com/office/excel/2006/main" ${ns}><sheetData><row r="1"><c r="A1"><f>EXEC("calc")</f><v>0</v></c></row></sheetData></xm:macrosheet>`,
      },
    ],
    extra: [
      {
        name: "_rels/.rels",
        data: rels([
          { id: "rId1", type: `${REL}/officeDocument`, target: "xl/workbook.xml" },
          {
            id: "rId2",
            type: "http://schemas.microsoft.com/office/2006/relationships/vbaProject",
            target: "xl/code.bin",
          },
        ]),
      },
      { name: "xl/code.bin", data: vba },
      { name: "xl/controls/x.bin", data: "x" },
    ],
  });
  const typed = zipWith(dedupe(b), "[Content_Types].xml", (x) =>
    x.replace(
      "</Types>",
      '<Override PartName="/xl/controls/x.bin" ContentType="application/vnd.ms-office.activeX"/></Types>',
    ),
  );
  const w = await book(typed);
  assert.deepEqual(w.macros.parts, ["xl/worksheets/sheet2.xml", "xl/code.bin", "xl/controls/x.bin"]);
  assert.deepEqual(w.macros.modules, ["ThisDocument", "Module1"]);
  assert.deepEqual(w.macros.autoRun, ["AutoOpen"]);
  assert.deepEqual(w.macros.unread, []);
  assert.ok(w.formulas.some((f) => f.sheet === "M" && f.formula === 'EXEC("calc")'));
});

test("SpreadsheetML's _xHHHH_ escapes are decoded in shared, inline and formula strings", async () => {
  const b = xlsx({
    sheets: [
      {
        name: "S",
        xml: sheet(
          `<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="inlineStr"><is><t>c_x0009_d</t></is></c>` +
            `<c r="C1" t="str"><f>"e"</f><v>e_x000A_f</v></c><c r="D1" t="s"><v>1</v></c></row>`,
        ),
      },
    ],
    sharedStrings: sst(["a_x000D_b", "_x005F_x0041_"]),
  });
  assert.deepEqual((await cells(b, at("S"))).rows, [["a\rb", "c\td", "e\nf", "_x0041_"]]);
});

test("a cell stated twice, or out of order in its row, makes its sheet malformed", async () => {
  const part = "xl/worksheets/sheet1.xml";
  for (const row of [
    `<row r="1"><c r="B1"><v>1</v></c><c r="B1"><v>2</v></c></row>`,
    `<row r="1"><c r="B1"><v>1</v></c><c r="A1"><v>3</v></c></row>`,
    `<row r="1"><c r="A1"><v>1</v></c><c><v>2</v></c><c r="B1"><v>3</v></c></row>`,
  ])
    assert.deepEqual(await C.readCells(one(row), at("S")), malformedPart(part), row);
});

test("a shared formula's dependent naming no master makes its sheet malformed", async () => {
  const b = one(`<row r="1"><c r="A1"><f t="shared" si="7"/><v>1</v></c></row>`);
  assert.deepEqual(await C.readWorkbook(b), malformedPart("xl/worksheets/sheet1.xml"));
});

test("a sheet's name stated twice, without regard to case, makes the workbook part malformed", async () => {
  const b = xlsx({
    sheets: [
      { name: "S", xml: sheet("") },
      { name: "s", xml: sheet("") },
    ],
  });
  assert.deepEqual(await C.readCells(b, at("S")), malformedPart("xl/workbook.xml"));
});

test("a part spelling U+FFFD in valid UTF-8 is read; one with a byte UTF-8 does not allow is undecodable", async () => {
  const ok = xlsx({
    sheets: [{ name: "S", xml: sheet(`<row r="1"><c r="A1" t="s"><v>0</v></c></row>`) }],
    sharedStrings: sst(["a\uFFFDb"]),
  });
  assert.deepEqual((await cells(ok, at("S"))).rows, [["a\uFFFDb"]]);
  const raw = new TextEncoder().encode(sst(["a?b"]));
  raw[new TextDecoder().decode(raw).indexOf("a?b") + 1] = 0xff;
  const bad = xlsx({
    sheets: [{ name: "S", xml: sheet(`<row r="1"><c r="A1" t="s"><v>0</v></c></row>`) }],
    extra: [{ name: "xl/sharedStrings.xml", data: raw }],
  });
  assert.deepEqual(await C.readCells(bad, at("S")), {
    ok: false,
    code: "part-undecodable",
    part: "xl/sharedStrings.xml",
    detail: null,
  });
});

test("a workbook listing more sheets than the sheet limit is refused with the count", async () => {
  const many = readBounds.sheet.sheets.standard;
  const list = Array.from({ length: many + 1 }, (_v, i) => `<sheet name="S${i}" sheetId="${i + 1}"/>`).join("");
  const b = xlsx({ sheets: [] });
  const wide = zipWith(b, "xl/workbook.xml", (x) => x.replace("<sheets></sheets>", `<sheets>${list}</sheets>`));
  const over: C.OverLimit = { ok: false, code: "over-limit", key: "limit.sheet.sheets", limit: many, size: many + 1 };
  assert.deepEqual(await C.readWorkbook(wide), over);
});

// ---- rewriting a fixture's members ----

/** The package with one member's text rewritten, every other member as it was. */
function zipWith(b: Uint8Array, name: string, change: (xml: string) => string): Uint8Array {
  return zip(
    membersOf(b).map((m) => ({
      name: m.name,
      data: m.name === name ? change(new TextDecoder().decode(m.data)) : m.data,
    })),
  );
}
/** The package with one member's declared size stated as `size`. */
function redeclare(b: Uint8Array, name: string, size: number): Uint8Array {
  return zip(membersOf(b).map((m) => (m.name === name ? { ...m, declaredSize: size } : m)));
}
/** The package with only the last member of each name kept, in the first one's place. */
function dedupe(b: Uint8Array): Uint8Array {
  const last = new Map<string, Uint8Array>();
  for (const m of membersOf(b)) last.set(m.name, m.data);
  return zip([...last].map(([name, data]) => ({ name, data })));
}
