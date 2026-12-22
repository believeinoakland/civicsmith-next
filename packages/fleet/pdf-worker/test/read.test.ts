// A file larger than is held at once, read against the same file read whole, and what of it is held meanwhile. The most
// held is a figure the caller gives, so small files stand for large ones.

import assert from "node:assert/strict";
import { test } from "node:test";
import { setFlagsFromString } from "node:v8";
import { runInNewContext } from "node:vm";
import { type Range, readLargePages, readPages } from "../src/read.ts";
import { linesOf, pdfOf, revisedPdf, textPdf } from "./workers/pdf.ts";

const all: Range = { from: 0, count: null };

const sourceOf = (file: Uint8Array, read: (bytes: Uint8Array) => void = () => undefined) => ({
  size: file.length,
  failure: null,
  readRange: async (offset: number, length: number) => {
    const bytes = file.slice(offset, offset + length);
    read(bytes);
    return bytes;
  },
  release: () => undefined,
});

const readWhole = (file: Uint8Array) =>
  readPages(async (room) => {
    const bytes = new Uint8Array(file.length + room);
    bytes.set(file);
    return { bytes, kept: file.length };
  }, all);

const joined = (...parts: readonly Uint8Array[]): Uint8Array => new Uint8Array(Buffer.concat(parts));

// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a large file gives the text its last revision holds wherever its index stands, as the file read whole does", async () => {
  // The picture is left out, and so what follows it stands elsewhere than the file's index says.
  const picture = { dict: "/Type /XObject /Subtype /Image /Width 100 /Height 200", data: new Uint8Array(20_000) };
  const first = textPdf([linesOf(0), linesOf(1)], { others: [picture] });
  const revised = revisedPdf(first, 4, "(revised) Tj", null);
  const brokenOff = revisedPdf(first, 4, "(revised) Tj", 17);
  const before = Buffer.from("junkjunk\n");
  const after = new Uint8Array(3000);
  for (const [name, file] of Object.entries({
    "as it is": revised,
    "bytes before its signature": joined(before, revised),
    "bytes after its end": joined(revised, after),
    "bytes before and after": joined(before, revised, after),
    "an earlier index that is not there": brokenOff,
  })) {
    const whole = await readWhole(file);
    assert.ok(typeof whole !== "string", name);
    assert.deepEqual(
      whole.pages.map((page) => page.text),
      ["revised", linesOf(1).join("\n")],
      name,
    );
    assert.deepEqual(await readLargePages(sourceOf(file), file.length + 10_000, all), whole, name);
  }
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a page read alone is let go before the next is made", async () => {
  const mebibyte = 1024 * 1024;
  const shared = 32 * mebibyte;
  const page = (contents: number): string =>
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> /Properties << /S 10 0 R >> >> /Contents ${contents} 0 R >>`;
  const file = pdfOf([
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [4 0 R 5 0 R 6 0 R] /Count 3 >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    page(7),
    page(8),
    page(9),
    ...["a", "b", "c"].map((text) => Buffer.from(`BT /F1 10 Tf 72 700 Td (${text}) Tj ET`)),
    new Uint8Array(shared),
  ]);
  setFlagsFromString("--expose-gc");
  const collect = runInNewContext("gc") as () => void;
  const held = (): number => {
    collect();
    return process.memoryUsage().arrayBuffers;
  };
  const before = held();
  let most = 0;
  const source = sourceOf(file, () => {
    most = Math.max(most, held() - before);
  });
  const read = await readLargePages(source, mebibyte, all);
  assert.ok(typeof read !== "string");
  assert.deepEqual(
    read.pages.map((page) => page.text),
    ["a", "b", "c"],
  );
  assert.ok(most > shared, "the page is held while it is read");
  assert.ok(most < 2 * shared, `${Math.round(most / mebibyte)} MiB are held, which two pages would be`);
});
