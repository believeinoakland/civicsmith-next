import assert from "node:assert/strict";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import { type CapLetter, calibrationsOf, derivationCap, type Step } from "@civicsmith/found-text-chain";
import { nextStep, type OcrWorkerAnswer, stateJson } from "../contract.ts";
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
  ocr,
  ocrAnswer,
  ocrRefused,
  pdf,
  type Readers,
  rangeOf,
  scan,
  textOf,
  told,
  workerRead,
} from "./machine-support.ts";
import { by, line, mark, missing } from "./rules-support.ts";

const scans = (count: number): MadePage[] => Array.from({ length: count }, (_, i) => scan(i));

/** The OCR worker answering some pages in its own way, and the rest as they read. */
const except = (own: { readonly [page: number]: ReturnType<NonNullable<Readers["ocr-worker"]>> }): Readers => ({
  ...ocr,
  "ocr-worker": ({ page }) => own[page] ?? ocrAnswer(page, `scan ${page}`),
});

// canon:xn4v9a — The OCR worker reads one page, or one picture a member asked for, per call and answers in lines, each with its rectangle
test("a scan is read page by page, each landed with its lines, the calibration asked for once", async () => {
  const { pieces, finished, asks } = await drive(told(), { ...pdf(scans(3)), ...ocr });
  assert.deepEqual(asks, ["format", "pages 0+100", "ocr 0", "calibration", "ocr 1", "ocr 2"]);
  assert.deepEqual(
    pieces.map(({ n, progress, counters, chain }) => [n, progress.read, counters.owed, chain?.map(({ step }) => step)]),
    [
      [0, 0, 3, undefined],
      [1, 1, 2, ["pixels", "ocr"]],
      [2, 2, 1, ["pixels", "ocr"]],
      [3, 3, 0, ["pixels", "ocr"]],
    ],
  );
  assert.deepEqual(pieces[2]?.lines, [line(1, "scan 1", 0.9)]);
  assert.deepEqual(pieces[2]?.pages[0]?.producers, [
    { tier: 3, program: "ocr-worker", build: "o1", engine: "tess", version: "5.3" },
  ]);
  assert.deepEqual(pieces[2]?.pages[0]?.marks, []);
  assert.equal(finished.completeness, "whole");
  assert.equal(finished.tier, 3);
  assert.ok(finished.chain);
  assert.deepEqual(derivationCap(finished.chain), { letter: "C" });
  assert.deepEqual(finished.words, { read: 6, total: 6 });
});

test("a recognizer is given the first page read of a scan, which had no text before", async () => {
  const { pieces, finished } = await drive(told({ first: [2] }), { ...pdf([folio(0, "1"), scan(1), scan(2)]), ...ocr });
  assert.equal(pieces[0]?.classify, null, "a page number says nothing of the document");
  assert.deepEqual(pieces[1]?.classify, {
    text: { pages: [{ page: 2, text: "scan 2" }], undetermined: [] },
    scope: { of: "pages", from: 2, to: 3 },
  });
  assert.deepEqual(finished.provenance.scope, { of: "pages", from: 2, to: 3 });
  assert.equal(finished.provenance.chars, 6);
});

test("the pages asked for first are read before the others, in their order", async () => {
  const { asks } = await drive(told({ first: [3, 9, 1, 3] }), { ...pdf(scans(5)), ...ocr });
  assert.deepEqual(
    asks.filter((ask) => ask.startsWith("ocr")),
    ["ocr 3", "ocr 1", "ocr 0", "ocr 2", "ocr 4"],
  );
});

test("a picture file is one page, page 0, read by the OCR worker", async () => {
  const { pieces, finished, asks } = await drive(told(), { ...ocr, format: () => detected("jpeg") });
  assert.deepEqual(asks, ["format", "ocr 0", "calibration"]);
  assert.deepEqual(pieces[0]?.first?.pageCount, 1);
  assert.deepEqual(textOf(heldUnits(pieces)), [[0, "scan 0"]]);
  assert.equal(finished.facts?.container, "image");
  assert.equal(finished.facts?.pages, 1);
  assert.deepEqual(finished.provenance.scope, null);
});

// canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
test("with no OCR worker a scan is owed, has no chain, and nothing is claimed of its text", async () => {
  const { finished, pieces } = await drive(told({ workers: { pdf: true, ocr: false } }), pdf(scans(2)));
  assert.deepEqual(finished.owed, [
    { page: 0, why: "no-ocr-worker" },
    { page: 1, why: "no-ocr-worker" },
  ]);
  assert.equal(finished.completeness, "partial");
  assert.equal(finished.chain, null);
  assert.equal(finished.tier, null);
  assert.deepEqual(finished.words, { read: 0, total: null });
  assert.equal(finished.provenance.noDigest, "no-text-read");
  assert.equal(pieces[0]?.pages[0]?.marks[0]?.reason, "no-text-layer");
});

// canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
test("each page the OCR worker does not read says why, keeps its mark, and is owed or settled by that", async () => {
  const other = { name: "tess", version: "6" };
  const low = { ...ocrAnswer(7, "x"), lines: [line(7, "too faint here", 0.1)] };
  const { pieces, finished } = await drive(told({ confidenceFloor: 0.5 }), {
    ...pdf(scans(11)),
    ...except({
      1: ocrRefused("page-refused", "frame-too-large"),
      2: ocrRefused("not-legible", "not-legible", { words: 20, read: 2 }),
      3: ocrRefused("nothing-read", "nothing-read"),
      4: failed({ code: "unreachable" }),
      5: failed({ ended: true, code: "ended" }),
      6: ocrAnswer(6, "other build", { engine: other }),
      7: low,
      8: ocrAnswer(3, "another page's text"),
      9: { ...ocrAnswer(9, ""), lines: [] },
    }),
  });
  const records = heldRecords(pieces);
  assert.deepEqual(
    records.map((page) => [page.unread, page.refusal]),
    [
      [null, null],
      ["refused", "frame-too-large"],
      ["not-legible", "not-legible"],
      ["nothing-read", "nothing-read"],
      ["worker-failed", "unreachable"],
      ["reader-ended", "ended"],
      ["engine-differs", null],
      ["below-floor", null],
      ["worker-failed", "page-not-asked"],
      ["nothing-read", null],
      [null, null],
    ],
  );
  assert.equal(records[2]?.legible, 0.1);
  for (const page of records.slice(1, 10)) assert.equal(page.marks[0]?.reason, "no-text-layer");
  assert.deepEqual(textOf(heldUnits(pieces)), [
    [0, "scan 0"],
    [10, "scan 10"],
  ]);
  assert.deepEqual(finished.counters, { written: 2, skipped: 5, owed: 4, failed: 0 });
  assert.deepEqual(
    finished.owed.map(({ page }) => page),
    [1, 4, 6, 8],
  );
});

test("the first engine that answers is the reading's, though its page held nothing", async () => {
  const { finished } = await drive(told(), {
    ...pdf(scans(2)),
    ...except({
      0: { ...ocrAnswer(0, ""), lines: [] },
      1: ocrAnswer(1, "x", { engine: { name: "other", version: "1" } }),
    }),
  });
  assert.deepEqual(finished.owed, [{ page: 1, why: "engine-differs" }]);
});

test("a page whose worker may answer later stays the one asked for", async () => {
  let calls = 0;
  const { asks, finished } = await drive(told(), {
    ...pdf(scans(1)),
    ...ocr,
    "ocr-worker": ({ page }) => (calls++ < 2 ? failed({ again: true }) : ocrAnswer(page, "read")),
  });
  assert.deepEqual(asks.slice(2), ["ocr 0", "ocr 0", "ocr 0", "calibration"]);
  assert.equal(finished.completeness, "whole");
});

// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
// canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
test("lines under the floor, without a rectangle or of another page are no text of the page", async () => {
  const lines = [line(0, "kept", 0.9), line(0, "three faint words", 0.2), line(4, "another page", 0.9)];
  const read = await drive(told({ confidenceFloor: 0.5 }), {
    ...pdf(scans(1)),
    ...except({ 0: { ...ocrAnswer(0, ""), lines } }),
  });
  assert.deepEqual(textOf(heldUnits(read.pieces)), [[0, "kept"]]);
  assert.deepEqual(read.finished.words, { read: 1, total: 4 }, "the words discarded are counted");
  assert.deepEqual(read.pieces[1]?.lines, [lines[0]]);
  const unplaced = { ...line(0, "nowhere", 0.9), source: null as never };
  const bare = await drive(told(), {
    ...pdf(scans(1)),
    ...except({ 0: { ...ocrAnswer(0, ""), lines: [line(0, "kept", 0.9), unplaced] } }),
  });
  assert.deepEqual(bare.finished.words, { read: 1, total: null }, "nobody counted a line that was dropped");
});

test("a page partly legible says so beside its text", async () => {
  const { pieces } = await drive(told(), {
    ...pdf(scans(1)),
    ...except({ 0: ocrAnswer(0, "half", { legibility: { words: 10, read: 5 } }) }),
  });
  const [page] = heldRecords(pieces);
  assert.deepEqual([page?.legible, page?.partlyLegible, page?.unread], [0.5, true, null]);
});

test("a page number stays with its page when its picture cannot be read", async () => {
  const { pieces, finished } = await drive(told(), {
    ...pdf([folio(0, "17")]),
    ...except({ 0: ocrRefused("nothing-read", "nothing-read") }),
  });
  assert.deepEqual(textOf(heldUnits(pieces)), [[0, "17"]]);
  assert.equal(heldRecords(pieces)[0]?.unread, "nothing-read");
  assert.deepEqual(
    finished.chain?.map(({ step }) => step),
    ["layer"],
  );
});

// canon:vv43kp — A page has a text layer when something on it shows text
test("a page whose layer shows only white space beside a picture is read from its picture, and never called blank", async () => {
  const page = pdf([{ text: " ", marks: [mark(0, "image-content-undetermined")] }]);
  const { finished, pieces } = await drive(told(), { ...page, ...ocr });
  assert.equal(heldUnits(pieces).length, 1);
  assert.deepEqual([finished.owed, finished.completeness], [[], "whole"]);
  const without = await drive(told({ workers: { pdf: true, ocr: false } }), page);
  assert.deepEqual(without.finished.owed, [{ page: 0, why: "no-ocr-worker" }]);
});

// ---- the engine's letter ----

const letters = async (more: Partial<Readers>, conversion: Step | null = null) => {
  const { finished } = await drive(told({ conversion }), { ...pdf(scans(2)), ...ocr, ...more });
  return finished.chain?.map(({ step, cap, measuredBy, calibration }) => [
    step,
    cap,
    measuredBy ?? null,
    calibration ?? null,
  ]);
};

// canon:8yraw6 — Calibration
test("a live calibration stands in place of the letter the worker states, and one not read is none", async () => {
  const live = { id: "cal-1", letter: "B", measuredBy: "team pages" } as const;
  assert.deepEqual(await letters({ calibration: () => ({ ok: true, calibration: live }) }), [
    ["pixels", "B", "team pages", "cal-1"],
    ["ocr", "B", "team pages", "cal-1"],
  ]);
  const worker = [
    ["pixels", "C", "m-1", null],
    ["ocr", "C", "m-1", null],
  ];
  assert.deepEqual(await letters({ calibration: () => failed() }), worker);
  assert.deepEqual(await letters({ calibration: () => ({ ok: true, calibration: { ...live, id: " " } }) }), worker);
  const unlettered = { ...live, letter: "a" as CapLetter };
  assert.deepEqual(await letters({ calibration: () => ({ ok: true, calibration: unlettered }) }), worker);
  let calls = 0;
  const later = await drive(told(), {
    ...pdf(scans(1)),
    ...ocr,
    calibration: () => (calls++ === 0 ? failed({ again: true }) : { ok: true, calibration: live }),
  });
  assert.ok(later.finished.chain);
  assert.deepEqual(calibrationsOf(later.finished.chain), ["cal-1"]);
});

// canon:cbkx1t — Every derivation step weakens and none strengthens; the cap is the minimum over the steps
test("an engine's letter is no stronger than that of the conversion it read behind", async () => {
  const conversion: Step = { step: "convert", engine: "host", format: "pdf", cap: "C", calibration: "cal-h" };
  const strong: Partial<Readers> = { "ocr-worker": ({ page }) => ocrAnswer(page, "text", { cap: "A" }) };
  assert.deepEqual(
    (await letters(strong, conversion))?.map(([step, cap]) => [step, cap]),
    [
      ["convert", "C"],
      ["pixels", "C"],
      ["ocr", "C"],
    ],
  );
  assert.equal((await letters(strong))?.[0]?.[1], "A");
});

// canon:e9kdw0 — A chain, never a token
test("an engine that does not say which it is is not believed, whatever it read", async () => {
  for (const engine of [
    { name: "", version: "5" },
    { name: "tess", version: " " },
  ]) {
    const { finished, asks } = await drive(told(), {
      ...pdf(scans(1)),
      "ocr-worker": () => ocrAnswer(0, "text", { engine }),
    });
    assert.deepEqual(asks.at(-1), "ocr 0");
    assert.deepEqual(finished.owed, [{ page: 0, why: "worker-failed" }]);
    assert.equal(finished.chain, null);
  }
  const { engine: _, ...nameless } = ocrAnswer(0, "text");
  const { finished } = await drive(told(), { ...pdf(scans(1)), "ocr-worker": () => nameless as OcrWorkerAnswer });
  assert.deepEqual(finished.owed, [{ page: 0, why: "worker-failed" }]);
});

// ---- what the state holds ----

test("the state keeps no text of a page landed, and a page number of any length stays short", async () => {
  const secret = "council minutes ".repeat(500);
  const long = `7${"\ufffd ".repeat(50_000)}8`;
  let state = begun(told());
  const pages: MadePage[] = [{ text: secret }, folio(1, long)];
  state = await answered(state, { to: "format", answer: detected("pdf") });
  state = await answered(state, { to: "pages", answer: { ok: true, range: rangeOf(pages, { from: 0, count: 2 }) } });
  assert.ok(JSON.stringify(stateJson(state)).includes("council minutes"));
  state = await answered(state, { to: "land", n: 0 });
  const kept = JSON.stringify(stateJson(state));
  assert.ok(!kept.includes("council"));
  assert.ok(kept.length < 4000, `${kept.length} characters`);
  state = await answered(state, { to: "ocr-worker", answer: ocrAnswer(1, "scan") });
  state = await answered(state, { to: "calibration", answer: { ok: true, calibration: null } });
  const step = nextStep(state);
  assert.ok(step.ask === "land");
  assert.deepEqual(textOf(step.piece.units), [[1, "7 8\nscan"]]);
});

test("a hostile page's marks and pictures do not grow the state past the reader's own ceilings", async () => {
  const most = readBounds.pdf.image_placements.standard;
  const rect = [0, 0, 1, 1] as const;
  const image = {
    kind: "image",
    rect,
    mime: null,
    name: null,
    inline: false,
    width: 1,
    height: 1,
    filters: [],
    axisAligned: true,
  } as const;
  const pages: MadePage[] = [{ text: "9", marks: [mark(0, "image-content-unread"), ...missing(0, 5000)] }, scan(1)];
  const images = [...Array.from({ length: most }, () => ({ ...image, page: 0 })), { ...image, page: 1 }];
  let state = await answered(begun(told({ workers: { pdf: false, ocr: true } })), {
    to: "format",
    answer: detected("pdf"),
  });
  state = await answered(state, {
    to: "pages",
    answer: { ok: true, range: rangeOf(pages, { from: 0, count: 2 }, { images }) },
  });
  state = await answered(state, { to: "land", n: 0 });
  state = await answered(state, { to: "ocr-worker", answer: ocrAnswer(0, "scan") });
  state = await answered(state, { to: "calibration", answer: { ok: true, calibration: null } });
  const step = nextStep(state);
  assert.ok(step.ask === "land");
  assert.deepEqual(
    step.piece.pages[0]?.marks.map(({ reason, count }) => [reason, count]),
    [["no-tounicode", 5000 * 14]],
    "the characters are still counted",
  );
  assert.equal(step.piece.pages[0]?.pictures?.length, most);
  state = await answered(state, { to: "land", n: 1 });
  state = await answered(state, { to: "ocr-worker", answer: ocrAnswer(1, "scan") });
  const second = nextStep(state);
  assert.ok(second.ask === "land");
  assert.equal(second.piece.pages[0]?.pictures, null, "past the ceiling they are stated as not listed");
});

test("the state of the longest scan holds a few numbers a page, and long rectangles do not grow it past its room", async () => {
  const count = readBounds.document.pages.standard;
  const pages = scans(count);
  const imagesOf = (each: number) =>
    pages.flatMap((_, page) =>
      Array.from(
        { length: each },
        () =>
          ({
            kind: "image",
            page,
            rect: [0.123456789012, 0.123456789012, 612.123456789, 792.123456789],
            mime: null,
            name: null,
            inline: false,
            width: 1,
            height: 1,
            filters: [],
            axisAligned: true,
          }) as const,
      ),
    );
  const sizeOf = async (each: number): Promise<number> => {
    const images = imagesOf(each);
    let state = await answered(begun(told()), { to: "format", answer: detected("pdf") });
    for (let step = nextStep(state); step.ask === "pages"; step = nextStep(state)) {
      const { from, count: asked } = step;
      const range = rangeOf(pages, step, {
        images: images.slice(from * each, (from + asked) * each),
      });
      state = await answered(state, { to: "pages", answer: { ok: true, range } });
      const land = nextStep(state);
      assert.ok(land.ask === "land");
      state = await answered(state, { to: "land", n: land.piece.n });
    }
    assert.equal(nextStep(state).ask, "ocr-worker");
    return JSON.stringify(stateJson(state)).length;
  };
  const one = await sizeOf(1);
  assert.ok(one / count < 260, `${one / count} characters a page`);
  const many = await sizeOf(13);
  assert.ok(many - one < readBounds.pdf.image_placements.standard * 16, `${many} characters`);
});

// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
// canon:7kjcr1 — Reading provenance
test("a page that gave no text names who was asked for it and answered, and no producer", async () => {
  const [main, worker] = [by(1, "main"), { ...by(2, "pdf-worker"), build: "p1" }];
  const engine = { ...by(3, "ocr-worker", "tess", "5.3"), build: "o1" };
  const first = await drive(told({ confidenceFloor: 0.5 }), {
    ...pdf([
      scan(0),
      scan(1),
      scan(2),
      scan(3),
      scan(4),
      { text: "", marks: missing(5, 9) },
      { text: "", marks: [mark(6, "page-unreadable")] },
    ]),
    "pdf-worker": (step) =>
      workerRead(step, { 5: { text: "", unread: "no-text-recovered" }, 6: { text: "", unread: "page-unreadable" } }),
    ...except({
      0: ocrRefused("nothing-read", "nothing-read"),
      1: ocrRefused("not-legible", "not-legible", { words: 20, read: 2 }),
      2: { ...ocrAnswer(2, "x"), lines: [line(2, "too faint here", 0.1)] },
      3: failed(),
    }),
  });
  assert.deepEqual(
    heldRecords(first.pieces).map(({ unread, producers, triedBy }) => [unread, producers, triedBy]),
    [
      ["nothing-read", [], [main, worker, engine]],
      ["not-legible", [], [main, worker, engine]],
      ["below-floor", [], [main, worker, engine]],
      ["worker-failed", [], [main, worker]],
      [null, [engine], [main, worker, engine]],
      ["undecoded", [], [main, worker]],
      ["page-unreadable", [], [worker]],
    ],
  );
  assert.deepEqual(
    first.finished.provenance.producers.map(({ producer }) => producer),
    [engine],
  );
  // One asked for again in vain stands as it was read, and the reading says who was asked now.
  const purpose = { read: "ocr-pages", pages: [4], held: heldOf(first) } as const;
  const again = await drive(told({ purpose }), {
    "ocr-worker": () => ({ ...ocrRefused("nothing-read", "nothing-read"), engine: { name: "tess", version: "6" } }),
  });
  assert.deepEqual(again.pieces[0]?.stood, [
    { page: 4, unread: "nothing-read", refusal: "nothing-read", triedBy: [{ ...engine, version: "6" }] },
  ]);
});
