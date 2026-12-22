// A range's compute gives the thread back on a bounded slice when asked, counted and never timed, and answers the same.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as C from "../contract.ts";

const { openPdfRange, readPdfRange }: any = C;

import { densePdf } from "./support/pdf.ts";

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
