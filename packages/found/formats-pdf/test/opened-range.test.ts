// A document opened once and read by ranges: each range answers what one read of that range answers, its open yields
// when asked, and the answers do not depend on the yielding.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { OpenOptions, PageRange } from "../contract.ts";
import { hostile, openPdfRange, readPdf, readPdfRange } from "./support/contract.ts";
import { bytesOf, densePdf, indexed } from "./support/pdf.ts";

/* A document of 13 pages the way a modern producer writes one: a cross-reference stream, the catalog, the page tree, the
 * fonts and the page dictionaries packed into TWO object streams (pages 0-5 in the first, 6-12 in the second, so a range of
 * pages 4-8 reads from both), each page's content a stream of its own. Page 3 uses a font with no widths, page 8 shows a
 * code its font does not map, page 10 paints a full-page image under a folio (the image markers), page 12 shows
 * nothing. */
const TOUNI =
  "/CIDInit /ProcSet findresource begin 1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange <20> <7E> <0020> endbfrange end";
function openedDoc() {
  const N = 13;
  const objs: any = {
    1: "<< /Type /Catalog /Pages 2 0 R >>",
    10: `<< /Type /Font /Subtype /TrueType /BaseFont /Plain /FirstChar 32 /Widths [${Array(95).fill(500).join(" ")}] /ToUnicode 11 0 R >>`,
    11: { data: TOUNI },
    12: "<< /Type /Font /Subtype /TrueType /BaseFont /NoWidths /ToUnicode 11 0 R >>",
    13: {
      dict: "/Type /XObject /Subtype /Image /Width 1 /Height 1 /ColorSpace /DeviceGray /BitsPerComponent 8",
      data: "\xff",
    },
  };
  const kids = [],
    first = [1, 2, 10, 12],
    second: any = [];
  for (let i = 0; i < N; i++) {
    const pn = 100 + 2 * i,
      cn = pn + 1;
    kids.push(`${pn} 0 R`);
    const res = i === 10 ? "/Font << /F1 10 0 R >> /XObject << /Im0 13 0 R >>" : "/Font << /F1 10 0 R /F2 12 0 R >>";
    objs[pn] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Resources << ${res} >> /Contents ${cn} 0 R >>`;
    const text =
      i === 3
        ? "BT /F2 12 Tf 10 700 Td (page number 4 text no widths) Tj ET"
        : i === 8
          ? "BT /F1 12 Tf 10 700 Td (page number 9 \\200 text) Tj ET"
          : i === 10
            ? "q 600 0 0 800 0 0 cm /Im0 Do Q BT /F1 12 Tf 10 20 Td (11) Tj ET"
            : i === 12
              ? ""
              : `BT /F1 12 Tf 10 700 Td (page number ${i + 1} text) Tj 0 -14 Td (second line of page ${i + 1}) Tj ET`;
    objs[cn] = { data: text };
    (i < 6 ? first : second).push(pn);
  }
  objs[2] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${N} >>`;
  return indexed(objs, { xref: "stream", packed: [first, second], objStmNum: 900 });
}
const OBJSTMS = 2;

/* the arguments a caller may pass, and the ones around them */
const FROMS = [0, 1, 3, 4, 5, 6, 8, 10, 11, 12, 13, 14, 100];
const COUNTS = [undefined, 0, 1, 2, 3, 5, 9, 13, 100];

test("every range of every size answers what readPdfRange answers for the same arguments, an object stream's edge and the last page included", async () => {
  const bytes = openedDoc();
  const perPage = bytes.length / 13;
  const opened = await openPdfRange(bytes);
  assert.equal(opened.pages, 13);
  const whole = await readPdf(bytes);
  assert.equal(whole.pages, 13);
  let checked = 0;
  for (const maxBytes of [undefined, perPage * 2.5, 1]) {
    for (const from of FROMS) {
      for (const count of COUNTS) {
        const args = hostile<PageRange>({ from, count, maxBytes });
        const want = await readPdfRange(bytes, args);
        const got = await opened.range(args);
        assert.equal(JSON.stringify(got), JSON.stringify(want), `range ${JSON.stringify(args)}`);
        checked++;
      }
    }
  }
  assert.equal(checked, 3 * FROMS.length * COUNTS.length);
  /* the answers cover the markers the pages carry: the font with no widths, the unmapped code, the image over the folio */
  const marked = (await opened.range({ from: 0, count: 13 })).text.undetermined.map((m: any) => m.reason);
  for (const reason of ["unmapped-code", "image-content-unread", "image-unread"])
    assert.ok(marked.includes(reason), reason);
  /* ranges in any order, and the same range again, answer the same: nothing a call reads is left to the next */
  const order = [
    [8, 5],
    [0, 13],
    [12, 1],
    [4, 9],
    [8, 5],
    [0, 1],
    [10, 3],
  ];
  for (const [from, count] of order) {
    assert.deepEqual(
      await opened.range({ from, count }),
      await readPdfRange(bytes, hostile<PageRange>({ from, count })),
      `${from}+${count} after the others`,
    );
  }
  /* a call with no argument, and with none of the keys, is the call readPdfRange makes */
  assert.deepEqual(await opened.range(), await readPdfRange(bytes, hostile<PageRange>(undefined)));
  assert.deepEqual(await opened.range({}), await readPdfRange(bytes, {}));
  /* the union of the pieces is the whole reading's pages, each once */
  const seen = [];
  for (let from = 0; from < 13; from += 4) seen.push(...(await opened.range({ from, count: 4 })).text.pages);
  assert.deepEqual(seen, whole.text.pages);
});

test("what is not a PDF is refused as readPdfRange refuses it, and an encrypted file and a file with no pages answer as it answers them", async () => {
  for (const bad of ["x", null, undefined, 7, {}, new TextEncoder().encode("hello"), new Uint8Array(0)]) {
    assert.deepEqual(await openPdfRange(bad), await readPdfRange(bad, { from: 0, count: 1 }), String(bad));
    assert.equal((await openPdfRange(bad)).ok, false);
    assert.equal("range" in (await openPdfRange(bad)), false, "a refusal has no range");
  }
  const enc = densePdf({ pages: 5, encrypted: true });
  const e = await openPdfRange(enc);
  assert.equal(e.ok, true);
  for (const args of [
    { from: 0, count: 5 },
    { from: 2, count: 1 },
    { from: 5, count: 1 },
    { from: 0, count: 0 },
  ]) {
    assert.deepEqual(await e.range(args), await readPdfRange(enc, args), `encrypted ${JSON.stringify(args)}`);
  }
  assert.deepEqual(
    (await e.range({ from: 0, count: 5 })).text.undetermined.map((m: any) => m.reason),
    ["encrypted"],
  );
  const none = bytesOf("%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n");
  const n = await openPdfRange(none);
  assert.equal(n.pages, 0);
  assert.deepEqual(await n.range({ from: 0, count: 3 }), await readPdfRange(none, { from: 0, count: 3 }));
});

const later = () => new Promise((r) => setImmediate(r));
/** A `yieldNow` that counts its calls and takes the longest stretch between the open's start, its yields and its end. */
function stretches() {
  let last = 0,
    longest: any = 0,
    calls = 0;
  const lap = () => {
    const t = performance.now();
    longest = Math.max(longest, t - last);
    last = t;
  };
  return {
    yieldNow: async () => {
      calls++;
      lap();
      await later();
      last = performance.now();
    },
    mark: () => {
      last = performance.now();
    },
    end: lap,
    get calls() {
      return calls;
    },
    get longest() {
      return longest;
    },
  };
}

test("the opening awaits yieldNow between its phases, and within them while the file's work grows", async () => {
  const bytes = openedDoc();
  const small = stretches();
  small.mark();
  const o = await openPdfRange(bytes, { yieldNow: small.yieldNow });
  assert.equal(o.ok, true);
  assert.ok(small.calls >= 3, `${small.calls} calls over a 13-page file: one after each of the three phases`);
  /* more work, more yields: a file of many objects yields inside the scan */
  const big = densePdf({ pages: 2500, linesPerPage: 1 });
  let n = 0;
  await openPdfRange(big, {
    yieldNow: async () => {
      n++;
    },
  });
  assert.ok(n > small.calls, `${n} calls for 2,500 pages, ${small.calls} for 13`);
  /* without a function: no call, the same opened document */
  for (const none of [undefined, null, 5, "yes", {}]) {
    const w = await openPdfRange(bytes, none === undefined ? undefined : hostile<OpenOptions>({ yieldNow: none }));
    assert.equal(
      JSON.stringify(await w.range({ from: 0, count: 13 })),
      JSON.stringify(await readPdfRange(bytes, { from: 0, count: 13 })),
    );
  }
});

test("every range of an opened document answers the same with yieldNow as without, whatever yieldNow does", async () => {
  const bytes = openedDoc();
  const plain = await openPdfRange(bytes);
  const variants = {
    "a timer turn": async () => later(),
    "a plain function": () => {},
    "one that throws": () => {
      throw new Error("no");
    },
    "one that rejects": () => Promise.reject(new Error("no")),
  };
  for (const [name, yieldNow] of Object.entries(variants)) {
    const y = await openPdfRange(bytes, { yieldNow });
    assert.equal(y.pages, plain.pages, name);
    for (const maxBytes of [undefined, (bytes.length / 13) * 2.5]) {
      for (const from of FROMS)
        for (const count of COUNTS) {
          const args = hostile<PageRange>({ from, count, maxBytes });
          assert.equal(
            JSON.stringify(await y.range(args)),
            JSON.stringify(await plain.range(args)),
            `${name} ${JSON.stringify(args)}`,
          );
        }
    }
  }
  /* a file of many pages (the page tree walked in slices) and a file with no pages */
  const big = densePdf({ pages: 700, linesPerPage: 2 });
  const a = await openPdfRange(big),
    b = await openPdfRange(big, { yieldNow: async () => later() });
  assert.equal(b.pages, 700);
  for (const args of [
    { from: 0, count: 50 },
    { from: 333, count: 100 },
    { from: 650, count: 100 },
  ]) {
    assert.equal(JSON.stringify(await b.range(args)), JSON.stringify(await a.range(args)));
  }
  const none = bytesOf("%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n");
  assert.deepEqual(
    await (await openPdfRange(none, { yieldNow: later })).range({ from: 0, count: 3 }),
    await (await openPdfRange(none)).range({ from: 0, count: 3 }),
  );
  /* a refusal is the refusal */
  assert.deepEqual(await openPdfRange("x", { yieldNow: later }), await openPdfRange("x"));
});

const STRETCH_BAR_MS = 60;
