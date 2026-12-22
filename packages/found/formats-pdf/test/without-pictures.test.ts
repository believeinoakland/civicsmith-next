// A PDF copied without its pictures and attached files: it reads as the file does, but for what was in them, and their
// data is not read.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { PdfRangeSource } from "../contract.ts";
import { hostile, openPdf, pageSource, pdfWithoutPictures, readPdf } from "./support/contract.ts";
import { type Body, bytesOf, cat, FONT_OBJS, FONTS, indexed } from "./support/pdf.ts";

const MIB = 1024 * 1024;

function sourceOf(file: Uint8Array) {
  const source = {
    size: file.length,
    read: 0,
    readRange: async (offset: number, length: number) => {
      const got = file.slice(offset, offset + length);
      source.read += got.length;
      return got;
    },
  };
  return source;
}

// What a careless reader would take for objects, headers and the ends of streams, within a picture's data.
const MISLEADING = "\nendstream\nendobj\n100 0 obj\n<< /Type /Page /Fake true >>\nendobj\nstartxref\n5\n%%EOF\n";

const picture = (size: number, more: Partial<{ length: string; dict: string }> = {}): Body => ({
  dict: `/Type /XObject /Subtype /Image /Width ${size} /Height 1 /ColorSpace /DeviceGray /BitsPerComponent 8`,
  data: cat([bytesOf(MISLEADING), new Uint8Array(size).fill(0x6a)]),
  ...more,
});

const shown = (text: string): Body => ({ data: `q /Im Do Q BT /F1 12 Tf 40 700 Td (${text}) Tj ET` });

/** Pages that each show a line and paint a picture of `size` bytes, with an attached file. */
const objects = (pages: number, size: number): Record<number, any> => {
  const objs: Record<number, any> = {
    1: "<< /Type /Catalog /Pages 2 0 R /Names << /EmbeddedFiles << /Names [(a) 90 0 R] >> >> >>",
    2: `<< /Type /Pages /Kids [${Array.from({ length: pages }, (_, i) => `${100 + 3 * i} 0 R`).join(" ")}] /Count ${pages} >>`,
    ...FONT_OBJS,
    90: "<< /Type /Filespec /F (a) /EF << /F 91 0 R >> >>",
    91: { dict: "/Type /EmbeddedFile", data: cat([bytesOf(MISLEADING), new Uint8Array(size)]) },
  };
  for (let i = 0; i < pages; i++) {
    objs[100 + 3 * i] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Resources << ${FONTS} /XObject << /Im ${102 + 3 * i} 0 R >> >> /Contents ${101 + 3 * i} 0 R >>`;
    objs[101 + 3 * i] = shown(`page ${i}`);
    objs[102 + 3 * i] = picture(size);
  }
  return objs;
};
const packedOf = (pages: number): number[] => [
  1,
  2,
  10,
  12,
  90,
  ...Array.from({ length: pages }, (_, i) => 100 + 3 * i),
];

const textsOf = (reading: any): string[] => reading.text.pages.map((page: any) => page.text);

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("the copy reads as the file does, whatever its index is written as, and its pictures keep their place", async () => {
  for (const kind of [{}, { xref: "stream" }, { xref: "stream", packed: packedOf(5) }]) {
    const file = indexed(objects(5, 50_000), kind);
    const got = await pdfWithoutPictures(sourceOf(file), { maxBytes: 100_000 });
    assert.equal(got.ok, true);
    assert.equal(got.bytes.length, 100_000);
    assert.ok(got.kept < 12_000, `${got.kept} bytes are kept of ${file.length}`);
    const [whole, copy] = [await readPdf(file), await readPdf(got.bytes)];
    assert.deepEqual(copy.text, whole.text);
    assert.deepEqual(copy.images, whole.images);
    assert.deepEqual(copy.pageBoxes, whole.pageBoxes);
    // The chain is followed, not replaced by a scan.
    assert.deepEqual(copy.notes, []);
    const doc = await openPdf(got.bytes);
    assert.equal(doc.streamRawBytes(doc.resolve({ t: "ref", n: 102, g: 0 })).length, 0);
  }
});

test("an object a later revision replaced is not read again, and one it put in an object stream is", async () => {
  const first = indexed(objects(3, 30_000), {});
  // Page 0 moves into an object stream, which a scan would take for older than the page's own first definition.
  const revised = indexed(
    { 100: objects(1, 1)[100].replace("101 0 R", "201 0 R"), 201: shown("revised") },
    { prev: first, xref: "stream", packed: [100] },
  );
  const got = await pdfWithoutPictures(sourceOf(revised), { maxBytes: 100_000 });
  const reading = await readPdf(got.bytes);
  assert.deepEqual(reading.notes, []);
  assert.deepEqual(textsOf(reading), ["revised", "page 1", "page 2"]);
  // The closing index is found however much follows it.
  const padded = cat([revised, new Uint8Array(3000)]);
  const copy = await pdfWithoutPictures(sourceOf(padded), { maxBytes: 100_000 });
  assert.deepEqual(textsOf(await readPdf(copy.bytes)), ["revised", "page 1", "page 2"]);
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("the data left out is not read, and no read is long", async () => {
  const file = indexed(objects(3, 12 * MIB), {});
  const source = sourceOf(file);
  let longest = 0;
  const got = await pdfWithoutPictures(
    {
      size: source.size,
      readRange: (offset, length) => {
        longest = Math.max(longest, length);
        return source.readRange(offset, length);
      },
    },
    { maxBytes: MIB },
  );
  assert.deepEqual(textsOf(await readPdf(got.bytes)), ["page 0", "page 1", "page 2"]);
  assert.ok(source.read < 26 * MIB, `${source.read} bytes were read of ${file.length}`);
  assert.ok(longest <= MIB);
});

test("a picture whose length is wrong, or stated elsewhere, ends where its stream does", async () => {
  const data = new Uint8Array(6 * MIB).fill(0x6a);
  for (const length of ["7", "99999999", "300 0 R", "-1"]) {
    const objs = objects(2, 10);
    const file = cat([
      bytesOf("%PDF-1.7\n"),
      ...Object.entries(objs).flatMap(([n, body]) => {
        const b = Number(n) === 102 ? { ...(picture(1) as object), data } : body;
        if (typeof b === "string") return [bytesOf(`${n} 0 obj\n${b}\nendobj\n`)];
        const stated = Number(n) === 102 ? length : b.data.length;
        return [
          bytesOf(`${n} 0 obj\n<< ${b.dict ?? ""} /Length ${stated} >>\nstream\n`),
          bytesOf(b.data),
          bytesOf("\nendstream\nendobj\n"),
        ];
      }),
      bytesOf(`300 0 obj\n${data.length}\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n`),
    ]);
    const got = await pdfWithoutPictures(sourceOf(file), { maxBytes: 100_000 });
    assert.equal(got.ok, true, length);
    assert.ok(got.kept < 10_000, `${got.kept} bytes are kept with ${length}`);
    assert.deepEqual(textsOf(await readPdf(got.bytes)), ["page 0", "page 1"], length);
  }
});

test("a picture whose length another object states, in the open or in an object stream, is not read", async () => {
  const objs = objects(2, 6 * MIB);
  for (const n of [102, 105, 91]) objs[n] = { ...objs[n], length: `${n + 200} 0 R` };
  for (const n of [102, 105, 91]) objs[n + 200] = String(objs[n].data.length);
  for (const kind of [{}, { xref: "stream", packed: [1, 302, 305, 291] }]) {
    const file = indexed(objs, kind);
    const source = sourceOf(file);
    const got = await pdfWithoutPictures(source, { maxBytes: 100_000 });
    assert.equal(got.ok, true, JSON.stringify(got));
    assert.ok(got.kept < 10_000, `${got.kept} bytes are kept`);
    // Each picture is passed over from what is held of the file as it is found: less than six megabytes.
    assert.ok(source.read < file.length, `${source.read} bytes were read of ${file.length}`);
    assert.deepEqual(textsOf(await readPdf(got.bytes)), ["page 0", "page 1"]);
  }
});

test("text longer than the window is copied whole, and only what is not a picture's counts", async () => {
  const objs = objects(2, 7 * MIB);
  objs[101] = {
    data: `${"% a comment that shows nothing 1 0 obj\n".repeat(200_000)}BT /F1 12 Tf 40 700 Td (long) Tj ET`,
  };
  const file = indexed(objs, {});
  const got = await pdfWithoutPictures(sourceOf(file), { maxBytes: 9 * MIB });
  assert.equal(got.ok, true);
  assert.deepEqual(textsOf(await readPdf(got.bytes)), ["long", "page 1"]);
  assert.deepEqual(await pdfWithoutPictures(sourceOf(file), { maxBytes: 7 * MIB }), { ok: false, why: "over-bound" });
});

test("a file cut short is copied as far as it goes, with the bytes that are its own told", async () => {
  const file = indexed(objects(4, 40_000), {});
  const cut = file.slice(0, Math.floor(file.length * 0.7));
  const got = await pdfWithoutPictures(sourceOf(cut), { maxBytes: 50_000, room: 500 });
  assert.equal(got.bytes.length, 50_500);
  assert.ok(got.bytes.subarray(got.kept, 50_000).every((byte: number) => byte === 0x20));
  const [a, b] = [await readPdf(cut), await readPdf(got.bytes.subarray(0, got.kept))];
  assert.deepEqual([b.pages, b.text.document], [a.pages, a.text.document]);
});

test("a source that is none, fails, or gives no PDF, is said, never thrown", async () => {
  const file = indexed(objects(1, 10), {});
  const why = async (source: unknown, maxBytes = 50_000): Promise<unknown> =>
    (await pdfWithoutPictures(hostile<PdfRangeSource>(source), { maxBytes })).why;
  assert.equal(await why({ size: 0, readRange: async () => file }), "no-source");
  assert.equal(await why(sourceOf(file), -1), "no-source");
  for (const readRange of [
    () => Promise.reject(new Error("store down")),
    async () => "text",
    async () => new Uint8Array(3),
  ])
    assert.equal(await why({ size: file.length, readRange }), "range-unreadable");
  assert.equal(await why(sourceOf(bytesOf("not a pdf"))), "not-a-pdf");
  assert.equal(await why(null), "unreadable");
});

test("a page cut without its pictures has its text and their places, and does not read them", async () => {
  const file = indexed(objects(2, 3 * MIB), {});
  const source = sourceOf(file);
  const got = await pageSource(source, 1, { withoutPictures: true });
  assert.equal(got.ok, true);
  assert.ok(source.read < 100_000, `${source.read} bytes were read`);
  const reading = await readPdf(got.bytes);
  assert.deepEqual(textsOf(reading), ["page 1"]);
  assert.equal(reading.images.length, 1);
  assert.ok((await pageSource(sourceOf(file), 1)).bytes.length > 3 * MIB);
});
