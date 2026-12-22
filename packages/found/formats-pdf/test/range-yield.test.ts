// A range's compute gives the thread back on a bounded slice when asked, counted and never timed, and answers the same.
import assert from "node:assert/strict";
import { test } from "node:test";
import { openPdfRange, readPdfRange } from "./support/contract.ts";

import { densePdf, doc } from "./support/pdf.ts";

const later = () => new Promise((r) => setImmediate(r));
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
      longest = 0;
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
const counted = () => {
  let n = 0;
  return {
    yieldNow: async () => {
      n++;
    },
    get n() {
      return n;
    },
  };
};
const json = (v: any) => JSON.stringify(v);

test("a range awaits yieldNow within its compute, more work giving more awaits, counted and never timed", async () => {
  const bytes = densePdf({ pages: 300, linesPerPage: 120 });
  const c = counted();
  const open = await openPdfRange(bytes, { yieldNow: c.yieldNow });
  const afterOpen = c.n;
  await open.range({ from: 0, count: 10 });
  const ten = c.n - afterOpen;
  const before = c.n;
  await open.range({ from: 10, count: 100 });
  const hundred = c.n - before;
  assert.ok(ten >= 1, `${ten} awaits for a range of 10 pages`);
  assert.ok(hundred >= 8, `${hundred} awaits for a range of 100 pages of 120 lines`);
  assert.ok(hundred > ten, `${hundred} awaits for 100 pages, ${ten} for 10`);
  /* one page that is a region of its own: its token walk and its glyph and word count yield inside the page */
  const heavy = densePdf({ pages: 1, linesPerPage: 30000 });
  const h = counted();
  const ho = await openPdfRange(heavy, { yieldNow: h.yieldNow });
  const hb = h.n;
  await ho.range({ from: 0, count: 1 });
  assert.ok(h.n - hb >= 20, `${h.n - hb} awaits for one page of 30,000 lines`);
  /* a page that paints and shows nothing the text walk reads: the image walk's own loop */
  const scan = densePdf({ pages: 40, scan: true });
  const s = counted();
  const so = await openPdfRange(scan, { yieldNow: s.yieldNow });
  assert.equal((await so.range({ from: 0, count: 40 })).images.length, 40);
  /* no function: no await at all */
  const none = await openPdfRange(bytes);
  assert.equal(
    json(await none.range({ from: 0, count: 100 })),
    json(await readPdfRange(bytes, { from: 0, count: 100 })),
  );
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
test("a range yields within the links of one page, the files they name and the files attached to the whole", async () => {
  const awaits = async (bytes: Uint8Array) => {
    const c = counted();
    const open = await openPdfRange(bytes, { yieldNow: c.yieldNow });
    const before = c.n;
    const r = await open.range({ from: 0 });
    const n = c.n - before;
    const plain = await openPdfRange(bytes);
    assert.equal(json(r), json(await plain.range({ from: 0 })));
    return { n, links: r.links };
  };
  const show = (lines: number, chars: number) =>
    `BT /F1 12 Tf 40 700 Td ${`0 -1 Td (${"x".repeat(chars)}) Tj `.repeat(lines)}ET`;
  const annots = (ref: number, n: number) => `/Annots [${`${ref} 0 R `.repeat(n)}]`;
  const uri = "<< /Type /Annot /Subtype /Link /Rect [30 690 200 720] /A << /S /URI /URI (https://example.org/) >> >>";

  /* links matched against the page's glyphs: 2,000 by 5,000, a sixteenth of a unit each */
  const page = (n: number) => doc([{ content: show(50, 100), extra: annots(30, n) }], { objs: { 30: uri } });
  const few = await awaits(page(1));
  const many = await awaits(page(2000));
  assert.equal(many.links.length, 2000);
  assert.ok(many.n - few.n >= 140, `${many.n} awaits for 2,000 links, ${few.n} for one`);

  /* files: 8 MB are 32 slices of 4,096 blocks, hashed once however many links name them */
  const size = 8 * 1024 * 1024;
  const file = (n: number) => ({
    30: "<< /Type /Annot /Subtype /FileAttachment /Rect [0 0 1 1] /FS 41 0 R >>",
    40: { dict: "/Type /EmbeddedFile", data: new Uint8Array(size) },
    41: "<< /Type /Filespec /F (kept.bin) /EF << /F 40 0 R >> >>",
    1: `<< /Type /Catalog /Pages 2 0 R /Names << /EmbeddedFiles << /Names [${"(a) 41 0 R ".repeat(n)}] >> >> >>`,
  });
  const named = await awaits(doc([{ content: show(1, 1), extra: annots(30, 30) }], { objs: file(0) }));
  assert.equal(named.links.length, 30);
  assert.ok(named.n >= 30 && named.n < 64, `${named.n} awaits for one file named by 30 links`);
  const attached = await awaits(doc([{ content: show(1, 1) }], { objs: file(5000) }));
  assert.equal(attached.links.length, 5000);
  assert.ok(attached.n >= 32, `${attached.n} awaits for 5,000 attached files`);

  /* a name tree of destinations, read for the one link that names one */
  const dests = Array.from({ length: 20_000 }, (_, i) => `(d${i}) [100 0 R /Fit]`).join(" ");
  const link = "<< /Type /Annot /Subtype /Link /Rect [0 0 1 1] /Dest (d19999) >>";
  const tree = await awaits(
    doc([{ content: show(1, 1), extra: annots(30, 1) }], {
      objs: { 30: link, 1: `<< /Type /Catalog /Pages 2 0 R /Names << /Dests << /Names [${dests}] >> >> >>` },
    }),
  );
  assert.equal(tree.links[0].target.page, 0);
  assert.ok(tree.n >= 4, `${tree.n} awaits for 20,000 destinations`);
});

test("every range answers the same with yieldNow as without, whatever yieldNow does", async () => {
  const docs = {
    "text pages": densePdf({ pages: 120, linesPerPage: 80 }),
    "one heavy page": densePdf({ pages: 3, linesPerPage: 9000 }),
    "scanned pages": densePdf({ pages: 30, scan: true }),
    "an encrypted file": densePdf({ pages: 5, linesPerPage: 3, encrypted: true }),
  };
  const variants = {
    "a timer turn": async () => later(),
    "a plain function": () => {},
    "one that throws": () => {
      throw new Error("no");
    },
    "one that rejects": () => Promise.reject(new Error("no")),
  };
  for (const [dname, bytes] of Object.entries(docs)) {
    const plain = await openPdfRange(bytes);
    for (const [vname, yieldNow] of Object.entries(variants)) {
      const y = await openPdfRange(bytes, { yieldNow });
      for (const args of [
        { from: 0, count: 100 },
        { from: 1, count: 2 },
        { from: 0, count: 100, maxBytes: 200_000 },
        { from: 2, count: 1 },
        { from: 500, count: 3 },
      ]) {
        assert.equal(json(await y.range(args)), json(await plain.range(args)), `${dname} ${vname} ${json(args)}`);
      }
    }
  }
});
