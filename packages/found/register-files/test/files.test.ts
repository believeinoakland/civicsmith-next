import assert from "node:assert/strict";
import { test } from "node:test";
import { gzipSync } from "node:zlib";
import { writeSpreadsheet } from "@civicsmith/found-formats";
import {
  READ_FROM_MAX,
  RECORD_CHARS_MAX,
  type ReadFrom,
  type RegisterFileAsked,
  type RegisterForm,
  readStretch,
  writeLine,
} from "../contract.ts";
import { asked, bytesOf, digestOf, read, rowsOf, zipOf } from "./given.ts";

const delimited = (more: Partial<RegisterForm & { as: "delimited" }> = {}): RegisterForm => ({
  as: "delimited",
  encoding: null,
  delimiter: "comma",
  headings: { stand: "first_row" },
  ...more,
});

const TEXT = 'Id,Name,Note\r\n1,"Peña, Ana","two\r\nlines"\r\n\r\n2,O\'Neil,\r\n3,"a ""b"" c",x';
const HEADINGS = ["Id", "Name", "Note"];
const ROWS = [
  { line: 2, cells: ["1", "Peña, Ana", "two\r\nlines"] },
  { line: 5, cells: ["2", "O'Neil", ""] },
  { line: 6, cells: ["3", 'a "b" c', "x"] },
];
const LISTED =
  '{"meta":{"list":[1]},"rows":[{"Id":1,"Name":"Peña","Note":null},\n{"Id":1.10,"Name":true,"Extra":1},{"Id":3,"Note":["a"]}]}';
const LINES = '{"Id":1,"Name":"a","of":[{"x":1}]}\n{"Id":2,"Name":"b"}\n';

const wide = (text: string): Uint8Array => new Uint8Array(Buffer.from(`\ufeff${text}`, "utf16le"));
const many = `Id,Name\n${Array.from({ length: 30_000 }, (_, at) => `${at},Oak ${(at * 7919) % 1000}\n`).join("")}`;

const FILES: readonly {
  readonly name: string;
  readonly file: RegisterFileAsked;
  readonly inner: Uint8Array;
  readonly told: object;
  readonly rows?: readonly object[];
  readonly by: readonly number[];
}[] = [
  {
    name: "delimited text",
    file: asked(TEXT),
    inner: bytesOf(TEXT),
    told: { form: delimited({ encoding: "utf-8" }), headings: HEADINGS, closed: false, inside: null },
    rows: ROWS,
    by: [1, 40],
  },
  {
    name: "UTF-16",
    file: asked(wide(TEXT)),
    inner: wide(TEXT),
    told: { form: delimited({ encoding: "utf-16" }), headings: HEADINGS },
    rows: ROWS,
    by: [1, 40],
  },
  {
    name: "headings that stand elsewhere, tabs, and Windows-1252",
    file: asked(Buffer.from("1\tPeña\n2\tb\n", "latin1"), {
      form: delimited({
        encoding: "windows-1252",
        delimiter: "tab",
        headings: { stand: "at_address", address: "https://a.example/h" },
      }),
      headings: [" Id ", '"Name"'],
    }),
    inner: Buffer.from("1\tPeña\n2\tb\n", "latin1"),
    told: { headings: ["Id", "Name"] },
    rows: [
      { line: 1, cells: ["1", "Peña"] },
      { line: 2, cells: ["2", "b"] },
    ],
    by: [1],
  },
  {
    name: "a list in JSON",
    file: asked(LISTED, { headings: HEADINGS }),
    inner: bytesOf(LISTED),
    told: { form: { as: "json_rows" }, headings: HEADINGS },
    rows: [
      { line: 1, cells: ["1", "Peña", null] },
      { line: 2, unread: "cells_differ" },
      { line: 2, cells: ["3", null, '["a"]'] },
    ],
    by: [1, 40],
  },
  {
    name: "JSON, a record to a line",
    file: asked(LINES),
    inner: bytesOf(LINES),
    told: { headings: ["Id", "Name", "of"] },
    rows: [
      { line: 1, cells: ["1", "a", '[{"x":1}]'] },
      { line: 2, cells: ["2", "b", null] },
    ],
    by: [1],
  },
  {
    name: "gzip, in two parts",
    file: asked(Buffer.concat([gzipSync(many.slice(0, 200_000)), gzipSync(many.slice(200_000))]), { piece: 5000 }),
    inner: bytesOf(many),
    told: { inside: null, size: null, headings: ["Id", "Name"] },
    by: [70_000],
  },
  {
    name: "a ZIP, by a name",
    file: asked(
      zipOf([
        { name: "b.csv", bytes: bytesOf("x") },
        { name: "a.csv", bytes: bytesOf(many) },
        { name: "c.csv", bytes: bytesOf(many) },
      ]),
      { inside: "a.csv", piece: 5000 },
    ),
    inner: bytesOf(many),
    told: { inside: "a.csv", size: many.length },
    by: [70_000],
  },
  {
    name: "a ZIP of one file whose size follows it",
    file: asked(
      zipOf(
        [
          { name: "in/", bytes: bytesOf("") },
          { name: "in/a.csv", bytes: bytesOf(TEXT) },
        ],
        { isFollowed: true },
      ),
    ),
    inner: bytesOf(TEXT),
    told: { inside: "in/a.csv", size: null },
    rows: ROWS,
    by: [1],
  },
];

// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
for (const { name, file, inner, told, rows, by } of FILES)
  test(`a file read in stretches of any size gives the same rows and the same fingerprint: ${name}`, async () => {
    const whole = await read(file);
    assert.ok("told" in whole, JSON.stringify(whole));
    assert.partialDeepStrictEqual(whole.told, told);
    if (rows !== undefined) assert.deepEqual(whole.rows, rows);
    else assert.equal(whole.rows.length, 30_000);
    assert.deepEqual([whole.bytes, whole.sha256], [inner.length, digestOf(inner)]);
    for (const bytes of by) {
      const { stretches, ...again } = (await read(file, bytes)) as typeof whole;
      assert.deepEqual(again, { told: whole.told, rows: whole.rows, bytes: whole.bytes, sha256: whole.sha256 });
      assert.ok(stretches > 1, `${stretches} stretches`);
    }
  });

test("a sheet's rows stand under the headings of the row that names them, and a cell that can't be told is no blank one", async () => {
  const text = (one: string) => ({ text: one });
  const made = writeSpreadsheet(
    [
      {
        name: "Filers",
        rows: [
          [text("Filers of the county")],
          [],
          [text("Id"), text("Name"), text("Total")],
          [text("7"), text("Ana"), { formula: "1+1", cached: null }],
          [text("8"), null, text("5")],
          [text("9"), text("b"), text("5"), text("beside")],
        ],
      },
    ],
    null,
  );
  assert.ok(made.ok);
  const rows = [
    { line: 4, unread: "cells_differ" },
    { line: 5, cells: ["8", "", "5"] },
    { line: 6, unread: "cells_differ" },
  ];
  const form = { as: "spreadsheet", sheet: "Filers", headingsRow: 3 } as const;
  for (const file of [
    asked(made.bytes, { form, piece: 500 }),
    asked(made.bytes, { piece: 500 }),
    asked(zipOf([{ name: "a.xlsx", bytes: made.bytes }]), { piece: 500 }),
  ]) {
    const came = await read(file);
    assert.ok("told" in came, JSON.stringify(came));
    assert.deepEqual([came.told.form, came.told.headings, came.rows], [form, ["Id", "Name", "Total"], rows]);
    assert.equal(came.sha256, digestOf(made.bytes));
  }
  const other = asked(made.bytes, { form: { ...form, sheet: "Other" }, piece: 500 });
  assert.deepEqual(await read(other), { code: "sheet_unknown" });
});

test("a stray mark takes no line after it along, and a line that has other than as many cells is not read", async () => {
  const lines = ["a,b,c", '1,"x,y', '2,"q" r,z', "3,x", '4,"m,n",o', '5,"two', 'lines",x,y', "6,x,y"];
  const rows = [
    ["1", '"x', "y"],
    ["2", '"q" r', "z"],
    "cells_differ",
    ["4", "m,n", "o"],
    "cells_differ",
    ['lines"', "x", "y"],
    ["6", "x", "y"],
  ];
  for (const bytes of [1, 1000]) assert.deepEqual(await rowsOf(asked(lines.join("\n")), bytes), rows);
  // A row of so many lines is read in no more time than others are.
  const count = 100_000;
  const wide = await rowsOf(asked(`a,b\n${'"x\ny",'.repeat(count)}\n1,2`, { piece: 65_536 }), 10_000_000);
  assert.deepEqual([wide.length, wide[0], wide.at(-1)], [count + 2, "cells_differ", ["1", "2"]]);
  // One that stands before all that tells how the lines end hides that from none of them.
  const closed = await rowsOf(asked(`a,b,\n1,"x,\n${"1,2,\n".repeat(count)}`, { piece: 65_536 }));
  assert.deepEqual([closed.length, closed[0], closed.at(-1)], [count + 1, ["1", '"x'], ["1", "2"]]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a comma at the end of each line is told once, and no row is read a column off", async () => {
  const of = async (...lines: string[]) => {
    const came = await read(asked(lines.join("\n")));
    assert.ok("told" in came);
    return [
      came.told.headings.length,
      came.told.closed,
      came.rows.map((row) => ("cells" in row ? row.cells.join() : null)),
    ];
  };
  assert.deepEqual(await of("a,b,", "1,2,", "3,4", "5,,"), [2, null, [null, "3,4", null]]);
  assert.deepEqual(await of("a,b", "1,2,", "3,4,", "5,,", "6,7,,"), [2, true, ["1,2", "3,4", "5,", null]]);
  assert.deepEqual(await of("a,b,", "1,2,", "3,,"), [2, true, ["1,2", "3,"]]);
  assert.deepEqual(await of("a,b,", "1,2,x", "3,4,y", "5,6,"), [3, false, ["1,2,x", "3,4,y", "5,6,"]]);
  assert.deepEqual(await of("a,b", "1,2", "3,4", "5,6,"), [2, null, ["1,2", "3,4", null]]);
});

test("a byte that is not valid is read as Windows-1252's, that byte alone", async () => {
  const bytes = Buffer.concat([
    bytesOf("a,b\n1,Pe"),
    Buffer.from([0xf1]),
    bytesOf("a é\n2,"),
    Buffer.from([0xe2, 0x82]),
  ]);
  const rows = [
    ["1", "Peña é"],
    ["2", "â‚"],
  ];
  for (const stretch of [1, 1000]) assert.deepEqual(await rowsOf(asked(bytes, { piece: 1 }), stretch), rows);
});

test("what can't be read is told as why, and never as no rows", async () => {
  const csv = bytesOf("a,b\n1,2\n");
  const packed = [{ name: "a.csv", bytes: csv }];
  const two = [...packed, { name: "b.csv", bytes: csv }];
  const zip = zipOf(packed);
  const damaged = Uint8Array.from(gzipSync(csv));
  damaged[damaged.length - 6] = (damaged[damaged.length - 6] ?? 0) ^ 1;
  const cases: readonly (readonly [string, RegisterFileAsked, string])[] = [
    ["one of several files", asked(zipOf(two)), "not_in_archive"],
    ["another name", asked(zip, { inside: "c.csv" }), "not_in_archive"],
    ["a name in no archive", asked(csv, { inside: "a.csv" }), "not_in_archive"],
    ["a locked file", asked(zipOf(packed, { isLocked: true })), "file_locked"],
    ["one name twice", asked(zipOf([...packed, ...packed]), { inside: "a.csv" }), "file_damaged"],
    ["a list that says otherwise", asked(zipOf(packed, { listsOther: true })), "file_damaged"],
    ["a ZIP cut short", asked(zip.subarray(0, -5)), "file_damaged"],
    ["something after a ZIP's end", asked(Buffer.concat([zip, bytesOf("x")])), "file_damaged"],
    ["a gzip whose number differs", asked(damaged), "file_damaged"],
    ["an archive of another kind", asked(Buffer.from("7z\u00bc\u00af\u0027\u001c", "latin1")), "file_damaged"],
    ["JSON cut short", asked('[{"a":1},{"a":2}'), "file_damaged"],
    ["JSON cut short before a row", asked('{"rows":[{"a":'), "file_damaged"],
    ["nothing", asked(""), "no_rows"],
    ["a page", asked("<!doctype html><p>We are down</p>"), "no_rows"],
    ["a page without its first line", asked("<head><title>503</title></head><body>down</body>"), "no_rows"],
    ["a page that begins with a remark", asked("<!-- x --><p>down, later\n</p>", { headings: ["a", "b"] }), "no_rows"],
    ["another text in marks", asked("<rows><row>1</row></rows>\n"), "no_rows"],
    ["a message", asked("Service unavailable\n"), "no_rows"],
    ["a PDF", asked("%PDF-1.7\n1 0 obj\nendobj\n"), "no_rows"],
    ["a picture", asked(Buffer.from("89504e470d0a1a0a0000000d49484452", "hex")), "no_rows"],
    ["a list that is empty", asked('{"count":0,"results":[]}'), "no_rows"],
    ["a list of other rows", asked('[{"error":"down"}]', { headings: ["a", "b"] }), "no_rows"],
  ];
  for (const [name, file, code] of cases) assert.deepEqual(await read(file, 1), { code }, name);
});

// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
test("a file whose rows begin too far on is told by that bound, and not as one of no rows", async () => {
  const text = `{"about":[${'"words",'.repeat(2_200_000)}1],"rows":[{"a":1}]}`;
  const came = await read(asked(text, { piece: 1_000_000 }));
  assert.deepEqual(came, { code: "beginning_too_long", bound: 16_777_216, size: text.length });
});

// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
test("a row over the bound is told as that, and the row after it is read", async () => {
  const long = "x".repeat(RECORD_CHARS_MAX);
  for (const file of [`a,b\n1,${long}\n2,y\n`, `[{"a":1,"b":"${long}"},{"a":"2","b":"y"}]`]) {
    const rows = await rowsOf(asked(file, { headings: file.startsWith("[") ? ["a", "b"] : null, piece: 1_000_000 }));
    assert.deepEqual(rows, ["row_too_long", ["2", "y"]]);
  }
});

test("a place is no longer than it may be, however long the headings or the name, and one that wasn't given is a defect", async () => {
  const names = Array.from({ length: 2000 }, (_, at) => `${at}${"n".repeat(100)}`);
  const text = `${names}\n${names.map((_, at) => at)}\n${names.map((_, at) => at + 1)}\n`;
  const file = asked(gzipSync(text), { piece: 1000 });
  const first = await readStretch(file, null, 1);
  assert.ok(first.ok && first.value.next !== null);
  assert.ok(first.value.next.length <= READ_FROM_MAX);
  const second = await readStretch(file, first.value.next, 1_000_000);
  assert.ok(second.ok);
  assert.deepEqual(second.value.told, first.value.told);
  assert.deepEqual([...first.value.rows, ...second.value.rows].length, 2);
  const name = "\u0001".repeat(65_000);
  const named = asked(zipOf([{ name, bytes: bytesOf(many) }]), { piece: 1000 });
  const cut = await readStretch(named, null, 1);
  assert.ok(cut.ok && cut.value.next !== null && cut.value.next.length <= READ_FROM_MAX);
  const rest = await readStretch(named, cut.value.next, 1_000_000);
  assert.ok(rest.ok && rest.value.next === null && rest.value.told.inside === name);
  await assert.rejects(readStretch(file, first.value.next.replace("1", "2") as ReadFrom, 1), TypeError);
});

test("a line written is read back as the same cells", async () => {
  const written = [
    ["a", "b"],
    ['x"y', "1,2"],
    ["", ""],
    ["two\r\nlines", '"'],
    [" z ", "\ufeff"],
  ];
  assert.deepEqual(await rowsOf(asked(["Id,Name\n", ...written.map(writeLine)].join(""))), written);
  const alone = [[""], ["  "], ["a\n"]];
  assert.deepEqual(await rowsOf(asked(["Id\n", ...alone.map(writeLine)].join(""))), alone);
});
