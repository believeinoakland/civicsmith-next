import assert from "node:assert/strict";
import { test } from "node:test";
import type { PdfImage, PdfRangeReading } from "@civicsmith/found-formats-pdf";
import { readBounds } from "@civicsmith/found-runtime-limits";
import { tiersEvidenced } from "@civicsmith/found-text-chain";
import { nextStep, stateJson } from "../contract.ts";
import {
  answered,
  begun,
  detected,
  drive,
  failed,
  folio,
  heldOf,
  heldRecords,
  heldUnits,
  type MadePage,
  noMaker,
  ocr,
  pdf,
  type Readers,
  rangeOf,
  scan,
  stored,
  textOf,
  told,
  workerRead,
} from "./machine-support.ts";
import { mark, missing } from "./rules-support.ts";

const pagesOf = (count: number): MadePage[] => Array.from({ length: count }, (_, i) => ({ text: `page ${i} text` }));

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a long PDF is read by ranges, each landed before the next, every page once", async () => {
  const pages = pagesOf(250);
  const { pieces, finished, asks } = await drive(told(), pdf(pages));
  assert.deepEqual(asks, ["format", "pages 0+100", "pages 100+100", "pages 200+50"]);
  assert.deepEqual(
    textOf(heldUnits(pieces)),
    pages.map((page, i) => [i, page.text]),
  );
  assert.deepEqual(
    pieces.map(({ progress }) => progress),
    [100, 200, 250].map((read) => ({ of: "pages", read, total: 250 })),
  );
  assert.equal(finished.completeness, "whole");
  assert.deepEqual(finished.counters, { written: 250, skipped: 0, owed: 0, failed: 0 });
  assert.deepEqual(finished.words, { read: 750, total: 750 });
  assert.equal(finished.tier, 1);
  assert.deepEqual(finished.chain, pieces.at(-1)?.chain);
  assert.equal(finished.facts?.pages, 250);
  assert.deepEqual(finished.facts?.pageBoxes?.get(249), [0, 0, 600, 800]);
});

test("the first piece says what the document is, and what a recognizer read of it", async () => {
  const made = pdf(pagesOf(120), {
    metadata: { title: "  Budget \n 2027 ", source: "/Info" },
    notes: [{ code: "xref-reconstructed", textLost: false }],
  });
  const { pieces, finished } = await drive(told(), made);
  const [one, two] = pieces;
  assert.deepEqual(one?.first, {
    detection: detected("pdf"),
    title: "Budget 2027",
    head: null,
    pageCount: 120,
    notes: [{ code: "xref-reconstructed", textLost: false }],
  });
  assert.deepEqual(one?.classify?.scope, { of: "pages", from: 0, to: 100 });
  assert.equal(one?.classify?.text.pages?.length, 100);
  assert.equal(two?.first, null);
  assert.equal(two?.classify, null);
  assert.deepEqual(finished.provenance.scope, { of: "pages", from: 0, to: 100 });
  assert.match(finished.provenance.textSha256 ?? "", /^[0-9a-f]{64}$/);
  assert.equal(finished.provenance.pages?.length, 120);
});

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
// canon:0aqrrp — Tiers merge page by page, and tier 2 wins a page only when it admits fewer undetermined characters and decodes more glyphs
test("the PDF worker is asked for the pages of the range that needs it, and merged page by page", async () => {
  const pages: MadePage[] = [{ text: "ab", marks: missing(0, 9) }, { text: "good" }, ...pagesOf(100)];
  const { pieces, finished, asks } = await drive(told(), {
    ...pdf(pages),
    pages: (step) => ({
      ok: true,
      range: rangeOf(pages, { ...step, count: Math.min(step.count, step.from ? 100 : 2) }),
    }),
    "pdf-worker": ({ from, count }) => ({
      ok: true,
      build: "p1",
      pages: [
        ...workerRead({ from, count }).pages,
        // A page nobody asked for is no page of this answer.
        { page: 50, text: "stray", unread: null, undetermined: 0 },
      ],
    }),
  });
  assert.deepEqual(asks, ["format", "pages 0+100", "pdf-worker 0+2", "pages 2+100"]);
  const records = heldRecords(pieces);
  assert.deepEqual(
    records.slice(0, 2).map((page) => page.producers.map(({ tier, program, build }) => [tier, program, build])),
    [[[2, "pdf-worker", "p1"]], [[1, "main", "b1"]]],
  );
  assert.equal(heldUnits(pieces).find((unit) => unit.seq === 50)?.text, "page 48 text");
  assert.equal(finished.tier, 2);
  assert.ok(finished.chain);
  assert.deepEqual(
    tiersEvidenced(finished.chain).map(({ tier, covers }) => [tier, covers === "all" ? covers : covers.length]),
    [
      [1, 101],
      [2, 1],
    ],
  );
  assert.equal(finished.completeness, "whole");
});

// canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
test("a page the PDF worker failed on is owed, its text standing, until it alone ends the worker at every try", async () => {
  const pages: MadePage[] = [
    { text: "ab", marks: missing(0, 9) },
    { text: "", marks: missing(1, 1) },
  ];
  const by = async (answer: NonNullable<Readers["pdf-worker"]>, readers = pdf(pages)) => {
    const { asks, pieces, finished } = await drive(told(), { ...readers, "pdf-worker": answer });
    const records = heldRecords(pieces).map(({ unread, refusal }) => [unread, refusal]);
    return { asks: asks.slice(2), pieces, text: textOf(heldUnits(pieces)), records, finished };
  };
  const lost = await by(() => failed());
  assert.deepEqual(lost.text, [[0, "ab"]]);
  assert.deepEqual(lost.records, [
    ["pdf-worker-failed", "lost"],
    ["pdf-worker-failed", "lost"],
  ]);
  assert.deepEqual(
    lost.finished.owed,
    [0, 1].map((page) => ({ page, why: "pdf-worker-failed" })),
  );
  assert.deepEqual(lost.finished.counters, { written: 1, skipped: 0, owed: 2, failed: 0 });
  assert.deepEqual(lost.finished.words, { read: 1, total: null });
  const silent = await by((step) => workerRead(step, { 1: null }));
  assert.deepEqual(silent.records, [
    [null, null],
    ["pdf-worker-failed", "page-not-answered"],
  ]);
  // A file it refused it would refuse again, so nothing is owed.
  const refused = await by(() => failed({ code: "over-worker-bound" }));
  assert.deepEqual(refused.records, [
    [null, "over-worker-bound"],
    ["undecoded", "over-worker-bound"],
  ]);
  assert.deepEqual(refused.finished.owed, []);
  // Page 1 ends it, so each is asked for again alone, and page 0 is read.
  const notes = [{ code: "xref-reconstructed", textLost: false }] as const;
  const few: MadePage[] = [
    { text: "abcde", marks: missing(0, 3) },
    { text: "", marks: missing(1, 9) },
  ];
  const ended = await by(
    (step) => (step.from + step.count > 1 ? failed({ ended: true, code: "ended" }) : workerRead(step)),
    { ...pdf(few), pages: (step) => ({ ok: true, range: rangeOf(few, step, { notes }) }) },
  );
  assert.deepEqual(ended.pieces[0]?.first?.notes, notes);
  assert.deepEqual(
    ended.pieces.flatMap((piece) => piece.notes),
    [],
    "what was noted with the document's facts is not told again with a half of that range",
  );
  assert.deepEqual(ended.asks, ["pdf-worker 0+2", "pages 0+1", "pdf-worker 0+1", "pages 1+1", "pdf-worker 1+1"]);
  assert.deepEqual(ended.text, [[0, "worker 0"]]);
  assert.deepEqual(ended.records, [
    [null, null],
    ["reader-ended", "ended"],
  ]);
  assert.deepEqual(ended.finished.owed, []);
  // One that was not given the file has not found that it can't read what tier 1 left, whose text stands meanwhile.
  const damaged: MadePage[] = [...pages, { text: "", marks: [mark(2, "page-unreadable")] }];
  const { pieces, finished } = await drive(told(), {
    ...pdf(damaged),
    "pdf-worker": () => failed({ unavailable: true }),
  });
  assert.deepEqual(
    finished.owed,
    [0, 1, 2].map((page) => ({ page, why: "file-unavailable" })),
  );
  assert.deepEqual(finished.counters, { written: 1, skipped: 0, owed: 3, failed: 0 });
  assert.equal(finished.completeness, "partial");
  assert.deepEqual(pieces[0]?.classify?.text.pages, [{ page: 0, text: "ab" }]);
});

// canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
test("with no PDF worker the pages that needed it are owed, with the text they have, and through a later reading", async () => {
  const pages: MadePage[] = [
    { text: "ab", marks: missing(0, 9) },
    { text: "", marks: missing(1, 1) },
    { text: "plain" },
    scan(3),
  ];
  const { asks, pieces, finished } = await drive(told({ workers: { pdf: false, ocr: false } }), pdf(pages));
  assert.deepEqual(asks, ["format", "pages 0+100"]);
  assert.deepEqual(textOf(heldUnits(pieces)), [
    [0, "ab"],
    [2, "plain"],
  ]);
  const owed = [
    { page: 0, why: "no-pdf-worker" },
    { page: 1, why: "no-pdf-worker" },
  ];
  assert.deepEqual(finished.owed, [...owed, { page: 3, why: "no-ocr-worker" }]);
  assert.deepEqual(finished.counters, { written: 2, skipped: 0, owed: 3, failed: 0 });
  assert.equal(finished.completeness, "partial");
  assert.deepEqual(
    heldRecords(pieces).map((page) => [page.unread, page.noPdfWorker ?? false, page.marks.length]),
    [
      [null, true, 9],
      ["undecoded", true, 1],
      [null, false, 0],
      ["no-ocr-worker", false, 1],
    ],
  );
  const purpose = { read: "ocr-pages", pages: [3], held: heldOf({ asks, pieces, finished }) } as const;
  assert.deepEqual((await drive(told({ purpose }), ocr)).finished.owed, owed);
  const few = await drive(told({ workers: { pdf: false, ocr: true } }), pdf([...pagesOf(5), pages[1] as MadePage]));
  assert.deepEqual(few.finished.owed, [{ page: 5, why: "no-pdf-worker" }], "one page needed it among five read well");
});

test("a page with characters nobody decoded is read, and the document's words are not counted", async () => {
  const pages: MadePage[] = [{ text: "one two three four", marks: missing(0, 1) }, { text: " \n" }];
  const { finished } = await drive(told(), {
    ...pdf(pages),
    // The PDF worker does no better.
    "pdf-worker": (step) =>
      workerRead(step, { 0: { text: "one two three four", undetermined: 1 }, 1: { text: "", undetermined: 0 } }),
  });
  assert.equal(finished.completeness, "whole");
  assert.deepEqual(finished.words, { read: 4, total: null });
  const gaps: MadePage[] = [{ text: "one two", marks: [mark(0, "word-gap-undetermined", 1)] }];
  assert.deepEqual((await drive(told(), pdf(gaps))).finished.words, { read: 2, total: 2 });
});

test("a failure that may pass leaves the same step pending, and the state given unchanged", async () => {
  const opened = await answered(begun(told()), { to: "format", answer: detected("pdf") });
  const asked = nextStep(opened);
  const after = stored(await answered(opened, { to: "pages", answer: failed({ again: true }) }));
  assert.deepEqual(nextStep(after), asked);
  const read = await answered(opened, {
    to: "pages",
    answer: { ok: true, range: rangeOf(pagesOf(1), { from: 0, count: 1 }) },
  });
  assert.equal(nextStep(read).ask, "land");
  assert.deepEqual(nextStep(opened), asked);
  for (const code of ["format", "source-unreadable"] as const) {
    const answer = code === "format" ? failed({ again: true }) : ({ ok: false, code } as const);
    assert.equal(nextStep(await answered(begun(told()), { to: "format", answer })).ask, "format");
  }
});

/** A PDF whose reader fails on any range that holds a bad page. */
const breaking = (pages: readonly MadePage[], bad: readonly number[], ended: boolean): Readers => ({
  ...pdf(pages),
  pages: (step) =>
    bad.some((page) => page >= step.from && page < step.from + step.count)
      ? failed({ ended })
      : { ok: true, range: rangeOf(pages, step) },
});

test("a range whose reader ends is asked for in halves until the page that ends it is alone, and stated", async () => {
  const pages = pagesOf(230);
  const { pieces, finished, asks } = await drive(told(), breaking(pages, [0, 137, 138], true));
  assert.deepEqual(
    textOf(heldUnits(pieces)),
    pages.flatMap((page, i) => ([0, 137, 138].includes(i) ? [] : [[i, page.text]])),
  );
  const records = heldRecords(pieces);
  assert.equal(records.length, 230);
  assert.deepEqual(
    records.filter((page) => page.unread !== null).map((page) => [page.page, page.unread]),
    [
      [0, "reader-ended"],
      [137, "reader-ended"],
      [138, "reader-ended"],
    ],
  );
  assert.deepEqual(finished.counters, { written: 227, skipped: 3, owed: 0, failed: 0 });
  assert.ok(asks.length < 50, `${asks.length} steps`);
  assert.equal(pieces[0]?.first?.pageCount, 230, "the first piece says the document's pages, though page 0 was lost");
});

test("one page alone unread, by its reader's own failure or by a range that gives none, is unreachable", async () => {
  const pages = pagesOf(3);
  const broken = await drive(told(), breaking(pages, [2], false));
  assert.deepEqual(broken.finished.counters, { written: 2, skipped: 1, owed: 0, failed: 0 });
  assert.equal(heldRecords(broken.pieces)[2]?.unread, "page-unreadable");
  assert.equal(heldRecords(broken.pieces)[2]?.refusal, "lost");
  // The file that was not given says nothing of the page, which a later reading may read.
  const { finished, pieces } = await drive(told(), {
    ...pdf(pages),
    pages: (step) =>
      step.from + step.count > 2
        ? { ok: false, code: "no_storage", again: false, ended: false, unavailable: true }
        : { ok: true, range: rangeOf(pages, step) },
  });
  assert.deepEqual(finished.owed, [{ page: 2, why: "file-unavailable" }]);
  assert.deepEqual(finished.counters, { written: 2, skipped: 0, owed: 1, failed: 0 });
  assert.equal(heldRecords(pieces)[2]?.refusal, "no_storage");
  const unreadable = await drive(told(), {
    ...pdf(pages),
    pages: (step) =>
      step.from + step.count > 2 && step.from > 0
        ? { ok: false, code: "pdf-unreadable" }
        : { ok: true, range: rangeOf(pages, { ...step, count: Math.min(step.count, 2) }) },
  });
  assert.equal(unreadable.finished.completeness, "partial");
  const gone = await drive(told(), {
    ...pdf(pages),
    pages: (step) => ({ ok: true, range: rangeOf(pages, { ...step, count: step.from === 1 ? 0 : 1 }) }),
  });
  assert.deepEqual(textOf(heldUnits(gone.pieces)), [
    [0, "page 0 text"],
    [2, "page 2 text"],
  ]);
  const single = await drive(told(), breaking(pagesOf(1), [0], true));
  assert.deepEqual(single.finished.counters, { written: 0, skipped: 1, owed: 0, failed: 0 });
});

test("pages out of place are not read into another's, and are asked for again", async () => {
  const pages = pagesOf(4);
  const { pieces } = await drive(told(), {
    ...pdf(pages),
    pages: (step) => {
      const range = rangeOf(pages, step);
      const [first, , third] = range.text.pages;
      if (step.from > 0 || !first || !third) return { ok: true, range };
      return { ok: true, range: { ...range, text: { ...range.text, pages: [first, third] } } };
    },
  });
  assert.deepEqual(
    textOf(heldUnits(pieces)),
    pages.map((page, i) => [i, page.text]),
  );
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("a PDF that cannot be opened ends its reading, stated with why", async () => {
  const stated = async (readers: Readers) => {
    const { pieces, finished } = await drive(told(), readers);
    assert.deepEqual(pieces, []);
    assert.equal(finished.completeness, "stated");
    assert.equal(finished.chain, null);
    assert.equal(finished.provenance.noDigest, "no-text-read");
    return finished.stated;
  };
  const refusal = { ok: false, code: "not-a-pdf" } as const;
  assert.deepEqual(await stated({ ...pdf([]), pages: () => refusal }), { why: "refused", refusal });
  assert.deepEqual(await stated({ ...pdf([]), pages: () => ({ ok: false, code: "pdf-unreadable" }) }), {
    why: "refused",
    refusal: { ok: false, code: "pdf-unreadable" },
  });
  assert.deepEqual(await stated(pdf([])), { why: "refused", refusal: { ok: false, code: "pdf-unreadable" } });
  assert.deepEqual(await stated({ ...pdf([]), pages: () => failed({ ended: true }) }), { why: "reader-ended" });
  assert.deepEqual(await stated({ ...pdf([]), pages: () => failed({ code: "broke" }) }), {
    why: "reader-failed",
    code: "broke",
  });
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("a PDF over its published bytes or pages is refused with its size and the limit", async () => {
  const { standard: bytes } = readBounds.pdf.bytes;
  const large = await drive(told({ size: bytes + 1 }), { format: () => detected("pdf") });
  assert.deepEqual(large.finished.stated, {
    why: "refused",
    refusal: { ok: false, code: "over-limit", key: "limit.pdf.bytes", limit: bytes, size: bytes + 1 },
  });
  const { standard: most } = readBounds.document.pages;
  const long = await drive(told(), pdf(pagesOf(1), { pages: most + 1 }));
  assert.deepEqual(long.finished.stated, {
    why: "refused",
    refusal: { ok: false, code: "over-limit", key: "limit.document.pages", limit: most, size: most + 1 },
  });
});

const locked = (pages: number): Readers => ({
  format: () => detected("pdf"),
  pages: () => ({
    ok: true,
    range: rangeOf(
      pagesOf(pages),
      { from: 0, count: 0 },
      { final: true, images: null, notes: [{ code: "encrypted", textLost: false }] },
    ),
  }),
});

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
test("an encrypted PDF is read by the PDF worker alone, and no picture of it is asked for", async () => {
  const { pieces, finished, asks } = await drive(told(), {
    ...locked(102),
    "pdf-worker": (step) =>
      workerRead(step, {
        1: { text: "", unread: "no-text-recovered" },
        2: { text: "", unread: "page-unreadable", undetermined: null },
      }),
  });
  assert.deepEqual(asks, ["format", "pages 0+100", "pdf-worker 0+100", "pdf-worker 100+2"]);
  assert.deepEqual(
    heldRecords(pieces)
      .slice(0, 4)
      .map((page) => [page.unread, page.refusal]),
    [
      [null, null],
      ["encrypted", "no-text-recovered"],
      ["page-unreadable", "page-unreadable"],
      [null, null],
    ],
  );
  assert.equal(finished.tier, 2);
  // The two pages with no text, and the hundred with text, of whose pictures nothing is known.
  assert.deepEqual(finished.counters, { written: 100, skipped: 102, owed: 0, failed: 0 });
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a reading that cannot tell which pictures a page shows is never whole, and says which page", async () => {
  const unlisted = (page: number) => mark(page, "images-undetermined");
  const pages: MadePage[] = [{ text: "read" }, { text: "read too", marks: [unlisted(1)] }, { text: " " }];
  const { pieces, finished, asks } = await drive(told(), { ...pdf(pages), ...ocr });
  assert.deepEqual(asks, ["format", "pages 0+100"], "a mark of pictures not listed asks no worker for the page");
  assert.deepEqual(finished.counters, { written: 2, skipped: 1, owed: 0, failed: 0 });
  assert.equal(finished.completeness, "partial");
  assert.equal(finished.words.total, null);
  const [, second] = heldRecords(pieces);
  assert.deepEqual([second?.unread, second?.unreadPictures, second?.marks], [null, 0, [unlisted(1)]]);

  // The other pages of its range keep the places of their pictures.
  const area = [0, 0, 300, 400] as const;
  const shown: MadePage[] = [
    { text: "read", marks: [{ ...mark(0, "image-unread"), rect: area }] },
    { text: "read too", marks: [unlisted(1)] },
    { text: "none" },
  ];
  const image: PdfImage = {
    kind: "image",
    page: 0,
    rect: [0, 0, 300, 400],
    mime: null,
    name: "I",
    inline: false,
    width: 1,
    height: 1,
    filters: [],
    axisAligned: true,
  };
  const beside = await drive(
    told(),
    pdf(shown, {
      images: null,
      imagesWhy: { code: "xobject-unresolvable", page: 1, name: "Gone" },
      imagesListed: [image],
    }),
  );
  assert.deepEqual(
    heldRecords(beside.pieces).map((page) => [page.pictures, page.unreadPictures]),
    [
      [[area], 1],
      [null, 0],
      [[], 0],
    ],
  );

  // It stays so where a later reading reads another page's picture.
  const held = heldOf(await drive(told({ workers: { pdf: true, ocr: false } }), pdf([...pages.slice(0, 2), scan(2)])));
  const again = await drive(told({ purpose: { read: "ocr-pages", pages: [2], held } }), ocr);
  assert.deepEqual(again.finished.counters, { written: 3, skipped: 1, owed: 0, failed: 0 });

  const whole = await drive(told(), { ...locked(1), "pdf-worker": (step) => workerRead(step) });
  assert.equal(whole.finished.completeness, "partial", "the worker says nothing of an encrypted page's pictures");
  assert.deepEqual(heldRecords(whole.pieces)[0]?.marks, [unlisted(0)]);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a page too large for the PDF worker is unread with why, and the reading is not whole", async () => {
  const over = { text: "", unread: "page-over-bound", undetermined: null } as const;
  const pages: MadePage[] = [{ text: "good" }, { text: "", marks: missing(1, 9) }, { text: "" }, { text: "ab" }];
  for (const [readers, skipped] of [
    [pdf(pages), 2],
    [locked(4), 4],
  ] as const) {
    const { pieces, finished } = await drive(told(), {
      ...readers,
      "pdf-worker": (step) => workerRead(step, { 1: over, 2: over }),
    });
    assert.deepEqual(
      heldRecords(pieces).map((page) => [page.unread, page.refusal]),
      [
        [null, null],
        ["page-over-bound", "page-over-bound"],
        ["page-over-bound", "page-over-bound"],
        [null, null],
      ],
    );
    assert.deepEqual(finished.counters, { written: 2, skipped, owed: 0, failed: 0 });
    assert.equal(finished.completeness, "partial");
  }
  // The text another reader gave of such a page stands, and says why it was not bettered.
  const { pieces } = await drive(told(), {
    ...pdf([{ text: "ab", marks: missing(0, 9) }]),
    "pdf-worker": (step) => workerRead(step, { 0: over }),
  });
  assert.deepEqual(textOf(heldUnits(pieces)), [[0, "ab"]]);
  assert.deepEqual([heldRecords(pieces)[0]?.unread, heldRecords(pieces)[0]?.refusal], [null, "page-over-bound"]);
});

test("an encrypted PDF nobody can open is stated so, and one whose worker ends says that", async () => {
  const noWorker = await drive(told({ workers: { pdf: false, ocr: true } }), locked(3));
  assert.deepEqual(noWorker.finished.stated, { why: "encrypted" });
  const refused = await drive(told(), { ...locked(3), "pdf-worker": () => failed({ code: "password-required" }) });
  assert.deepEqual(refused.finished.stated, { why: "encrypted" });
  const ended = await drive(told(), { ...locked(3), "pdf-worker": () => failed({ ended: true }) });
  assert.deepEqual(ended.finished.stated, { why: "reader-ended" });
  let calls = 0;
  const later = await drive(told(), {
    ...locked(103),
    "pdf-worker": (step) => (calls++ > 0 ? failed({ ended: true }) : workerRead(step)),
  });
  assert.deepEqual(later.finished.counters, { written: 100, skipped: 103, owed: 0, failed: 0 });
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("an encrypted PDF whose worker fails says the worker's own code, and is called encrypted for a password alone", async () => {
  for (const pages of [1, 300]) {
    const by = (code: string) => drive(told(), { ...locked(pages), "pdf-worker": () => failed({ code }) });
    const refused = await by("document-unreadable");
    assert.deepEqual(refused.finished.stated, { why: "reader-failed", code: "document-unreadable" });
    assert.ok(refused.asks.length <= 10, `${refused.asks.length} steps`);
    // One that a later try may find well has not found that the document can't be read.
    const { finished, asks, pieces } = await by("worker-unreachable");
    assert.equal(finished.stated, null);
    assert.deepEqual([finished.counters.owed, finished.owed.length, finished.completeness], [pages, pages, "partial"]);
    assert.deepEqual(new Set(finished.owed.map(({ why }) => why)), new Set(["pdf-worker-failed"]));
    assert.equal(heldRecords(pieces)[0]?.refusal, "worker-unreachable");
    assert.ok(asks.length <= 10, `${asks.length} steps`);
  }
});

test("pages of an encrypted PDF that end or fail its worker are found by halves, and cost no other page", async () => {
  const bad = (pages: readonly number[], more: { ended?: boolean }): Readers => ({
    ...locked(150),
    "pdf-worker": (step) =>
      pages.some((page) => page >= step.from && page < step.from + step.count)
        ? failed({ code: "over-worker-bound", ...more })
        : workerRead(step),
  });
  const ended = await drive(told(), bad([0, 120], { ended: true }));
  assert.deepEqual(
    heldRecords(ended.pieces).flatMap(({ page, unread }) => (unread === null ? [] : [[page, unread]])),
    [
      [0, "reader-ended"],
      [120, "reader-ended"],
    ],
  );
  assert.equal(heldRecords(ended.pieces).length, 150);
  assert.deepEqual(ended.finished.counters, { written: 148, skipped: 150, owed: 0, failed: 0 });
  const over = await drive(told(), bad([149], {}));
  assert.deepEqual(over.finished.owed, []);
  const { unread, refusal } = heldRecords(over.pieces)[149] ?? {};
  assert.deepEqual([unread, refusal], ["page-unreadable", "over-worker-bound"]);
});

test("pages of an encrypted PDF its worker did not answer for are owed, and another page's answer is dropped", async () => {
  const { pieces, finished } = await drive(told(), {
    ...locked(3),
    "pdf-worker": (step) => {
      const answer = workerRead(step, { 0: null, 2: null });
      return { ...answer, pages: [...answer.pages, { page: 9, text: "stray", unread: null, undetermined: 0 }] };
    },
  });
  assert.deepEqual(textOf(heldUnits(pieces)), [[1, "worker 1"]]);
  assert.deepEqual(finished.owed, [
    { page: 0, why: "pdf-worker-failed" },
    { page: 2, why: "pdf-worker-failed" },
  ]);
  assert.equal(heldRecords(pieces)[0]?.refusal, "page-not-answered");
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("characters the PDF worker counts as undecoded are marked, and the document's words are not counted", async () => {
  const marksOf = async (undetermined: number | null, readers: Readers) => {
    const { pieces, finished } = await drive(told(), {
      ...readers,
      "pdf-worker": (step) => workerRead(step, { 0: { undetermined } }),
    });
    return [heldRecords(pieces)[0]?.marks.map(({ reason, count }) => [reason, count]), finished.words.total];
  };
  const ordinary = pdf([{ text: "ab", marks: missing(0, 9) }]);
  assert.deepEqual(await marksOf(40, ordinary), [[["unmapped-code", 40]], null]);
  assert.deepEqual(await marksOf(0, ordinary), [[], 2]);
  const pictures = ["images-undetermined", 0];
  assert.deepEqual(await marksOf(40, locked(1)), [[["unmapped-code", 40], pictures], null]);
  assert.deepEqual(await marksOf(0, locked(1)), [[pictures], null]);
  assert.deepEqual(
    await marksOf(null, locked(1)),
    [[["unmapped-code", 0], pictures], null],
    "a count not known is not none",
  );
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("what a PDF's reader notes in a later range is with that range's piece, the PDF worker asked or not", async () => {
  const note = { code: "over-bound", textLost: true, key: "limit.pdf.operands", size: 9, bound: 8 } as const;
  const pages: MadePage[] = [...pagesOf(200), { text: "ab", marks: missing(200, 9) }];
  const { pieces, finished } = await drive(told(), {
    ...pdf(pages),
    pages: (step) => ({
      ok: true,
      range: rangeOf(pages, step, {
        notes: step.from === 0 ? [{ code: "xref-reconstructed", textLost: false }] : [note],
      }),
    }),
    "pdf-worker": (step) => workerRead(step),
  });
  assert.deepEqual(pieces[0]?.first?.notes, [{ code: "xref-reconstructed", textLost: false }]);
  assert.deepEqual(
    pieces.map(({ notes }) => notes),
    [[], [note], [note]],
  );
  // Text may be missing for it that no page tells of, and it is one thing however often it is noted.
  assert.deepEqual([finished.counters.skipped, finished.completeness, finished.words.total], [1, "partial", null]);
});

// canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
test("a recognizer is told it has all of the document only where every page was read", async () => {
  const scopeOf = async (pages: readonly MadePage[]) => {
    const { pieces, finished } = await drive(told({ workers: { pdf: true, ocr: false } }), pdf(pages));
    assert.deepEqual(pieces[0]?.classify?.scope, finished.provenance.scope);
    return finished.provenance.scope;
  };
  assert.equal(await scopeOf([{ text: "typed" }, { text: "" }]), null, "a page with nothing on it is read");
  assert.deepEqual(await scopeOf([{ text: "typed" }, scan(1)]), { of: "pages", from: 0, to: 1 });
  assert.deepEqual(await scopeOf([scan(0), { text: "typed" }, folio(2, "3")]), { of: "pages", from: 1, to: 2 });
});

test("pages the file declares and that cannot be found keep the reading from being whole", async () => {
  const made = pdf(pagesOf(2), {
    notes: [
      // As its reader notes the two, always together.
      { code: "structure-reconstructed", textLost: true },
      { code: "pages-missing", textLost: true, missing: 3, declared: 5 },
    ],
  });
  const { finished } = await drive(told(), made);
  assert.deepEqual(finished.counters, { written: 2, skipped: 3, owed: 0, failed: 0 });
  assert.equal(finished.completeness, "partial");
  assert.equal(finished.words.total, null);
});

// canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
test("an OCR product the file names as its layer's maker is in the chain, though the range alone says so", async () => {
  const producer = {
    ...noMaker,
    producer: "ABBYY FineReader 11",
    determination: "ocr",
    ocr: { engine: "ABBYY FineReader 11", field: "producer", marker: "abbyy" },
    why: null,
  } as const;
  const { finished } = await drive(told(), pdf(pagesOf(1), { producer }));
  assert.deepEqual(
    finished.chain?.map((step) => [step.step, step.engine ?? null]),
    [
      ["layer", null],
      ["ocr", "ABBYY FineReader 11"],
    ],
  );
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("an unread picture beside a page's text is owed, with the pictures' places on the page's record", async () => {
  const pages: MadePage[] = [{ text: "a chart follows here", marks: [mark(0, "image-unread")] }, { text: "after" }];
  const image = {
    kind: "image",
    page: 0,
    rect: [10, 10, 90, 90],
    mime: null,
    name: "Im1",
    inline: false,
    width: 1,
    height: 1,
    filters: [],
    axisAligned: true,
  } as const;
  const { pieces, finished } = await drive(told(), pdf(pages, { images: [image] }));
  assert.deepEqual(
    pieces[0]?.pages.map((page) => [page.pictures, page.unreadPictures]),
    [
      [[[10, 10, 90, 90]], 1],
      [[], 0],
    ],
  );
  assert.deepEqual(finished.counters, { written: 2, skipped: 0, owed: 1, failed: 0 });
  assert.deepEqual(finished.owed, []);
  assert.equal(finished.completeness, "partial");
  const unlisted = await drive(told(), pdf(pages, { images: null }));
  assert.equal(unlisted.pieces[0]?.pages[0]?.pictures, null);
});

test("a scan among typed pages waits until every range is landed, a page number kept beside its picture", async () => {
  const pages: MadePage[] = [...pagesOf(100), folio(100, "101"), scan(101)];
  const { asks, pieces } = await drive(told(), { ...pdf(pages), ...ocr });
  assert.deepEqual(asks, ["format", "pages 0+100", "pages 100+2", "ocr 100", "calibration", "ocr 101"]);
  assert.deepEqual(textOf(heldUnits(pieces)).slice(100), [
    [100, "101\nscan 100"],
    [101, "scan 101"],
  ]);
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
test("a PDF's links and active parts are all given, each once, however many a range holds, and the state keeps none", async () => {
  const counts = [readBounds.reading.piece_units.standard + 900, 300, 5000];
  const url = (page: number, i: number): string => `https://port-ellery.example/${page}/${i}`;
  const made = counts.flatMap((count, page) =>
    Array.from({ length: count }, (_, i): PdfRangeReading["links"][number] => ({
      partition: "deferred",
      target: { url: url(page, i) },
      source: { page, rect: null },
      anchor: { text: null, why: "no-rect", tier: 1 },
    })),
  );
  const file: PdfRangeReading["links"][number] = {
    partition: "undetermined",
    target: { why: "embedded-stream-absent", name: "a.txt" },
    source: null,
    anchor: { text: null, why: "no-rect", tier: 1 },
  };
  const active = Array.from(
    { length: 5000 },
    (_, object) => ({ kind: "javascript", where: { object, page: null, key: "JS" }, detail: null }) as const,
  );
  // The PDF worker ends on more than a page at once, so that every range is asked for again by halves too.
  const pages = pagesOf(3).map((page, i) => ({ ...page, marks: missing(i, 9) }));
  const read = async (again: boolean) => {
    let state = begun(told({ workers: { pdf: again, ocr: true } }));
    let ranges = 0;
    const lists = [];
    for (let step = nextStep(state); step.ask !== "nothing"; step = nextStep(state)) {
      if (step.ask === "land") {
        if (step.piece.structure !== null)
          lists.push(step.piece.structure.ok ? step.piece.structure : assert.fail(step.piece.structure.code));
        state = await answered(state, { to: "land", n: step.piece.n });
        assert.ok(!JSON.stringify(stateJson(state)).includes("https"));
      } else if (step.ask === "pages") {
        const { from, count } = step;
        const links = made.filter(({ source }) => source && source.page >= from && source.page < from + count);
        const more = from === 0 ? { links: [...links, file], active } : { links, active: null };
        const isLost = ranges++ > 0 && !again;
        state = await answered(state, {
          to: "pages",
          answer: isLost ? failed({ ended: true }) : { ok: true, range: rangeOf(pages, step, more) },
        });
      } else if (step.ask === "pdf-worker") {
        const answer = step.count > 1 ? failed({ ended: true }) : workerRead(step);
        state = await answered(state, { to: "pdf-worker", answer });
      } else state = await answered(state, { to: "format", answer: detected("pdf") });
    }
    return {
      links: lists.flatMap((of) => of.lists.links.map((link) => ("url" in link ? link.url : link.partition))),
      active: lists.flatMap((of) => of.lists.active.map((one) => ("part" in one ? one.part : one.kind))),
      unread: lists.flatMap((of) => of.lists.unread.map(({ misses }) => misses)),
      unestablished: lists.at(-1)?.end?.unestablished,
    };
  };
  const never = ["tables", "named", "images", "envelope"];
  assert.deepEqual(await read(true), {
    links: [...counts.flatMap((count, page) => Array.from({ length: count }, (_, i) => url(page, i))), "undetermined"],
    active: active.map(({ where }) => `${where.object}/JS`),
    unread: [],
    unestablished: never,
  });
  // The rest that can't be read again is stated.
  const lost = await read(false);
  assert.deepEqual([lost.links.length, lost.active.length], [readBounds.reading.piece_units.standard, 0]);
  assert.deepEqual(
    [lost.unread, lost.unestablished],
    [
      [["links"], ["links", "active"]],
      [...never, "links", "active"],
    ],
  );
});
