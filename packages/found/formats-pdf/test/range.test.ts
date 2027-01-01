// Reading by ranges of pages: the union of ranges is the whole reading's pages, and maxBytes bounds the pages built.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import type { PageRange } from "../contract.ts";
import { hostile, readPdf, readPdfRange } from "./support/contract.ts";

import { doc } from "./support/pdf.ts";

const pagesDigest = (pages: any) => {
  const h = createHash("sha256");
  for (const p of pages) h.update(JSON.stringify([p.page, p.text, p.undetermined]));
  return h.digest("hex");
};

/* a small document of 7 text pages, for the shape rules */
/* each page of `small()` has this many decoded content bytes: `maxBytes` is judged against a page's own decoded size */
const PAGE_BYTES = "BT /F1 12 Tf 10 700 Td (page number 1 text) Tj ET".length;
const small = () =>
  doc(Array.from({ length: 7 }, (_, i) => ({ content: `BT /F1 12 Tf 10 700 Td (page number ${i + 1} text) Tj ET` })));

test("a range answers the pages' text as the whole reading answers them, and the union of ranges is the whole, each page once", async () => {
  const bytes = small();
  const whole = await readPdf(bytes);
  assert.equal(whole.pages, 7);
  for (const n of [1, 2, 3, 7, 10]) {
    const seen = [];
    for (let from = 0; from < 7; from += n) {
      const r = await readPdfRange(bytes, { from, count: n });
      assert.equal(r.ok, true);
      assert.equal(r.pages, 7);
      assert.equal(r.from, from);
      assert.equal(r.count, Math.min(n, 7 - from));
      assert.deepEqual(r.text.pages, whole.text.pages.slice(from, from + n));
      assert.equal(
        r.text.counts.chars,
        r.text.pages
          .filter((p: any) => p.text.length)
          .map((p: any) => p.text)
          .join("\n").length,
      );
      seen.push(...r.text.pages);
    }
    assert.deepEqual(seen, whole.text.pages, `ranges of ${n}`);
    assert.ok(seen.every((p, i) => p.page === i));
  }
});

test("a range past the end answers no pages with the document's total; a range is clamped; what is not a PDF answers as the whole reading does", async () => {
  const bytes = small();
  const { notes } = await readPdf(bytes); /* a range carries the document's notes */
  for (const from of [7, 8, 1000]) {
    const r = await readPdfRange(bytes, { from, count: 5 });
    assert.deepEqual(
      [r.ok, r.pages, r.from, r.count, r.text, r.notes, r.images, r.textGlyphs, r.wordsTotal],
      [
        true,
        7,
        from,
        0,
        { pages: [], undetermined: [], counts: { chars: 0, undetermined: 0 }, lines: [] },
        notes,
        [],
        0,
        0,
      ],
    );
  }
  const tail = await readPdfRange(bytes, { from: 5, count: 100 });
  assert.equal(tail.count, 2);
  assert.equal((await readPdfRange(bytes, { from: 3, count: 0 })).count, 0);
  const notPdf = new TextEncoder().encode("hello");
  assert.deepEqual(await readPdfRange(notPdf, { from: 0, count: 1 }), await readPdf(notPdf));
  assert.deepEqual(await readPdfRange("x", { from: 0, count: 1 }), await readPdf("x"));
});

test("maxBytes shrinks a range to the pages whose own decoded size fits it, never widens it, floors it at one page, and without maxBytes the call is today's", async () => {
  const bytes = small();
  const perPage = PAGE_BYTES;
  const none = await readPdfRange(bytes, { from: 0, count: 7 });
  assert.equal(none.count, 7);
  /* absent, or not a finite number above 0: the call equals the call without it, byte for byte */
  for (const maxBytes of [undefined, null, 0, -5, NaN, Infinity, "1200"]) {
    assert.deepEqual(
      await readPdfRange(bytes, hostile<PageRange>({ from: 0, count: 7, maxBytes })),
      none,
      `maxBytes ${String(maxBytes)}`,
    );
  }
  /* the bound shrinks: 3.5 pages of bytes build 3 pages, which are the first 3 of the unbounded answer */
  const three = await readPdfRange(bytes, { from: 0, count: 7, maxBytes: perPage * 3.5 });
  assert.equal(three.count, 3);
  assert.equal(three.pages, 7);
  assert.deepEqual(three.text.pages, none.text.pages.slice(0, 3));
  assert.deepEqual(Object.keys(three), Object.keys(none), "the answer's shape is unchanged");
  assert.deepEqual(Object.keys(three.text), Object.keys(none.text));
  /* the floor: a bound under one page's bytes still builds one page, so a cursor always moves */
  for (const maxBytes of [1, perPage / 2, perPage * 0.99]) {
    const one = await readPdfRange(bytes, { from: 4, count: 7, maxBytes });
    assert.equal(one.count, 1);
    assert.deepEqual(one.text.pages, none.text.pages.slice(4, 5));
  }
  /* never wider than asked: a bound of the whole file, or far more, leaves a smaller ask as it was */
  for (const maxBytes of [perPage * 5.5, bytes.length, bytes.length * 1000]) {
    assert.equal((await readPdfRange(bytes, { from: 0, count: 2, maxBytes })).count, 2);
  }
  assert.equal((await readPdfRange(bytes, { from: 0, count: 7, maxBytes: perPage * 5.5 })).count, 5);
  assert.equal(
    (await readPdfRange(bytes, { from: 5, count: 100, maxBytes: bytes.length * 1000 })).count,
    2,
    "still clamped to the pages left",
  );
  /* a range with no count is the rest of the document, and the bound applies to it too */
  assert.equal((await readPdfRange(bytes, { from: 1, maxBytes: perPage * 2.5 })).count, 2);
  /* a from at or past the end builds no page, the floor of one does not invent one */
  assert.equal((await readPdfRange(bytes, { from: 7, count: 5, maxBytes: 1 })).count, 0);
  assert.equal((await readPdfRange(bytes, { from: 3, count: 0, maxBytes: 1 })).count, 0);
  /* the union of bounded ranges, advancing by the pages built, is the whole reading's pages, each once */
  const whole = await readPdf(bytes);
  const seen = [];
  for (let from = 0; from < 7; ) {
    const r = await readPdfRange(bytes, { from, count: 7, maxBytes: perPage * 2.5 });
    assert.ok(r.count >= 1 && r.count <= 2);
    seen.push(...r.text.pages);
    from += r.count;
  }
  assert.deepEqual(seen, whole.text.pages);
});
