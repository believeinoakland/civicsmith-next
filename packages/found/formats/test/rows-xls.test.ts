// An XLS as a document: its rows, what its sheets carry beside them, its structure, and what of it is not read.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { deflateSync } from "node:zlib";
import * as C from "../contract.ts";
import { cat, losable, noise, served } from "./support/files.ts";
import { ole } from "./support/ole.ts";
import { cellAt, linesOf, opened, placed, rangeAt, structureOf, told, unreadOf, whole } from "./support/rows.ts";
import * as X from "./support/xls.ts";
import { enc } from "./support/zip.ts";

const { u16, u32, rec, num, str, label, long, wide } = X;

const sha = (b: Uint8Array): string => createHash("sha256").update(b).digest("hex");
const words = async (bytes: Uint8Array) => told(await whole(bytes, "xls"));

// ---- drawings ----

const art = (kind: number, type: number, size: number, ...data: readonly Uint8Array[]): Uint8Array =>
  cat(u16(kind, type), u32(size), ...data);
/** A shape of the drawing, up to where its object's own record comes, and that record. */
const shape = (id: number, type: number, row: number, column: number, said = ""): Uint8Array[] => {
  const anchor = art(0, 0xf010, 18, u16(0, column, 0, row, 0, column + 1, 0, row + 1, 0));
  const name = wide("Shape\0");
  const about = wide(`${said}\0`);
  // A shape's properties: a plain one, its name, and what is said of it.
  const properties = cat(u16(0x7f), u32(1), u16(0xc380), u32(name.length), u16(0xc381), u32(about.length), name, about);
  const described = said === "" ? [] : [art(0x33, 0xf00b, properties.length, properties)];
  const inner = cat(art(2, 0xf00a, 8, u32(id, 0)), ...described, anchor, art(0, 0xf011, 0));
  return [
    rec(0x00ec, art(0xf, 0xf004, inner.length + 8), inner),
    rec(0x005d, u16(0x15, 0x12, type, id), new Uint8Array(14), u32(0)),
  ];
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

// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta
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
          rec(0x005d, u16(0x15, 0x12, BOX, 4), new Uint8Array(14), u32(0)),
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
    [["comment", "Budget!B3", "Bo", "Bo:\nCheck — this"]],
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
      [false, null],
      [true, null],
    ],
  );
  assert.deepEqual(read.unread, []);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("what of a workbook is not read is stated, and the rest is read", async () => {
  const bytes = X.xls(
    {
      sheets: [
        { name: "A", records: [num(0, 0, 1), num(0, 0, 2), num(1, 300, 3), str(2, 0, 7)] },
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
    ["sheet-rows", "A!A1:A3", "2"],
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
      unreadOf("part-malformed", { part: "Workbook/A", count: 2 }),
    ],
  );
  assert.deepEqual(by("Workbook/Cut"), [unreadOf("markup-unterminated", { part: "Workbook/Cut" })]);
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
  const lost = unreadOf("part-malformed", { part: "Workbook/Lost" });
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
  const bytes = X.xls({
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
          rec(0x01b8, u16(0, 0)),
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
  assert.deepEqual(unread, [unreadOf("part-malformed", { part: "Workbook/A", count: 1 })]);
  const envelope = await C.readWorkbook(bytes);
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

test("of a workbook of Excel 5 or 95 the notes are read, and the shapes that may hold words are stated", async () => {
  const long1 = "First part, ";
  const read = await whole(
    X.xls({
      biff5: true,
      before: [rec(0x0042, u16(1252))],
      sheets: [
        {
          name: "S",
          records: [
            rec(0x0014, X.short5("&CCaf\xe9")),
            num(16_383, 0, 1),
            rec(0x001c, u16(0, 1, 23), X.latin(long1)),
            rec(0x001c, u16(0xffff, 0, 11), X.latin("second part")),
            rec(0x005d, u32(1), u16(6, 1), new Uint8Array(40)),
            rec(0x005d, u32(1), u16(8, 2), new Uint8Array(40)),
            rec(0x007f, u16(9, 1), u32(5), [1, 2, 3, 4, 5]),
          ],
        },
      ],
    }),
    "xls",
  );
  assert.deepEqual(told(read), [
    ["sheet-rows", "S!A1:A16384", "1"],
    ["cell-note", "S!B1", "First part, second part"],
    ["header", "S header", "Café"],
  ]);
  assert.deepEqual(read.unread, [unreadOf("part-not-opened", { part: "Book/S", count: 1 })]);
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
