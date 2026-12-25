// An XLS for analysis: the cells of a sheet's range, and the workbook's envelope.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { openOle } from "../src/ole/index.ts";
import { cat } from "./support/files.ts";
import { ole, patched } from "./support/ole.ts";
import * as X from "./support/xls.ts";

const { u16, u32, f64, rec, num, str, label, formula, valued, short, long } = X;

async function cells(bytes: Uint8Array, sheet = "S", range: string | null = null): Promise<C.CellsRead> {
  const r = await C.readCells(bytes, { sheet, range });
  assert.ok(r.ok, JSON.stringify(r));
  return r;
}
async function book(bytes: Uint8Array): Promise<C.WorkbookRead> {
  const r = await C.readWorkbook(bytes);
  assert.ok(r.ok, JSON.stringify(r));
  return r;
}
/** A workbook of one sheet `S` that holds these records. */
const one = (records: readonly Uint8Array[], more: Partial<X.BookGiven> = {}): Uint8Array =>
  X.xls({ sheets: [{ name: "S", records }], ...more });
const malformed = (part: string) => ({ ok: false, code: "part-malformed", part, detail: null });

// ---- cells ----

// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
test("each kind of cell is read at its own place, an empty one keeping its column and each row its number", async () => {
  const bytes = one(
    [
      str(0, 0, 0),
      str(0, 1, 1),
      label(1, 0, "Étude"),
      rec(0x0201, u16(1, 1, 0)),
      // Several numbers in one record: 1; -2.5 as a hundredth of -250; the high half of 1.5.
      rec(0x00bd, u16(3, 1), u16(0), u32((1 << 2) | 2), u16(0), u32((-250 << 2) | 3), u16(0), u32(0x3ff80000), u16(3)),
      X.rk(4, 0, (12345 << 2) | 3),
      X.boolErr(5, 0, 1, false),
      X.boolErr(5, 1, 7, true),
      num(5, 2, 1e21),
      num(5, 3, 0.1),
      // A text with fonts of its own after it.
      rec(0x00d6, u16(6, 0, 0), long("rich"), u16(1), [0, 0, 1, 0]),
      num(65_535, 255, -7),
    ],
    { strings: ["région", "人数"] },
  );
  const r = await cells(bytes);
  assert.equal(r.format, "xls");
  assert.equal(r.dialect, null);
  assert.deepEqual(r.rowNumbers, [1, 2, 4, 5, 6, 7, 65_536]);
  assert.deepEqual(r.rows.slice(0, -1), [
    ["région", "人数"],
    ["Étude"],
    [null, "1", "-2.5", "1.5"],
    ["123.45"],
    ["TRUE", "#DIV/0!", "1E+21", "0.1"],
    ["rich"],
  ]);
  assert.equal(r.rows.at(-1)?.at(-1), "-7");
  assert.equal(r.width, 256);
  assert.deepEqual(r.typed, [
    { row: 6, column: 1, kind: "boolean", stored: "1" },
    { row: 6, column: 2, kind: "error", stored: "#DIV/0!" },
  ]);
  const part = await cells(bytes, "S", "B4:C6");
  assert.deepEqual(
    [part.firstColumn, part.rows],
    [
      2,
      [
        ["1", "-2.5"],
        ["#DIV/0!", "1E+21"],
      ],
    ],
  );
});

// canon:m7p351 — A spreadsheet's date cells are read as dates, with the stored number kept beside
test("a number in a date's format is a date by either date system, its stored number kept; times stay numbers", async () => {
  const styled = X.styles(
    { 14: "0.00", 164: 'yyyy"-"mm', 165: "[h]:mm", 166: "d/m/yy h:mm" },
    [0, 15, 164, 165, 166, 14, 21],
  );
  const row = [45_413, 45_413, 45_413.5, 45_413.5, 45_413.5, 45_413, 0.5].map((n, i) => num(0, i, n, i));
  const texts = async (before: readonly Uint8Array[]): Promise<unknown> => (await cells(one(row, { before }))).rows[0];
  assert.deepEqual(await texts(styled), [
    "45413",
    "2024-05-01",
    "2024-05-01T12:00:00",
    "45413.5",
    "2024-05-01T12:00:00",
    // The file states this format of the program's own anew, as a plain number's.
    "45413",
    "0.5",
  ]);
  assert.deepEqual(((await texts([rec(0x0022, u16(1)), ...styled])) as string[])[1], "2028-05-02");
  const { typed } = await cells(one(row, { before: styled }));
  assert.deepEqual(typed[0], { row: 1, column: 2, kind: "date", stored: "45413" });
});

test("shared strings are read whole wherever a record's end cuts them", async () => {
  const first = "abcdef";
  const wideOne = "日本語の文";
  const head = (n: number, flags: number): Uint8Array => cat(u16(n), [flags]);
  const pair = "ab\u{1F600}cd";
  const parts = [
    // Cut inside the characters, the rest written wider.
    cat(u32(7, 7), head(6, 0), X.latin("abc")),
    cat([1], X.wide("def"), head(5, 1), X.wide("日本")),
    // Cut between two texts' bytes, then inside a text's own head.
    cat([1], X.wide("語の文"), head(4, 8), u16(2), X.latin("bold"), [1, 0, 0]),
    cat([0, 2, 0, 0, 0], head(2, 4), u32(5), X.latin("ph"), [9, 9]),
    cat([9, 9, 9], u16(3)),
    // Cut between the two units of one character.
    cat([0], X.latin("end"), head(0, 0), head(6, 1), X.wide(pair.slice(0, 3))),
    cat([1], X.wide(pair.slice(3))),
  ];
  const strings = [rec(0x00fc, parts[0] ?? []), ...parts.slice(1).map((p) => rec(0x003c, p))];
  const r = await cells(
    one(
      [0, 1, 2, 3, 4, 5, 6, 7].map((i) => str(0, i, i)),
      { after: strings },
    ),
  );
  assert.deepEqual(r.rows, [[first, wideOne, "bold", "ph", "end", "", pair, null]]);
  assert.deepEqual(r.undetermined, [{ row: 1, column: 8, code: "shared-string-absent" }]);
});

test("a number stored as text is told, whichever record holds the text", async () => {
  const { constants } = await book(one([str(0, 0, 0), label(0, 1, "12"), num(0, 2, 12)], { strings: ["00123"] }));
  assert.deepEqual(
    constants.map((c) => c.numberAsText),
    [true, true, false],
  );
});

test("cells written in any order are given in the order of rows and columns", async () => {
  const all: Uint8Array[] = [];
  for (let c = 2; c >= 0; c--) for (let r = 0; r < 4; r++) all.push(num(r, c, r * 10 + c));
  const shared = [
    formula(1, 4, cat([1], u16(1, 4)), { value: 9 }),
    rec(0x04bc, u16(0, 1), [4, 4, 0, 2], u16(5), [0x4c], u16(0, 0xc0fc)),
    formula(0, 4, cat([1], u16(1, 4)), { value: 8 }),
  ];
  const bytes = one([...all, ...shared]);
  const r = await cells(bytes);
  assert.deepEqual(r.rows, [
    ["0", "1", "2", null, "8"],
    ["10", "11", "12", null, "9"],
    ["20", "21", "22"],
    ["30", "31", "32"],
  ]);
  const { constants, formulas } = await book(bytes);
  assert.deepEqual(
    constants.slice(0, 4).map((c) => c.cell),
    ["A1", "B1", "C1", "A2"],
  );
  assert.deepEqual(
    formulas.map((f) => [f.cell, f.formula, f.cached]),
    [
      ["E1", "A1", "8"],
      ["E2", "A2", "9"],
    ],
  );
});

// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
test("a number whose style or format the file does not hold whole is undetermined where it may be a date", async () => {
  const cut = rec(0x041e, u16(164, 9), [0], X.latin("yy"));
  const before = [cut, ...X.styles({}, [0, 164, 165]), rec(0x00e0, u16(0))];
  const unknown = { row: 1, code: "cell-type-unknown" };
  const r = await cells(
    one(
      [0, 1, 2, 3, 4].map((style, i) => num(0, i, 45_413, style)),
      { before },
    ),
  );
  assert.deepEqual(r.rows, [["45413", null, null, null, null]]);
  assert.deepEqual(
    r.undetermined,
    [2, 3, 4, 5].map((column) => ({ ...unknown, column })),
  );
  // One that no program shows as a date is a number whatever its style.
  assert.deepEqual((await cells(one([num(0, 0, -1, 9)], { before }))).rows, [["-1"]]);
});

// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
test("a sheet the workbook does not hold, and a range that is none, are refused by name", async () => {
  const bytes = one([]);
  const refused = { ok: false, at: null };
  assert.deepEqual(await C.readCells(bytes, { sheet: "T", range: null }), {
    ...refused,
    code: "sheet-absent",
    extent: "T",
    sheets: 1,
  });
  assert.deepEqual(await C.readCells(bytes, { sheet: "S", range: "A0" }), {
    ...refused,
    code: "range-invalid",
    extent: "A0",
    sheets: null,
  });
  assert.deepEqual(await C.readCells(bytes, { whole: "delimited" }), {
    ...refused,
    code: "not-delimited",
    extent: null,
    sheets: null,
  });
});

// ---- formulas ----

const REF = (row: number, column: number, relative = true): Uint8Array =>
  cat([0x44], u16(row, column | (relative ? 0xc000 : 0)));
const AREA = (r1: number, r2: number, c1: number, c2: number): Uint8Array =>
  cat([0x25], u16(r1, r2, c1 | 0xc000, c2 | 0xc000));
const INT = (n: number): Uint8Array => cat([0x1e], u16(n));
const TEXT = (s: string): Uint8Array => cat([0x17], short(s));
const CALL = (n: number, args: number): Uint8Array => cat([0x42, args], u16(n));
const FIXED = (n: number): Uint8Array => cat([0x41], u16(n));

// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
test("a formula is written out from its tokens as a spreadsheet program shows it", async () => {
  const cases: readonly (readonly [string, Uint8Array, Uint8Array?])[] = [
    ["A1+$B$2*3", cat(REF(0, 0), REF(1, 1, false), INT(3), [5, 3])],
    ["(1+2)^2", cat(INT(1), INT(2), [3, 0x15], INT(2), [7])],
    ["-A1%", cat(REF(0, 0), [0x14, 0x13])],
    ['A1&"a""b"', cat(REF(0, 0), TEXT('a"b'), [8])],
    ['IF(A1>=0,"é",)', cat(REF(0, 0), INT(0), [12, 0x19, 2], u16(9), TEXT("é"), [0x19, 8], u16(3), [0x16], CALL(1, 3))],
    ["SUM(A1:B3)", cat(AREA(0, 2, 0, 1), [0x19, 0x10], u16(0))],
    ["SUM(A:A,2:3)", cat(AREA(0, 65_535, 0, 0), AREA(1, 2, 0, 255), CALL(4, 2))],
    ["ROUND(1.5,0)=TRUE", cat([0x1f], f64(1.5), INT(0), FIXED(27), [0x1d, 1, 11])],
    ["#N/A", cat([0x1c, 42])],
    ["SUM((A1,B2))", cat([0x29], u16(12), REF(0, 0), REF(1, 1), [0x10, 0x15], CALL(4, 1))],
    ["SUM(#REF!)", cat([0x2b], u16(0, 0, 0, 0), CALL(4, 1))],
    [
      'SUM({1,"x";TRUE,#N/A})',
      cat([0x60, 0, 0, 0, 0, 0, 0, 0], CALL(4, 1)),
      cat([1], u16(1), [1], f64(1), [2], long("x"), [4, 1, 0, 0, 0, 0, 0, 0, 0], [16, 42, 0, 0, 0, 0, 0, 0, 0]),
    ],
    // The spaces a person typed.
    [
      "1 + ( 2 )",
      cat(INT(1), [0x19, 0x40, 0, 1], INT(2), [0x19, 0x40, 2, 1, 0x19, 0x40, 4, 1, 0x15, 0x19, 0x40, 0, 1, 3]),
    ],
    ["CHOOSE(1,2,3)", cat(INT(1), [0x19, 4], u16(2, 0, 0, 0), INT(2), INT(3), CALL(100, 3))],
    ["NOW()", cat([0x19, 1], u16(0), FIXED(74))],
    // An area reached by a computation, with the area found after the tokens.
    [
      "SUM((A1,B2))",
      cat([0x26], u32(0), u16(12), REF(0, 0), REF(1, 1), [0x10, 0x15], CALL(4, 1)),
      cat(u16(2), u16(0, 0, 0, 0, 1, 1, 1, 1)),
    ],
  ];
  const { formulas, undetermined } = await book(
    one(cases.map(([, tokens, extra], i) => formula(i, 0, tokens, { value: i, ...(extra && { extra }) }))),
  );
  for (const [i, [text]] of cases.entries()) {
    const spaced = i === 12 ? "1 +( 2 )".replace("+(", "+ (") : text;
    assert.equal(formulas[i]?.formula, spaced);
    assert.equal(formulas[i]?.cached, String(i));
  }
  assert.deepEqual(
    formulas.filter((f) => f.volatile).map((f) => f.formula),
    ["NOW()"],
  );
  assert.deepEqual(undetermined, []);
});

test("a formula's kept value is given by its kind, and one no program computed is undetermined", async () => {
  const records = [
    formula(0, 0, INT(1), { value: valued(0) }),
    rec(0x0207, u16(6), [0], X.latin("wor")),
    rec(0x003c, [1], X.wide("ds!")),
    formula(0, 1, INT(1), { value: valued(1, 1) }),
    formula(0, 2, INT(1), { value: valued(2, 15) }),
    formula(0, 3, INT(1), { value: valued(3) }),
    formula(0, 4, INT(1), { value: 0, flags: 3 }),
    formula(0, 5, INT(1), { value: valued(0) }),
    num(0, 6, 5),
    // An empty text in a record of its own; a character cut in two; an array's formula of two records before its text.
    formula(0, 7, INT(1), { value: valued(0) }),
    rec(0x0207, u16(0), [0]),
    formula(0, 8, INT(1), { value: valued(0) }),
    rec(0x0207, u16(2), [1], X.wide("\ud83d")),
    rec(0x003c, [1], X.wide("\ude00")),
    formula(0, 9, cat([1], u16(0, 9)), { value: valued(0) }),
    rec(0x0221, u16(0, 0), [9, 9], u16(0), u32(0), u16(3), [0x1e]),
    rec(0x003c, u16(7)),
    rec(0x0207, u16(4), [0], X.latin("kept")),
  ];
  const r = await cells(one(records));
  assert.deepEqual(r.rows, [["words!", "TRUE", "#VALUE!", "", null, null, "5", "", "\u{1F600}", "kept"]]);
  assert.deepEqual(r.undetermined, [
    { row: 1, column: 5, code: "formula-uncached" },
    { row: 1, column: 6, code: "formula-uncached" },
  ]);
  const { formulas } = await book(one(records));
  assert.deepEqual(
    formulas.map((f) => [f.cached, f.cachedKind, f.cachedStored, f.cachedAsText]),
    [
      ["words!", null, null, true],
      ["TRUE", "boolean", "1", false],
      ["#VALUE!", "error", "#VALUE!", false],
      ["", null, null, true],
      [null, null, null, false],
      [null, null, null, false],
      ["", null, null, true],
      ["\u{1F600}", null, null, true],
      ["kept", null, null, true],
    ],
  );
  assert.equal(formulas.at(-1)?.formula, "7");
});

test("a formula several cells share is moved to each, an array's and a table's given with its range", async () => {
  const at = (row: number, column: number): Uint8Array => cat([1], u16(row, column));
  const { formulas } = await book(
    one([
      formula(0, 2, at(0, 2)),
      // One row up and two columns left of the cell, coming round the grid's edge, and $A$1.
      rec(0x04bc, u16(0, 1), [2, 2, 0, 2], u16(11), [0x4c], u16(0xffff, 0xc0fe), [0x44], u16(0, 0), [3]),
      formula(0, 3, at(0, 3)),
      rec(0x0221, u16(0, 1), [3, 3], u16(0), u32(0), u16(13), AREA(0, 1, 0, 0), INT(2), [5]),
      formula(1, 2, at(0, 2)),
      formula(1, 3, at(0, 3)),
      formula(2, 0, cat([2], u16(2, 0))),
      rec(0x0236, u16(2, 2), [0, 1], u16(8), u16(0, 5), u16(1, 5)),
      formula(2, 1, cat([2], u16(2, 0))),
    ]),
  );
  assert.deepEqual(
    formulas.map((f) => [f.cell, f.formula, f.array]),
    [
      ["C1", "A65536+$A$1", null],
      ["D1", "A1:A2*2", "D1:D2"],
      ["C2", "A1+$A$1", null],
      ["D2", "A1:A2*2", "D1:D2"],
      ["A3", "TABLE(F1,F2)", "A3:B3"],
      ["B3", "TABLE(F1,F2)", "A3:B3"],
    ],
  );
});

test("each cell of a shared formula is given its own master's, whatever cell another's range begins at", async () => {
  const at = (row: number, column: number): Uint8Array => cat([1], u16(row, column));
  const shared = (r1: number, r2: number, c1: number, c2: number, tokens: Uint8Array): Uint8Array =>
    rec(0x04bc, u16(r1, r2), [c1, c2, 0, 2], u16(tokens.length), tokens);
  const { formulas, undetermined } = await book(
    one([
      formula(0, 0, at(0, 0)),
      shared(0, 2, 0, 0, INT(111)),
      formula(0, 1, at(0, 1)),
      shared(0, 1, 0, 1, INT(222)),
      formula(1, 1, at(0, 1)),
      formula(2, 0, at(0, 0)),
      // Named by its range's corner; the area is two columns to the left of the cell, one row down.
      formula(4, 4, at(4, 3)),
      shared(4, 5, 3, 4, cat([0x4d], u16(1, 2, 0xc0fe, 0xc0fe), CALL(4, 1))),
      formula(5, 3, at(4, 3)),
      // Off that range; and by a corner two ranges have.
      formula(9, 9, at(4, 3)),
      formula(10, 1, at(10, 0)),
      shared(10, 11, 0, 1, INT(1)),
      formula(10, 2, at(10, 0)),
      shared(10, 11, 0, 2, INT(2)),
      formula(11, 0, at(10, 0)),
    ]),
  );
  assert.deepEqual(
    formulas.map((f) => [f.cell, f.formula]),
    [
      ["A1", "111"],
      ["B1", "222"],
      ["B2", "222"],
      ["A3", "111"],
      ["E5", "SUM(C6:C7)"],
      ["D6", "SUM(B7:B8)"],
      ["J10", ""],
      ["B11", "1"],
      ["C11", ""],
      ["A12", ""],
    ],
  );
  assert.deepEqual(
    undetermined.map((u) => [u.row, u.column, u.code]),
    [
      [10, 10, "formula-unreadable"],
      [11, 3, "formula-unreadable"],
      [12, 1, "formula-unreadable"],
    ],
  );
});

test("a table whose cell to put values in was deleted is written as a program shows it", async () => {
  const table = (row: number, flags: number, ...cells: readonly number[]): Uint8Array[] => [
    formula(row, 0, cat([2], u16(row, 0))),
    rec(0x0236, u16(row, row), [0, 0], u16(flags), u16(...cells)),
  ];
  const { formulas } = await book(
    one([
      ...table(0, 0x18, 0xffff, 0xffff, 1, 1),
      ...table(1, 0x28, 1, 1, 0xffff, 0xffff),
      ...table(2, 0x14, 0xffff, 0xffff, 0, 0),
      ...table(3, 0, 1, 1, 0, 0),
    ]),
  );
  assert.deepEqual(
    formulas.map((f) => f.formula),
    ["TABLE(#REF!,B2)", "TABLE(B2,#REF!)", "TABLE(#REF!,)", "TABLE(,B2)"],
  );
});

test("a formula that cannot be written out is listed as unreadable, with its kept value and no text", async () => {
  const bad: Uint8Array[] = [
    // A token of a pivot table's; a function of no number known; a master no record holds; tokens cut short; two values.
    cat([0x18, 0x1d], u32(1)),
    cat([0x42, 0], u16(900)),
    cat([1], u16(9, 9)),
    Uint8Array.of(0x1e, 1),
    cat(INT(1), INT(2)),
    Uint8Array.of(3),
  ];
  const records = bad.map((tokens, i) => formula(i, 0, tokens, { value: 4 }));
  // One whose record says it is longer than it is, though what is there could be spelled.
  bad.push(INT(1));
  records.push(rec(0x0006, u16(6, 0, 0), f64(4), u16(0), u32(0), u16(9), INT(1)));
  const { formulas, undetermined } = await book(one(records));
  assert.deepEqual(
    formulas.map((f) => [f.formula, f.cached]),
    bad.map(() => ["", "4"]),
  );
  assert.deepEqual(
    undetermined,
    bad.map((_, i) => ({ sheet: "S", row: i + 1, column: 1, code: "formula-unreadable" })),
  );
});

// ---- names and links ----

const lbl = (
  name: string,
  tokens: Uint8Array,
  { builtin = false, sheet = 0 }: { builtin?: boolean; sheet?: number } = {},
): Uint8Array =>
  rec(0x0018, u16(builtin ? 0x20 : 0), [0, name.length], u16(tokens.length, 0, sheet), u32(0), X.chars(name), tokens);
const REF3 = (link: number, row: number, column: number): Uint8Array => cat([0x3a], u16(link, row, column));
const AREA3 = (link: number): Uint8Array => cat([0x3b], u16(link, 0, 3, 0, 1));
const LINKS = [
  rec(0x01ae, u16(2, 0x0401)),
  rec(0x01ae, u16(1), long("\u0001\u0001Cdata\u0003Other.xls"), long("It's far")),
  rec(0x0023, u16(0), u32(0), short("Rate"), u16(0)),
  rec(0x0059, u16(1, 0)),
  rec(0x005a, [0, 0], u16(0)),
  rec(0x01ae, u16(1, 0x3a01)),
  rec(0x0023, u16(0), u32(0), short("EDATE"), u16(0)),
  rec(0x01ae, u16(0), long("Prog\u0003Topic")),
  rec(0x0023, u16(0), u32(0), short("Item")),
  // The sheet a formula stands on, and a link that nothing uses: neither leads out of the workbook.
  rec(0x01ae, u16(0), long("\0")),
  rec(0x01ae, u16(1), long(" "), long("x")),
  rec(
    0x0017,
    u16(9),
    ...[
      [0, 0, 0],
      [0, 0, 1],
      [0, 0xffff, 0xffff],
      [1, 0, 0],
      [2, 0xfffe, 0xfffe],
      [3, 0xfffe, 0xfffe],
      [0, 0xfffe, 0xfffe],
      [0, 2, 3],
      [4, 0xfffe, 0xfffe],
    ].map((j) => u16(...j)),
  ),
];

// canon:m378h9 — No macro in a workbook is run, and no external link is followed
test("names, and references to other sheets, files, add-ins and programs, are written as a program shows them", async () => {
  const NAMEX = (link: number, index: number): Uint8Array => cat([0x39], u16(link), u32(index));
  const cases: readonly (readonly [string, Uint8Array])[] = [
    ["'My sheet'!$A$1", REF3(0, 0, 0)],
    ["SUM('My sheet:S'!$A$1:$B$4)", cat(AREA3(1), CALL(4, 1))],
    ["#REF!$A$1", REF3(2, 0, 0)],
    ["One:Two!$A$1", REF3(7, 0, 0)],
    ["!$A$1", REF3(8, 0, 0)],
    ["!total", NAMEX(8, 1)],
    ["'C:\\data\\[Other.xls]It''s far'!$B$3", REF3(3, 2, 1)],
    ["'My sheet'!#REF!", cat([0x3c], u16(0, 0, 0))],
    ["total*2", cat([0x43], u16(1, 0), INT(2), [5])],
    ["EDATE(1,2)", cat(NAMEX(4, 1), INT(1), INT(2), CALL(255, 3))],
    ["_xlfn.STDEV.S(1)", cat([0x43], u16(4, 0), INT(1), CALL(255, 2))],
    ["IFERROR(1,2)", cat([0x43], u16(5, 0), INT(1), INT(2), CALL(255, 3))],
    ["'Prog|Topic'!Item", NAMEX(5, 1)],
    ["'C:\\data\\[Other.xls]It''s far'!Rate", NAMEX(3, 1)],
    ["S!local", NAMEX(6, 3)],
  ];
  const r = await book(
    X.xls({
      sheets: [
        { name: "My sheet" },
        { name: "S", records: cases.map(([, tokens], i) => formula(i, 0, tokens)) },
        { name: "One" },
        { name: "Two" },
      ],
      after: [
        ...LINKS,
        lbl("total", AREA3(0)),
        lbl("\u0006", AREA3(0), { builtin: true, sheet: 1 }),
        lbl("local", INT(5), { sheet: 2 }),
        lbl("_xlfn.STDEV.S", Uint8Array.of(0x1c, 29)),
        lbl("_xlfn.IFERROR", Uint8Array.of(0x1c, 29)),
        lbl("total", AREA3(0)),
      ],
    }),
  );
  assert.deepEqual(
    r.formulas.map((f) => f.formula),
    cases.map(([text]) => text),
  );
  assert.deepEqual(r.names, [
    { name: "total", sheet: null, refersTo: "'My sheet'!$A$1:$B$4" },
    { name: "_xlnm.Print_Area", sheet: "My sheet", refersTo: "'My sheet'!$A$1:$B$4" },
    { name: "local", sheet: "S", refersTo: "5" },
  ]);
  assert.deepEqual(r.externalLinks, [
    { part: "Workbook", type: "SupBook", target: "C:\\data\\Other.xls" },
    { part: "Workbook", type: "SupBook", target: "Prog|Topic" },
  ]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a workbook with a link that cannot be read, or a directory that may have lost its code, is refused", async () => {
  const given = { sheets: [{ name: "S" }] };
  const cutBook = { ...given, after: [rec(0x01ae, u16(1, 9), [0], X.latin("x"))] };
  assert.deepEqual(await C.readWorkbook(X.xls(cutBook)), malformed("Workbook"));
  const own = rec(0x0017, [9, 1, 1], X.latin("D"));
  assert.deepEqual(await C.readWorkbook(one([own], { biff5: true })), malformed("Book/S"));
  assert.deepEqual(await C.readWorkbook(one([rec(0x01b8, u16(0, 0))])), malformed("Workbook/S"));
  const file = ole({ Workbook: X.stream(given), _VBA_PROJECT_CUR: { VBA: {} } });
  const { macros } = await book(file.bytes);
  assert.deepEqual(macros.parts, ["_VBA_PROJECT_CUR"]);
  const broken = patched(file.bytes, [file.entryAt("Workbook") + 0x48, 900]);
  assert.deepEqual(await C.readWorkbook(broken), malformed("directory"));
  assert.deepEqual(await C.readCells(broken, { sheet: "S", range: null }), malformed("directory"));
});

// canon:vkfdk1 — What the envelope adds
test("hidden sheets, rows and columns are listed, the rows of a sheet that hides what it does not name too", async () => {
  const row = (n: number, hidden: boolean): Uint8Array =>
    rec(0x0208, u16(n, 0, 0, 255, 0, 0), u32(hidden ? 0x120 : 0x100));
  const r = await book(
    X.xls({
      sheets: [
        {
          name: "A",
          records: [rec(0x007d, u16(1, 2, 0, 0, 1, 0)), row(3, true), row(4, true), row(6, true), row(7, false)],
        },
        { name: "B", state: 1 },
        { name: "C", state: 2, records: [rec(0x0225, u16(2, 0)), row(0, false), row(1, false)] },
      ],
    }),
  );
  assert.deepEqual(
    r.sheets.map((s) => s.state),
    ["visible", "hidden", "very-hidden"],
  );
  assert.deepEqual(r.hidden, [
    { sheet: "A", what: "columns", first: 2, last: 3 },
    { sheet: "A", what: "rows", first: 4, last: 5 },
    { sheet: "A", what: "rows", first: 7, last: 7 },
    { sheet: "B", what: "sheet", state: "hidden" },
    { sheet: "C", what: "sheet", state: "very-hidden" },
    { sheet: "C", what: "rows", first: 3, last: 65_536 },
  ]);
});

// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
test("a workbook's code is read for its names, and what is not opened of it is listed", async () => {
  const sample = await openOle(readFileSync(new URL("./support/vba-sample.bin", import.meta.url)));
  assert.ok(sample.ok);
  const VBA: Record<string, Uint8Array> = {};
  for (const stream of sample.find("VBA")?.children ?? []) {
    const bytes = await sample.read(stream, 0, stream.size);
    assert.ok(bytes instanceof Uint8Array);
    VBA[stream.name] = bytes;
  }
  const r = await book(
    X.xls(
      { sheets: [{ name: "Data" }, { name: "M4", kind: [1, 0x40] }, { name: "Mod", kind: [6, 0x06] }] },
      { _VBA_PROJECT_CUR: { VBA }, MBD0000000A: { "\u0003OCXNAME": X.wide("Button1"), CONTENTS: Uint8Array.of(1) } },
    ),
  );
  assert.deepEqual(
    r.sheets.map((s) => s.name),
    ["Data", "M4"],
  );
  assert.deepEqual(r.macros.parts, ["Workbook/M4", "Workbook/Mod", "_VBA_PROJECT_CUR", "MBD0000000A"]);
  assert.ok(r.macros.modules.length > 0);
  assert.deepEqual(r.macros.unread, [{ part: "Workbook/Mod", code: "macro-not-read" }]);
  // A project of Excel 5, which may have no module among its sheets.
  const older = await book(X.xls({ sheets: [{ name: "Data" }], biff5: true }, { _VBA_PROJECT: { dir: u16(1) } }));
  assert.deepEqual(older.macros.unread, [{ part: "_VBA_PROJECT", code: "macro-not-read" }]);
  const bare = await book(X.xls({ sheets: [{ name: "Data" }] }, { _VBA_PROJECT_CUR: { VBA: {} } }));
  assert.deepEqual(bare.macros.unread, [{ part: "_VBA_PROJECT_CUR", code: "vba-dir-absent" }]);
});

// ---- the older form ----

test("a workbook of Excel 5 or 95 is read in the code page it states, its references in their own form", async () => {
  const at = (row: number, column: number): Uint8Array => u16(row, column, 0);
  const REF5 = (row: number, column: number): Uint8Array => cat([0x44], u16(row), [column]);
  const sheets = (records: readonly Uint8Array[]) => [{ name: "S\xcf", records }, { name: "T" }];
  const OWN = cat(u16(0xffff), new Uint8Array(8));
  const records = [
    // The sheet's own list of what its formulas reach.
    rec(0x0017, [2, 3], X.latin("S\xcf")),
    rec(0x0017, [10, 1, 1], X.latin("D[b.xls]Z")),
    rec(0x0204, at(0, 0), X.long5("\xcf\xf0\xe8")),
    rec(0x0204, at(0, 1), X.long5("plain")),
    formula(1, 0, cat(REF5(0xc000, 0), REF5(2, 1), [3]), { value: 3 }),
    formula(1, 1, cat([0x3a], OWN, u16(1, 1), u16(4), [2]), { value: valued(0) }),
    rec(0x0207, X.long5("\xcf")),
    formula(1, 2, cat([0x3b], u16(2), new Uint8Array(8), u16(0, 0), u16(0, 16_383), [0, 0]), { value: 1 }),
    formula(1, 3, cat([0x23], u16(1), new Uint8Array(12)), { value: 1 }),
    formula(1, 4, cat([0x17], X.short5("x\xcf")), { value: 1 }),
  ];
  const name = rec(0x0018, u16(0), [0, 3], u16(7, 0, 0), u32(0), X.latin("two"), [0x25], u16(0, 1), [0, 1]);
  const given = { sheets: sheets(records), after: [name], biff5: true };
  const r = await cells(X.xls({ ...given, before: [rec(0x0042, u16(1251))] }), "SП");
  assert.deepEqual(r.rows, [
    ["При", "plain"],
    ["3", "П", "1", "1", "1"],
  ]);
  const { formulas, names, externalLinks } = await book(X.xls({ ...given, before: [rec(0x0042, u16(1251))] }));
  assert.deepEqual(
    formulas.map((f) => f.formula),
    ["A1+$B$3", "T!$C$5", "'D:\\[b.xls]Z'!$A:$A", "two", '"xП"'],
  );
  assert.deepEqual(names, [{ name: "two", sheet: null, refersTo: "$A$1:$B$2" }]);
  assert.deepEqual(externalLinks, [{ part: "Book/SП", type: "SupBook", target: "D:\\b.xls" }]);

  // A page this package does not decode leaves its plain texts read, and no other guessed.
  const dos = await cells(X.xls({ ...given, before: [rec(0x0042, u16(1361))] }), "S\uFFFD");
  assert.deepEqual(dos.rows[0], [null, "plain"]);
  assert.deepEqual(dos.undetermined[0], { row: 1, column: 1, code: "encoding-undetermined" });
  // The envelope has no place to say that a name of a sheet, or of what the workbook defines, is read in part.
  const undecodable = { ok: false, code: "part-undecodable", part: "Book", detail: null };
  const rough = { before: [rec(0x0042, u16(1361))], biff5: true };
  assert.deepEqual(await C.readWorkbook(X.xls({ sheets: [{ name: "S\xcf" }], ...rough })), undecodable);
  const named = rec(0x0018, u16(0), [0, 2], u16(3, 0, 0), u32(0), X.latin("n\xcf"), INT(1));
  assert.deepEqual(await C.readWorkbook(X.xls({ sheets: [{ name: "S" }], after: [named], ...rough })), undecodable);
});

test("a cell of Excel 5 is read in the code page of the font it is shown in, else in the workbook's, DOS's too", async () => {
  const font = (charset: number) => rec(0x0031, new Uint8Array(12), [charset, 0], X.short5("Arial"));
  const style = (index: number) => rec(0x00e0, u16(index, 0), new Uint8Array(12));
  // The fifth font a file holds has the number 5.
  const before = [rec(0x0042, u16(437)), ...[0, 255, 2, 238, 204].map(font), ...[0, 1, 5].map(style)];
  const text = X.long5("\xcf\xf0\xe8");
  const records = [
    ...[0, 1, 2].map((s) => rec(0x0204, u16(0, s, s), text)),
    // One font from its first letter on, and another from its third.
    rec(0x00d6, u16(0, 3, 0), text, [2, 0, 5, 2, 0]),
    formula(1, 0, cat([0x17], X.short5("\xcf")), { value: valued(0), style: 2 }),
    rec(0x0207, X.long5("\xcf")),
  ];
  const bytes = one(records, { before, biff5: true });
  assert.deepEqual((await cells(bytes)).rows, [["╧≡Φ", "╧≡Φ", "При", "ПрΦ"], ["П"]]);
  assert.deepEqual((await book(bytes)).formulas[0]?.formula, '"П"');
});

/** The records of BIFF5's links: one of a sheet or a file; a name it gives; and the tokens that use either. */
const link5 = (count: number, name: string): Uint8Array => rec(0x0017, [count], X.latin(name));
const linkName5 = (flags: number, sheet: number, name: string): Uint8Array =>
  rec(0x0023, u16(flags, sheet, 0), X.short5(name));
const cell3d5 = (link: number, first: number, last: number): Uint8Array =>
  cat([0x5a], u16(link), new Uint8Array(8), u16(first, last), u16(0), [0]);
const nameOf5 = (link: number, index: number): Uint8Array =>
  cat([0x59], u16(link), new Uint8Array(8), u16(index), new Uint8Array(12));

test("the links of a sheet of Excel 5 are told by the mark each begins with, and a file's or a program's is its own", async () => {
  const program = "excel\x03D:\\[e.xls]Sheet1";
  const links = [
    // The count holds the mark of all but a sheet of the workbook's own.
    link5(1, "\x02"),
    link5(1, "\x04"),
    link5(1, "\x03T"),
    link5(12, "\x01[e.xls]Ext1"),
    link5(6, "\x01e.xls"),
    linkName5(0, 4, "Mine"),
    linkName5(0, 0, "All"),
    linkName5(1, 4, "\x06"),
    link5(program.length, program),
    linkName5(0, 0, "A1:B2"),
    link5(5, "f.xls"),
    link5(1, ":"),
    linkName5(0, 0, "ISODD"),
  ];
  const used = [
    cell3d5(0xffff, 0, 0),
    cell3d5(0xfffe, 0xffff, 0xffff),
    cell3d5(0xfffd, 1, 1),
    cell3d5(1, 0, 0),
    cell3d5(4, 0, 0),
    nameOf5(5, 1),
    nameOf5(5, 2),
    nameOf5(5, 3),
    nameOf5(6, 1),
    cell3d5(7, 0, 0),
    cat(nameOf5(8, 1), [0x1e], u16(1), [0x42, 2], u16(255)),
  ];
  const records = [...links, ...used.map((tokens, row) => formula(row, 0, tokens, { value: 1 }))];
  const { formulas, externalLinks } = await book(
    X.xls({ sheets: [{ name: "S", records }, { name: "T" }], biff5: true }),
  );
  assert.deepEqual(
    formulas.map((f) => f.formula),
    [
      "S!$A$1",
      "#REF!$A$1",
      "T!$A$1",
      "!$A$1",
      "'[e.xls]Ext1'!$A$1",
      "'[e.xls]Ext1'!Mine",
      "e.xls!All",
      "'[e.xls]Ext1'!_xlnm.Print_Area",
      "'excel|D:\\[e.xls]Sheet1'!A1:B2",
      "f.xls!$A$1",
      "ISODD(1)",
    ],
  );
  assert.deepEqual(
    externalLinks.map((l) => l.target),
    ["e.xls", "excel|D:\\[e.xls]Sheet1", "f.xls"],
  );
});

test("a name of Excel 5 written in full is under the prefix too, and one that holds data refers to nothing told", async () => {
  const lbl = (flags: number, name: string) =>
    rec(0x0018, u16(flags), [0, name.length], u16(3, 0, 0), u32(0), X.latin(name), INT(5));
  const after = [lbl(1, "_FilterDatabase"), lbl(0x1000, "data")];
  const { names } = await book(X.xls({ sheets: [{ name: "S" }], after, biff5: true }));
  assert.deepEqual(
    names.map((n) => [n.name, n.refersTo]),
    [
      ["_xlnm._FilterDatabase", "5"],
      ["data", ""],
    ],
  );
});

test("of a file that holds a workbook in both forms the later is read", async () => {
  const older = X.stream({ sheets: [{ name: "Old" }], biff5: true });
  const r = await book(X.xls({ sheets: [{ name: "New" }] }, { Book: older }));
  assert.deepEqual(r.sheets, [{ name: "New", state: "visible" }]);
});

// ---- encryption ----

const PASSWORD = "VelvetSweatshop";
const md5 = (...b: readonly Uint8Array[]): Uint8Array =>
  new Uint8Array(
    createHash("md5")
      .update(cat(...b))
      .digest(),
  );
const sha1 = (...b: readonly Uint8Array[]): Uint8Array =>
  new Uint8Array(
    createHash("sha1")
      .update(cat(...b))
      .digest(),
  );
function rc4(key: Uint8Array): (n: number) => number {
  const s = Array.from({ length: 256 }, (_, i) => i);
  let j = 0;
  for (let i = 0; i < 256; i++) {
    j = (j + (s[i] ?? 0) + (key[i % key.length] ?? 0)) % 256;
    [s[i], s[j]] = [s[j] ?? 0, s[i] ?? 0];
  }
  let i = 0;
  j = 0;
  return (x) => {
    i = (i + 1) % 256;
    j = (j + (s[i] ?? 0)) % 256;
    [s[i], s[j]] = [s[j] ?? 0, s[i] ?? 0];
    return x ^ (s[((s[i] ?? 0) + (s[j] ?? 0)) % 256] ?? 0);
  };
}
type Hide = (x: number, at: number, start: number, size: number) => number;
/** A workbook's stream with every record hidden that a program hides, by the byte's place, its record's and its size. */
function hidden(plain: Uint8Array, hide: Hide): Uint8Array {
  const out = plain.slice();
  const v = new DataView(plain.buffer, plain.byteOffset);
  for (let at = 0; at < plain.length; ) {
    const [id, size] = [v.getUint16(at, true), v.getUint16(at + 2, true)];
    const shown = [0x0809, 0x002f, 0x00e1].includes(id) ? size : id === 0x0085 ? 4 : 0;
    for (let i = shown; i < size; i++) out[at + 4 + i] = hide(plain[at + 4 + i] ?? 0, at + 4 + i, at + 4, size);
    at += 4 + size;
  }
  return out;
}
const blocks = (keyOf: (block: number) => Uint8Array): Hide => {
  const pads = new Map<number, number[]>();
  return (x, at) => {
    const block = Math.floor(at / 1024);
    let pad = pads.get(block);
    if (pad === undefined) {
      const next = rc4(keyOf(block));
      pad = Array.from({ length: 1024 }, () => next(0));
      pads.set(block, pad);
    }
    return x ^ (pad[at % 1024] ?? 0);
  };
};
const SALT = Uint8Array.from({ length: 16 }, (_, i) => i * 7);
const CHECK = Uint8Array.from({ length: 16 }, (_, i) => 200 - i);

const METHODS: Readonly<Record<string, (password: string) => { readonly pass: Uint8Array; readonly hide: Hide }>> = {
  rc4: (password) => {
    const base = md5(...Array.from({ length: 16 }, () => cat(md5(X.wide(password)).subarray(0, 5), SALT))).subarray(
      0,
      5,
    );
    const keyOf = (n: number): Uint8Array => md5(base, u32(n));
    const next = rc4(keyOf(0));
    const sealed = cat(CHECK, md5(CHECK)).map((x) => next(x));
    return { pass: rec(0x002f, u16(1, 1, 1), SALT, sealed), hide: blocks(keyOf) };
  },
  ...Object.fromEntries(
    [40, 128].map((bits) => [
      `crypto-api ${bits}`,
      (password: string) => {
        const base = sha1(SALT, X.wide(password));
        const keyOf = (n: number): Uint8Array => {
          const key = sha1(base, u32(n)).subarray(0, bits / 8);
          return bits === 40 ? cat(key, new Uint8Array(11)) : key;
        };
        const next = rc4(keyOf(0));
        const [check, proof] = [CHECK.map((x) => next(x)), sha1(CHECK).map((x) => next(x))];
        const header = cat(u32(4, 0, 0x6801, 0x8004, bits, 1, 0, 0), X.wide("Provider\0"));
        const pass = rec(0x002f, u16(1, 2, 2), u32(4, header.length), header, u32(16), SALT, check, u32(20), proof);
        return { pass, hide: blocks(keyOf) };
      },
    ]),
  ),
  xor: (password) => {
    // The bytes MS-OFFCRYPTO's method 1 makes of this password, as another program computed them.
    const bytes = [0x87, 0x6b, 0x9a, 0xe2, 0x1e, 0xe3, 0x05, 0x62, 0x1e, 0x69, 0x96, 0x60, 0x98, 0x6e, 0x94, 0x04];
    return {
      pass: rec(0x002f, u16(0), password === PASSWORD ? u16(0xb359, 0x9a0a) : u16(1, 2)),
      hide: (x, at, start, size) => (((x << 5) | (x >> 3)) & 255) ^ (bytes[(at + size) % 16] ?? 0) ^ (start & 0),
    };
  },
};

test("a workbook encrypted under the password every program tries is read, and one under another refused", async () => {
  const records = Array.from({ length: 300 }, (_, i) => num(i, 0, i));
  for (const [method, of] of Object.entries(METHODS))
    for (const password of [PASSWORD, "secret"]) {
      const { pass, hide } = of(password);
      const plain = X.stream({ sheets: [{ name: "Sheet", records }], before: [pass], strings: ["words"] });
      const read = await C.readCells(X.xls(hidden(plain, hide)), { sheet: "Sheet", range: null });
      if (password === PASSWORD) assert.equal(read.ok && read.rows.at(-1)?.[0], "299", method);
      else
        assert.deepEqual(
          read,
          { ok: false, code: "part-unreadable", part: "Workbook", detail: "member-encrypted" },
          method,
        );
    }
});

// ---- refusals ----

test("a compound file that is no workbook is refused as what it is, and a damaged one by its damaged part", async () => {
  const extent: C.CellsExtent = { sheet: "S", range: null };
  const both = async (bytes: Uint8Array): Promise<unknown> => {
    const refusal = await C.readCells(bytes, extent);
    assert.deepEqual(await C.readWorkbook(bytes), refusal);
    return refusal;
  };
  const other = (detail: string) => ({ ok: false, code: "not-a-spreadsheet", detail });
  assert.deepEqual(await both(ole({ "PowerPoint Document": u16(1) }).bytes), other("legacy-powerpoint"));
  assert.deepEqual(await both(ole({ Mail: u16(1) }).bytes), other("legacy-office"));
  assert.deepEqual(await both(one([]).subarray(0, 100)), {
    ok: false,
    code: "part-unreadable",
    part: "header",
    detail: "member-truncated",
  });
  assert.deepEqual(await both(X.xls(u16(1, 2))), malformed("Workbook"));
  assert.deepEqual(await both(X.xls(cat(X.bof(5, 0x0400), X.EOF))), malformed("Workbook"));
  assert.deepEqual(await both(X.xls({ sheets: [{ name: "S" }, { name: "s" }] })), malformed("Workbook"));
  assert.deepEqual(await both(X.xls(X.stream({ sheets: [{ name: "S" }] }).subarray(0, 35))), malformed("Workbook"));
});

// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
test("a sheet with a cell lost, stated twice or off the grid is refused, never read in part", async () => {
  const bad: readonly X.SheetGiven[] = [
    { name: "S", records: [num(0, 0, 1)], open: true },
    { name: "S", records: [num(0, 0, 1), num(0, 0, 2)] },
    { name: "S", records: [num(0, 256, 1)] },
    // Records too short for the value they are of, and one of three numbers that holds one.
    ...[0x00fd, 0x027e, 0x0205, 0x0203, 0x0006].map((id) => ({ name: "S", records: [rec(id, u16(0, 0, 0))] })),
    { name: "S", records: [rec(0x027e, u16(0, 0, 0), [1])] },
    { name: "S", records: [rec(0x00bd, u16(0, 0), u16(0), u32(6), u16(2))] },
  ];
  for (const [i, sheet] of bad.entries()) {
    const bytes = X.xls({ sheets: [sheet] });
    assert.deepEqual(await C.readCells(bytes, { sheet: "S", range: null }), malformed("Workbook/S"), String(i));
    assert.deepEqual(await C.readWorkbook(bytes), malformed("Workbook/S"), String(i));
  }
  // Two sheets said to begin at one place: nothing tells whose the cells there are.
  const bytes = X.xls(X.sharing(X.stream({ sheets: [{ name: "S", records: [num(0, 0, 1)] }, { name: "T" }] }), 1));
  assert.deepEqual(await C.readCells(bytes, { sheet: "S", range: null }), malformed("Workbook/S"));
  assert.deepEqual(await C.readWorkbook(bytes), malformed("Workbook/S"));
});

test("a workbook over a limit is refused with the limit and its size", async () => {
  const over = (bound: { key: string; standard: number }, size: number) => ({
    ok: false,
    code: "over-limit",
    key: bound.key,
    limit: bound.standard,
    size,
  });
  const { workbook, sheet, table } = readBounds;
  const large = new Uint8Array(workbook.bytes.standard + 1);
  large.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
  assert.deepEqual(await C.readWorkbook(large), over(workbook.bytes, large.length));
  const sheets = Array.from({ length: sheet.sheets.standard + 1 }, (_, i) => ({ name: `S${i}` }));
  assert.deepEqual(await C.readWorkbook(X.xls({ sheets })), over(sheet.sheets, sheets.length));
  // Rows of 250 numbers, one record each.
  const numbers = cat(...Array.from({ length: 250 }, () => cat(u16(0), u32(6))));
  const full = (cells: number): Uint8Array =>
    one(Array.from({ length: cells / 250 }, (_, r) => rec(0x00bd, u16(r, 0), numbers, u16(249))));
  const [most, listed] = [workbook.cells.standard + 250, table.cells.standard + 250];
  assert.deepEqual(await C.readWorkbook(full(most)), over(workbook.cells, most));
  assert.deepEqual(await C.readCells(full(listed), { sheet: "S", range: null }), over(table.cells, listed));
});

test("several ranges of one workbook are each answered as if read alone", async () => {
  const bytes = X.xls({
    sheets: [
      { name: "A", records: [X.num(0, 0, 1), X.num(1, 1, 2)] },
      { name: "B", records: [X.num(0, 0, 3)] },
      { name: "Cut", records: [X.rec(0x027e, X.u16(3, 0, 0))] },
    ],
  });
  const extents = [
    ["B", null],
    ["A", "B2:C3"],
    ["none", null],
    ["Cut", null],
    ["A", "1A"],
    ["A", null],
  ].map(([sheet, range]) => ({ sheet, range })) as C.SheetExtent[];
  const alone = await Promise.all(extents.map((one) => C.readCells(bytes, one)));
  assert.deepEqual(
    alone.map((r) => (r.ok ? "read" : r.code)),
    ["read", "read", "sheet-absent", "part-malformed", "range-invalid", "read"],
  );
  assert.deepEqual(await C.readSheets(bytes, extents), alone);
});
