import assert from "node:assert/strict";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { ods, zip } from "./support/zip.ts";

const MAX = readBounds.ods.repeat_units.standard;
const table = (name: string, rows: string, attrs = ""): string =>
  `<table:table table:name="${name}"${attrs}>${rows}</table:table>`;
const row = (cells: string, attrs = ""): string =>
  `<table:table-row${attrs ? ` ${attrs}` : ""}>${cells}</table:table-row>`;
const text = (t: string, repeat = 1): string =>
  `<table:table-cell office:value-type="string"${repeat > 1 ? ` table:number-columns-repeated="${repeat}"` : ""}><text:p>${t}</text:p></table:table-cell>`;
const empty = (repeat = 1): string => `<table:table-cell table:number-columns-repeated="${repeat}"/>`;
const covered = (repeat = 1): string => `<table:covered-table-cell table:number-columns-repeated="${repeat}"/>`;
const spaces = (n: number): string => `<text:s text:c="${n}"/>`;

async function cells(b: Uint8Array, sheet: string, range: string | null = null): Promise<C.CellsRead> {
  const r = await C.readCells(b, { sheet, range });
  assert.equal(r.ok, true, JSON.stringify(r).slice(0, 400));
  return r as C.CellsRead;
}
async function book(b: Uint8Array): Promise<C.WorkbookRead> {
  const r = await C.readWorkbook(b);
  assert.equal(r.ok, true, JSON.stringify(r).slice(0, 400));
  return r as C.WorkbookRead;
}
const overRepeats = (size: number): C.OverLimit => ({
  ok: false,
  code: "over-limit",
  key: "limit.ods.repeat_units",
  limit: MAX,
  size,
});

test("each value is the attribute its type names, as written; the displayed text only where no value is stated", async () => {
  const c = (attrs: string, shown: string): string =>
    `<table:table-cell ${attrs}><text:p>${shown}</text:p></table:table-cell>`;
  const body = table(
    "V",
    row(
      c('office:value-type="float" office:value="0.1"', "0.10") +
        c('office:value-type="float" office:value="123456789012345678901234567890"', "1.2E+29") +
        c('office:value-type="percentage" office:value="0.125"', "12.50%") +
        c('office:value-type="currency" office:currency="USD" office:value="-1500.5"', "($1,500.50)"),
    ) +
      row(
        c('office:value-type="date" office:date-value="2026-10-05T13:30:00"', "10/05/26") +
          c('office:value-type="time" office:time-value="PT01H30M00S"', "01:30") +
          c('office:value-type="boolean" office:boolean-value="true"', "TRUE") +
          c('office:value-type="string" office:string-value="stated"', "shown"),
      ) +
      row(c('office:value-type="string"', "a&amp;b") + c("", "untyped text") + c('office:value-type="void"', "x")),
  );
  const r = await cells(ods(body), "V");
  assert.equal(r.format, "ods");
  assert.deepEqual(r.rows, [
    ["0.1", "123456789012345678901234567890", "0.125", "-1500.5"],
    ["2026-10-05T13:30:00", "PT01H30M00S", "TRUE", "stated"],
    ["a&b", "untyped text", null],
  ]);
  assert.deepEqual(r.typed, [
    { row: 2, column: 1, kind: "date", stored: "2026-10-05T13:30:00" },
    { row: 2, column: 3, kind: "boolean", stored: "true" },
  ]);
  assert.deepEqual(r.undetermined, [{ row: 3, column: 3, code: "cell-type-unknown" }]);
});

// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
test("addresses accumulate through repeats and covered cells: a value right of a merge keeps its column, and one under it its text", async () => {
  const merged = `<table:table-cell office:value-type="string" table:number-columns-spanned="2"><text:p>wide</text:p></table:table-cell>${covered()}`;
  const body = table(
    "M",
    row(merged + text("right")) +
      row(empty(3), 'table:number-rows-repeated="2"') +
      row(text("x", 2) + empty(5) + text("y")) +
      row(
        `${covered(3)}<table:covered-table-cell office:value-type="string"><text:p>ghost</text:p></table:covered-table-cell>${text("after")}`,
      ),
  );
  const r = await cells(ods(body), "M");
  assert.deepEqual(r.rowNumbers, [1, 4, 5]);
  assert.deepEqual(r.rows, [
    ["wide", null, "right"],
    ["x", "x", null, null, null, null, null, "y"],
    [null, null, null, "ghost", "after"],
  ]);
  const ranged = await cells(ods(body), "M", "B4:H5");
  assert.equal(ranged.firstColumn, 2);
  assert.deepEqual(ranged.rows, [
    ["x", null, null, null, null, null, "y"],
    [null, null, "ghost", "after"],
  ]);
});

test("a cell's paragraphs are joined by line breaks, spaces, tabs and breaks honoured, and its annotation left out", async () => {
  const cell =
    `<table:table-cell office:value-type="string"><office:annotation><text:p>a note</text:p></office:annotation>` +
    `<text:p>a${spaces(3)}b<text:tab/>c</text:p><text:p>d<text:line-break/>e</text:p></table:table-cell>`;
  const r = await cells(ods(table("T", row(cell))), "T");
  assert.deepEqual(r.rows, [["a   b\tc\nd\ne"]]);
});

test("a repeated row of cells is given at each of its rows", async () => {
  const r = await cells(ods(table("R", row(text("v", 2), 'table:number-rows-repeated="3"'))), "R");
  assert.deepEqual(r.rowNumbers, [1, 2, 3]);
  assert.deepEqual(r.rows, [
    ["v", "v"],
    ["v", "v"],
    ["v", "v"],
  ]);
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("rows × cells: 512 rows of 512 cells are read; 512 rows of 513 are refused with the count", async () => {
  const at = await cells(ods(table("S", row(text("v").repeat(512), 'table:number-rows-repeated="512"'))), "S");
  assert.equal(at.rows.length, 512);
  assert.equal(at.width, 512);
  assert.deepEqual(
    await C.readWorkbook(ods(table("S", row(text("v").repeat(513), 'table:number-rows-repeated="512"')))),
    overRepeats(513 * 512),
  );
  assert.deepEqual(
    await C.readWorkbook(ods(table("S", row(text("v", 513), 'table:number-rows-repeated="512"')))),
    overRepeats(513 * 512),
  );
});

test("a cell holding something past the grid's last column is refused with its column", async () => {
  const cols = readBounds.sheet.columns.standard;
  assert.equal((await cells(ods(table("S", row(text("v", cols)))), "S")).width, cols);
  assert.deepEqual(await C.readCells(ods(table("S", row(text("v", cols + 1)))), { sheet: "S", range: null }), {
    ok: false,
    code: "over-limit",
    key: "limit.sheet.columns",
    limit: cols,
    size: cols + 1,
  });
});

test("an empty run costs nothing, a hidden row run one unit however long, and each space at each address one", async () => {
  const body =
    row(text("v", 512) + empty(15000), 'table:number-rows-repeated="511"') +
    row(text("v", 511) + empty(15000)) +
    row(empty(1024), 'table:visibility="collapse" table:number-rows-repeated="1000000"') +
    row(empty(1024), 'table:number-rows-repeated="48000"');
  const w = await C.readCells(ods(table("S", body)), { sheet: "S", range: "A1:A1" });
  assert.equal(w.ok, true);
  assert.deepEqual(
    await C.readCells(ods(table("S", body + row(empty(), 'table:visibility="filter"'))), { sheet: "S", range: null }),
    overRepeats(MAX + 1),
  );
  const one = await cells(ods(table("S", row(text(`a${spaces(MAX - 1)}b`)))), "S");
  assert.equal(one.rows[0]?.[0], `a${" ".repeat(MAX - 1)}b`);
  assert.deepEqual(
    await C.readCells(ods(table("S", row(text(`a${spaces(MAX)}b`)))), { sheet: "S", range: null }),
    overRepeats(MAX + 1),
  );
  assert.equal((await cells(ods(table("S", row(text(spaces(131071), 2)))), "S")).rows[0]?.length, 2);
  assert.deepEqual(
    await C.readCells(ods(table("S", row(text(spaces(131072), 2)))), { sheet: "S", range: null }),
    overRepeats(MAX + 2),
  );
});

test("the repeat count is the workbook's: a sheet's units are added to the sheets' before it", async () => {
  const full = row(text("v").repeat(512), 'table:number-rows-repeated="512"');
  const b = ods(table("A", full) + table("B", row(text("w", 2))));
  assert.deepEqual(await C.readCells(b, { sheet: "B", range: null }), overRepeats(MAX + 2));
  assert.deepEqual(await C.readWorkbook(b), overRepeats(MAX + 2));
  const half = row(text("v").repeat(256), 'table:number-rows-repeated="512"');
  const r = await cells(ods(table("A", half) + table("B", row(text("w", 2)))), "B");
  assert.deepEqual(r.rows, [["w", "w"]]);
});

test("an unknown sheet is refused, and an OpenDocument package recognized only strictly", async () => {
  assert.deepEqual(await C.readCells(ods(table("A", row(text("v")))), { sheet: "B", range: null }), {
    ok: false,
    code: "sheet-absent",
    at: null,
    extent: "B",
    sheets: 1,
  });
  const notFirst = zip([
    { name: "content.xml", data: "<x/>" },
    { name: "mimetype", data: "application/vnd.oasis.opendocument.spreadsheet", stored: true },
    { name: "META-INF/manifest.xml", data: "<m/>" },
  ]);
  assert.deepEqual(await C.readWorkbook(notFirst), {
    ok: false,
    code: "format-undetermined",
    detail: "odf-mimetype-not-first",
  });
  const odt = zip([
    { name: "mimetype", data: "application/vnd.oasis.opendocument.text", stored: true },
    { name: "content.xml", data: "<x/>" },
    { name: "META-INF/manifest.xml", data: "<m/>" },
  ]);
  assert.deepEqual(await C.readWorkbook(odt), { ok: false, code: "not-a-spreadsheet", detail: "odt" });
});

test("content markup left open is refused as malformed", async () => {
  const bad = ods(table("S", row(text("v"))).slice(0, -20));
  assert.deepEqual(await C.readCells(bad, { sheet: "S", range: null }), {
    ok: false,
    code: "part-malformed",
    part: "content.xml",
    detail: null,
  });
});

test("a number stored as text is told from one stored as a number", async () => {
  const stated = `<table:table-cell office:value-type="float" office:value="5"><text:p>5</text:p></table:table-cell>`;
  const untyped = "<table:table-cell><text:p>6</text:p></table:table-cell>";
  const { constants } = await book(ods(table("S", row(text("00123") + stated + untyped))));
  assert.deepEqual(
    constants.map((c) => [c.value, c.numberAsText]),
    [
      ["00123", true],
      ["5", false],
      ["6", true],
    ],
  );
});

// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
test("a workbook's formulas are kept as written beside their cached values; an error is typed; nothing is recalculated", async () => {
  const body = table(
    "F",
    row(
      `<table:table-cell office:value-type="float" office:value="1"><text:p>1</text:p></table:table-cell>` +
        `<table:table-cell table:formula="of:=SUM([.A1:.A1])" office:value-type="float" office:value="3"><text:p>3.00</text:p></table:table-cell>` +
        `<table:table-cell table:formula="of:=1/0" office:value-type="string" calcext:value-type="error"><text:p>#DIV/0!</text:p></table:table-cell>` +
        `<table:table-cell table:formula="of:=NOW()"/>`,
    ),
  );
  const w = await book(ods(body));
  assert.equal(w.format, "ods");
  assert.deepEqual(w.constants, [
    { sheet: "F", cell: "A1", value: "1", kind: null, stored: null, numberAsText: false },
  ]);
  assert.deepEqual(w.formulas, [
    {
      sheet: "F",
      cell: "B1",
      formula: "of:=SUM([.A1:.A1])",
      cached: "3",
      cachedKind: null,
      cachedStored: null,
      cachedAsText: false,
      volatile: false,
      array: null,
    },
    {
      sheet: "F",
      cell: "C1",
      formula: "of:=1/0",
      cached: "#DIV/0!",
      cachedKind: "error",
      cachedStored: "#DIV/0!",
      cachedAsText: false,
      volatile: false,
      array: null,
    },
    {
      sheet: "F",
      cell: "D1",
      formula: "of:=NOW()",
      cached: null,
      cachedKind: null,
      cachedStored: null,
      cachedAsText: false,
      volatile: true,
      array: null,
    },
  ]);
});

test("hidden sheets from the element or its style, the element winning; hidden rows and columns as runs", async () => {
  const styles =
    '<style:style style:name="ta1" style:family="table"><style:table-properties table:display="false"/></style:style>' +
    '<style:style style:name="ta2" style:family="table"><style:table-properties table:display="true"/></style:style>';
  const body =
    table(
      "Shown",
      '<table:table-column table:number-columns-repeated="2"/><table:table-column table:visibility="collapse" table:number-columns-repeated="3"/>' +
        row(text("a")) +
        row(empty(), 'table:visibility="collapse" table:number-rows-repeated="4"'),
      ' table:style-name="ta2"',
    ) +
    table("ByStyle", row(text("b")), ' table:style-name="ta1"') +
    table("ElementWins", row(text("c")), ' table:style-name="ta1" table:display="true"') +
    table("Element", row(text("d")), ' table:display="false"');
  const w = await book(ods(body, { styles }));
  assert.deepEqual(w.sheets, [
    { name: "Shown", state: "visible" },
    { name: "ByStyle", state: "hidden" },
    { name: "ElementWins", state: "visible" },
    { name: "Element", state: "hidden" },
  ]);
  assert.deepEqual(w.hidden, [
    { sheet: "Shown", what: "columns", first: 3, last: 5 },
    { sheet: "Shown", what: "rows", first: 2, last: 5 },
    { sheet: "ByStyle", what: "sheet", state: "hidden" },
    { sheet: "Element", what: "sheet", state: "hidden" },
  ]);
});

// canon:m378h9 — No macro in a workbook is run, and no external link is followed
test("Basic and script parts, bound script events, named ranges and linked sheets are recorded, never run or followed", async () => {
  const before =
    '<office:scripts><office:event-listeners><script:event-listener script:language="ooo:script" script:event-name="office:load" xlink:href="vnd.sun.star.script:Standard.Module1.Main"/></office:event-listeners></office:scripts>';
  const body =
    table("S", `<table:table-source xlink:href="file:///budget.ods" table:table-name="Other"/>${row(text("v"))}`) +
    '<table:named-expressions><table:named-range table:name="Rate" table:base-cell-address="$S.$A$1" table:cell-range-address="$S.$A$1"/></table:named-expressions>';
  const w = await book(
    ods(body, {
      before,
      extra: [
        { name: "Basic/Standard/Module1.xml", data: "<script:module/>" },
        { name: "Basic/script-lc.xml", data: "<x/>" },
      ],
    }),
  );
  assert.deepEqual(w.macros, {
    parts: ["Basic/Standard/Module1.xml", "Basic/script-lc.xml"],
    modules: [],
    autoRun: [],
    suspicious: [],
    events: ["office:load"],
    unread: [
      { part: "Basic/Standard/Module1.xml", code: "macro-not-read" },
      { part: "Basic/script-lc.xml", code: "macro-not-read" },
    ],
  });
  assert.deepEqual(w.externalLinks, [{ part: "content.xml", type: "table-source", target: "file:///budget.ods" }]);
  assert.deepEqual(w.names, [{ name: "Rate", sheet: null, refersTo: "$S.$A$1" }]);
});

// ---- the verifier's findings ----

const malformedContent: C.PartRefused = { ok: false, code: "part-malformed", part: "content.xml", detail: null };

// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
test("a formula holding an escaped < is read as written", async () => {
  const f = `<table:table-cell table:formula="of:=[.B1]&lt;3" office:value-type="boolean" office:boolean-value="true"><text:p>TRUE</text:p></table:table-cell>`;
  const w = await book(ods(table("S", row(f))));
  assert.deepEqual(
    w.formulas.map((x) => [x.cell, x.formula, x.cached]),
    [["A1", "of:=[.B1]<3", "TRUE"]],
  );
});

test("elements are matched by namespace: another namespace's table is not a sheet's end, and any prefix bound to OpenDocument's is read", async () => {
  const foreign = `<table:table-cell office:value-type="string"><text:p>a<foo:table xmlns:foo="urn:example"/>b</text:p></table:table-cell>`;
  const r = await cells(ods(table("S", row(foreign + text("c")) + row(text("d")))), "S");
  assert.deepEqual(r.rows, [["ab", "c"], ["d"]]);
  const rebound =
    `<t:table xmlns:t="urn:oasis:names:tc:opendocument:xmlns:table:1.0" t:name="R"><t:table-row>` +
    `<t:table-cell office:value-type="float" office:value="7"><text:p>7</text:p></t:table-cell></t:table-row></t:table>`;
  assert.deepEqual((await cells(ods(rebound), "R")).rows, [["7"]]);
  const unbound = ods(table("S", row(`<table:table-cell><q:p>x</q:p></table:table-cell>`)));
  assert.deepEqual(await C.readCells(unbound, { sheet: "S", range: null }), malformedContent);
});

test("a table inside a sheet makes the content malformed, never a sheet ended early", async () => {
  const inner = `<table:table-cell><table:table table:name="I">${row(text("x"))}</table:table></table:table-cell>`;
  const b = ods(table("S", row(inner + text("y")) + row(text("z"))));
  assert.deepEqual(await C.readCells(b, { sheet: "S", range: null }), malformedContent);
  assert.deepEqual(await C.readWorkbook(b), malformedContent);
});

test("two sheets of the same name, without regard to case, make the content malformed", async () => {
  const b = ods(table("S", row(text("1"))) + table("s", row(text("x") + text("2"))));
  assert.deepEqual(await C.readCells(b, { sheet: "S", range: null }), malformedContent);
});

test("a matrix formula's range is given to each of its cells; matrices that overlap are malformed", async () => {
  const master = `<table:table-cell table:formula="of:=MUNIT(2)" table:number-matrix-columns-spanned="2" table:number-matrix-rows-spanned="2" office:value-type="float" office:value="1"><text:p>1</text:p></table:table-cell>`;
  const v = (n: string): string =>
    `<table:table-cell office:value-type="float" office:value="${n}"><text:p>${n}</text:p></table:table-cell>`;
  const w = await book(ods(table("M", row(master + v("0") + v("5")) + row(v("0") + v("1")))));
  assert.deepEqual(
    w.formulas.map((f) => [f.cell, f.formula, f.array]),
    [
      ["A1", "of:=MUNIT(2)", "A1:B2"],
      ["B1", "of:=MUNIT(2)", "A1:B2"],
      ["A2", "of:=MUNIT(2)", "A1:B2"],
      ["B2", "of:=MUNIT(2)", "A1:B2"],
    ],
  );
  assert.deepEqual(
    w.constants.map((c) => c.cell),
    ["C1"],
  );
  const second = master.replace("MUNIT(2)", "MUNIT(1)");
  const overlap = ods(table("M", row(master + v("0")) + row(v("0") + second)));
  assert.deepEqual(await C.readWorkbook(overlap), malformedContent);
});

test("a hyperlink out of the document is recorded as a link; one inside it is not", async () => {
  const link = (href: string): string =>
    `<table:table-cell office:value-type="string"><text:p><text:a xlink:href="${href}">go</text:a></text:p></table:table-cell>`;
  const w = await book(ods(table("S", row(link("https://example.org/x") + link("#S.A1")))));
  assert.deepEqual(w.externalLinks, [{ part: "content.xml", type: "a", target: "https://example.org/x" }]);
  assert.deepEqual(
    w.constants.map((c) => c.value),
    ["go", "go"],
  );
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("content declared over the ODS content limit is refused before it is inflated", async () => {
  const bound = readBounds.ods.content_xml.standard;
  const b = ods(table("S", row(text("v"))));
  const over = zip([
    { name: "mimetype", data: "application/vnd.oasis.opendocument.spreadsheet", stored: true },
    { name: "content.xml", data: memberText(b, "content.xml"), declaredSize: bound + 1 },
    { name: "META-INF/manifest.xml", data: memberText(b, "META-INF/manifest.xml") },
  ]);
  const refused: C.OverLimit = {
    ok: false,
    code: "over-limit",
    key: "limit.ods.content_xml",
    limit: bound,
    size: bound + 1,
  };
  assert.deepEqual(await C.readCells(over, { sheet: "S", range: null }), refused);
  assert.deepEqual(await C.readWorkbook(over), refused);
});

// A member's text, read back by node:zlib.
import { inflateRawSync } from "node:zlib";

function memberText(b: Uint8Array, name: string): string {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let at = 0;
  while (dv.getUint32(at, true) === 0x04034b50) {
    const method = dv.getUint16(at + 8, true);
    const csize = dv.getUint32(at + 18, true);
    const nlen = dv.getUint16(at + 26, true);
    const raw = b.subarray(at + 30 + nlen, at + 30 + nlen + csize);
    if (new TextDecoder().decode(b.subarray(at + 30, at + 30 + nlen)) === name)
      return new TextDecoder().decode(method === 8 ? inflateRawSync(raw) : raw);
    at += 30 + nlen + csize;
  }
  throw new Error(name);
}

test("several ranges of one workbook are read together, each as it is read alone", async () => {
  const b = ods(table("R", row(text("v", 2))) + table("Q", row(text("w", 1))));
  const extents = [
    { sheet: "Q", range: null },
    { sheet: "R", range: "B1" },
    { sheet: "Gone", range: null },
  ];
  assert.deepEqual(await C.readSheets(b, extents), await Promise.all(extents.map((one) => C.readCells(b, one))));
});
