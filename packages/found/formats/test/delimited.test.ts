import assert from "node:assert/strict";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { enc } from "./support/zip.ts";

const whole: C.CellsExtent = { whole: "delimited" };
const bytes = (s: string): Uint8Array => Uint8Array.from(s, (c) => c.charCodeAt(0));
const MiB = 1 << 20;
const u16le = (s: string, bom = true): Uint8Array => {
  const out = bom ? [0xff, 0xfe] : [];
  for (const c of s) out.push(c.charCodeAt(0) & 255, c.charCodeAt(0) >> 8);
  return new Uint8Array(out);
};
const u16be = (s: string): Uint8Array => {
  const out: number[] = [];
  for (const c of s) out.push(c.charCodeAt(0) >> 8, c.charCodeAt(0) & 255);
  return new Uint8Array(out);
};

async function read(b: Uint8Array, options?: C.CellsOptions): Promise<C.CellsRead> {
  const r = await C.readCells(b, whole, options);
  assert.equal(r.ok, true, JSON.stringify(r));
  return r as C.CellsRead;
}
async function refused(b: Uint8Array): Promise<C.CellsRefusal> {
  const r = await C.readCells(b, whole);
  assert.equal(r.ok, false);
  return r as C.CellsRefusal;
}
const cell = (r: C.CellsRead, row: number, column: number): string | null | undefined =>
  r.rows[r.rowNumbers.indexOf(row)]?.[column - r.firstColumn];

// canon:b29evm — In a CSV, row 1 is row 1, and a header is a reading, never assumed
test("row 1 is row 1, quoted fields follow RFC 4180, and a quoted line break stays in its field", async () => {
  const r = await read(enc('name,note\r\n"Smith, J","said ""hi"""\r\n,x\r\n\r\nlast,row'));
  assert.equal(r.format, "delimited");
  assert.equal(r.dialect?.delimiter, "comma");
  assert.deepEqual(r.rows, [
    ["name", "note"],
    ["Smith, J", 'said "hi"'],
    [null, "x"],
    ["last", "row"],
  ]);
  assert.deepEqual(r.rowNumbers, [1, 2, 3, 5]);
  assert.equal(r.width, 2);
  assert.equal(r.firstColumn, 1);
  const m = await read(enc(`${"a,b\n".repeat(50)}"one\ntwo",3\n`));
  assert.deepEqual(m.rows.at(-1), ["one\ntwo", "3"]);
  assert.equal(m.rowNumbers.at(-1), 51);
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("with no delimiter determined the file is one column, its rows still rows, and the delimiter is undetermined with why", async () => {
  const one = await read(enc("x,y\n"));
  assert.deepEqual(one.rows, [["x,y"]]);
  assert.equal(one.dialect?.delimiter, null);
  assert.equal(one.dialect?.delimiterUndetermined, "delimiter-too-few-records");
  const rows = await read(enc("x\ny\n"));
  assert.deepEqual(rows.rows, [["x"], ["y"]]);
  const tied = await read(enc("a,b;c\nd,e;f\ng,h;i\n"));
  assert.equal(tied.dialect?.delimiterUndetermined, "delimiter-tied");
  assert.deepEqual(tied.rows[0], ["a,b;c"]);
  const none = await read(enc("a b\nc d\ne f\n"));
  assert.equal(none.dialect?.delimiterUndetermined, "delimiter-none-consistent");
  for (const [body, name] of [
    ["a;b\nc;d\n", "semicolon"],
    ["a\tb\nc\td\n", "tab"],
    ["a|b\nc|d\n", "pipe"],
  ] as const) {
    const r = await read(enc(body));
    assert.equal(r.dialect?.delimiter, name);
    assert.equal(r.dialect?.delimiterUndetermined, null);
    assert.deepEqual(r.rows, [
      ["a", "b"],
      ["c", "d"],
    ]);
  }
});

// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
test("an empty field keeps its column, and a row with no value keeps the numbers of the rows after it", async () => {
  const r = await read(enc("id,qty,price\nP100,,100\n,b,\n,,\nlast,,\n"));
  assert.deepEqual(r.rowNumbers, [1, 2, 3, 5]);
  assert.deepEqual(r.rows[1], ["P100", null, "100"]);
  assert.deepEqual(r.rows[2], [null, "b", null]);
  assert.deepEqual(r.rows[3], ["last", null, null]);
  assert.equal(r.width, 3);
});

test("a field's text is never re-rendered: leading zeros, spaces and a quote inside a field are kept", async () => {
  const r = await read(enc('id,code\n007, padded \n2,12" pipe\n'));
  assert.deepEqual(r.rows.slice(1), [
    ["007", " padded "],
    ["2", '12" pipe'],
  ]);
});

// canon:mnhdeq — Where an encoding is undetermined, the grid is kept and only the cells holding an undecodable byte are undetermined
test("a field the encoding cannot read is undetermined by its address, never mojibake, and the grid stands", async () => {
  const r = await read(bytes("id,dash\n1,a\x81b\n2,plain\n\x81q\x81,3\n"));
  assert.equal(r.dialect?.encoding, null);
  assert.deepEqual(r.rows, [
    ["id", "dash"],
    ["1", null],
    ["2", "plain"],
    [null, "3"],
  ]);
  assert.deepEqual(r.undetermined, [
    { row: 2, column: 2, code: "encoding-undetermined" },
    { row: 4, column: 1, code: "encoding-undetermined" },
  ]);
  assert.equal(r.dialect?.undecodable, 2);
  assert.equal(r.dialect?.undecodableShare, 2 / 8);
});

test("a UTF-8 field loses no character, with a byte-order mark or without one", async () => {
  const fields = ["É", "Ñandú", "Привет", "it’s", "a – b", "“quoted”", "日本語", "😀 ok", "€5", "naïve café"];
  const body = `${fields.map((f, i) => `${i},${f}`).join("\n")}\n`;
  for (const [b, assumed] of [
    [enc(body), true],
    [new Uint8Array([0xef, 0xbb, 0xbf, ...enc(body)]), false],
  ] as const) {
    const r = await read(b);
    assert.equal(r.dialect?.encoding, "utf-8");
    assert.equal(r.dialect?.assumed, assumed);
    assert.deepEqual(r.undetermined, []);
    assert.deepEqual(
      r.rows.map((row) => row[1]),
      fields,
    );
  }
});

test("a UTF-8 file whose first window is ASCII reads its later characters; an invalid sequence is an undetermined cell", async () => {
  const pad = "a,b\n".repeat((MiB >> 2) + 10);
  const row = (MiB >> 2) + 11;
  const r = await read(new Uint8Array([...enc(pad), ...enc("ü’,日本\n"), ...enc("x,"), 0xc3, 0x28, ...enc("\n")]));
  assert.equal(r.dialect?.encoding, "utf-8");
  assert.equal(r.dialect?.assumed, true);
  assert.equal(cell(r, row, 1), "ü’");
  assert.equal(cell(r, row, 2), "日本");
  assert.deepEqual(r.undetermined, [{ row: row + 1, column: 2, code: "invalid-utf8" }]);
  assert.equal(cell(r, row + 1, 2), null);
});

test("a windows-1252 body is read as windows-1252 and recorded as assumed", async () => {
  const r = await read(bytes("id,name\n1,caf\xe9\n2,\x93q\x94\n3,na\xefve \x96 \x80\n"));
  assert.equal(r.dialect?.encoding, "windows-1252");
  assert.equal(r.dialect?.assumed, true);
  assert.deepEqual(
    r.rows.map((x) => x[1]),
    ["name", "café", "“q”", "naïve – €"],
  );
  assert.deepEqual(r.undetermined, []);
});

test("a legacy charset the source declared is used for text that is not UTF-8, and is then not assumed", async () => {
  const r = await read(bytes("id,name\n1,\xb1\xe6\n2,x\n"), { charset: "ISO-8859-2" });
  assert.equal(r.dialect?.encoding, "iso-8859-2");
  assert.equal(r.dialect?.assumed, false);
  assert.equal(r.rows[1]?.[1], "ąć");
});

test("a UTF-16 body is decoded whole, with a byte-order mark or without one; one not valid UTF-16 states the cells it spoils", async () => {
  const ok = await read(u16le("a,é\n1,2\n"));
  assert.deepEqual(ok.rows, [
    ["a", "é"],
    ["1", "2"],
  ]);
  assert.equal(ok.dialect?.assumed, false);
  for (const [body, encoding] of [
    [u16le("id,名前\n1,x\n2,y\n", false), "utf-16le"],
    [u16be("id,名前\n1,x\n2,y\n"), "utf-16be"],
  ] as const) {
    const r = await read(body);
    assert.equal(r.dialect?.encoding, encoding);
    assert.equal(r.dialect?.assumed, true);
    assert.deepEqual(r.rows, [
      ["id", "名前"],
      ["1", "x"],
      ["2", "y"],
    ]);
  }
  const bad = await read(new Uint8Array([...u16le("a,b\n1,"), 0x00, 0xd8, 0x0a, 0x00]));
  assert.deepEqual(bad.undetermined, [{ row: 2, column: 2, code: "invalid-utf16" }]);
  assert.deepEqual(bad.rows[1], ["1", null]);
});

test("a window whose own delimiter differs from the file's is read under its own and listed by its offset", async () => {
  const first = "a,b\n".repeat(MiB / 4);
  const second = "c;d\n".repeat(1000);
  const r = await read(enc(first + second));
  assert.equal(r.dialect?.delimiter, "comma");
  assert.deepEqual(r.dialect?.disagree, [MiB]);
  assert.deepEqual(r.rows.at(-1), ["c", "d"]);
});

// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
test("a quote left open at the end is refused with the row it opened on, never a short table", async () => {
  const r = await refused(enc('a,b\n1,2\n3,"open\n4,5\n'));
  assert.deepEqual(r, { ok: false, code: "quote-unclosed", at: 3, extent: null, sheets: null });
});

test("a quoted field that is the file's last, with no line break after it, is closed", async () => {
  const r = await read(enc('"a","b"\n"1","2"\n"3","4"'));
  assert.deepEqual(r.rows, [
    ["a", "b"],
    ["1", "2"],
    ["3", "4"],
  ]);
});

// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
test("bytes that open with a workbook's, a PDF's or another binary signature are not delimited, whatever the claim", async () => {
  for (const head of [
    [0x50, 0x4b, 0x03, 0x04],
    [0x25, 0x50, 0x44, 0x46, 0x2d],
    [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1],
    [0x89, 0x50, 0x4e, 0x47],
  ])
    assert.deepEqual(await refused(new Uint8Array([...head, ...enc(",a,b\n")])), {
      ok: false,
      code: "not-delimited",
      at: null,
      extent: null,
      sheets: null,
    });
});

test("no bytes are refused empty, and a UTF-32 byte-order mark is an encoding not decoded", async () => {
  assert.deepEqual(await refused(new Uint8Array(0)), {
    ok: false,
    code: "empty",
    at: null,
    extent: null,
    sheets: null,
  });
  assert.deepEqual(await refused(new Uint8Array([0xff, 0xfe, 0, 0, 0x61, 0, 0, 0])), {
    ok: false,
    code: "encoding-unsupported",
    at: null,
    extent: null,
    sheets: null,
  });
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a body over the published bytes limit is refused with its size and the limit; one at it is read", async () => {
  const bound = readBounds.csv.bytes.standard;
  const over = new Uint8Array(bound + 1).fill(0x61);
  assert.deepEqual(await refused(over), {
    ok: false,
    code: "over-limit",
    key: "limit.csv.bytes",
    limit: bound,
    size: bound + 1,
  });
  const at = new Uint8Array(bound).fill(0x61);
  const r = await read(at);
  assert.equal(r.rows[0]?.[0]?.length, bound);
});

test("the records limit: 1,048,576 records are read, one more is refused with the count reached", async () => {
  const bound = readBounds.csv.rows.standard;
  const at = await read(enc(`a${"\n".repeat(bound - 1)}`));
  assert.deepEqual(at.rows, [["a"]]);
  assert.deepEqual(await refused(enc(`a${"\n".repeat(bound)}b`)), {
    ok: false,
    code: "over-limit",
    key: "limit.csv.rows",
    limit: bound,
    size: bound + 1,
  });
});

test("a record of more than 16,384 columns is refused with the count; 16,384 are read, and an undecided one-line body is judged too", async () => {
  const cols = readBounds.sheet.columns.standard;
  const ok = await read(
    enc(`${Array.from({ length: cols }, (_v, i) => `c${i}`).join(",")}\n${"x,".repeat(cols - 1)}x\n`),
  );
  assert.equal(ok.width, cols);
  const wide = `${"x,".repeat(cols)}x\n`;
  assert.deepEqual(await refused(enc(`${wide}${wide}`)), {
    ok: false,
    code: "over-limit",
    key: "limit.sheet.columns",
    limit: cols,
    size: cols + 1,
  });
  assert.deepEqual(await refused(enc(wide)), {
    ok: false,
    code: "over-limit",
    key: "limit.sheet.columns",
    limit: cols,
    size: cols + 1,
  });
});

test("more cells than a table holds are refused with the count, never cut short", async () => {
  const bound = readBounds.table.cells.standard;
  const r = await refused(enc("a,b\n".repeat(bound / 2 + 1)));
  assert.deepEqual(r, { ok: false, code: "over-limit", key: "limit.table.cells", limit: bound, size: bound + 2 });
});

test("a field holding a sequence cut off at the end of a file otherwise ASCII is undetermined as not US-ASCII", async () => {
  const r = await read(bytes("a,b\nc,d\ne,f\nx\xc3,g\n".slice(0, -3)));
  assert.equal(r.dialect?.encoding, "us-ascii");
  assert.deepEqual(r.rows.at(-1), [null]);
  assert.deepEqual(r.undetermined, [{ row: 4, column: 1, code: "not-us-ascii" }]);
});
