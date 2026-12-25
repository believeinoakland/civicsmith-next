// An XLS as a document: its rows, what its sheets carry beside them, its structure, and what of it is not read.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { deflateSync } from "node:zlib";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { cat, losable, noise, served } from "./support/files.ts";
import { ole, patched } from "./support/ole.ts";
import { cellAt, linesOf, opened, placed, rangeAt, structureOf, told, unreadOf, whole } from "./support/rows.ts";
import * as X from "./support/xls.ts";
import { enc } from "./support/zip.ts";

const { u16, u32, rec, num, str, label, long, wide } = X;

const sha = (b: Uint8Array): string => createHash("sha256").update(b).digest("hex");
const words = async (bytes: Uint8Array) => told(await whole(bytes, "xls"));

// ---- drawings ----

const art = (kind: number, type: number, size: number, ...data: readonly Uint8Array[]): Uint8Array =>
  cat(u16(kind, type), u32(size), ...data);
/** A shape's properties: a plain one, one of `fill` bytes, its name, and what is said of it. */
const about = (said: string, fill = 0): Uint8Array => {
  const name = wide("Shape\0");
  const text = wide(`${said}\0`);
  const listed = cat(
    ...[u16(0x7f), u32(1), u16(0xc186), u32(fill), u16(0xc380), u32(name.length), u16(0xc381), u32(text.length)],
  );
  return art(0x43, 0xf00b, listed.length + fill + name.length + text.length, listed, noise(fill), name, text);
};
const object = (id: number, type: number): Uint8Array =>
  rec(0x005d, u16(0x15, 0x12, type, id), new Uint8Array(14), u32(0));
/** A drawing in records of at most `size` bytes. */
const cut = (drawing: Uint8Array, size: number): Uint8Array[] =>
  Array.from({ length: Math.ceil(drawing.length / size) }, (_, i) =>
    rec(i === 0 ? 0x00ec : 0x003c, drawing.subarray(i * size, (i + 1) * size)),
  );
/** A shape of the drawing, up to where its object's own record comes, and that record. */
const shape = (id: number, type: number, row: number, column: number, said = ""): Uint8Array[] => {
  const anchor = art(0, 0xf010, 18, u16(0, column, 0, row, 0, column + 1, 0, row + 1, 0));
  const described = said === "" ? [] : [about(said)];
  const inner = cat(art(2, 0xf00a, 8, u32(id, 0)), ...described, anchor, art(0, 0xf011, 0));
  return [rec(0x00ec, art(0xf, 0xf004, inner.length + 8), inner), object(id, type)];
};
/** The words of the shape before it, divided between records at `cut`. */
const worded = (text: string, cut = text.length): Uint8Array[] => [
  rec(0x00ec, art(0, 0xf00d, 0)),
  rec(0x01b6, u16(0, 0, 0, 0, 0, text.length, 16, 0, 0)),
  ...[text.slice(0, cut), text.slice(cut)].flatMap((s) => (s === "" ? [] : [rec(0x003c, X.chars(s))])),
  rec(0x003c, new Uint8Array(16)),
];
const note = (row: number, column: number, id: number, author: string): Uint8Array =>
  rec(0x001c, u16(row, column, 0, id), long(author), [0]);
const NOTE = 0x19;
const BOX = 6;

// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
test("a tab inside a cell of an XLS stands between no two cells of its row, while the cell keeps its own", async () => {
  const records = [label(0, 0, "a"), label(0, 1, "c\tq"), label(0, 2, "d")];
  const bytes = X.xls({ sheets: [{ name: "S", records }] });
  assert.deepEqual(linesOf(await whole(bytes, "xls")), [[1, "a\tc q\td"]]);
  const cells = await C.readCells(bytes, { sheet: "S", range: null });
  assert.deepEqual(cells.ok && cells.rows, [["a", "c\tq", "d"]]);
});

// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
// canon:trjac3 — A workbook's sheet and a deck's speaker notes each have an indexed unit
// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
test("a workbook gives each sheet's rows, then its notes, text boxes, headers and footers, each at its own place", async () => {
  const bytes = X.xls({
    sheets: [
      {
        name: "Budget",
        records: [
          rec(0x0014, long('&LParks && trails&C&P of &N&R&"Arial,Bold"2024')),
          rec(0x0015, long("&D")),
          str(0, 0, 0),
          str(0, 2, 1),
          num(2, 1, 12.5),
          ...shape(1, NOTE, 5, 5),
          ...worded("Bo:\nCheck — this", 7),
          ...shape(2, BOX, 4, 3),
          ...worded("A box\rof words"),
          ...shape(3, BOX, 9, 9),
          ...worded("   "),
          // What is left of a drawing after an object's words, in a record that goes on.
          rec(0x003c, art(0xf, 0xf004, 26), art(0, 0xf010, 18, u16(0, 0, 0, 0, 0, 1, 0, 1, 0))),
          object(4, BOX),
          ...worded("Last"),
          note(2, 1, 1, "Bo"),
          rec(0x089c, new Uint8Array(28), u16(0, 0, 0, 5, 0), long("First")),
        ],
      },
      { name: "Kept", state: 1, records: [label(1, 1, "unseen"), rec(0x0015, long("Draft"))] },
      { name: "Empty" },
    ],
    strings: ["Item", "Cost"],
  });
  const read = await whole(bytes, "xls");
  assert.deepEqual(told(read), [
    ["sheet-rows", "Budget!A1:C3", "Item\t\tCost\n\t12.5"],
    ["sheet-rows", "Kept!A1:B2", "\tunseen"],
    ["cell-note", "Budget!B3", "Bo:\nCheck — this"],
    ["text-box", "Budget text box", "A box\nof words"],
    ["text-box", "Budget text box #2", "Last"],
    ["header", "Budget header", "Parks & trails\nof\n2024"],
    ["header", "Budget header #2", "First"],
    ["footer", "Kept footer", "Draft"],
  ]);
  assert.deepEqual(linesOf(read).slice(0, 2), [
    [1, "Item\t\tCost"],
    [3, "\t12.5"],
  ]);
  assert.deepEqual(
    read.units.map((u) => u.anchor?.ref ?? null),
    [null, null, "Budget!B3", "Budget!D5", "Budget!A1", null, null, null],
  );
  assert.deepEqual(
    read.units.map((u) => u.hidden),
    [false, true, false, false, false, false, false, true],
  );
  assert.deepEqual(read.unread, []);
  assert.equal(read.head.format, "xls");
  const structure = await structureOf(bytes, "xls");
  placed(read, structure);
  assert.deepEqual(structure.facts.sheets?.get("Budget"), {
    formatRows: 65_536,
    formatColumns: 256,
    usedRange: "A1:C3",
  });
  assert.equal(structure.facts.sheets?.get("Empty")?.usedRange, null);
  assert.deepEqual(
    structure.envelope.map((e) => [e.item, e.at?.ref, e.author, e.text]),
    [
      ["comment", "Budget!B3", "Bo", "Bo:\nCheck — this"],
      ["hidden-part", undefined, null, null],
    ],
  );
});

test("a long workbook is given the same whatever the pieces, its cells in order or not, opened once or again", async () => {
  const rows = 6000;
  const strings = Array.from({ length: rows }, (_, i) => `Row ${i} ${"word ".repeat(i % 40)}`);
  const down = strings.map((_, i) => str(i, 0, i));
  const beside = strings.map((_, i) => num(i, 3, i / 4));
  const inOrder = X.xls({ sheets: [{ name: "S", records: down.flatMap((r, i) => [r, beside[i] ?? r]) }], strings });
  const byColumn = X.xls({ sheets: [{ name: "S", records: [...beside, ...down] }], strings });
  const one = await whole(inOrder, "xls");
  assert.equal(linesOf(one).length, rows);
  assert.equal(linesOf(one)[41]?.[1], `${strings[41]}\t\t\t10.25`);
  for (const source of [byColumn, served(inOrder)])
    for (const again of [false, true]) {
      const read = await whole(source, "xls", { budget: { units: 1 }, again });
      assert.deepEqual(read.units, one.units);
      assert.deepEqual(read.totals, one.totals);
      assert.ok(read.pieces >= one.units.length && one.units.length > 2);
    }
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a chart's words and what is said of a picture are units of their own, and a chart's figures are no cells", async () => {
  const link = (id: number): Uint8Array => rec(0x1051, [id, 1], u16(0, 0, 0));
  const words = (s: string): Uint8Array => rec(0x100d, u16(0), X.short(s));
  const [BEGIN, END] = [rec(0x1033), rec(0x1034)];
  const series = (name: string): Uint8Array[] => [
    rec(0x1003, u16(3, 1, 2, 2, 1, 0)),
    BEGIN,
    link(0),
    words(name),
    link(1),
    link(2),
    BEGIN,
    END,
    END,
  ];
  const title = (s: string): Uint8Array[] => [rec(0x1025, new Uint8Array(32)), BEGIN, link(0), words(s), END];
  const figures = [
    ...[rec(0x1065, u16(1)), num(0, 0, 5), num(1, 0, 6.5), num(1, 1, 8)],
    ...[rec(0x1065, u16(2)), label(0, 0, "Oak"), label(1, 0, "Elm"), label(0, 1, "Oak"), label(1, 1, "Elm")],
  ];
  const chart = [rec(0x1002), BEGIN, ...series("2023"), ...series("2024"), ...title("Trees planted"), END, ...figures];
  const read = await whole(
    X.xls({
      sheets: [
        {
          name: "S",
          records: [
            num(0, 0, 1),
            ...shape(1, 8, 2, 1, "A map of the trails"),
            ...shape(2, 5, 4, 2),
            cat(X.bof(0x20), ...chart, X.EOF),
            cat(X.bof(0x20), rec(0x1002), X.EOF),
          ],
        },
        { name: "Plot", state: 1, kind: [2, 0x20], records: chart },
      ],
    }),
    "xls",
  );
  const drawn = "Trees planted\n\t2023\t2024\nOak\t5\nElm\t6.5\t8";
  assert.deepEqual(told(read), [
    ["sheet-rows", "S!A1:A1", "1"],
    ["picture-text", "S picture", "A map of the trails"],
    ["graphic-text", "S chart", drawn],
    ["graphic-text", "Plot chart", drawn],
  ]);
  assert.deepEqual(
    read.units.map((u) => [u.hidden, u.anchor?.ref ?? null]),
    [
      [false, null],
      [false, "S!B3"],
      [false, "S!C5"],
      [true, null],
    ],
  );
  const map = { kind: "sheet-cell", ref: "S!B3", sheet: "S", cell: "B3" } as const;
  assert.deepEqual(read.unread, [unreadOf("picture-unread", { part: "Workbook/S", at: map })]);
});

// canon:vkfdk1 — What the envelope adds
// canon:8ghvb1 — Undetermined is a first-class answer
test("what a hidden shape or one of a hidden group shows is hidden, and a symbol font's characters are counted", async () => {
  const inner = (id: number, hidden: boolean): Uint8Array =>
    cat(art(2, 0xf00a, 8, u32(id, 0)), ...(hidden ? [art(0x13, 0xf00b, 6, u16(0x3bf), u32(0x20002))] : []));
  const one = (id: number, hidden = false): Uint8Array => {
    const own = inner(id, hidden);
    return cat(art(0xf, 0xf004, own.length), own);
  };
  const given = (id: number, words: string): Uint8Array[] => [object(id, BOX), ...worded(words)];
  // The group's own shape stands first in it, and every shape is followed by its object.
  const [first, member, after] = [one(2, true), one(3), one(4)];
  const pieces = [
    [one(1, true), given(1, "hidden itself")],
    [cat(art(0xf, 0xf003, first.length + member.length), first), [object(2, 0)]],
    [member, given(3, "in a hidden group")],
    [after, given(4, "shown \uf0fe")],
  ] as const;
  const records = (size: number): Uint8Array[] => pieces.flatMap(([drawing, rest]) => [...cut(drawing, size), ...rest]);
  for (const size of [8000, 1]) {
    const read = await whole(X.xls({ sheets: [{ name: "S", records: [num(0, 0, 1), ...records(size)] }] }), "xls");
    assert.deepEqual(
      read.units.slice(1).map((u) => [u.text, u.hidden]),
      [
        ["hidden itself", true],
        ["in a hidden group", true],
        ["shown \uf0fe", false],
      ],
    );
    assert.deepEqual(read.unread, [unreadOf("symbols-unread", { textLost: false, part: "Workbook/S", count: 1 })]);
  }
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("what of a workbook is not read is stated, and the rest is read", async () => {
  const bytes = X.xls(
    {
      sheets: [
        {
          name: "A",
          // One stated twice, one off the grid, one too short for its value, and three numbers of which one is there.
          records: [
            ...[num(0, 0, 1), num(0, 0, 2), num(1, 300, 3), str(2, 0, 7), rec(0x027e, u16(3, 0, 0))],
            rec(0x00bd, u16(4, 0), u16(0), u32(6), u16(2)),
          ],
        },
        { name: "Cut", records: [num(0, 0, 4)], open: true },
      ],
      after: [rec(0x01ae, u16(1), long("\u0001x.xls"), long("S")), rec(0x005a, [0, 0], u16(0))],
      strings: ["a"],
    },
    { _SX_DB_CUR: { "0001": u16(1) }, "Revision Log": u16(1), MBD00000001: { CONTENTS: u16(1) } },
  );
  const read = await whole(bytes, "xls");
  assert.deepEqual(told(read), [
    // Of a cell stated twice the later is the cell.
    ["sheet-rows", "A!A1:A5", "2\n1"],
    ["sheet-rows", "Cut!A1:A1", "4"],
  ]);
  const by = (part: string): readonly C.Unread[] => read.unread.filter((u) => u.part === part);
  assert.deepEqual(by("Workbook"), [unreadOf("part-not-opened", { part: "Workbook", count: 1 })]);
  for (const part of ["MBD00000001", "_SX_DB_CUR/0001", "Revision Log"])
    assert.deepEqual(by(part), [unreadOf("part-not-opened", { part })]);
  assert.deepEqual(
    [...by("Workbook/A")].sort((a, b) => a.code.localeCompare(b.code)),
    [
      unreadOf("cells-undetermined", {
        part: "Workbook/A",
        at: cellAt("A", "A3"),
        detail: "shared-string-absent",
        count: 1,
      }),
      unreadOf("part-malformed", { part: "Workbook/A", count: 4 }),
    ],
  );
  assert.deepEqual(by("Workbook/Cut"), [unreadOf("markup-unterminated", { part: "Workbook/Cut" })]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("words of a drawing, a chart or a note that cannot be read or told apart are stated, and none is lost", async () => {
  const read = async (records: readonly Uint8Array[]) => {
    const bytes = X.xls({ sheets: [{ name: "S", records: [num(0, 0, 1), ...records] }] });
    const one = await whole(bytes, "xls");
    const structure = await structureOf(bytes, "xls");
    assert.deepEqual(structure.unread, one.unread);
    return { units: told(one).slice(1), unread: one.unread, structure };
  };
  const broken = (count: number) => [unreadOf("part-malformed", { part: "Workbook/S", count })];

  // What is said of a shape is found whatever stands before it, and however it is cut.
  const filled = await read([
    ...cut(about("A map", 300_000), 8000),
    object(1, 8),
    ...cut(about("A plan"), 1),
    object(2, 8),
  ]);
  assert.deepEqual(filled.units, [
    ["picture-text", "S picture", "A map"],
    ["picture-text", "S picture #2", "A plan"],
  ]);
  const picture = unreadOf("picture-unread", { part: "Workbook/S" });
  assert.deepEqual(filled.unread, [picture, picture]);
  assert.deepEqual((await read([rec(0x00ec, about("A map").subarray(0, 20)), object(1, 8)])).unread, [
    picture,
    ...broken(1),
  ]);
  // The likeness of an object the file holds is no picture beside the object; that of one kept elsewhere, and what a
  // control shows, are.
  const drawnBy = (flags: number, token: number): Uint8Array =>
    rec(
      0x005d,
      ...[u16(0x15, 0x12, 8, 1), new Uint8Array(14), u16(8, 2, flags)],
      ...[u16(9, 14, 12, 5), u32(0), [token, 0, 0, 0, 0, 0], u32(0)],
    );
  assert.deepEqual((await read([drawnBy(1, 2)])).unread, []);
  assert.deepEqual((await read([drawnBy(1, 0x39), drawnBy(0x11, 2)])).unread, [picture, picture]);
  // The picture behind a sheet's cells, whose bytes go on in a record after it.
  assert.deepEqual((await read([rec(0x00e9, u16(9, 1), u32(9)), rec(0x003c, new Uint8Array(9))])).unread, [
    unreadOf("picture-unread", { part: "Workbook/S", count: 1 }),
  ]);
  const words = art(0x13, 0xf00b, 300_006, cat(u16(0xc381), u32(300_000)), new Uint8Array(300_000).fill(65));
  const long = await read([...cut(words, 8000), object(1, 8)]);
  assert.deepEqual([long.units, long.unread], [[], [picture, ...broken(1)]]);
  // What goes on after a record that is none of the drawing's.
  assert.deepEqual((await read([rec(0x0850, u16(1)), rec(0x003c, u16(0, 0xf00b, 99, 0))])).unread, []);

  // A chart's text box, title and figures cut short, beside a title that is whole.
  const chart = (...records: readonly Uint8Array[]) => cat(X.bof(0x20), rec(0x1002), ...records, X.EOF);
  const box = [rec(0x01b6, u16(0, 0, 0, 0, 0, 9, 16, 0, 0)), rec(0x003c, X.chars("Tree"))];
  const drawn = await read([
    chart(
      ...box,
      rec(0x100d, u16(0), [9], X.chars("Tree")),
      rec(0x100d, u16(0), X.short("Elms")),
      ...[rec(0x1065, u16(1)), rec(0x0203, u16(0, 0, 0)), rec(0x0205, u16(0, 0, 0)), rec(0x0204, u16(0, 0, 0, 9))],
    ),
  ]);
  assert.deepEqual(drawn.units, [["graphic-text", "S chart", "Elms"]]);
  assert.deepEqual(drawn.unread, broken(5));

  // Two objects of one number: each text is given, and the notes that name it are said to have none that is known.
  const notes = await read([
    ...[...shape(1, NOTE, 0, 0), ...worded("first"), ...shape(1, NOTE, 1, 0), ...worded("second")],
    ...[note(0, 0, 1, "Bo"), note(1, 0, 1, "Bo")],
  ]);
  assert.deepEqual(notes.units, [
    ["cell-note", "S note", "first"],
    ["cell-note", "S note #2", "second"],
  ]);
  assert.deepEqual(notes.unread, broken(2));
});

test("a chart of more words than may be kept, and a table whose name cannot be read, are stated", async () => {
  const { retained_objects: bound } = readBounds.office;
  const chart = cat(X.bof(0x20), rec(0x1065, u16(1)), X.repeated(num(0, 0, 1), bound.standard + 1), X.EOF);
  const table = rec(0x0872, cat(u16(0x0872, 0, 0, 9, 0, 1), u16(5), new Uint8Array(20)));
  const bytes = X.xls({ sheets: [{ name: "S", records: [num(0, 0, 1), chart, table] }] });
  const read = await whole(bytes, "xls");
  const over = unreadOf("part-unreadable", { part: "Workbook/S", detail: "over-limit" });
  assert.deepEqual(read.unread, [over]);
  assert.equal(read.units.length, 1);
  const { unread } = await structureOf(bytes, "xls");
  assert.deepEqual(unread, [over, unreadOf("part-not-opened", { textLost: false, part: "Workbook/S", count: 1 })]);
});

test("a directory known in part, and names that cannot be read whole, are stated as the workbook opens", async () => {
  const file = ole({ Workbook: X.stream({ sheets: [{ name: "S", records: [num(0, 0, 1)] }] }), Other: u16(1) });
  const partial = await whole(patched(file.bytes, [file.entryAt("Workbook") + 0x48, 900]), "xls");
  assert.deepEqual(partial.unread, [unreadOf("part-malformed", { part: "directory" })]);
  assert.equal(partial.units.length, 1);
  const name = rec(0x0018, u16(0), [0, 2], u16(3, 0, 0), u32(0), X.latin("n\xcf"), [0x1e], u16(1));
  const lost = rec(0x0017, [9, 1, 1], X.latin("D"));
  const old = X.xls({
    biff5: true,
    before: [rec(0x0042, u16(1361))],
    sheets: [{ name: "S\xcf", records: [num(0, 0, 1), rec(0x0017, [4, 1, 1], X.latin("Dx\xcf"))] }],
    after: [name, lost],
  });
  assert.deepEqual((await whole(old, "xls")).unread, [
    unreadOf("part-partly-decoded", { part: "Book", count: 1 }),
    unreadOf("part-partly-decoded", { textLost: false, part: "Book", count: 1 }),
    unreadOf("part-malformed", { textLost: false, part: "Book", count: 1, misses: ["active"] }),
    unreadOf("part-partly-decoded", { textLost: false, part: "Book/S\uFFFD", count: 1 }),
  ]);
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("sheets said to begin at one place are not read, and one without its end ends where the next begins", async () => {
  const sheets = [
    { name: "A", records: [num(0, 0, 1)] },
    { name: "B", records: [num(0, 0, 2)] },
    { name: "C", records: [num(0, 0, 3)] },
  ];
  const shared = await whole(X.xls(X.sharing(X.stream({ sheets }), 2)), "xls");
  assert.deepEqual(told(shared), [["sheet-rows", "A!A1:A1", "1"]]);
  assert.deepEqual(
    shared.unread,
    ["B", "C"].map((s) => unreadOf("part-malformed", { part: `Workbook/${s}`, apart: true })),
  );
  const boxed = [...shape(1, BOX, 0, 0), ...worded("box of B")];
  const open = await whole(
    X.xls({
      sheets: [
        { name: "A", records: [num(0, 0, 1)], open: true },
        { name: "B", records: boxed },
      ],
    }),
    "xls",
  );
  assert.deepEqual(told(open), [
    ["sheet-rows", "A!A1:A1", "1"],
    ["text-box", "B text box", "box of B"],
  ]);
  assert.deepEqual(open.unread, [unreadOf("markup-unterminated", { part: "Workbook/A" })]);
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("a sheet that cannot be read is stated beside those that can, and a workbook of none is refused", async () => {
  // The second sheet's place in the list is past the stream's end.
  const astray = (stream: Uint8Array, sheets: number): Uint8Array => {
    const out = stream.slice();
    const v = new DataView(out.buffer);
    for (let at = 0, left = sheets; left > 0; at += 4 + v.getUint16(at + 2, true))
      if (v.getUint16(at, true) === 0x85 && left-- <= sheets) v.setUint32(at + 4, 1, true);
    return out;
  };
  const good = X.stream({ sheets: [{ name: "Lost" }, { name: "Good", records: [num(0, 0, 1)] }] });
  const bytes = X.xls(astray(good, 1));
  const read = await whole(bytes, "xls");
  assert.deepEqual(told(read), [["sheet-rows", "Good!A1:A1", "1"]]);
  const lost = unreadOf("part-malformed", { part: "Workbook/Lost", apart: true });
  assert.deepEqual(read.unread, [lost]);
  assert.deepEqual((await structureOf(bytes, "xls")).unread, [lost]);
  const none = await opened(X.xls(astray(good, 2)), "xls");
  const refusal = { ok: false, code: "part-malformed", part: "Workbook/Lost", detail: null };
  assert.deepEqual(await none.units(null), refusal);
  assert.deepEqual(await C.openDocument(X.xls({ sheets: [{ name: "Mod", kind: [6, 6] }] }), "xls"), {
    ...refusal,
    part: "Workbook",
  });
});

// ---- structure ----

const URL_ID = [0xe0, 0xc9, 0xea, 0x79, 0xf9, 0xba, 0xce, 0x11, 0x8c, 0x82, 0, 0xaa, 0, 0x4b, 0xa9, 0x0b];
const FILE_ID = [3, 3, 0, 0, 0, 0, 0, 0, 0xc0, 0, 0, 0, 0, 0, 0, 0x46];
const counted = (s: string): Uint8Array => cat(u32(s.length + 1), wide(`${s}\0`));
const hlink = (cells: readonly number[], flags: number, ...rest: readonly (Uint8Array | readonly number[])[]) =>
  rec(0x01b8, u16(...cells), new Uint8Array(16), u32(2, flags), ...rest);

// canon:2c79mb — Every link is put in one of four partitions
test("each hyperlink is in its partition from its own cells, and names and tables are the ranges they name", async () => {
  const url = "https://example.org/a";
  const urlBytes = cat(URL_ID, u32(2 * url.length + 2), wide(`${url}\0`));
  const file = cat(FILE_ID, u16(1), u32(6), X.latin("a.xls\0"), new Uint8Array(24));
  const longName = "ä文.xls";
  const table = cat(
    u16(0x0872, 0, 0, 9, 0, 1),
    u16(5),
    [0],
    u32(0),
    u16(1),
    u32(0),
    u16(0),
    u16(1, 4, 0, 1),
    new Uint8Array(64),
    long("Costs"),
  );
  const name = (text: string, tokens: Uint8Array): Uint8Array =>
    rec(0x0018, u16(0), [0, text.length], u16(tokens.length, 0, 0), u32(0), X.chars(text), tokens);
  const given = (...more: readonly Uint8Array[]): X.BookGiven => ({
    sheets: [
      {
        name: "A",
        records: [
          hlink([0, 0, 0, 0], 0x1b, counted("Shown"), urlBytes, counted("part")),
          hlink([1, 2, 0, 1], 0x03, urlBytes),
          hlink([3, 3, 0, 0], 0x01, file, u32(0)),
          hlink([4, 4, 0, 0], 0x01, file, u32(6 + 2 * longName.length, 2 * longName.length), u16(3), wide(longName)),
          hlink([5, 5, 0, 0], 0x08, counted("'B b'!C2")),
          hlink([6, 6, 0, 0], 0x08, counted("costs")),
          hlink([7, 7, 0, 0], 0x08, counted("nowhere")),
          hlink([8, 8, 0, 0], 0x101, counted("mailto:a@example.org")),
          hlink([9, 9, 0, 0], 0x00),
          ...more,
        ],
      },
      { name: "B b", records: [rec(0x0872, table)] },
    ],
    after: [
      rec(0x01ae, u16(2, 0x0401)),
      rec(0x0017, u16(1, 0, 1, 1)),
      name("area", cat([0x3b], u16(0, 0, 3, 0, 1))),
      name("sum", cat([0x1e], u16(4))),
    ],
  });
  const bytes = X.xls(given(rec(0x01b8, u16(0, 0))));
  const { links, named, unread } = await structureOf(bytes, "xls");
  const from = cellAt;
  assert.deepEqual(links, [
    { partition: "deferred", url: `${url}#part`, from: from("A", "A1") },
    { partition: "deferred", url, from: rangeAt("A", "A2:B3") },
    { partition: "deferred", url: "..\\a.xls", from: from("A", "A4") },
    { partition: "deferred", url: `..\\${longName}`, from: from("A", "A5") },
    { partition: "anchor", name: "'B b'!C2", to: rangeAt("B b", "C2:C2"), from: from("A", "A6") },
    { partition: "anchor", name: "costs", to: null, from: from("A", "A7") },
    { partition: "undetermined", why: "place-absent", target: "nowhere", from: from("A", "A8") },
    { partition: "refused", url: "mailto:a@example.org", from: from("A", "A9") },
    { partition: "undetermined", why: "target-absent", target: null, from: from("A", "A10") },
  ]);
  assert.deepEqual(named, [
    { name: "area", place: rangeAt("B b", "A1:B4") },
    { name: "Costs", place: rangeAt("B b", "A2:B5") },
  ]);
  assert.deepEqual(unread, [
    unreadOf("part-malformed", { textLost: false, part: "Workbook/A", count: 1, misses: ["links"] }),
  ]);
  // The envelope has no place to say that a link is missing from it.
  assert.deepEqual(await C.readWorkbook(bytes), {
    ok: false,
    code: "part-malformed",
    part: "Workbook/A",
    detail: null,
  });
  const envelope = await C.readWorkbook(X.xls(given()));
  assert.ok(envelope.ok);
  assert.deepEqual(
    envelope.externalLinks.map((l) => [l.part, l.type, l.target]),
    [`${url}#part`, url, "..\\a.xls", `..\\${longName}`, "mailto:a@example.org"].map((t) => ["Workbook/A", "HLink", t]),
  );
});

/** A drawing's store of pictures, and the records it is cut into. */
const store = (blips: readonly Uint8Array[], size = 8000): Uint8Array[] => {
  const entries = blips.map((b) =>
    art(2, 0xf007, 36 + 4 + b.length, new Uint8Array(33), Uint8Array.of(4, 0, 0), wide("n\0"), b),
  );
  const inside = cat(...entries);
  const all = cat(art(0xf, 0xf000, inside.length + 8), art(0xf, 0xf001, inside.length), inside);
  return Array.from({ length: Math.ceil(all.length / size) }, (_, i) =>
    rec(i === 0 ? 0x00eb : 0x003c, all.subarray(i * size, (i + 1) * size)),
  );
};
const metafile = (data: Uint8Array, packed = deflateSync(data)): Uint8Array =>
  art(
    0x3d40,
    0xf01a,
    50 + packed.length,
    new Uint8Array(16),
    u32(data.length),
    new Uint8Array(28),
    Uint8Array.of(0, 254),
    packed,
  );

// canon:2j973e — A container's extents have three states, and are never zero
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
test("pictures and embedded files are known by their hash, a metafile by what it is unpacked", async () => {
  const [png, jpg, emf] = [noise(20_000), noise(900, 3), new Uint8Array(5000).fill(7)];
  const blips = [
    art(0x6e00, 0xf01e, 17 + png.length, new Uint8Array(17), png),
    art(0x46b0, 0xf01d, 33 + jpg.length, new Uint8Array(33), jpg),
    metafile(emf),
  ];
  const inserted = enc("an inserted file");
  const native = cat(
    u32(0),
    u16(2),
    X.latin("plan.txt\0C:\\plan.txt\0"),
    u16(0, 3),
    u32(2),
    X.latin("p\0"),
    u32(inserted.length),
    inserted,
  );
  for (const size of [8000, 11]) {
    const bytes = X.xls(
      { sheets: [{ name: "S", kind: [1, 0x40] }], before: store(blips, size) },
      { MBD0000000A: { "\u0001Ole10Native": native } },
    );
    const s = await structureOf(bytes, "xls");
    assert.deepEqual(
      s.images?.map((i) => [i.part, i.mime, i.ref, i.name]),
      [
        [sha(png), "image/png", `image ${sha(png).slice(0, 12)}`, "image1.png"],
        [sha(jpg), "image/jpeg", `image ${sha(jpg).slice(0, 12)}`, "image2.jpg"],
        [sha(emf), "image/emf", `image ${sha(emf).slice(0, 12)}`, "image3.emf"],
      ],
    );
    assert.deepEqual(s.links, [
      {
        partition: "intra",
        sha256: sha(inserted),
        part: "MBD0000000A/\u0001Ole10Native",
        name: "plan.txt",
        from: null,
      },
    ]);
    assert.deepEqual(s.active, [
      { kind: "macro-sheet", part: "Workbook/S" },
      { kind: "embedded-file", part: "MBD0000000A" },
    ]);
    assert.ok(s.facts.parts?.includes("Workbook/S") && s.facts.parts.includes(sha(png)));
  }
  const why = async (before: readonly Uint8Array[]): Promise<unknown> => {
    const s = await structureOf(X.xls({ sheets: [{ name: "S" }], before }), "xls");
    assert.deepEqual([s.images, s.facts.parts], [null, null]);
    return s.imagesWhy;
  };
  const lost = { code: "media-part-unreadable", name: "Workbook" };
  assert.deepEqual(await why(store([metafile(emf, noise(300) as Buffer<ArrayBuffer>)])), {
    ...lost,
    cause: "inflate-failed",
  });
  assert.deepEqual(await why(store(blips).slice(0, 1)), { ...lost, cause: "member-truncated" });
});

// ---- the older form ----

test("of a workbook of Excel 5 or 95 the notes, the pictures and the links are read as its records hold them", async () => {
  const long1 = "First part, ";
  const picture = noise(9000);
  const records = [
    rec(0x0014, X.short5("&CCaf\xe9")),
    num(16_383, 0, 1),
    rec(0x001c, u16(0, 1, 23), X.latin(long1)),
    rec(0x001c, u16(0xffff, 0, 11), X.latin("second part")),
    // A picture's record holds its own anchor: its flags, then the column and the row of its corner, each with how far.
    rec(0x005d, u32(1), u16(8, 2, 0, 3, 100, 5, 20), new Uint8Array(30)),
    rec(0x005d, u32(1), u16(8, 3, 0, 300, 0, 5, 0), new Uint8Array(30)),
    rec(0x0017, [10, 1, 1], X.latin("D[b.xls]Z")),
  ];
  const image = [rec(0x007f, u16(9, 1), u32(9000), picture.subarray(0, 2000)), rec(0x003c, picture.subarray(2000))];
  const book = (...more: readonly Uint8Array[]): Uint8Array =>
    X.xls({ biff5: true, before: [rec(0x0042, u16(1252))], sheets: [{ name: "S", records: [...records, ...more] }] });
  const read = await whole(book(...image), "xls");
  assert.deepEqual(told(read), [
    ["sheet-rows", "S!A1:A16384", "1"],
    ["cell-note", "S!B1", "First part, second part"],
    ["header", "S header", "Café"],
  ]);
  assert.deepEqual(read.unread, [
    unreadOf("picture-unread", { part: "Book/S", at: cellAt("S", "D6") }),
    unreadOf("picture-unread", { part: "Book/S" }),
  ]);
  const { images, active } = await structureOf(book(...image), "xls");
  assert.deepEqual(
    images?.map((i) => [i.part, i.mime]),
    [[sha(picture), "image/bmp"]],
  );
  const link = { part: "Book/S", type: "SupBook", target: "D:\\b.xls" };
  assert.deepEqual(active, [{ kind: "external", link }]);
  const lost = await structureOf(book(image[0] ?? X.EOF), "xls");
  assert.deepEqual(lost.imagesWhy, { code: "media-part-unreadable", name: "Book", cause: "member-truncated" });
});

const CP1252 = rec(0x0042, u16(1252));
/** An Excel 5 workbook of one sheet. */
const five = (records: readonly Uint8Array[], codePage = CP1252): Uint8Array =>
  X.xls({ biff5: true, before: [codePage], sheets: [{ name: "S", records }] });

test("the words of an Excel 5 sheet's boxes and controls are read, hidden with the group they are in", async () => {
  const control = (passed: number, ...rest: readonly Uint8Array[]): Uint8Array => cat(new Uint8Array(passed), ...rest);
  const read = await whole(
    five([
      X.obj5(6, 1, [3, 2], X.boxed5("A box\rof words", "Text 1"), { named: 6 }),
      X.obj5(2, 2, [0, 0], new Uint8Array(10)),
      // A check box, its macro and its cell each after their lengths.
      X.obj5(
        11,
        3,
        [4, 0],
        control(42, u16(3), Uint8Array.of(1, 2, 3), u16(1), Uint8Array.of(9), u16(5), X.latin("Agree")),
      ),
      // Two lists that drop down, of which one may be written in.
      ...[1, 0].map((edited) =>
        X.obj5(20, 4 + edited, [5, 0], control(76, u16(0, 0, 0, 1, 1, 0, 0, edited, 8, 0, 5), X.latin("Typed"))),
      ),
      // A hidden group, which ends before the object numbered 9.
      X.obj5(0, 7, [6, 0], u16(0, 0, 9, 0), { hidden: true }),
      X.obj5(7, 8, [6, 0], X.boxed5("In the group")),
      X.obj5(6, 9, [7, 0], X.boxed5("After it")),
      X.obj5(6, 10, [8, 0], X.boxed5("Cut", "", 4)),
    ]),
    "xls",
  );
  assert.deepEqual(
    read.units.map((u) => [u.kind, u.text, u.anchor?.ref, u.hidden]),
    [
      ["text-box", "A box\nof words", "S!C4", false],
      ["text-box", "Agree", "S!A5", false],
      ["text-box", "Typed", "S!A6", false],
      ["text-box", "In the group", "S!A7", true],
      ["text-box", "After it", "S!A8", false],
    ],
  );
  assert.deepEqual(read.unread, [unreadOf("part-malformed", { part: "Book/S", count: 1 })]);
});

const image5 = (form: number, by: number, ...bytes: readonly number[]): Uint8Array =>
  rec(0x007f, u16(form, by), u32(bytes.length), bytes);

test("a chart in an Excel 5 sheet stands where its object does, with the boxes and the pictures in it", async () => {
  const chart = [X.bof(0x20, 0x0500), X.obj5(6, 1, [0, 0], X.boxed5("In the chart")), image5(9, 1, 1, 2), X.EOF];
  const bytes = five([X.obj5(5, 1, [3, 2], new Uint8Array(28), { hidden: true }), ...chart]);
  const read = await whole(bytes, "xls");
  assert.deepEqual(
    read.units.map((u) => [u.kind, u.text, u.anchor?.ref, u.hidden]),
    [["graphic-text", "In the chart", "S!C4", true]],
  );
  assert.deepEqual(read.unread, [unreadOf("picture-unread", { part: "Book/S", at: cellAt("S", "C4") })]);
  assert.equal((await structureOf(bytes, "xls")).images?.length, 1);
});

// canon:vkfdk1 — What the envelope adds
test("a hidden box in a chart is a text box said to be hidden, and none of the chart's words", async () => {
  const boxes5 = [
    ...[X.obj5(6, 1, [0, 0], X.boxed5("Shown")), X.obj5(6, 2, [0, 0], X.boxed5("Unseen"), { hidden: true })],
  ];
  const [first, own = new Uint8Array(0)] = shape(1, BOX, 0, 0);
  const hides = art(0x13, 0xf00b, 6, u16(0x03bf), u32(0x20002));
  const gone = [rec(0x00ec, art(0xf, 0xf004, hides.length), hides), own, ...worded("Unseen")];
  for (const bytes of [
    five([X.obj5(5, 1, [3, 2], new Uint8Array(28)), X.bof(0x20, 0x0500), ...boxes5, X.EOF]),
    X.xls({
      sheets: [
        {
          name: "S",
          records: [...shape(1, 5, 3, 2), X.bof(0x20), ...[first ?? own, own, ...worded("Shown"), ...gone], X.EOF],
        },
      ],
    }),
  ]) {
    const { units, unread } = await whole(bytes, "xls");
    assert.deepEqual(
      units.map((u) => [u.kind, u.text, u.anchor?.ref, u.hidden]),
      [
        ["text-box", "Unseen", "S!C4", true],
        ["graphic-text", "Shown", "S!C4", false],
      ],
    );
    assert.deepEqual(unread, []);
  }
});

test("an Excel 5 sheet's pictures are listed in whatever form, and the one behind its cells is at none of them", async () => {
  const behind = cat(new Uint8Array(26), X.short5("__BkgndObj"), [0]);
  const bytes = five([
    X.obj5(8, 1, [3, 2], behind, { hidden: true, named: 10 }),
    image5(9, 1, 1),
    ...[
      [2, 1],
      [2, 2],
      [14, 1],
    ].flatMap(([form = 0, by = 0], i) => [X.obj5(8, 2, [i, 0], new Uint8Array(26)), image5(form, by, 2, i)]),
  ]);
  assert.deepEqual((await whole(bytes, "xls")).unread, [
    ...["A1", "A2", "A3"].map((cell) => unreadOf("picture-unread", { part: "Book/S", at: cellAt("S", cell) })),
    unreadOf("picture-unread", { part: "Book/S", count: 1 }),
  ]);
  assert.deepEqual(
    (await structureOf(bytes, "xls")).images?.map((i) => i.mime),
    ["image/bmp", "image/wmf", "image/x-pict", "application/octet-stream"],
  );
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a note is as long as it says, and one cut short or in a page that is not read is given as far as it is", async () => {
  const note5 = (row: number, length: number, text: string): Uint8Array =>
    rec(0x001c, u16(row, 0, length), X.latin(text));
  const notes = [note5(0, 5000, "only this"), note5(1, 3, "abcXYZ"), note5(2, 4, "caf\xe9")];
  const read = await whole(five([rec(0x0014, X.short5("&Lcaf\xe9")), ...notes], rec(0x0042, u16(1361))), "xls");
  assert.deepEqual(
    read.units.map((u) => u.text),
    ["only this", "abc", "caf\uFFFD", "caf\uFFFD"],
  );
  assert.deepEqual(read.unread, [
    unreadOf("part-partly-decoded", { part: "Book/S", count: 2 }),
    unreadOf("part-malformed", { part: "Book/S", count: 1 }),
  ]);
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("a workbook of Excel 5 says how its text was decoded, and whether that is assumed", async () => {
  const font = rec(0x0031, new Uint8Array(12), [204, 0], X.short5("Arial"));
  const encodingOf = async (before: readonly Uint8Array[]) =>
    (await opened(X.xls({ biff5: true, before, sheets: [{ name: "S" }] }), "xls")).head.encoding;
  const read = { replaced: 0, disagree: null };
  assert.deepEqual(await encodingOf([rec(0x0042, u16(437)), font]), { encoding: "ibm437", assumed: false, ...read });
  assert.deepEqual(await encodingOf([]), { encoding: "windows-1252", assumed: true, ...read });
  assert.deepEqual(await encodingOf([font]), { encoding: "windows-1251", assumed: true, ...read });
  assert.equal((await opened(X.xls({ sheets: [{ name: "S" }] }), "xls")).head.encoding, null);
});

// ---- detection and refusals ----

// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
test("a compound file is told an Excel workbook by the stream it holds, whatever is declared", async () => {
  const found = { ok: true, format: "xls", variant: null, by: "parts" };
  const book = X.xls({ sheets: [{ name: "S" }] });
  assert.deepEqual(await C.detectFormat(book, "application/vnd.ms-excel; x=1"), { ...found, declared: "same" });
  assert.deepEqual(await C.detectFormat(book, null), { ...found, declared: "none" });
  assert.deepEqual(await C.detectFormat(X.xls({ sheets: [{ name: "S" }], biff5: true }), "text/csv"), {
    ...found,
    declared: "other",
  });
  const refused = (detail: string) => ({ ok: false, code: "format-differs", detail });
  assert.deepEqual(await C.openDocument(ole({ Mail: u16(1) }).bytes, "xls"), refused("legacy-office"));
  assert.deepEqual(await C.openDocument(book, "xlsx"), refused("legacy-office"));
});

test("a source that stops giving its bytes is unreadable, at whatever part of the reading", async () => {
  const records = Array.from({ length: 20_000 }, (_, i) => num(i, 0, i));
  const source = losable(X.xls({ sheets: [{ name: "S", records }] }));
  const lost = { ok: false, code: "source-unreadable", detail: null };
  const document = await opened(source, "xls");
  source.lost = true;
  assert.deepEqual(await document.units(null), lost);
  assert.deepEqual(await document.structure(), lost);
  source.lost = false;
  assert.ok((await document.units(null)).ok);
});

test("an encrypted workbook under a password of its own is refused, not emptied", async () => {
  const bytes = X.xls({ sheets: [{ name: "S" }], before: [rec(0x002f, u16(1, 1, 1), new Uint8Array(48))] });
  assert.deepEqual(await C.openDocument(bytes, "xls"), {
    ok: false,
    code: "part-unreadable",
    part: "Workbook",
    detail: "member-encrypted",
  });
  assert.deepEqual(await words(X.xls({ sheets: [{ name: "S" }] })), []);
});
