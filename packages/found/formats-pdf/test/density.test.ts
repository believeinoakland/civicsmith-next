// The second term of the too-large refusal, for pages of more text than the page rule was measured on.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as C from "../contract.ts";

const { readPdf }: any = C;

import { densePdf, notesOf } from "./support/pdf.ts";

test("1,500 pages of 200 lines of text, 11.6 MB, are refused as final with their pages: they need 113 MB and the page rule alone said 83", {
  timeout: 600_000,
}, async () => {
  const bytes = densePdf({ pages: 1500, linesPerPage: 200 });
  assert.ok(bytes.length > 11 * 1048576 && bytes.length < 12 * 1048576, `${bytes.length}`);
  const got = await readPdf(bytes);
  assert.equal(got.ok, false, "the reading was started");
  assert.equal(got.code, "too-large-to-read");
  assert.equal(got.final, true);
  assert.equal(got.pages, 1500);
  assert.equal(got.bytes, bytes.length);
  assert.equal(got.limitMb, 100);
  assert.ok(got.needMb > 100 && got.needMb < 125, `need ${got.needMb} MB (measured 113)`);
  assert.equal(got.text, undefined);
  assert.equal(got.links, undefined);
});

test("the density term decides on the characters, not the pages: 1,000 pages of 120 lines are read, 1,500 of 200 lines are not, 3,000 of 80 are refused by the page rule as before", {
  timeout: 600_000,
}, async () => {
  const read = await readPdf(densePdf({ pages: 1000, linesPerPage: 120 }));
  assert.equal(read.ok, true, `${read.code} ${read.needMb}`);
  assert.equal(read.text.pages.length, 1000);
  const before = await readPdf(densePdf({ pages: 3000, linesPerPage: 80 }));
  assert.equal(before.ok, false);
  assert.equal(before.code, "too-large-to-read");
  assert.equal(before.textShare, 1, "decided by the page rule");
});

test("control: the sample leaves the answer as it was: notes, text and markers of a 200-page document of 120 lines", {
  timeout: 600_000,
}, async () => {
  const a = await readPdf(densePdf({ pages: 200, linesPerPage: 120 }));
  const b = await readPdf(densePdf({ pages: 60, linesPerPage: 120 }));
  for (const r of [a, b]) {
    assert.equal(r.ok, true);
    assert.deepEqual(notesOf(r), []);
    assert.equal(r.text.undetermined.length, 0);
  }
  assert.equal(a.text.pages.length, 200);
  assert.ok(a.text.pages[0].text.length > 1000);
});
