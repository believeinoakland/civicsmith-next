// Excel's files from before 5: a sheet alone in a file of its own, and Excel 4's workbooks. The files are written here
// (`support/older-xls.ts`); none is one that Excel itself saved.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import * as C from "../contract.ts";
import { cat, noise, served } from "./support/files.ts";
import { type Before5, records, sheet, workspace } from "./support/older-xls.ts";
import { ole } from "./support/ole.ts";
import { cellAt, linesOf, opened, placed, structureOf, told, unreadOf, whole } from "./support/rows.ts";
import * as X from "./support/xls.ts";

const { f64, latin, rec, short5, u16, u32, valued } = X;
const VERSIONS: readonly Before5[] = [2, 3, 4];
const NAME = "Sheet1";

async function book(bytes: Uint8Array): Promise<C.WorkbookRead> {
  const r = await C.readWorkbook(bytes);
  assert.ok(r.ok, JSON.stringify(r));
  return r;
}
async function cells(bytes: Uint8Array, name = NAME): Promise<C.CellsRead> {
  const r = await C.readCells(bytes, { sheet: name, range: null });
  assert.ok(r.ok, JSON.stringify(r));
  return r;
}
/** A reference to a cell, its row and column both relative. */
const REF = (row: number, column: number): Uint8Array => cat([0x44], u16(0xc000 | row), [column]);
/** An attribute with a number after it, which Excel 2 writes in one byte. */
const attr = (v: Before5, kind: number, n: number): readonly number[] =>
  v === 2 ? [0x19, kind, n] : [0x19, kind, n, 0];
/** The number of a function, which takes two bytes from Excel 4 on. */
const func = (v: Before5, n: number): readonly number[] => (v === 4 ? [n & 255, n >> 8] : [n]);

// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
test("a sheet of Excel 2, 3 or 4 and a workbook of Excel 4 are known by their first record, whatever is declared", async () => {
  const known = (declared: C.DeclaredAgrees) => ({ ok: true, format: "xls", variant: null, by: "signature", declared });
  for (const v of VERSIONS) {
    const bytes = sheet(v, records(v).num(0, 0, 1));
    assert.deepEqual(await C.detectFormat(bytes, "application/vnd.ms-excel"), known("same"));
    assert.deepEqual(await C.detectFormat(bytes, null), known("none"));
    assert.deepEqual(await C.detectFormat(bytes, "text/csv"), known("other"));
    assert.deepEqual(await C.openDocument(bytes, "doc"), { ok: false, code: "format-differs", detail: "xls" });
    assert.deepEqual(await C.openDocument(bytes, "delimited"), { ok: false, code: "format-differs", detail: "xls" });
  }
  assert.deepEqual(await C.detectFormat(workspace([{ name: "A", records: [] }]), null), known("none"));
  // A text that begins with a tab, in any encoding, is none.
  assert.equal((await C.detectFormat(cat([9, 0], X.wide("a tab and words")), "text/plain")).ok, true);
  assert.deepEqual((await C.detectFormat(new TextEncoder().encode("\t\tone\ttwo\n"), "text/csv")) as unknown, {
    ...known("same"),
    format: "delimited",
    by: "declared-type",
  });
});

test("each kind of cell of a sheet of Excel 2, 3 or 4 is read at its own place, dates as dates", async () => {
  for (const v of VERSIONS) {
    const w = records(v, [0, 1]);
    const bytes = sheet(
      v,
      ...["General", "m/d/yy"].map(w.format),
      ...[0, 1].map(w.xf),
      w.label(0, 0, "Caf\xe9"),
      w.num(0, 2, 1.5),
      v === 2 ? w.int(0, 3, 65_535) : w.rk(0, 3, (65_535 << 2) | 2),
      w.num(2, 0, 33_000, 1),
      v === 2 ? w.int(2, 1, 33_001, 1) : w.rk(2, 1, (33_001 << 2) | 2, 1),
      w.boolErr(2, 2, 1, false),
      w.boolErr(2, 3, 7, true),
      w.formula(3, 0, [0x1e, 1, 0], valued(0)),
      w.string("told"),
      w.formula(3, 1, [0x1e, 1, 0], valued(1, 1)),
      w.formula(3, 2, [0x1e, 1, 0], valued(2, 42)),
      w.formula(3, 3, [0x1e, 1, 0], valued(0)),
      w.formula(3, 4, [0x1e, 1, 0], 33_002, [], 1),
    );
    const r = await cells(bytes);
    assert.deepEqual(r.rows, [
      ["Café", null, "1.5", "65535"],
      ["1990-05-07", "1990-05-08", "TRUE", "#DIV/0!"],
      ["told", "TRUE", "#N/A", null, "1990-05-09"],
    ]);
    assert.deepEqual([r.format, r.rowNumbers], ["xls", [1, 3, 4]]);
    assert.deepEqual(r.undetermined, [{ row: 4, column: 4, code: "formula-uncached" }]);
    assert.deepEqual(r.typed[0], { row: 3, column: 1, kind: "date", stored: "33000" });
    assert.deepEqual(await C.readCells(bytes, { sheet: "S", range: null }), {
      ok: false,
      code: "sheet-absent",
      at: null,
      extent: "S",
      sheets: 1,
    });
  }
});

test("a cell of Excel 2 has the style that a record before it names, and its own format where there are no styles", async () => {
  const formats = Array.from({ length: 70 }, (_, i) => (i === 69 ? 1 : 0));
  const w = records(2, formats);
  const head = ["General", "m/d/yy"].map(w.format);
  const many = sheet(2, ...head, ...formats.map(w.xf), w.num(0, 0, 33_000, 69), w.num(0, 1, 33_000, 3));
  assert.deepEqual((await cells(many)).rows, [["1990-05-07", "33000"]]);
  // Excel 2.0 states no styles.
  const none = sheet(2, ...head, rec(3, u16(0, 0), [0, 1, 0], f64(33_000)), rec(3, u16(0, 1), [0, 0, 0], f64(33_000)));
  assert.deepEqual((await cells(none)).rows, [["1990-05-07", "33000"]]);
  // A format it does not state is not known to be a number's or a date's.
  const lost = await cells(sheet(2, ...head, rec(3, u16(0, 0), [0, 9, 0], f64(33_000))));
  assert.deepEqual(lost.undetermined, [{ row: 1, column: 1, code: "cell-type-unknown" }]);
});

// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
test("formulas of Excel 2, 3 and 4 are written as a program shows them, by the forms of each", async () => {
  for (const v of VERSIONS) {
    const w = records(v);
    const skipped = new Uint8Array(v === 2 ? 5 : 8);
    const extern = v === 2 ? [0x1a, 0, 0, 0, 0, 1, 0, 0] : [0x1a, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0];
    const over = v === 2 ? [0x1b, 0, 0, 0] : [0x1b, 0, 0, 0, 0];
    const given: readonly (readonly [string, readonly (Uint8Array | readonly number[])[], Uint8Array?])[] = [
      ["SUM(B1:C1)", [[0x25], u16(0xc000, 0xc000), [1, 2], attr(v, 0x10, 0)]],
      [
        "IF(A1,1,2)",
        [REF(0, 0), attr(v, 2, 0), [0x1e, 1, 0], attr(v, 8, 0), [0x1e, 2, 0], attr(v, 8, 0), [0x42, 3], func(v, 1)],
      ],
      [
        "CHOOSE(1,2)",
        [
          [0x1e, 1, 0],
          v === 2 ? [0x19, 4, 1, 2, 9] : [0x19, 4, 1, 0, 4, 0, 9, 0],
          [0x1e, 2, 0],
          attr(v, 8, 0),
          [0x42, 2],
          func(v, 100),
        ],
      ],
      // A function that took a fixed number of arguments then and does not now.
      ["WEEKDAY(A1)", [REF(0, 0), [0x41], func(v, 70)]],
      ["NOW()", [attr(v, 1, 0), [0x41], func(v, 74)]],
      ['"a""b"', [[0x17], short5('a"b')]],
      [
        '{1,"x";TRUE,#N/A}',
        [[0x60], new Uint8Array(v === 2 ? 6 : 7)],
        cat([2, 2, 0, 1], f64(1), [2], short5("x"), [4, 1], new Uint8Array(7), [16, 42], new Uint8Array(7)),
      ],
      ["Rate*$C$4", [[0x23, 1, 0], skipped, [0x44, 3, 0, 2, 5]]],
      ["ext.xls!B2+A1", [extern, REF(1, 1), over, REF(0, 0), [3]]],
      ["ext.xls!Total", [extern, [0x23, 1, 0], skipped, over]],
      ["ext.xls!#REF!", [extern, [0x2a, 0, 0, 0], over]],
      ["#REF!", [[0x2b, 0, 0, 0, 0, 0, 0]]],
      // The area found is not needed, whatever finds it.
      ["A1 B1", [v === 2 ? [0x29, 9] : [0x29, 9, 0], REF(0, 0), REF(0, 1), [15]]],
      [
        "A1,B1",
        [v === 2 ? [0x26, 0, 0, 0, 9] : [0x26, 0, 0, 0, 0, 9, 0], REF(0, 0), REF(0, 1), [16]],
        cat(u16(1), new Uint8Array(6)),
      ],
    ];
    const bytes = sheet(
      v,
      w.external("\u0001ext.xls"),
      w.externalName("Total"),
      w.name("Rate", [0x1f, ...f64(0.25)]),
      w.name("Here", [0x2c, 0, 0xc0, 0]),
      ...given.map(([, tokens, extra = new Uint8Array(0)], row) => w.formula(row, 5, cat(...tokens), row, extra)),
    );
    const read = await book(bytes);
    assert.deepEqual(
      read.formulas.map((f) => f.formula),
      given.map(([formula]) => formula),
      `Excel ${v}`,
    );
    assert.deepEqual(
      read.formulas.map((f) => f.cached),
      given.map((_, i) => String(i)),
    );
    assert.equal(read.formulas[4]?.volatile, true);
    assert.deepEqual(read.names, [
      { name: "Rate", sheet: null, refersTo: "0.25" },
      { name: "Here", sheet: null, refersTo: "A1" },
    ]);
    assert.deepEqual(read.externalLinks, [{ part: `Workbook/${NAME}`, type: "SupBook", target: "ext.xls" }]);
  }
});

test("a formula with a token its Excel has not is told as one that cannot be written, with its value", async () => {
  for (const v of VERSIONS)
    for (const tokens of [[0x18, 0], [0x3a, 0, 0], [0x41, 255, 0], [0x1a], [0x58, 1, 1]]) {
      const read = await book(sheet(v, records(v).formula(0, 0, tokens, 4)));
      assert.deepEqual([read.formulas[0]?.formula, read.formulas[0]?.cached], ["", "4"]);
      assert.deepEqual(read.undetermined, [{ sheet: NAME, row: 1, column: 1, code: "formula-unreadable" }]);
    }
});

test("arrays and tables of what a formula gives are told for each of their cells", async () => {
  for (const v of VERSIONS) {
    const w = records(v);
    const range = [0, 0, 1, 0, 0, 0];
    const inside = v === 2 ? [1, 0, 0, 0] : [1, 0, 0, 0, 0];
    const table = v === 2 ? [2, 4, 0, 1] : [2, 4, 0, 1, 0];
    const read = await book(
      sheet(
        v,
        w.formula(0, 0, inside, 1),
        w.array(range, cat([0x25], u16(0xc000, 0xc001), [1, 1], attr(v, 0x10, 0))),
        w.formula(1, 0, inside, 2),
        w.formula(4, 1, table, 3),
        v === 2
          ? rec(0x0037, [4, 0, 5, 0, 1, 1, 0, 0], u16(0, 0, 1, 0))
          : rec(0x0236, [4, 0, 5, 0, 1, 1], u16(8, 0, 0, 1, 0)),
        w.formula(5, 1, table, 4),
        w.formula(7, 1, v === 2 ? [2, 7, 0, 1] : [2, 7, 0, 1, 0], 5),
        v === 2
          ? rec(0x0036, [7, 0, 7, 0, 1, 1, 0, 1], u16(0, 0))
          : rec(0x0236, [7, 0, 7, 0, 1, 1], u16(4, 0, 0, 0, 0)),
      ),
    );
    assert.deepEqual(
      read.formulas.map((f) => [f.cell, f.formula, f.cached, f.array]),
      [
        ["A1", "SUM(B1:B2)", "1", "A1:A2"],
        ["A2", "SUM(B1:B2)", "2", "A1:A2"],
        ["B5", "TABLE(A1,A2)", "3", "B5:B6"],
        ["B6", "TABLE(A1,A2)", "4", "B5:B6"],
        ["B8", "TABLE(A1,)", "5", "B8"],
      ],
    );
  }
});

test("a row or a column that is not shown is told, by its flag or, in Excel 2, by having no height or width", async () => {
  for (const v of VERSIONS) {
    const w = records(v);
    const bytes = sheet(
      v,
      w.row(1, 300),
      w.row(2, v === 2 ? 0 : 300, true),
      w.columns(0, 0, 900),
      w.columns(3, 4, v === 2 ? 0 : 900, true),
      w.num(2, 3, 1),
    );
    assert.deepEqual((await book(bytes)).hidden, [
      { sheet: NAME, what: "columns", first: 4, last: 5 },
      { sheet: NAME, what: "rows", first: 3, last: 3 },
    ]);
    // Such a sheet is hidden as its window is.
    const hidden = sheet(v, w.num(0, 0, 1), rec(0x003d, u16(0, 0, 9, 9), [1]));
    assert.deepEqual((await book(hidden)).sheets, [{ name: NAME, state: "hidden" }]);
    assert.equal((await whole(hidden, "xls")).units[0]?.hidden, true);
  }
});

/** The record of a text box, a button, a shape or a picture before Excel 5, with its words. */
const drawn = (kind: number, row: number, column: number, words: string, hidden = false): Uint8Array =>
  rec(
    0x005d,
    ...[u32(1), u16(kind, 1, hidden ? 0x100 : 0x200, column, 0, row, 0), new Uint8Array(8), u16(0, 0)],
    ...[new Uint8Array(10), u16(words.length, 0, 16), new Uint8Array(16), latin(words), new Uint8Array(17)],
  );

test("what a sheet of Excel 2, 3 or 4 carries beside its cells is read, each at its own place", async () => {
  const picture = noise(3000);
  for (const v of VERSIONS) {
    const w = records(v);
    const beside =
      v === 2
        ? []
        : [
            drawn(6, 2, 1, "A box\rof words"),
            drawn(7, 3, 1, "Press", true),
            drawn(2, 4, 1, ""),
            drawn(8, 5, 2, ""),
            rec(0x007f, u16(9, 1), u32(3000), picture.subarray(0, 2000)),
            rec(0x003c, picture.subarray(2000)),
          ];
    const bytes = sheet(
      v,
      rec(0x0014, short5("&CPage head")),
      rec(0x0015, short5("&LPage &P")),
      w.num(0, 0, 7),
      rec(0x001c, u16(0, 0, 10), latin("part ")),
      rec(0x001c, u16(0xffff, 0, 5), latin("whole")),
      ...beside,
    );
    const read = await whole(served(bytes), "xls", { budget: { units: 1 }, again: true });
    assert.deepEqual(told(read), [
      ["sheet-rows", `${NAME}!A1:A1`, "7"],
      ["cell-note", `${NAME}!A1`, "part whole"],
      ...(v === 2
        ? []
        : [
            ["text-box", `${NAME} text box`, "A box\nof words"],
            ["text-box", `${NAME} text box #2`, "Press"],
          ]),
      ["header", `${NAME} header`, "Page head"],
      ["footer", `${NAME} footer`, "Page"],
    ]);
    const structure = await structureOf(bytes, "xls");
    placed(read, structure);
    assert.deepEqual(structure.facts.sheets?.get(NAME), { formatRows: 16_384, formatColumns: 256, usedRange: "A1:A1" });
    assert.equal(structure.envelope[0]?.text, "part whole");
    if (v === 2) assert.deepEqual([read.unread, structure.images], [[], []]);
    else {
      assert.deepEqual(
        read.units.slice(2, 4).map((u) => [u.anchor, u.hidden]),
        [
          [cellAt(NAME, "B3"), false],
          [cellAt(NAME, "B4"), true],
        ],
      );
      assert.deepEqual(read.unread, [unreadOf("picture-unread", { part: `Workbook/${NAME}`, at: cellAt(NAME, "C6") })]);
      const sha = createHash("sha256").update(picture).digest("hex");
      assert.deepEqual(
        structure.images?.map((i) => [i.part, i.mime]),
        [[sha, "image/bmp"]],
      );
    }
  }
});

test("a chart of an old sheet gives its titles, and that its figures cannot be told is stated", async () => {
  const w = records(4);
  const chart = [w.bof(0x20), rec(0x100d, u16(0), short5("Water use")), w.num(0, 0, 5), X.EOF];
  const read = await whole(sheet(4, w.num(0, 0, 1), drawn(5, 1, 1, ""), ...chart), "xls");
  assert.deepEqual(told(read).slice(1), [["graphic-text", `${NAME} chart`, "Water use"]]);
  assert.deepEqual(read.unread, [unreadOf("part-not-opened", { part: `Workbook/${NAME}`, count: 1 })]);
  // A file may be a chart alone.
  const alone = await whole(cat(...chart), "xls");
  assert.deepEqual(told(alone), [["graphic-text", `${NAME} chart`, "Water use"]]);
});

// canon:m378h9 — No macro in a workbook is run, and no external link is followed
test("each sheet of a workbook of Excel 4 is read by its own name, styles and links, and a macro sheet is told", async () => {
  const w = records(4);
  const dates = [w.format("General"), w.format("d-mmm-yy"), w.xf(0), w.xf(1)];
  const toFile = [0x1a, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0];
  const over = [0x1b, 0, 0, 0, 0];
  const bytes = workspace(
    [
      {
        name: "First",
        records: [
          ...[w.format("General"), w.xf(0), w.xf(0)],
          w.external("\u0001\u0009Second one"),
          // A cell of another sheet is reached by a name the program makes for it.
          w.externalName("\u0001A1", [0x2c, 2, 0, 1]),
          w.name("Total", [0x2c, 0, 0, 0]),
          w.num(0, 0, 33_000, 1),
          w.formula(1, 0, cat(toFile, [0x23, 1, 0], new Uint8Array(8), over), 9),
          w.formula(2, 0, cat(toFile, REF(4, 4), over), 9),
        ],
      },
      { name: "Second one", records: [...dates, w.num(0, 0, 33_000, 1), rec(0x003d, u16(0, 0, 9, 9), [1])] },
      { name: "Third", records: [w.num(0, 0, 33_000, 1)] },
      { name: "Auto", kind: 0x40, records: [w.formula(0, 0, [0x42, 0, 0x36, 0x80], 0)] },
    ],
    dates,
  );
  const read = await book(bytes);
  assert.deepEqual(read.sheets, [
    { name: "First", state: "visible" },
    { name: "Second one", state: "hidden" },
    { name: "Third", state: "visible" },
    { name: "Auto", state: "visible" },
  ]);
  assert.deepEqual(
    read.constants.map((c) => [c.sheet, c.value, c.stored]),
    [
      ["First", "33000", null],
      ["Second one", "1990-05-07", "33000"],
      // One that states no styles has the workbook's.
      ["Third", "1990-05-07", "33000"],
    ],
  );
  assert.deepEqual(
    read.formulas.map((f) => f.formula),
    ["'Second one'!$B$3", "'Second one'!E5", ""],
  );
  assert.deepEqual(read.names, [{ name: "Total", sheet: "First", refersTo: "$A$1" }]);
  assert.deepEqual([read.externalLinks, read.macros.parts], [[], ["Workbook/Auto"]]);
  const text = await whole(bytes, "xls");
  assert.deepEqual(
    linesOf(text).map(([, line]) => line),
    ["33000", "9", "9", "1990-05-07", "1990-05-07", "0"],
  );
  assert.deepEqual((await structureOf(bytes, "xls")).active, [{ kind: "macro-sheet", part: "Workbook/Auto" }]);
});

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("a name like those the program makes that is no single reference is not spelled out in every formula", async () => {
  const w = records(4);
  const mention = (n: number): Uint8Array => cat([0x23], u16(n), new Uint8Array(8));
  const sum = (count: number, of: Uint8Array): Uint8Array =>
    cat(...Array.from({ length: count }, (_, i) => (i === 0 ? of : cat(of, [3]))));
  const over = (what: readonly Uint8Array[], tokens: Uint8Array): Uint8Array =>
    sheet(4, ...what, w.formula(0, 0, tokens, 9), w.num(1, 0, 1));
  // Spelled out, each mention of the second is hundreds of the first, which is thousands of numbers.
  const long = w.name("\u0001A", sum(4000, cat([0x1e], u16(1))));
  const names = [w.name("\u0001A1", [0x24, 0, 0, 0]), long, w.name("\u0001B", sum(400, mention(2)))];
  assert.deepEqual(
    (await book(over(names, mention(1)))).formulas.map((f) => f.formula),
    ["$A$1"],
  );
  for (const tokens of [mention(2), sum(400, mention(3))]) {
    const { undetermined } = await book(over(names, tokens));
    assert.deepEqual(undetermined, [{ sheet: NAME, row: 1, column: 1, code: "formula-unreadable" }]);
  }
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("the encoding of an old sheet's texts is told, and that it is assumed where the file states none", async () => {
  for (const v of VERSIONS) {
    const w = records(v);
    const label = w.label(0, 0, "caf\xe9");
    const encodingOf = async (bytes: Uint8Array) => (await opened(bytes, "xls")).head.encoding;
    const told = (encoding: string, assumed: boolean) => ({ encoding, assumed, replaced: 0, disagree: null });
    assert.deepEqual(await encodingOf(cat(w.bof(), label, X.EOF)), told("windows-1252", true));
    const page = (n: number): Uint8Array => cat(w.bof(), rec(0x0042, u16(n)), label, X.EOF);
    assert.deepEqual(await encodingOf(page(1252)), told("windows-1252", false));
    assert.deepEqual(await encodingOf(page(0x8000)), told("macintosh", false));
    assert.deepEqual(await encodingOf(page(850)), told("ibm850", false));
  }
  for (const biff5 of [true, false]) {
    const { head } = await opened(X.stream({ biff5, sheets: [{ name: "S", records: [X.num(0, 0, 3)] }] }), "xls");
    assert.equal(head.encoding === null, !biff5);
  }
});

test("another program's data and a file named by no mark are links out of a sheet", async () => {
  const w = records(3);
  const read = await book(
    sheet(
      3,
      w.external("prog\u0003C:\\topic"),
      w.externalName("Item"),
      w.external("plain.xls"),
      w.external("\u0002"),
      w.external(":"),
    ),
  );
  assert.deepEqual(
    read.externalLinks.map((l) => l.target),
    ["prog|C:\\topic", "plain.xls"],
  );
});

test("a workbook's stream that stands with no compound file around it is read as one in it is", async () => {
  for (const biff5 of [true, false]) {
    const stream = X.stream({ biff5, sheets: [{ name: "S", records: [X.num(0, 0, 3)] }] });
    assert.deepEqual((await cells(stream, "S")).rows, [["3"]]);
    assert.deepEqual(told(await whole(stream, "xls")), [["sheet-rows", "S!A1:A1", "3"]]);
  }
  // And one of an older form in a compound file, as some programs write it.
  const w = records(3);
  assert.deepEqual((await cells(ole({ Book: sheet(3, w.num(0, 0, 3)) }).bytes)).rows, [["3"]]);
  // The first record may be Excel 5's, and say that what follows is of an older form.
  const stated = cat(rec(0x0809, u16(0x0300, 0x10)), w.num(0, 0, 3), X.EOF);
  assert.deepEqual((await cells(stated)).rows, [["3"]]);
});

// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
test("an old sheet cut short or damaged is refused for analysis, and its text read with what is lost of it stated", async () => {
  const part = `Workbook/${NAME}`;
  const malformed = { ok: false, code: "part-malformed", part, detail: null };
  for (const v of VERSIONS) {
    const w = records(v);
    const good = sheet(v, w.num(0, 0, 1), w.num(1, 0, 2));
    const cut = good.subarray(0, good.length - 8);
    assert.deepEqual(await C.readCells(cut, { sheet: NAME, range: null }), malformed);
    assert.deepEqual(await C.readWorkbook(cut), malformed);
    const read = await whole(cut, "xls");
    assert.deepEqual([linesOf(read), read.unread], [[[1, "1"]], [unreadOf("markup-unterminated", { part })]]);
    for (const id of v === 2 ? [2, 3, 4, 5, 6] : [3, 5]) {
      const short = sheet(v, rec(v === 2 ? id : id + 0x200, u16(0, 0, 0)), w.num(1, 0, 2));
      assert.deepEqual(await C.readCells(short, { sheet: NAME, range: null }), malformed, `${v} ${id}`);
      assert.deepEqual((await whole(short, "xls")).unread, [unreadOf("part-malformed", { part, count: 1 })]);
    }
    // Every byte changed in turn is read or refused by code.
    for (let at = 8; at < good.length; at += 3) {
      const bad = good.slice();
      bad[at] = (bad[at] ?? 0) ^ 0xff;
      const doc = await C.openDocument(bad, "xls");
      const units = doc.ok ? await doc.units(null) : doc;
      assert.ok(units.ok || units.code !== "reader-failed", `${v} ${at}`);
      const analysed = await C.readWorkbook(bad);
      assert.ok(analysed.ok || typeof analysed.code === "string");
    }
  }
});

test("an old sheet under the password every program tries is read, and one under another refused", async () => {
  const bytes = [0x87, 0x6b, 0x9a, 0xe2, 0x1e, 0xe3, 0x05, 0x62, 0x1e, 0x69, 0x96, 0x60, 0x98, 0x6e, 0x94, 0x04];
  const w = records(3);
  const plain = cat(w.bof(), rec(0x002f, u16(0xb359, 0x9a0a)), w.label(0, 0, "secret"), w.num(1, 0, 2), X.EOF);
  const out = plain.slice();
  const v = new DataView(plain.buffer);
  for (let at = 18; at < plain.length; ) {
    const size = v.getUint16(at + 2, true);
    for (let i = 0; i < size; i++) {
      const x = plain[at + 4 + i] ?? 0;
      out[at + 4 + i] = (((x << 5) | (x >> 3)) & 255) ^ (bytes[(at + 4 + i + size) % 16] ?? 0);
    }
    at += 4 + size;
  }
  assert.deepEqual((await cells(out)).rows, [["secret"], ["2"]]);
  const other = cat(w.bof(), rec(0x002f, u16(1, 2)), w.num(0, 0, 1), X.EOF);
  const refused = { ok: false, code: "part-unreadable", part: "Workbook", detail: "member-encrypted" };
  assert.deepEqual(await C.readWorkbook(other), refused);
  assert.deepEqual(await C.openDocument(other, "xls"), refused);
});

test("a cursor of an old sheet is read against the file it was made from", async () => {
  const w = records(2);
  const doc = await opened(sheet(2, w.num(0, 0, 1), rec(0x0014, short5("Head"))), "xls");
  const first = await doc.units(null, { units: 1 });
  assert.ok(first.ok && first.next !== null);
  const other = await opened(sheet(2, w.num(0, 0, 2), rec(0x0014, short5("Head"))), "xls");
  assert.deepEqual(await other.units(first.next), { ok: false, code: "cursor-differs", detail: null });
});
