// A whole reading refused before its text when it would not fit a reader's memory, with its figures, and the files the
// rule must still read: scanned pages, an encrypted document, a large file of ordinary pages.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readPdf } from "./support/contract.ts";
import { densePdf } from "./support/pdf.ts";

const MIB = 1048576;

// canon:pwc60v — A Worker has a 128 MB memory ceiling
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("the rule is pages × 0.031 + 25 + bytes MB over 100: 2,300 text pages are read and 2,450 are refused", {
  timeout: 600_000,
}, async () => {
  const under = await readPdf(densePdf({ pages: 2300, linesPerPage: 2 }));
  assert.equal(under.ok, true, under.code);
  assert.equal(under.pages, 2300);
  assert.equal(under.text.pages.length, 2300);
  const over = await readPdf(densePdf({ pages: 2450, linesPerPage: 2 }));
  assert.equal(over.ok, false);
  assert.equal(over.code, "too-large-to-read");
  assert.equal(over.final, true);
  assert.equal(over.key, "limit.pdf.need_mb");
  assert.equal(over.pages, 2450);
  const mb = over.bytes / MIB;
  // The rule's figure rounded up: never below it, so a need over the limit never reads as within it.
  const rule = 2450 * 0.031 + 25 + mb;
  assert.ok(
    over.needMb >= rule && over.needMb - rule < 1,
    `need ${over.needMb} MB is the rule's ${rule.toFixed(1)} rounded up`,
  );
  assert.equal(over.textShare, 1);
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("control: 3,500 scanned pages (an image a page, no text) under 24 MiB are read: the rule counts the pages that show text", {
  timeout: 600_000,
}, async () => {
  const bytes = densePdf({ pages: 3500, scan: true, padTo: 18_000_000 });
  assert.ok(bytes.length > 17 * MIB && bytes.length < 24 * MIB);
  const got = await readPdf(bytes);
  assert.equal(got.ok, true, `${got.code}: ${got.needMb} MB of ${got.limitMb}`);
  assert.equal(got.pages, 3500);
  assert.equal(got.images.length, 3500);
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("control: 3,500 pages of an encrypted document, which builds no text, are read and stated encrypted", {
  timeout: 600_000,
}, async () => {
  const got = await readPdf(densePdf({ pages: 3500, linesPerPage: 40, encrypted: true }));
  assert.equal(got.ok, true, `${got.code}: ${got.needMb} MB of ${got.limitMb}`);
  assert.equal(got.pages, 3500);
  assert.deepEqual(
    got.text.undetermined.map((m: any) => m.reason),
    ["encrypted"],
  );
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("control: a 20 MB, 1,300-page synthetic PDF is read whole", { timeout: 600_000 }, async () => {
  const bytes = densePdf({ pages: 1300, linesPerPage: 120, padTo: 20_000_000 });
  assert.ok(bytes.length > 19_000_000);
  const got = await readPdf(bytes);
  assert.equal(got.ok, true, got.code);
  assert.equal(got.pages, 1300);
  assert.equal(got.text.pages.length, 1300);
});

test("a file that is not a PDF, or not bytes, is refused as it was, not as too large", async () => {
  assert.deepEqual(await readPdf(new Uint8Array([1, 2, 3])), { ok: false, code: "not-a-pdf" });
  assert.deepEqual(await readPdf("text"), { ok: false, code: "not-bytes" });
});
