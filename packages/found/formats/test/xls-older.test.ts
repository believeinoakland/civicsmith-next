// Excel 2, 3 and 4: sheets whose files are no compound files, and Excel 4's workbooks, through every reading.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as C from "../contract.ts";
import { linesOf, structureOf, told, unreadOf, whole } from "./support/rows.ts";
import { analysedWithin, readWithin } from "./support/small-heap.ts";
import { rec, repeated, rk, stream, u16, u32, valued } from "./support/xls.ts";
import * as O from "./support/xls-older.ts";

const { cat, written, alone, workbook4 } = O;
const VERSIONS = [2, 3, 4] as const;
const PAGE = O.codePage(1252);

async function book(bytes: Uint8Array): Promise<C.WorkbookRead> {
  const r = await C.readWorkbook(bytes);
  assert.ok(r.ok, JSON.stringify(r));
  return r;
}
async function rowsOf(bytes: Uint8Array, sheet = "Sheet1"): Promise<C.CellsRead["rows"]> {
  const r = await C.readCells(bytes, { sheet, range: null });
  assert.ok(r.ok, JSON.stringify(r));
  return r.rows;
}
const formulas = async (bytes: Uint8Array): Promise<string[]> => (await book(bytes)).formulas.map((f) => f.formula);
/** A formula's tokens: a whole number, and a cell by its row and column from zero, both relative. */
const int = (n: number): number[] => [0x1e, n & 255, n >> 8];
const ref = (row: number, column: number): number[] => [0x44, row & 255, (row >> 8) | 0xc0, column];

// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
// canon:m7p351 — A spreadsheet's date cells are read as dates, with the stored number kept beside
test("each kind of cell is read in each version's own form, by every reading alike", async () => {
  for (const v of VERSIONS) {
    const w = written(v);
    const bytes = alone(v, [
      PAGE,
      w.styles(["General", "0.00", "d/m/yy"], [0, 1, 2]),
      w.label(0, 0, "Caf\xe9"),
      v === 2 ? rec(0x0002, u16(0, 1), [0, 0, 0], u16(40_000)) : rk(0, 1, (40_000 << 2) | 2),
      w.num(0, 2, -1.5, 1),
      w.num(1, 0, 33_000, 2),
      w.boolErr(1, 1, 1, false),
      w.boolErr(1, 2, 42, true),
      w.formula(2, 0, int(7), { value: 7 }),
      w.formula(2, 1, [0x17, 2, 0x68, 0x69], { value: valued(0) }),
      w.string("hi"),
      w.formula(2, 2, [0x1d, 0], { value: valued(1, 0) }),
      w.label(3, 0, "00123"),
      w.num(16_383, 255, 3),
    ]);
    const rows = await rowsOf(bytes);
    assert.deepEqual(rows.slice(0, 3), [
      ["Café", "40000", "-1.5"],
      ["1990-05-07", "TRUE", "#N/A"],
      ["7", "hi", "FALSE"],
    ]);
    assert.equal(rows[4]?.[255], "3");
    const read = await whole(bytes, "xls");
    assert.deepEqual(linesOf(read).slice(0, 3), [
      [1, "Café\t40000\t-1.5"],
      [2, "1990-05-07\tTRUE\t#N/A"],
      [3, "7\thi\tFALSE"],
    ]);
    assert.deepEqual(read.head.encoding, { encoding: "windows-1252", assumed: false, replaced: 0, disagree: null });
    assert.deepEqual(read.unread, []);
    const { format, sheets, constants } = await book(bytes);
    assert.deepEqual([format, sheets], ["xls", [{ name: "Sheet1", state: "visible" }]]);
    assert.deepEqual(constants[3], {
      sheet: "Sheet1",
      cell: "A2",
      value: "1990-05-07",
      kind: "date",
      stored: "33000",
      numberAsText: false,
    });
    assert.deepEqual(
      constants.filter((c) => c.numberAsText).map((c) => c.cell),
      ["A4"],
    );
  }
});

test("a style past Excel 2's 62, one the file does not hold, and a file with no styles are each told", async () => {
  const w = written(2);
  const styles = Array.from({ length: 71 }, (_, i) => (i === 70 ? 1 : 0));
  const past = alone(2, [PAGE, w.styles(["General", "d/m/yy"], styles), w.num(0, 0, 1, 70), w.num(0, 1, 1, 80)]);
  const read = await C.readCells(past, { sheet: "Sheet1", range: null });
  assert.ok(read.ok);
  assert.deepEqual(read.rows, [["1900-01-01", null]]);
  assert.deepEqual(read.undetermined, [{ row: 1, column: 2, code: "cell-type-unknown" }]);
  // The first Excel for Windows lists no styles: a cell names its format itself.
  const bare = alone(2, [
    O.DATES_FROM_1904,
    w.styles(["General", "d/m/yy"], []),
    rec(3, u16(0, 0), [0, 1, 0], O.f64(1)),
  ]);
  assert.deepEqual(await rowsOf(bare), [["1904-01-02"]]);
});

// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
test("a formula is spelled from the tokens of the version that wrote it", async () => {
  for (const v of VERSIONS) {
    const w = written(v);
    const number = (n: number): number[] => (v === 4 ? u16(n) : [n]) as number[];
    const wide = (n: number): number[] => (v === 2 ? [n] : [n & 255, n >> 8]);
    const pad = (n: number): number[] => new Array(n).fill(0);
    const bytes = alone(v, [
      PAGE,
      w.name("rate", [0x44, 0, 0, 0]),
      w.formula(0, 0, [...ref(1, 0), 0x44, 1, 0, 1, 0x03, 0x15, ...int(2), 0x05], { value: 6 }),
      // A function of a fixed number of arguments, one of any, and a sum of one.
      w.formula(0, 1, [...ref(1, 0), 0x41, ...number(24)]),
      w.formula(0, 2, [...ref(1, 0), ...int(1), 0x42, 2, ...number(7)]),
      w.formula(0, 3, [0x25, 0, 0xc0, 2, 0xc0, 0, 1, 0x19, 0x10, ...wide(0)]),
      // A choice, with the places of what it chooses.
      w.formula(1, 1, [...int(1), 0x19, 4, ...wide(1), ...wide(4), ...wide(9), ...int(8), 0x42, 2, ...number(100)]),
      w.formula(1, 2, [0x43, 1, 0, ...pad(v === 2 ? 5 : 8)]),
      w.formula(1, 3, [0x60, ...pad(v === 2 ? 6 : 7)], { extra: [2, 1, 0, 1, ...O.f64(1.5), 2, 1, 0x78] }),
      // A sheet of another file: how these versions write which is described nowhere, so it is not spelled.
      w.formula(2, 0, [0x1a, ...pad(v === 2 ? 7 : 10), ...ref(0, 0), 0x1b, ...pad(v === 2 ? 3 : 4)], { value: 5 }),
      w.formula(3, 0, v === 2 ? [1, 3, 0, 0] : [1, 3, 0, 0, 0], { value: 9 }),
      w.array(3, 4, 0, 0, int(9)),
      w.formula(4, 0, v === 2 ? [1, 3, 0, 0] : [1, 3, 0, 0, 0], { value: 9 }),
    ]);
    const read = await book(bytes);
    assert.deepEqual(
      read.formulas.map((f) => [f.cell, f.formula, f.array]),
      [
        ["A1", "(A2+$B$2)*2", null],
        ["B1", "ABS(A2)", null],
        ["C1", "MAX(A2,1)", null],
        ["D1", "SUM(A1:B3)", null],
        ["B2", "CHOOSE(1,8)", null],
        ["C2", "rate", null],
        ["D2", '{1.5,"x"}', null],
        ["A3", "", null],
        ["A4", "9", "A4:A5"],
        ["A5", "9", "A4:A5"],
      ],
    );
    assert.equal(read.formulas[7]?.cached, "5");
    assert.ok(read.undetermined.some((u) => u.code === "formula-unreadable"));
    assert.deepEqual(read.names, [{ name: "rate", sheet: null, refersTo: "$A$1" }]);
  }
  // Functions whose names, or whose number of arguments, are not what they later were.
  const w2 = written(2);
  const w3 = written(3);
  assert.deepEqual(await formulas(alone(2, [PAGE, w2.formula(0, 0, [...int(1), 0x41, 197])])), ["TRUNC(1)"]);
  const japanese = [w3.formula(0, 0, [...int(1), 0x42, 1, 204]), w3.formula(0, 1, [0x17, 1, 0x61, 0x41, 215])];
  assert.deepEqual(await formulas(alone(3, [PAGE, ...japanese])), ["YEN(1)", 'JIS("a")']);
  const table = [w2.formula(1, 1, [2, 1, 0, 1], { value: 4 }), rec(0x0036, u16(1, 2), [1, 1, 0, 1], u16(0, 0))];
  const read = await book(alone(2, [PAGE, ...table]));
  assert.deepEqual(
    read.formulas.map((f) => [f.formula, f.array]),
    [["TABLE(A1,)", "B2:B3"]],
  );
});

// canon:vkfdk1 — What the envelope adds
// canon:8ghvb1 — Undetermined is a first-class answer
test("what a sheet carries beside its cells is read, and what of it is not is stated", async () => {
  for (const v of VERSIONS) {
    const w = written(v);
    const drawn =
      v === 2
        ? []
        : [
            w.object(6, 4, 1, "Boxed words", 3),
            w.object(7, 5, 1, "Press", 0, true),
            w.object(2, 6, 1),
            w.object(8, 7, 2),
            rec(0x007f, u16(9, 1), u32(4), [1, 2, 3, 4]),
            w.object(5, 9, 3),
            w.bof(O.CHART),
            rec(0x100d, u16(0), [5], O.latin("Sales")),
            O.EOF,
          ];
    const bytes = alone(v, [
      PAGE,
      O.header("&LReport &P"),
      O.footer(""),
      w.columns(1, 2, true),
      w.row(3, true),
      O.link("\x01other.xls"),
      O.link("\x02"),
      w.num(3, 0, 1),
      O.note(3, 0, "A note"),
      ...drawn,
      O.window(true),
    ]);
    const read = await whole(bytes, "xls");
    const beside = told(read).filter(([kind]) => kind !== "sheet-rows");
    const boxes = [
      ["text-box", "Sheet1 text box", "Boxed words"],
      ["text-box", "Sheet1 text box #2", "Press"],
    ];
    assert.deepEqual(
      beside.map(([kind, , text]) => [kind, text]),
      [
        ["cell-note", "A note"],
        ...(v === 2 ? [] : boxes.map(([kind, , text]) => [kind, text])),
        ["header", "Report"],
        ...(v === 2 ? [] : [["graphic-text", "Sales"]]),
      ],
    );
    assert.ok(read.units.every((u) => u.hidden));
    const part = "Workbook/Sheet1";
    const at = { kind: "sheet-cell", ref: "Sheet1!C8", sheet: "Sheet1", cell: "C8" } as const;
    const missing = [unreadOf("part-not-opened", { part, count: 1 }), unreadOf("picture-unread", { part, at })];
    assert.deepEqual(read.unread, v === 2 ? [] : missing);
    const structure = await structureOf(bytes, "xls");
    assert.deepEqual(structure.active, [{ kind: "external", link: { part, type: "SupBook", target: "other.xls" } }]);
    assert.equal(structure.images?.length, v === 2 ? 0 : 1);
    const envelope = await book(bytes);
    assert.deepEqual(envelope.hidden, [
      { sheet: "Sheet1", what: "sheet", state: "hidden" },
      { sheet: "Sheet1", what: "columns", first: 2, last: 3 },
      { sheet: "Sheet1", what: "rows", first: 4, last: 4 },
    ]);
    assert.deepEqual(envelope.externalLinks, [{ part, type: "SupBook", target: "other.xls" }]);
  }
});

test("a file that is a chart or a macro sheet alone is read as what it is", async () => {
  for (const v of VERSIONS) {
    const chart = await whole(alone(v, [rec(0x1033), rec(0x100d, u16(0), [5], O.latin("Sales"))], O.CHART), "xls");
    assert.deepEqual(told(chart), [["graphic-text", "Sheet1 chart", "Sales"]]);
    assert.deepEqual(chart.unread, [unreadOf("part-not-opened", { part: "Workbook/Sheet1", count: 1 })]);
    // Nothing states a code page, so the one read by is assumed.
    assert.deepEqual([chart.head.encoding?.encoding, chart.head.encoding?.assumed], ["windows-1252", true]);
    const macro = await book(alone(v, [PAGE, written(v).num(0, 0, 1)], O.MACRO));
    assert.deepEqual(macro.macros.parts, ["Workbook/Sheet1"]);
  }
});

// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
test("each sheet of an Excel 4 workbook is read by its own styles, dates, code page, names and links", async () => {
  const w = written(4);
  const bytes = workbook4(
    [
      { name: "Second", records: [O.codePage(1251), O.DATES_FROM_1904, w.styles(["d/m/yy"], [0]), w.num(0, 0, 1)] },
      {
        name: "First",
        records: [PAGE, w.name("x", int(1)), O.link("\x01\x09Second"), w.label(0, 0, "\xe9"), w.num(0, 1, 1)],
      },
      { name: "Go", records: [w.num(0, 0, 1)], kind: O.MACRO },
    ],
    { listed: ["First", "Elsewhere", "Second", "Go"] },
  );
  const read = await whole(bytes, "xls");
  assert.deepEqual(
    read.units.map((u) => [u.place.ref, u.text]),
    [
      ["First!A1:B1", "é\t1"],
      ["Second!A1:A1", "1904-01-02"],
      ["Go!A1:A1", "1"],
    ],
  );
  const { sheets, names, externalLinks, macros } = await book(bytes);
  assert.deepEqual(
    sheets.map((s) => s.name),
    ["First", "Second", "Go"],
  );
  assert.deepEqual(names, [{ name: "x", sheet: "First", refersTo: "1" }]);
  // One the workbook lists and does not hold stands in a file of its own.
  assert.deepEqual(externalLinks, [{ part: "Workbook", type: null, target: "Elsewhere" }]);
  assert.deepEqual(macros.parts, ["Workbook/Go"]);
  assert.deepEqual(read.unread, [unreadOf("part-not-opened", { part: "Workbook/Elsewhere" })]);
  assert.deepEqual(await rowsOf(bytes, "Second"), [["1904-01-02"]]);
  // Where all of them do, nothing of it is damaged.
  assert.deepEqual(await C.openDocument(workbook4([], { listed: ["A.XLS", "B.XLS"] }), "xls"), {
    ...{ ok: false, code: "part-unreadable", part: "Workbook/A.XLS", detail: "part-absent" },
  });
});

test("a workbook whose list lies is walked once, and one that names a sheet twice is refused", async () => {
  const w = written(4);
  const sheets = ["A", "B"].map((name) => ({ name, records: [w.label(0, 0, name)] }));
  const bytes = workbook4(sheets);
  // The place of the first sheet, and the length of each, are said to be the file's beginning.
  for (let at = 0; at + 8 <= bytes.length; at += 4 + ((bytes[at + 2] ?? 0) | ((bytes[at + 3] ?? 0) << 8)))
    if (bytes[at] === 0x8e || (bytes[at] === 0x8f && bytes[at + 1] === 0)) bytes.fill(0, at + 4, at + 8);
  assert.deepEqual(linesOf(await whole(bytes, "xls")), [
    [1, "A"],
    [1, "B"],
  ]);
  const refused = { ok: false, code: "part-malformed", part: "Workbook", detail: null };
  const twice = { listed: ["A", "a"] };
  assert.deepEqual(await C.readWorkbook(workbook4(sheets, twice)), refused);
  assert.deepEqual(await C.openDocument(workbook4([...sheets, ...sheets]), "xls"), refused);
});

test("a file under the password every program tries is read, and one under another is refused as encrypted", async () => {
  for (const v of VERSIONS) {
    const records = (known: boolean) => [O.filePass(known), PAGE, written(v).label(0, 0, "secret")];
    assert.deepEqual(await rowsOf(O.encrypted(alone(v, records(true)))), [["secret"]]);
    const refused = { ok: false, code: "part-unreadable", part: "Workbook", detail: "member-encrypted" };
    assert.deepEqual(await C.openDocument(O.encrypted(alone(v, records(false))), "xls"), refused);
  }
  const sheets = [{ name: "Kept", records: [written(4).label(0, 0, "secret")] }];
  const bytes = O.encrypted(workbook4(sheets, { before: [O.filePass(true), PAGE] }));
  assert.deepEqual(await rowsOf(bytes, "Kept"), [["secret"]]);
});

// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
test("only a file whose first records agree is told as one of these versions", async () => {
  const told = async (bytes: Uint8Array) => {
    const d = await C.detectFormat(bytes, null);
    return d.ok ? (d.format ?? d.unread) : d.code;
  };
  for (const v of VERSIONS) assert.equal(await told(alone(v, [PAGE])), "xls");
  assert.equal(await told(workbook4([{ name: "A", records: [] }])), "xls");
  const others: readonly Uint8Array[] = [
    // A list of files of Excel 3; a workbook of Excel 5 and of 97 with no compound file around it.
    cat(written(3).bof(0x0100), PAGE, O.EOF),
    stream({ sheets: [{ name: "A" }], biff5: true }),
    stream({ sheets: [{ name: "A" }] }),
    cat(written(2).bof(0x30), PAGE, O.EOF),
    // A version that is not its number's, a length that is not its version's, and a record no version writes.
    cat(rec(0x0209, u16(0x0400, 0x10, 0)), PAGE),
    cat(rec(0x0009, u16(2, 0x10, 0)), PAGE),
    cat(written(2).bof(), rec(0x0999, u16(1))),
    written(4).bof(),
  ];
  for (const bytes of others) assert.notEqual(await told(bytes), "xls");
  assert.equal(await told(O.latin("\t\0\x04,a,b\n1,2,3\n")), "format-undetermined");
});

// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
test("a file cut anywhere, or whose lengths lie, is read to where it stands or refused, and never fails", async () => {
  const w = (v: O.Version) => [
    PAGE,
    written(v).styles(["General"], [0]),
    written(v).name("n", int(1)),
    O.link("\x01a.xls"),
    written(v).row(0, false),
    written(v).columns(0, 1, false),
    written(v).label(0, 0, "abc"),
    written(v).formula(0, 1, int(1)),
    written(v).array(0, 0, 1, 1, int(1)),
    O.note(0, 0, "n"),
    ...(v === 2 ? [] : [written(v).object(6, 0, 0, "box")]),
  ];
  const files = [...VERSIONS.map((v) => alone(v, w(v))), workbook4([{ name: "A", records: w(4) }])];
  const read = async (bytes: Uint8Array): Promise<void> => {
    const d = await C.openDocument(bytes, "xls");
    if (d.ok) {
      const units = await d.units(null);
      const structure = await d.structure();
      assert.ok(units.ok || units.code === "part-malformed", JSON.stringify(units));
      assert.ok(structure.ok, JSON.stringify(structure));
    } else if (d.code === "part-unreadable") {
      // A workbook whose damage leaves it no sheet but the name of one.
      assert.equal(d.detail, "part-absent");
    } else assert.ok(["empty", "format-differs", "part-malformed"].includes(d.code), JSON.stringify(d));
    await C.readWorkbook(bytes);
  };
  for (const bytes of files) {
    for (let end = 0; end < bytes.length; end++) await read(bytes.subarray(0, end));
    for (let at = 12; at < bytes.length; at++) {
      const lying = bytes.slice();
      lying[at] = 0xff;
      await read(lying);
    }
  }
  const cut = await whole(files[0]?.subarray(0, -4) ?? cat(), "xls");
  assert.ok(cut.unread.some((u) => u.code === "markup-unterminated"));
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a sheet of 100,000 cells is read in a small heap, whatever wrote it", async () => {
  for (const v of VERSIONS) {
    const w = written(v);
    const row = cat(...Array.from({ length: 10 }, (_, column) => w.label(0, column, "some words")));
    const size = row.length / 10;
    const cells = repeated(row, 10_000);
    const place = new DataView(cells.buffer);
    for (let n = 0; n < 100_000; n++) place.setUint16(n * size + 4, Math.floor(n / 10), true);
    const own = [PAGE, cells];
    const bytes = v === 4 ? workbook4([{ name: "Sheet1", records: own }]) : alone(v, own);
    const [units, envelope] = await Promise.all([
      readWithin(64, { bytes, format: "xls" }),
      analysedWithin(64, { bytes, sheet: "Sheet1" }),
    ]);
    assert.ok("row" in units, JSON.stringify(units));
    assert.deepEqual([units.row, units.unread, envelope], [10_000, [], null]);
  }
});
