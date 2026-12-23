// How a register's file is opened, parted into records and read cell by cell: by code that needs no storage.
import assert from "node:assert/strict";
import { test } from "node:test";
import { crc32, deflateRawSync } from "node:zlib";
import { amountIn, compareAmounts, dayIn, headingReads, wordsOf } from "../src/cells.ts";
import { BEGINNING, type DelimitedRecord, type DelimiterName, RecordReader, recordWritten } from "../src/delimited.ts";
import { DeflateBroken, Inflater } from "../src/inflate.ts";
import { readOn } from "../src/reading-file.ts";
import type { OpenFile } from "../src/source.ts";
import { bytesOf, filesIn, type Packed } from "../src/zip.ts";

const utf8 = (text: string) => new TextEncoder().encode(text);

function recordsOf(
  text: string,
  delimiter: DelimiterName,
  size = text.length,
  most = 1000,
): readonly DelimitedRecord[] {
  const found: DelimitedRecord[] = [];
  let carry = BEGINNING;
  for (let at = 0; at < text.length; at += size) {
    const reader = new RecordReader(delimiter, most, carry);
    found.push(...reader.read(text.slice(at, at + size), at + size >= text.length));
    carry = reader.carry;
  }
  return found;
}

// canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
test("a delimited file reads alike wherever its pieces are cut, each record with the line it begins on", () => {
  const text = 'name,note\r\n"Roe, Jane","said ""no""\nand left"\n\nPoe,\r\n"","x" \n"end",last';
  const whole = recordsOf(text, "comma");
  assert.deepEqual(
    whole.map(({ cells, line }) => [line, ...cells]),
    [
      [1, "name", "note"],
      [2, "Roe, Jane", 'said "no"\nand left'],
      [5, "Poe", ""],
      [6, "", "x"],
      [7, "end", "last"],
    ],
  );
  for (let size = 1; size < text.length; size++) assert.deepEqual(recordsOf(text, "comma", size), whole);
  assert.deepEqual(
    recordsOf('a|"b\nc|d" e\n', "pipe").map(({ cells }) => cells),
    [
      ["a", '"b'],
      ["c", 'd" e'],
    ],
  );
  const written = whole.map(({ cells }) => recordWritten(cells)).join("");
  assert.deepEqual(
    recordsOf(written, "comma").map(({ cells }) => cells),
    whole.map(({ cells }) => cells),
  );
});

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
test("a blank cell alone on its line is a record where it stands in marks, and a line with nothing on it is none", () => {
  const text = 'name\nRoe\n""\n\n\r\nPoe\n""';
  for (let size = 1; size <= text.length; size++)
    assert.deepEqual(
      recordsOf(text, "comma", size).map(({ cells, line }) => [line, ...cells]),
      [
        [1, "name"],
        [2, "Roe"],
        [3, ""],
        [6, "Poe"],
        [7, ""],
      ],
    );
});

/** The records of a file given in pieces of a size. */
async function readIn(bytes: Uint8Array, size: number, form: Parameters<typeof readOn>[1]["form"]) {
  const open: OpenFile = async () => {
    let at = 0;
    return {
      came: "served",
      facts: {
        bytes: bytes.length,
        strong: "x",
        etag: null,
        changed: null,
        at: "" as never,
        servedBy: null,
        made: null,
      },
      stretch: {
        begins: 0,
        next: async () => (at >= bytes.length ? null : bytes.slice(at, (at += size))),
        stop: async () => undefined,
      },
    };
  };
  const found: DelimitedRecord[] = [];
  const budget = { until: Number.POSITIVE_INFINITY, now: () => 0, bytes: Number.POSITIVE_INFINITY };
  const end = await readOn(open, { form, inside: null }, null, budget, async (records) => void found.push(...records));
  assert.equal(end.end, "whole");
  return found.map(({ cells }) => cells);
}

// canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
test("a byte that is not UTF-8 is read by itself, and garbles no other cell however the file comes", async () => {
  const latin = (text: string) => Uint8Array.from(text, (one) => one.charCodeAt(0));
  const parts = [
    utf8("Poé,€5 𝒳\n"),
    latin("Muñoz,"),
    utf8("Róe\n"),
    latin("\u0093Ocaña\u0094,\u00e0\u00a0,x\n"),
    utf8("Zoé,é"),
  ];
  const bytes = new Uint8Array(Buffer.concat(parts));
  const form = { as: "delimited", encoding: null, delimiter: "comma", headings: { stand: "first_row" } } as const;
  for (const size of [1, 7, bytes.length])
    assert.deepEqual(await readIn(bytes, size, form), [
      ["Poé", "€5 𝒳"],
      ["Muñoz", "Róe"],
      ["“Ocaña”", "à\u00a0", "x"],
      ["Zoé", "é"],
    ]);
});

test("a list or an object in a cell of JSON keeps its numbers as they are written", async () => {
  const text = '[{"n": 2.50, "of": [1, {"a": 2.0, "b": "3", "c": null}], "is": true}, {"n": 12345678901234567890}]';
  assert.deepEqual(await readIn(utf8(text), 1_000, { as: "json_rows" }), [
    ["n", "of", "is"],
    ["2.50", '[1,{"a":2.0,"b":"3","c":null}]', "true"],
    ["12345678901234567890", "", ""],
  ]);
});

test("a record longer than is taken is told once, with no cell, and the next is read on its own line", () => {
  const text = `a,b\n1,${"x".repeat(5000)}\n2,"${"y\n".repeat(3000)}"\n3,c\n`;
  for (const size of [100, 700, text.length]) {
    const reader = new RecordReader("comma", 1000);
    const found: DelimitedRecord[] = [];
    for (let at = 0; at < text.length; at += size)
      found.push(...reader.read(text.slice(at, at + size), at + size >= text.length));
    assert.deepEqual(
      found.map(({ cells, line, over }) => [line, over, ...cells]),
      [
        [1, false, "a", "b"],
        [2, true],
        [3, true],
        [3004, false, "3", "c"],
      ],
      `pieces of ${size}`,
    );
  }
});

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
test("deflated bytes open alike however they come, and by a decoder put away between any two pieces", () => {
  let seed = 7;
  const drawn = () => (seed = (Math.imul(seed, 48271) >>> 0) % 2147483647);
  const text = Array.from(
    { length: 40_000 },
    () => `${drawn() % 9999},row ${drawn() % 50},${"ab".repeat(drawn() % 9)}\n`,
  );
  const plain = utf8(text.join(""));
  for (const options of [{ level: 9 }, { level: 1 }, { level: 0 }, { strategy: 4 }]) {
    const packed = new Uint8Array(deflateRawSync(plain, options));
    for (const size of [997, 65_536, packed.length]) {
      let opened = null as Inflater["opened"] | null;
      let from = 0;
      const out: Uint8Array[] = [];
      while (opened?.ended !== true) {
        const one = new Inflater(opened);
        // The pieces given grow until a whole block is among them, as a run that finds none asks for more.
        for (let at = from; one.opened.bits === (opened?.bits ?? 0) && !one.ended && at < packed.length; at += size) {
          out.push(...one.read(packed.subarray(at, at + size)));
          from = Math.min(packed.length, at + size) - one.waiting.length;
          if (out.length > 0 && one.waiting.length < size) break;
        }
        opened = one.opened;
      }
      assert.ok(Buffer.concat(out).equals(Buffer.from(plain)), `level ${JSON.stringify(options)} by ${size}`);
    }
  }
  assert.throws(() => [...new Inflater().read(new Uint8Array([0b110, 1, 2, 3]))], DeflateBroken);
});

/** An archive of files, its sizes and places written in the wider form throughout where `wide` says so. */
function archive(files: readonly (readonly [name: string, text: string])[], wide: boolean): Uint8Array {
  const parts: Buffer[] = [];
  const directory: Buffer[] = [];
  let at = 0;
  const all = (value: number) => {
    const buffer = Buffer.alloc(8);
    buffer.writeBigUInt64LE(BigInt(value));
    return buffer;
  };
  for (const [name, text] of files) {
    const packed = deflateRawSync(text);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(8, 8);
    local.writeUInt32LE(crc32(text), 14);
    local.writeUInt32LE(packed.length, 18);
    local.writeUInt32LE(text.length, 22);
    local.writeUInt16LE(name.length, 26);
    const extra = wide
      ? Buffer.concat([Buffer.from([1, 0, 24, 0]), all(text.length), all(packed.length), all(at)])
      : Buffer.alloc(0);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(8, 10);
    entry.writeUInt32LE(wide ? 0xffffffff : packed.length, 20);
    entry.writeUInt32LE(wide ? 0xffffffff : text.length, 24);
    entry.writeUInt16LE(name.length, 28);
    entry.writeUInt16LE(extra.length, 30);
    entry.writeUInt32LE(wide ? 0xffffffff : at, 42);
    directory.push(entry, Buffer.from(name), extra);
    parts.push(local, Buffer.from(name), packed);
    at += 30 + name.length + packed.length;
  }
  const listed = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(wide ? 0xffff : files.length, 10);
  end.writeUInt32LE(wide ? 0xffffffff : listed.length, 12);
  end.writeUInt32LE(wide ? 0xffffffff : at, 16);
  const large = Buffer.alloc(56);
  large.writeUInt32LE(0x06064b50, 0);
  all(listed.length).copy(large, 40);
  all(at).copy(large, 48);
  const locator = Buffer.alloc(20);
  locator.writeUInt32LE(0x07064b50, 0);
  all(at + listed.length).copy(locator, 8);
  return new Uint8Array(Buffer.concat([...parts, listed, ...(wide ? [large, locator] : []), end]));
}

test("an archive's files are found by its directory alone, one of more than 4 GiB as any other", async () => {
  for (const wide of [false, true]) {
    const bytes = archive(
      [
        ["readme.txt", "words"],
        ["DATA/itcont.txt", "C1|Roe\n".repeat(50)],
      ],
      wide,
    );
    const read = async (offset: number, length: number) => bytes.slice(offset, offset + length);
    const files = (await filesIn(read, bytes.length)) ?? [];
    assert.deepEqual(
      files.map(({ name, packed, opens }) => [name, packed, opens]),
      [
        ["readme.txt", "deflated", 5],
        ["DATA/itcont.txt", "deflated", 350],
      ],
    );
    const from = (await bytesOf(read, files[1] as Packed)) ?? 0;
    const opened = [...new Inflater().read(bytes.slice(from, from + (files[1]?.bytes ?? 0)))];
    assert.equal(Buffer.concat(opened).toString(), "C1|Roe\n".repeat(50));
  }
  assert.equal(await filesIn(async () => utf8("no archive at all, only words"), 29), null);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("an amount or a day reads as it is written, and one that reads two ways is not read", () => {
  const amounts = ["$1,234.50", "(20.00)", "-$5", "1234", ".5", "0", "1.234,56", "12,34", "", "five", "1e3", "- 3"];
  assert.deepEqual(amounts.map(amountIn), [
    "1234.50",
    "-20.00",
    "-5",
    "1234",
    "0.5",
    "0",
    null,
    null,
    null,
    null,
    null,
    "-3",
  ]);
  assert.deepEqual(
    [
      compareAmounts("2", "10"),
      compareAmounts("1.50", "1.5"),
      compareAmounts("-3", "-2"),
      compareAmounts("90071992547409931", "90071992547409930"),
    ],
    [-1, 0, -1, 1],
  );
  const read = (text: string) => [
    dayIn(text, null),
    dayIn(text, "month_day_year"),
    dayIn(text, "day_month_year"),
    dayIn(text, "year_month_day"),
  ];
  assert.deepEqual(read("03/04/2025"), [null, "2025-03-04", "2025-04-03", null]);
  assert.deepEqual(read("13/04/2025"), ["2025-04-13", null, "2025-04-13", null]);
  assert.deepEqual(read("2025-02-28T00:00:00.000"), ["2025-02-28", null, null, "2025-02-28"]);
  assert.deepEqual(read("01152024"), ["2024-01-15", "2024-01-15", null, null]);
  assert.deepEqual(read("Jan. 5, 2024"), Array(4).fill("2024-01-05"));
  assert.deepEqual(read("5-JAN-2024 12:00 AM"), Array(4).fill("2024-01-05"));
  assert.deepEqual(read("02/30/2024"), Array(4).fill(null));
  assert.deepEqual(read("1/2/24"), Array(4).fill(null));
});

test("a name's words are the same whatever their case, accents and marks", () => {
  assert.deepEqual(wordsOf("O’BRIEN, José-María Jr."), ["obrien", "jose", "maria", "jr"]);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address a member leaves visible in a document
test("a heading says when its cells are telephone numbers or streets", () => {
  const read = (...headings: readonly string[]) => headings.map(headingReads);
  assert.deepEqual(read("client_phone", "CAND_PHON", "Fax", "TelephoneNumber", "FILER_PHONE2"), Array(5).fill("phone"));
  assert.deepEqual(read("tran_adr1", "Address Line 2", "streetAddress"), Array(3).fill("address"));
  assert.deepEqual(read("Email Address", "city", "amount", "telling", "phonetic"), Array(5).fill(null));
});
