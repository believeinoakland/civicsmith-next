// Words laid over a page, which no reader gives, and which pages tier 2 is asked for: those alone that it could win.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fewMarks } from "../src/machine/state.ts";
import { mergePdfWorker, mergePictures, needsPdfWorker, picturePages } from "../src/rules/tiers.ts";
import { drive, failed, heldRecords, type MadePage, pdf, type Readers, told } from "./machine-support.ts";
import { mark, missing, pg } from "./rules-support.ts";

const laid = (page: number) => mark(page, "form-text-unread", 0, { rect: [10, 20, 110, 60] });

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
test("one page that tier 2 could win has it asked for, and one that it could not asks nothing", () => {
  const good = Array.from({ length: 100 }, (_, i) => pg(i + 1, "read well"));
  assert.equal(needsPdfWorker([...good, pg(0, "a few", mark(0, "unmapped-code", 1))]), true);
  assert.equal(needsPdfWorker([pg(0, "a few", laid(0)), pg(1, "", laid(1))]), false);
  // A part of unknown size beside text: tier 1's text would stand whatever tier 2 gave.
  assert.equal(needsPdfWorker([pg(0, "a few", mark(0, "form-stream-undecodable"))]), false);
  assert.equal(needsPdfWorker([pg(0, "", mark(0, "form-stream-undecodable"))]), true);
});

// canon:0aqrrp — Tiers merge page by page, and tier 2 wins a page only when it admits fewer undetermined characters and decodes more glyphs
test("what is laid over a page wins tier 2 nothing, outlives its text, and leaves a scan a picture", () => {
  const answer = [{ page: 0, text: "abcd", undetermined: 0 }];
  const both = pg(0, "ab", mark(0, "unmapped-code", 3), laid(0));
  assert.deepEqual(mergePdfWorker([both], answer).pages, [pg(0, "abcd", laid(0))]);
  for (const alone of [pg(0, "ab", laid(0)), pg(0, "", laid(0))])
    assert.deepEqual(mergePdfWorker([alone], answer).pages, [alone]);
  const scan = pg(0, "", mark(0, "no-text-layer"), laid(0));
  assert.deepEqual(picturePages([scan]), [0]);
  assert.deepEqual(mergePictures([scan], [{ page: 0, text: "a letter" }], [0]).pages, [pg(0, "a letter", laid(0))]);
  // A scan of many strips, as the state keeps its marks.
  const strips = Array.from({ length: 20 }, () => mark(0, "image-unread"));
  const few = fewMarks([mark(0, "no-text-layer"), laid(0), ...strips]);
  assert.deepEqual(few, [mark(0, "no-text-layer"), laid(0), mark(0, "image-unread")]);
  assert.deepEqual(picturePages([pg(0, "", ...few)]), [0]);
});

// canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
test("a page with words laid over it alone is settled, with a PDF worker or none, and told as unread where it has no more", async () => {
  const pages: MadePage[] = [
    { text: "plain", marks: [laid(0)] },
    { text: "ab", marks: missing(1, 1) },
    { text: "", marks: [laid(2)] },
  ];
  const read = async (pdfWorker: boolean, more: Readers = {}) => {
    const workers = { pdf: pdfWorker, ocr: false };
    const { pieces, finished } = await drive(told({ workers }), { ...pdf(pages), ...more });
    assert.deepEqual(finished.counters, { written: 2, skipped: 1, owed: 1, failed: 0 });
    assert.deepEqual(finished.words, { read: 2, total: null });
    return [heldRecords(pieces).map(({ unread, refusal }) => [unread, refusal]), finished.owed];
  };
  assert.deepEqual(await read(false), [
    [
      [null, null],
      [null, null],
      ["undecoded", null],
    ],
    [{ page: 1, why: "no-pdf-worker" }],
  ]);
  assert.deepEqual(await read(true, { "pdf-worker": () => failed() }), [
    [
      [null, null],
      ["pdf-worker-failed", "lost"],
      ["undecoded", null],
    ],
    [{ page: 1, why: "pdf-worker-failed" }],
  ]);
});
