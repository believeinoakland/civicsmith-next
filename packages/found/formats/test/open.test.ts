import assert from "node:assert/strict";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { scanPart } from "../src/office/parts.ts";
import { openerOf } from "../src/open.ts";
import type { CompoundReader, OfficeReader, TextFile, TextReader } from "../src/reader.ts";
import { paraPlace } from "../src/units.ts";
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
    [cat([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1], noise(600)), "xlsx", "legacy-office"],
    [enc("%PDF-1.7\n%%EOF\n"), "docx", "pdf"],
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

// ---- the document opened, whatever its reader ----

const structure = async (): Promise<C.DocumentStructure> => assert.fail();
const line = (seq: number, text: string): C.Unit => ({
  seq,
  kind: "body",
  place: paraPlace(seq),
  text,
  lead: "",
  words: 1,
  hidden: false,
  level: null,
  cell: null,
  anchor: null,
  lineRows: null,
});

/** A text's reader that gives one unit a piece, `last` in number, and keeps what it was given. */
function textReader(last: number): { readonly read: TextReader; readonly files: TextFile[] } {
  const files: TextFile[] = [];
  const read: TextReader = async (file) => {
    files.push(file);
    await file.breathe();
    return {
      ok: true,
      head: { title: "A title", dialect: null, encoding: null, head: "words" },
      units: async (state) => {
        const at = state === null ? 0 : (state as number);
        const next = at + 1 < last ? at + 1 : null;
        return { ok: true, units: [line(at, `u${at}`)], next, through: at, total: last, unread: [], totals: null };
      },
      structure,
    };
  };
  return { read, files };
}
const officeReader = async (file: { breathe(): Promise<void> }): ReturnType<OfficeReader> => ({
  ok: true,
  title: "A deck",
  sections: [0, 1].map((k) => ({
    bytes: 10,
    read: async () => {
      await file.breathe();
      return { ok: true, elements: [{ kind: "body", place: paraPlace(k), text: `s${k}` }], unread: [] } as const;
    },
  })),
  unread: [],
  structure,
});
const compound: CompoundReader = async () => assert.fail();
const allOf = <T>(o: T) => ({
  docx: o,
  odt: o,
  pptx: o,
  odp: o,
  xlsx: o,
  ods: o,
  doc: { compound },
  xls: { compound },
});
const opener = (text: TextReader) => {
  const t = { text };
  return openerOf({
    ...allOf({ office: officeReader }),
    ...{ delimited: t, html: t, text: t, json: t, xml: t },
  });
};

/** Opens a document that must open. */
async function opened(answer: Promise<C.OpenedDocument | C.DocumentRefusal>): Promise<C.OpenedDocument> {
  const doc = await answer;
  assert.ok(doc.ok);
  return doc;
}
/** The first piece's cursor. */
async function firstCursor(doc: C.OpenedDocument): Promise<C.UnitsCursor> {
  const piece = await doc.units(null, { units: 1 });
  assert.ok(piece.ok && piece.next !== null);
  return piece.next;
}
const texts = (piece: C.UnitsPiece | C.DocumentRefusal): string[] => (piece.ok ? piece.units.map((u) => u.text) : []);

test("a document's cursor goes on in the same file opened again, and in no other file, format or charset", async () => {
  const differs = refusal("cursor-differs");
  const open = opener(textReader(3).read);
  const bytes = enc("Some words, on a line.\nAnd some more.\n");
  const cursor = await firstCursor(await opened(open(bytes, "text")));
  assert.deepEqual(texts(await (await opened(open(served(bytes), "text"))).units(cursor)), ["u1"]);
  const others: [string, Uint8Array, C.DocumentFormat, C.DocumentOptions][] = [
    ["another charset", bytes, "text", { charset: "windows-1252" }],
    ["another format", bytes, "json", {}],
    ["another size", enc("Some words, on a line.\nAnd some more!!\n"), "text", {}],
    ["another text of its size", enc("Some words, on a line.\nAnd some more!\n"), "text", {}],
  ];
  for (const [what, other, format, options] of others)
    assert.deepEqual(await (await opened(open(other, format, options))).units(cursor), differs, what);
  // One text that differs from another only at its end, past what is read to tell it.
  const long = (end: string): Uint8Array => enc(`${"words ".repeat(200_000)}${end}`);
  const far = await firstCursor(await opened(open(long("a"), "text")));
  assert.deepEqual(await (await opened(open(long("b"), "text"))).units(far), differs);

  const deck = PACKAGES.docx?.() ?? bytes;
  const place = await firstCursor(await opened(open(deck, "docx")));
  assert.deepEqual(texts(await (await opened(open(served(deck), "docx"))).units(place)), ["s1"]);
  const changed = PACKAGES.docx?.([{ name: "word/more.xml", data: "<x/>" }]) ?? bytes;
  assert.deepEqual(await (await opened(open(changed, "docx"))).units(place), differs);
  assert.deepEqual(await (await opened(open(deck, "docx"))).units(cursor), differs);
});

test("a document's head is what its opening told, and a text's reader is given its first window and charset", async () => {
  const { read, files } = textReader(1);
  const open = opener(read);
  const bytes = enc("words");
  const doc = await opened(open(bytes, "json", { charset: "utf-8" }));
  assert.deepEqual(doc.head, {
    format: "json",
    variant: null,
    title: "A title",
    dialect: null,
    encoding: null,
    head: "words",
  });
  assert.deepEqual([files[0]?.format, files[0]?.charset, files[0]?.size], ["json", "utf-8", 5]);
  assert.deepEqual(files[0]?.first, bytes);
  const last = await doc.units(null);
  assert.ok(last.ok && last.next === null);
  const deck = await opened(open(PACKAGES.pptx?.() ?? bytes, "pptx"));
  assert.deepEqual([deck.head.format, deck.head.title, deck.head.head], ["pptx", "A deck", null]);
});

test("a text whose end cannot be read when its cursor is made is unreadable, and a host's yield that fails is none", async () => {
  const bytes = enc("words ".repeat(400_000));
  const source = {
    size: bytes.length,
    read: async (at: number, n: number): Promise<Uint8Array> => {
      if (at > readBounds.reading.window_bytes.standard) throw new Error("lost");
      return bytes.slice(at, at + n);
    },
  };
  let yields = 0;
  const yieldNow = async (): Promise<void> => {
    yields++;
    throw new Error("the host's own");
  };
  const open = opener(textReader(2).read);
  const doc = await opened(open(source, "text", { yieldNow }));
  assert.deepEqual(await doc.units(null), refusal("source-unreadable"));
  const deck = await opened(open(PACKAGES.docx?.() ?? bytes, "docx", { yieldNow }));
  assert.deepEqual(texts(await deck.units(null)), ["s0", "s1"]);
  assert.equal(yields, 3);
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
test("a reader that fails by a defect of its own answers so by code, and never says that the file is damaged", async () => {
  const failed = refusal("reader-failed");
  const fails = (): never => {
    throw new TypeError("a defect");
  };
  const [bytes, deck] = [enc("words"), PACKAGES.docx?.() ?? enc("")];
  const [text, office] = [
    { text: async () => fails() },
    { office: async (...given: Parameters<OfficeReader>) => ({ ...(await officeReader(...given)), structure: fails }) },
  ];
  const open = openerOf({
    ...allOf(office),
    ...{ delimited: text, html: text, text, json: text, xml: text },
  });
  assert.deepEqual(await open(bytes, "text"), failed);
  const doc = await opened(open(deck, "docx"));
  assert.deepEqual(texts(await doc.units(null)), ["s0", "s1"]);
  assert.deepEqual(await doc.structure(), failed);
  // One that throws while its part passes, which the container answers for it.
  const scans: OfficeReader = async (file) => {
    const read = async () => {
      const scan = await scanPart(file, file.mainPart, { open: fails, close() {}, text() {} });
      return scan.ok ? { ok: true as const, elements: [], unread: [] } : scan;
    };
    return { ok: true, title: null, sections: [{ bytes: 1, read }], unread: [], structure };
  };
  const scanning = openerOf({
    ...allOf({ office: scans }),
    ...{ delimited: text, html: text, text, json: text, xml: text },
  });
  assert.deepEqual(await (await opened(scanning(deck, "docx"))).units(null), failed);
});

test("a container over a limit of its directory is refused with the limit", async () => {
  const bytes = fileOf("docx").slice();
  const { standard, key } = readBounds.archive.directory;
  new DataView(bytes.buffer).setUint32(bytes.length - 10, standard + 1, true);
  for (const source of [bytes, served(bytes)])
    assert.deepEqual(await C.openDocument(source, "docx"), {
      ok: false,
      code: "over-limit",
      key,
      limit: standard,
      size: null,
    });
});
