import assert from "node:assert/strict";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import { tiersEvidenced } from "@civicsmith/found-text-chain";
import { nextStep } from "../contract.ts";
import {
  answered,
  begun,
  detected,
  drive,
  failed,
  folio,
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
    notes: [{ code: "xref-reconstructed" }],
  });
  const { pieces, finished } = await drive(told(), made);
  const [one, two] = pieces;
  assert.deepEqual(one?.first, {
    detection: detected("pdf"),
    title: "Budget 2027",
    head: null,
    structure: null,
    pageCount: 120,
    notes: [{ code: "xref-reconstructed" }],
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
        ...Array.from({ length: count }, (_, i) => ({ page: from + i, text: "worker text", unread: null })),
        // A page nobody asked for is no page of this answer.
        { page: 50, text: "stray", unread: null },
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

test("a PDF worker that fails for good leaves tier 1's text standing, and what it left undecoded unread", async () => {
  const pages: MadePage[] = [
    { text: "ab", marks: missing(0, 9) },
    { text: "", marks: missing(1, 1) },
  ];
  const read = await drive(told(), { ...pdf(pages), "pdf-worker": () => failed() });
  assert.deepEqual(textOf(heldUnits(read.pieces)), [[0, "ab"]]);
  assert.deepEqual(
    heldRecords(read.pieces).map((page) => page.unread),
    [null, "undecoded"],
  );
  assert.deepEqual(read.finished.counters, { written: 1, skipped: 1, owed: 0, failed: 0 });
  assert.equal(read.finished.completeness, "partial");
  assert.deepEqual(read.finished.words, { read: 1, total: null });
  const none = await drive(told({ workers: { pdf: false, ocr: true } }), pdf(pages));
  assert.deepEqual(none.asks, ["format", "pages 0+100"]);
  assert.deepEqual(none.finished.counters, read.finished.counters);
});

test("a page with characters nobody decoded is read, and the document's words are not counted", async () => {
  const pages: MadePage[] = [{ text: "one two three four", marks: missing(0, 1) }, { text: " \n" }];
  const { finished } = await drive(told(), pdf(pages));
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
      { final: true, images: null, notes: [{ code: "encrypted" }] },
    ),
  }),
});

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
test("an encrypted PDF is read by the PDF worker alone, and no picture of it is asked for", async () => {
  const { pieces, finished, asks } = await drive(told(), {
    ...locked(102),
    "pdf-worker": ({ from, count }) => ({
      ok: true,
      build: "p1",
      pages: Array.from({ length: count }, (_, i) => {
        const page = from + i;
        if (page === 1) return { page, text: "", unread: "no-text-recovered" };
        if (page === 2) return { page, text: "", unread: "page-unreadable" };
        return { page, text: `opened ${page}`, unread: null };
      }),
    }),
  });
  assert.deepEqual(asks, ["format", "pages 0+100", "pdf-worker 0+100", "pdf-worker 100+2"]);
  assert.deepEqual(
    heldRecords(pieces)
      .slice(0, 4)
      .map((page) => page.unread),
    [null, "encrypted", "page-unreadable", null],
  );
  assert.equal(finished.tier, 2);
  assert.deepEqual(finished.counters, { written: 100, skipped: 2, owed: 0, failed: 0 });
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
    "pdf-worker": ({ from, count }) =>
      calls++ > 0
        ? failed({ ended: true })
        : {
            ok: true,
            build: null,
            pages: Array.from({ length: count }, (_, i) => ({ page: from + i, text: "t", unread: null })),
          },
  });
  assert.deepEqual(later.finished.counters, { written: 100, skipped: 3, owed: 0, failed: 0 });
});

test("pages the file declares and that cannot be found keep the reading from being whole", async () => {
  const made = pdf(pagesOf(2), { notes: [{ code: "pages-missing", missing: 3, declared: 5 }] });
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
