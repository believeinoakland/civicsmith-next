import assert from "node:assert/strict";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { cat, served } from "./support/files.ts";
import { cellAt, linesOf, opened, placed, rangeAt, structureOf, told, unreadOf, whole } from "./support/rows.ts";
import { activeIn, PDF, png } from "./support/within.ts";
import { enc } from "./support/zip.ts";

const MiB = readBounds.reading.window_bytes.standard;
const latin = (s: string): Uint8Array => Uint8Array.from(s, (c) => c.charCodeAt(0));
const utf16 = (s: string, big = false): Uint8Array => {
  const b = new Uint8Array(s.length * 2);
  for (let i = 0; i < s.length; i++) new DataView(b.buffer).setUint16(i * 2, s.charCodeAt(i), !big);
  return b;
};

/** The rows `readCells` reads, as the lines a document gives for them. */
async function cellLines(bytes: Uint8Array, options?: C.CellsOptions): Promise<[number, string][]> {
  const read = await C.readCells(bytes, { whole: "delimited" }, options);
  assert.ok(read.ok, JSON.stringify(read));
  return read.rows.flatMap((row, i) => {
    const last = row.findLastIndex((c) => c !== null);
    const line = row
      .slice(0, last + 1)
      .map((c) => c ?? "")
      .join("\t");
    return last < 0 ? [] : line.split("\n").map((l): [number, string] => [read.rowNumbers[i] ?? 0, l]);
  });
}

// Rows with what a window's edge may divide: quoted line breaks, doubled quotes, CRLF, characters of several bytes, empty
// fields and empty rows.
const awkward = (rows: number): string => {
  const out: string[] = ["id,name,amount,note"];
  for (let r = 1; r <= rows; r++) {
    const note = r % 3 === 0 ? `"line one ${r}\r\nline two ""q"" ${r}"` : `plain ${r}`;
    out.push(r % 50 === 0 ? "" : `${r},name ${["é", "€", "😀", "日", ""][r % 5]},${r % 5 === 0 ? "" : r * 7},${note}`);
  }
  return `${out.join("\r\n")}\r\n`;
};

// canon:b29evm — In a CSV, row 1 is row 1, and a header is a reading, never assumed
// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
test("a delimited file is one sheet named csv, a line a row, each empty cell keeping its column and each row its number", async () => {
  const bytes = enc('name,count,note\n\nnorth,,"two\nlines"\n,5,\n');
  const read = await whole(bytes, "delimited");
  assert.deepEqual(read.units, [
    {
      seq: 0,
      kind: "sheet-rows",
      place: rangeAt("csv", "A1:C4"),
      text: "name\tcount\tnote\nnorth\t\ttwo\nlines\n\t5",
      lead: "",
      words: 7,
      hidden: false,
      level: null,
      cell: null,
      anchor: null,
      lineRows: [1, 3, 3, 4],
    },
  ]);
  assert.deepEqual(read.unread, []);
  const { dialect, ...totals } = read.totals;
  assert.deepEqual(totals, { paragraphs: null, rows: 4, words: 7, setAside: 0 });
  assert.equal(dialect?.delimiter, "comma");
  assert.deepEqual(read.head.encoding, { encoding: "us-ascii", assumed: true, replaced: 0, disagree: null });
  assert.equal(read.head.title, null);
  assert.equal(read.head.head, null);
});

// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
test("a quoted tab stands between no two cells of a delimited file's row", async () => {
  for (const [bytes, of] of [
    [enc('a,"c\tq",d\n1,2,3\n'), "comma"],
    [enc('a\t"c\tq"\td\n1\t2\t3\n'), "tab"],
  ] as const) {
    assert.deepEqual(linesOf(await whole(bytes, "delimited")), [
      [1, "a\tc q\td"],
      [2, "1\t2\t3"],
    ]);
    const cells = await C.readCells(bytes, { whole: "delimited" });
    assert.deepEqual(cells.ok && cells.rows[0], ["a", "c\tq", "d"], of);
  }
});

// canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
test("a file's rows are those its cells are read as, whatever its encoding, its delimiter and what a window's edge divides", async () => {
  const body = awkward(40_000);
  const plain = body.replace(/[^\x00-\x7f]/g, "");
  const some = awkward(20_000).replace(/[^\x00-\x7f]/g, "");
  const files: [string, Uint8Array, C.CellsOptions?][] = [
    ["UTF-8", enc(body)],
    ["UTF-8 with a mark", cat([0xef, 0xbb, 0xbf], enc(body))],
    ["UTF-16", cat([0xff, 0xfe], utf16(body))],
    ["UTF-16, big end first", cat([0xfe, 0xff], utf16(body, true))],
    ["UTF-16 with no mark", utf16(body)],
    ["windows-1252", latin(plain.replaceAll("plain", "caf\xe9 \x93q\x94"))],
    ["a declared charset", latin(plain.replaceAll("plain", "\xb1\xe6")), { charset: "iso-8859-2" }],
    ["tabs", enc(body.replaceAll(",", "\t"))],
    ["a semicolon window", enc(`${some}${"x;y;z\r\n".repeat(250_000)}${some}`)],
    ["CR alone", enc(plain.replaceAll("\r\n", "\r"))],
  ];
  for (const [what, bytes, options = {}] of files) {
    assert.ok(bytes.length > MiB, `${what} ${bytes.length}`);
    const read = await whole(served(bytes), "delimited", { options });
    const expected = await cellLines(bytes, options);
    const lines = linesOf(read);
    assert.equal(lines.length, expected.length, what);
    const at = lines.findIndex(([row, line], i) => row !== expected[i]?.[0] || line !== expected[i]?.[1]);
    assert.equal(at, -1, `${what}: ${JSON.stringify([lines[at], expected[at]])}`);
    // canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
    const cells = await C.readCells(bytes, { whole: "delimited" }, options);
    assert.ok(cells.ok);
    assert.deepEqual(read.totals.dialect, cells.dialect, what);
    assert.equal((cells.dialect?.disagree.length ?? 0) > 0, what === "a semicolon window", what);
    assert.deepEqual(read.unread, [], what);
  }
});

// canon:trjac3 — A workbook's sheet and a deck's speaker notes each have an indexed unit
test("a large file is blocks of whole rows, none cut, each later one led by the first row, the same whatever the budget", async () => {
  const bytes = enc(awkward(40_000));
  const read = await whole(bytes, "delimited");
  assert.ok(read.units.length > 5);
  placed(read, await structureOf(bytes, "delimited"));
  for (const [i, u] of read.units.entries()) {
    assert.equal(u.seq, i);
    assert.ok(u.text.length <= readBounds.reading.unit_chars.standard);
    assert.equal(u.lead, i === 0 ? "" : "id\tname\tamount\tnote");
    const rows = u.lineRows ?? [];
    assert.equal(u.place.kind === "sheet-range" && u.place.range, `A${i === 0 ? 1 : rows[0]}:D${rows.at(-1)}`);
  }
  for (const budget of [{ units: 1 }, { bytes: 200_000 }, { units: 3, bytes: 1 }]) {
    const pieces = await whole(served(bytes), "delimited", { budget, again: true });
    assert.ok(pieces.pieces > 2);
    assert.deepEqual([pieces.units, pieces.unread, pieces.totals], [read.units, read.unread, read.totals]);
  }
});

test("a later piece reads its own windows and the first row's, not the file from its start", async () => {
  const bytes = enc("one more,row\n".repeat(900_000));
  let cursor: C.UnitsCursor | null = null;
  const doc = await opened(bytes, "delimited");
  for (let i = 0; i < 4; i++) {
    const piece: C.UnitsPiece | C.DocumentRefusal = await doc.units(cursor);
    assert.ok(piece.ok && piece.next !== null);
    cursor = piece.next;
  }
  const source = served(bytes);
  const again = await opened(source, "delimited");
  source.asked.length = 0;
  assert.ok((await again.units(cursor)).ok);
  assert.ok(source.asked.reduce((n, [, length]) => n + length, 0) < 5 * MiB);
});

test("a row longer than a unit is runs of one element that join to it, each line keeping its row", async () => {
  const room = readBounds.reading.unit_chars.standard;
  const long = "word word\n".repeat(room / 4);
  const read = await whole(enc(`a,b\n1,"${long}\nend"\n2,x\n`), "delimited", { budget: { units: 1 }, again: true });
  const runs = read.units.filter((u) => u.place.kind === "sheet-range" && u.place.run !== undefined);
  assert.ok(runs.length > 2);
  assert.equal(runs.map((u) => u.text).join(""), `1\t${long}\nend`);
  assert.deepEqual(new Set(runs.map((u) => u.seq)), new Set([1]));
  for (const u of runs) {
    assert.equal(u.lineRows?.length, u.text.split("\n").length - (u.text.endsWith("\n") ? 1 : 0));
    assert.deepEqual(new Set(u.lineRows), new Set([2]));
  }
  assert.equal(read.units.at(-1)?.text, "2\tx");
  assert.equal(read.units.at(-1)?.seq, 2);
});

test("a long first row leads the blocks after it with its first cells alone", async () => {
  const head = Array.from({ length: 4000 }, (_, i) => `column ${i}`);
  const read = await whole(enc(`${head.join(",")}\n${"1,2\n".repeat(80_000)}`), "delimited");
  const lead = read.units.at(-1)?.lead ?? "";
  assert.ok(lead.length > 0 && lead.length <= readBounds.reading.unit_chars.standard / 8);
  assert.equal(lead, head.slice(0, lead.split("\t").length).join("\t"));
});

// canon:mnhdeq — Where an encoding is undetermined, the grid is kept and only the cells holding an undecodable byte are undetermined
test("a cell the encoding cannot read has no text, keeps its column and is counted; the rest of its row is read", async () => {
  const bytes = latin("a,b,c\n1,caf\xe9\x81,3\n4,\x81,6\n");
  const read = await whole(bytes, "delimited");
  assert.deepEqual(told(read), [["sheet-rows", "csv!A1:C3", "a\tb\tc\n1\t\t3\n4\t\t6"]]);
  assert.deepEqual(read.unread, [
    unreadOf("cells-undetermined", { at: cellAt("csv", "B2"), detail: "encoding-undetermined", count: 2 }),
  ]);
  assert.equal(read.head.dialect?.encoding, null);
  assert.equal(read.head.encoding, null);
  assert.equal(read.totals.dialect?.undecodable, 2);
  // A half of a character spoils its own cell, and a character the file spells stands.
  const half = await whole(cat([0xff, 0xfe], utf16("a,b\n\ud800x,\ufffd ok\nc,d\n")), "delimited");
  assert.equal(half.unread[0]?.detail, "invalid-utf16");
  assert.ok(half.units[0]?.text.endsWith("c\td"));
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a quote that never closes is text, its row is stated, and the rows after it are rows", async () => {
  const near = await whole(enc('a,b\n1,2\n3,"open\n4,5\n6,7'), "delimited");
  assert.deepEqual(told(near), [["sheet-rows", "csv!A1:B5", 'a\tb\n1\t2\n3\t"open\n4\t5\n6\t7']]);
  assert.deepEqual(near.unread, [
    unreadOf("markup-unterminated", { textLost: false, misses: [], at: rangeAt("csv", "A3:B3") }),
  ]);
  assert.equal(near.totals.rows, 5);
  // Far from the file's end, it is given up once its row has grown past the most a row may hold.
  const rows = Array.from({ length: 900_000 }, (_, i) => (i === 9 ? 'row 9,"never' : `row ${i},okay`));
  const bytes = enc(`${rows.join("\n")}\n`);
  assert.ok(bytes.length > readBounds.office.piece_chars.standard);
  const far = await whole(served(bytes), "delimited", { again: true });
  assert.equal(far.totals.rows, 900_000);
  assert.deepEqual(linesOf(far).at(-1), [900_000, "row 899999\tokay"]);
  assert.deepEqual(far.unread, [
    unreadOf("markup-unterminated", { textLost: false, misses: [], at: rangeAt("csv", "A10:B10") }),
  ]);
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a file over a limit of its rows is refused with the limit and the size reached", async () => {
  const over = (key: C.OverLimit["key"], limit: number, size: number): C.OverLimit => ({
    ok: false,
    code: "over-limit",
    key,
    limit,
    size,
  });
  const read = async (bytes: Uint8Array): Promise<C.DocumentRefusal | null> => {
    const doc = await opened(bytes, "delimited");
    for (let cursor: C.UnitsCursor | null = null; ; ) {
      const piece: C.UnitsPiece | C.DocumentRefusal = await doc.units(cursor);
      if (!piece.ok) return piece;
      if (piece.next === null) return null;
      cursor = piece.next;
    }
  };
  const rows = readBounds.csv.rows.standard;
  assert.equal(await read(enc("a,b\n".repeat(rows))), null);
  assert.deepEqual(await read(enc("a,b\n".repeat(rows + 1))), over("limit.csv.rows", rows, rows + 1));
  const columns = readBounds.sheet.columns.standard;
  assert.deepEqual(
    await read(enc(`a,b\nc,d\n${",".repeat(columns)}\n`)),
    over("limit.sheet.columns", columns, columns + 1),
  );
  const row = readBounds.office.piece_chars.standard;
  assert.deepEqual(await read(enc("x".repeat(row + 1))), over("limit.office.piece_chars", row, row + 1));
});

test("an encoding not read here is refused by the name it has, and never read as another", async () => {
  const refusal = (detail: string): C.DocumentRefusal => ({ ok: false, code: "encoding-unsupported", detail });
  assert.deepEqual(
    await C.openDocument(new Uint8Array([0xff, 0xfe, 0, 0, 97, 0, 0, 0]), "delimited"),
    refusal("utf-32"),
  );
  assert.deepEqual(await C.openDocument(enc("a,b\n"), "delimited", { charset: "shift_jis" }), refusal("shift_jis"));
  // One declared and read here is used where the bytes have no mark of their own.
  const read = await whole(utf16("日本,東京\n大阪,京都\n"), "delimited", { options: { charset: "utf-16le" } });
  assert.equal(read.units[0]?.text, "日本\t東京\n大阪\t京都");
});

test("a source lost while a file is read is unreadable, and a cursor of no place in the file is refused", async () => {
  const bytes = enc(awkward(60_000));
  let lost = false;
  const source = {
    size: bytes.length,
    read: async (at: number, n: number): Promise<Uint8Array> => {
      if (lost) throw new Error("lost");
      return bytes.slice(at, at + n);
    },
  };
  const doc = await opened(source, "delimited");
  const piece = await doc.units(null, { units: 3 });
  assert.ok(piece.ok && piece.next !== null);
  const later = await opened(source, "delimited");
  lost = true;
  const unreadable = { ok: false, code: "source-unreadable", detail: null };
  assert.deepEqual(await doc.units(null), unreadable);
  assert.deepEqual(await later.units(piece.next), unreadable);
  assert.deepEqual(await later.structure(), unreadable);
});

// canon:2j973e — A container's extents have three states, and are never zero
// canon:7fk8vj — A sheet is bounded by what the format can hold, never by the range the capture uses
test("a delimited file's structure is its one sheet's used range, with no bound, and no links, images or envelope", async () => {
  const structure = await structureOf(enc("a,b\n1,2,,4\n\n"), "delimited");
  assert.deepEqual(
    structure.facts.sheets,
    new Map([["csv", { formatRows: null, formatColumns: null, usedRange: "A1:D2" }]]),
  );
  assert.equal(structure.facts.container, "spreadsheet");
  assert.deepEqual(
    [structure.links, structure.images, structure.named, structure.envelope, structure.active, structure.unread],
    [[], [], [], [], [], []],
  );
  const blank = await structureOf(enc("\n\n"), "delimited");
  assert.equal(blank.facts.sheets?.get("csv")?.usedRange, null);
  const read = await whole(enc("\n\n"), "delimited");
  assert.deepEqual([read.units, read.totals.rows], [[], 2]);
});

// canon:mnhdeq — Where an encoding is undetermined, the grid is kept and only the cells holding an undecodable byte are undetermined
test("in a window whose bytes name no encoding, a cell is read in the file's, as readCells reads it, wherever that is told", async () => {
  const bad = latin(`${"x,y\n".repeat(10)}\x81\x81,1\n\x81,2\n`);
  const good = enc("café ok,3\n");
  const pad = (bytes: number): Uint8Array => enc(`p,${"q".repeat(97)}\n`.repeat(bytes / 100));
  const accents = enc("é,ü\n".repeat(20));
  for (const [what, bytes] of [
    ["after", cat(accents, pad(MiB), bad, good, pad(MiB))],
    ["before, and far", cat(bad, good, pad(6 * MiB), accents, pad(MiB), accents, pad(MiB), accents)],
  ] as const) {
    const cells = await C.readCells(bytes, { whole: "delimited" });
    assert.ok(cells.ok);
    assert.equal(cells.undetermined.length, 2, what);
    const read = await whole(served(bytes), "delimited", { again: true });
    assert.deepEqual(linesOf(read), await cellLines(bytes), what);
    assert.deepEqual([read.unread[0]?.count, read.unread[0]?.detail], [2, "invalid-utf8"], what);
    assert.deepEqual(read.totals.dialect, cells.dialect, what);
  }
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("a declared encoding is read under any name it has, and is then not assumed", async () => {
  const russian = latin("a,b\n\xcf\xf0\xe8,1\n");
  for (const [charset, encoding] of [
    ["windows-1251", "windows-1251"],
    ["cp1251", "windows-1251"],
    ["X-CP1251", "windows-1251"],
    ["cp1250", "windows-1250"],
    ["iso8859-5", "iso-8859-5"],
    ["iso88592", "iso-8859-2"],
    ["l2", "iso-8859-2"],
  ] as const) {
    const text = new TextDecoder(encoding).decode(new Uint8Array([0xcf, 0xf0, 0xe8]));
    const read = await whole(russian, "delimited", { options: { charset } });
    assert.equal(linesOf(read)[1]?.[1], `${text}\t1`, charset);
    assert.deepEqual(read.head.encoding, { encoding, assumed: false, replaced: 0, disagree: null }, charset);
    const cells = await C.readCells(russian, { whole: "delimited" }, { charset });
    assert.ok(cells.ok);
    assert.deepEqual([cells.rows[1]?.[0], cells.dialect], [text, read.totals.dialect], charset);
  }
  const of = async (bytes: Uint8Array, charset: string | null): Promise<unknown> =>
    (await opened(bytes, "delimited", { charset })).head.encoding;
  assert.deepEqual(await of(enc("é,ü\n"), "UTF8"), { encoding: "utf-8", assumed: false, replaced: 0, disagree: null });
  assert.deepEqual(await of(enc("é,ü\n"), null), { encoding: "utf-8", assumed: true, replaced: 0, disagree: null });
  assert.deepEqual(await of(utf16("日本,東京\n"), "utf-16le"), {
    encoding: "utf-16le",
    assumed: false,
    replaced: 0,
    disagree: null,
  });
  // What the bytes are, against what was declared, is assumed.
  assert.deepEqual(await of(russian, "utf-8"), {
    encoding: "windows-1252",
    assumed: true,
    replaced: 0,
    disagree: null,
  });
  assert.deepEqual(await of(russian, "us-ascii"), {
    encoding: "windows-1252",
    assumed: true,
    replaced: 0,
    disagree: null,
  });
});

test("the dialect a file opens with is its first window's alone; its totals give the whole file's", async () => {
  const bytes = enc(`${"x".repeat(MiB)}\n${"a;b\n".repeat(100)}`);
  const read = await whole(bytes, "delimited");
  const { delimiter, delimiterUndetermined, disagree } = read.head.dialect ?? {};
  assert.deepEqual([delimiter, delimiterUndetermined, disagree], [null, "delimiter-too-few-records", []]);
  assert.equal(read.totals.dialect?.delimiter, "semicolon");
});

// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
test("a row over what is held is refused with the limit when its quote does close, and never read as other rows", async () => {
  const { key, standard: limit } = readBounds.office.piece_chars;
  const line = "a line of it\n";
  const long = line.repeat(limit / line.length + MiB / 4);
  for (const end of ['"', '""\n"']) {
    const doc = await opened(enc(`a,b\n1,2\n1,"${long}${end}\n2,x\n`), "delimited");
    let piece = await doc.units(null);
    while (piece.ok && piece.next !== null) piece = await doc.units(piece.next);
    assert.ok(!piece.ok && piece.code === "over-limit", end);
    assert.deepEqual([piece.key, piece.limit, (piece.size ?? 0) > limit], [key, limit, true], end);
  }
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a file in a cell is told at its row", async () => {
  assert.deepEqual(await activeIn(`name,file\na,none\nb,${PDF}\n`, "delimited"), ["embedded-file csv!3:3"]);
  // Each row's is its own, whatever its digits end with.
  const whole = PDF.slice(0, PDF.length - (PDF.length % 4) - 4);
  assert.deepEqual(await activeIn(`file\n${png(9, 9, 99)}\n${whole}\n${whole}\n`, "delimited"), [
    "embedded-file csv!3:3",
    "embedded-file csv!4:4",
  ]);
});
