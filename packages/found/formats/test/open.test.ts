import assert from "node:assert/strict";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { cat, noise, PACKAGES, served } from "./support/files.ts";
import { enc } from "./support/zip.ts";

const FORMATS = C.formatRows.filter((r) => r.reader === "found/formats").map((r) => r.format as C.DocumentFormat);
const isOffice = (f: C.DocumentFormat): boolean => C.formatRows.some((r) => r.format === f && r.readBy === "elements");
const refusal = (code: C.DocumentCode, detail: string | null = null): C.DocumentRefusal => ({
  ok: false,
  code,
  detail,
});
const fileOf = (format: C.DocumentFormat): Uint8Array =>
  PACKAGES[format]?.() ?? enc("Some words, on a line.\nAnd some more.\n");

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("a file with no bytes is refused as empty, in every format", async () => {
  for (const format of FORMATS)
    assert.deepEqual(await C.openDocument(new Uint8Array(0), format), refusal("empty"), format);
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("a file over its format's limit is refused with its size and the limit, and nothing of it is read", async () => {
  for (const row of C.formatRows) {
    if (row.reader !== "found/formats") continue;
    const [kind, name] = row.limit;
    const bound = (readBounds[kind] as Readonly<Record<string, { standard: number; key: string }>>)[name];
    assert.ok(bound);
    const source = {
      size: bound.standard + 1,
      read: (): Uint8Array => assert.fail(`${row.format} was read`),
    };
    assert.deepEqual(await C.openDocument(source, row.format as C.DocumentFormat), {
      ok: false,
      code: "over-limit",
      key: bound.key,
      limit: bound.standard,
      size: bound.standard + 1,
    });
  }
});

test("a source that does not give its bytes is unreadable, whenever it fails", async () => {
  for (const format of FORMATS) {
    const bytes = fileOf(format);
    for (let good = 0; good < 3; good++) {
      let asked = 0;
      const source = {
        size: bytes.length,
        read: async (at: number, n: number): Promise<Uint8Array> => {
          if (asked++ >= good) throw new Error("lost");
          return bytes.slice(at, at + n);
        },
      };
      const opened = await C.openDocument(source, format);
      if (asked > good) assert.deepEqual(opened, refusal("source-unreadable"), `${format} after ${good}`);
    }
    assert.deepEqual(
      await C.openDocument({ size: -1, read: () => bytes }, format),
      refusal("source-unreadable"),
      format,
    );
  }
});

test("bytes that are not the format asked for are refused, with what they are", async () => {
  const docx = fileOf("docx");
  const cases: [Uint8Array, C.DocumentFormat, string][] = [
    [docx, "odt", "docx"],
    [docx, "text", "docx"],
    [docx, "delimited", "docx"],
    [PACKAGES.zip?.() ?? docx, "docx", "zip"],
    [enc("plain words"), "docx", "not-a-zip"],
    [docx.subarray(0, docx.length - 22), "docx", "eocd-not-found"],
    [docx.subarray(0, docx.length - 22), "text", "eocd-not-found"],
    [enc("%PDF-1.7\n%%EOF\n"), "html", "pdf"],
    [cat([0xff, 0xd8, 0xff, 0xe0], noise(40)), "text", "jpeg"],
    [enc("{\\rtf1 words}"), "text", "rtf"],
    [cat([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1], noise(600)), "xlsx", "not-a-zip"],
    [cat([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1], noise(600)), "delimited", "legacy-office"],
  ];
  for (const [bytes, format, detail] of cases) {
    assert.deepEqual(await C.openDocument(bytes, format), refusal("format-differs", detail), `${detail} as ${format}`);
    assert.deepEqual(
      await C.openDocument(served(bytes), format),
      refusal("format-differs", detail),
      `${detail} as ${format}, served by ranges`,
    );
  }
});

// Until its folder is filled, each reader is stated absent. The unit that fills one takes its formats from this list,
// and the last removes the test with the code.
const ABSENT: readonly C.DocumentFormat[] = [
  "docx",
  "odt",
  "pptx",
  "odp",
  "xlsx",
  "ods",
  "delimited",
  "html",
  "text",
  "json",
  "xml",
];

test("a format whose reader is not there is refused by code, never answered as an empty document", async () => {
  for (const format of ABSENT) {
    const bytes = fileOf(format);
    assert.deepEqual(await C.openDocument(bytes, format), refusal("reader-absent", format));
    const source = served(bytes);
    assert.deepEqual(await C.openDocument(source, format), refusal("reader-absent", format));
    if (isOffice(format)) assert.ok(source.asked.length > 0);
  }
});
