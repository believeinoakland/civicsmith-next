// A ranged read carries the open's recovery notes, kept and never cleared, then its own.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { PageRange } from "../contract.ts";
import { hostile, openPdfRange, readPdf, readPdfRange } from "./support/contract.ts";

import { doc, notesOf, rangedNotesFiles } from "./support/pdf.ts";

const T = (s: any) => `BT /F1 12 Tf 40 700 Td (${s}) Tj ET`;

test("a 30-page PDF with startxref damaged: the open and two range calls each carry the notes readPdf gives", async () => {
  const { damaged } = rangedNotesFiles();
  const whole = await readPdf(damaged);
  assert.deepEqual(notesOf(whole), ["xref-reconstructed"]);
  const opened = await openPdfRange(damaged);
  assert.equal(opened.ok, true);
  assert.deepEqual(notesOf(opened), notesOf(whole));
  for (const [from, count] of [
    [0, 10],
    [10, 10],
    [20, 10],
  ]) {
    const r = await opened.range({ from, count });
    assert.deepEqual(notesOf(r), notesOf(whole), `range ${from}+${count}`);
    assert.deepEqual(
      notesOf(r),
      notesOf(await readPdfRange(damaged, hostile<PageRange>({ from, count }))),
      `readPdfRange ${from}+${count}`,
    );
  }
});

test("the same file cut at 70 percent: the open and two range calls each carry xref-reconstructed, structure-reconstructed and pages-missing", async () => {
  const { cut } = rangedNotesFiles();
  const whole = await readPdf(cut);
  const missing = notesOf(whole).find((n) => n.startsWith("pages-missing:"));
  assert.equal(missing, `pages-missing:${30 - whole.pages}/30`);
  const want = ["xref-reconstructed", "structure-reconstructed", missing];
  const opened = await openPdfRange(cut);
  assert.deepEqual(notesOf(opened), want);
  const first = await opened.range({ from: 0, count: 10 });
  const second = await opened.range({ from: 10, count: 10 });
  // It breaks off within an object, so whether that is all there is can't be told.
  assert.deepEqual(notesOf(first), [...want, "links-unread"]);
  assert.deepEqual(notesOf(second), want, "the first range did not clear what the second carries");
  for (const { notes } of [opened, first, second])
    assert.deepEqual(
      notes.slice(0, 3).map((n: any) => n.textLost),
      [false, true, true],
      "the pages that were lost are said to be lost wherever the notes are carried",
    );
  assert.deepEqual(notesOf(await readPdfRange(cut, { from: 0, count: 10 })), [...want, "links-unread"]);
  /* the open's own answer is not changed by the ranges that follow it */
  assert.deepEqual(notesOf(opened), want);
});

test("control: an intact PDF carries notes [] on the open and on every range", async () => {
  const { intact } = rangedNotesFiles();
  const opened = await openPdfRange(intact);
  assert.deepEqual(notesOf(opened), []);
  for (const [from, count] of [
    [0, 10],
    [10, 10],
    [20, 10],
    [30, 5],
    [0, 30],
  ])
    assert.deepEqual(notesOf(await opened.range({ from, count })), [], `range ${from}+${count}`);
  assert.deepEqual(notesOf(await readPdfRange(intact, { from: 0, count: 10 })), []);
});

test("a note a range makes itself follows the open's notes, is carried by that range alone, and is carried once however often it is read", async () => {
  /* a file with no cross-reference (xref_reconstructed at the open) whose page 1 has a Flate content stream that cannot be decoded */
  const bytes = doc([
    { content: T("ONE") },
    { content: { dict: "/Filter /FlateDecode", data: "not flate data" } },
    { content: T("THREE") },
  ]);
  const opened = await openPdfRange(bytes);
  assert.deepEqual(notesOf(opened), ["xref-reconstructed"]);
  const clean = await opened.range({ from: 0, count: 1 });
  assert.deepEqual(notesOf(clean), ["xref-reconstructed"]);
  const bad = await opened.range({ from: 1, count: 1 });
  assert.deepEqual(notesOf(bad), ["xref-reconstructed", "content-stream-undecodable"]);
  const wide = await opened.range({ from: 0, count: 3 });
  assert.deepEqual(notesOf(wide), ["xref-reconstructed", "content-stream-undecodable"]);
  const again = await opened.range({ from: 1, count: 1 });
  assert.deepEqual(notesOf(again), ["xref-reconstructed", "content-stream-undecodable"]);
  const after = await opened.range({ from: 2, count: 1 });
  assert.deepEqual(
    notesOf(after),
    ["xref-reconstructed"],
    "a note an earlier range made is not carried into one that did not make it",
  );
  assert.deepEqual(notesOf(await readPdfRange(bytes, { from: 1, count: 1 })), notesOf(bad));
  assert.deepEqual(notesOf(opened), ["xref-reconstructed"]);
});

test("a range that reads nothing (from past the end) and the open of a document with a title it cannot decode still carry the notes", async () => {
  const { damaged } = rangedNotesFiles();
  const opened = await openPdfRange(damaged);
  assert.deepEqual(notesOf(await opened.range({ from: 99, count: 5 })), ["xref-reconstructed"]);
  /* an odd-length UTF-16BE title: the note is the document's, so every range carries it, not the first alone */
  const bytes = doc([{ content: T("ONE") }, { content: T("TWO") }], {
    objs: { 91: "<< /Title <FEFF004100> >>" },
    trailer: "trailer\n<< /Root 1 0 R /Info 91 0 R >>\n",
  });
  const o2 = await openPdfRange(bytes);
  const a = await o2.range({ from: 0, count: 1 });
  const b = await o2.range({ from: 1, count: 1 });
  assert.deepEqual(notesOf(a), ["xref-reconstructed", "title-undecodable"]);
  assert.deepEqual(notesOf(b), notesOf(a));
  assert.deepEqual(notesOf(await readPdf(bytes)), notesOf(a));
});

test("an encrypted document's range carries the open's notes and encrypted, once", async () => {
  const bytes = doc([{ content: T("ONE") }], {
    catalog: "",
    trailer: "trailer\n<< /Root 1 0 R /Encrypt << /Filter /Standard /R 3 >> >>\n",
  });
  const opened = await openPdfRange(bytes);
  const r1 = await opened.range({ from: 0, count: 1 });
  const r2 = await opened.range({ from: 0, count: 1 });
  assert.ok(notesOf(r1).includes("encrypted"));
  assert.equal(notesOf(r1).filter((n) => n === "encrypted").length, 1);
  assert.deepEqual(notesOf(r2), notesOf(r1));
  for (const n of notesOf(opened)) assert.ok(notesOf(r1).includes(n));
});
