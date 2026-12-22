// The pages of a PDF, or the one page of a picture: read by ranges, the PDF worker's text set beside the program's own
// where the ladder asks for it, and each range landed before the next.

import type { FormatRow } from "@civicsmith/found-formats";
import type { NotAPdf, PageBoxes, PdfRangeReading, PdfUnreadable } from "@civicsmith/found-formats-pdf";
import type { Rect } from "@civicsmith/found-passages";
import { glyphs } from "@civicsmith/found-recognisers";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  LadderPage,
  PagesAnswer,
  PageUnread,
  PdfWorkerAnswer,
  ReadingInput,
  StatedWhy,
  StepFailed,
} from "../../contract.ts";
import { mergePdfWorker, needsPdfWorker, picturePages } from "../rules/tiers.ts";
import { isUndecoded, mainProducer, placed, producersAt, withLines } from "./account.ts";
import { isBarePicture, openPicture, type PageRead, pictureMark, readPage } from "./pictures.ts";
import { landed, noFacts, refusedWhole } from "./settle.ts";
import type { Hand, OpenPicture, RangeAt, Reading, StoredFacts, StoredFirst } from "./state.ts";

const RANGE = readBounds.reading.pdf_range_pages.standard;
const PAGES_MAX = readBounds.document.pages;

/** The most characters of a title, as `found/formats` gives one. */
const TITLE_CHARS = 200;

/** A title with its white space made single spaces, `null` for one that shows nothing. */
function titleOf(stated: string | undefined): string | null {
  const title = Array.from((stated ?? "").replace(/\s+/g, " ").trim())
    .slice(0, TITLE_CHARS)
    .join("")
    .trimEnd();
  return glyphs(title) > 0 ? title : null;
}

const boxesOf = (boxes: PageBoxes | null): StoredFacts["pageBoxes"] =>
  boxes &&
  boxes.boxes.map(
    ({ mediaBox }, at) => [mediaBox, boxes.ofPage.flatMap((box, page) => (box === at ? [page] : []))] as const,
  );

// ---- which pages next ----

/** The reading at the pages from `from`: inside a range that failed the asking goes on by halves of what is left of it,
 *  past it by whole ranges again; past the last page come the pictures. */
function onwards(reading: Reading, from: number, failing: number | null, encrypted: boolean): Reading {
  const total = reading.pageCount ?? Number.POSITIVE_INFINITY;
  if (from >= total) return { ...reading, at: { at: "pictures" } };
  const inside = failing !== null && from < failing;
  const range: RangeAt = {
    from,
    count: Math.min(inside ? Math.ceil((failing - from) / 2) : RANGE, total - from),
    failing: inside ? failing : null,
  };
  return { ...reading, at: encrypted ? { at: "pdf-worker", hand: null, ...range } : { at: "pages", ...range } };
}

// ---- pages read ----

/** Why a page is unread, or `null` where it is read or has nothing on it. */
function unreadOf(page: LadderPage, ocr: boolean): PageUnread | null {
  // canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
  const asPicture = ocr ? "not-reached" : "no-ocr-worker";
  if (picturePages([page]).length > 0) return asPicture;
  if (glyphs(page.text) > 0) return null;
  if (page.undetermined.some((mark) => mark.reason === "page-unreadable")) return "page-unreadable";
  if (page.undetermined.some(isUndecoded)) return "undecoded";
  return isBarePicture(page) ? asPicture : null;
}

/** Pages settled as far as the text layer goes: each with its text and the tier that gave it, or why it has none. */
interface Settled {
  readonly pages: readonly LadderPage[];
  readonly tier2: { readonly pages: ReadonlySet<number>; readonly build: string | null } | null;
  readonly regions: Hand["regions"];
  readonly unread: (page: LadderPage) => PageUnread | null;
}

/** Lands pages, and goes on at `from`. A page an earlier reading transcribed keeps that reading where it is still a
 *  picture; a picture the OCR worker is to be asked for waits for its turn. */
async function landPages(
  reading: Reading,
  { pages, tier2, regions, unread }: Settled,
  next: Reading,
): Promise<Reading> {
  const { ocr } = reading.told.workers;
  const first = pages[0]?.page ?? 0;
  const kept: number[] = [];
  const reads: PageRead[] = [];
  const pictures: OpenPicture[] = [];
  const main = placed(reading.producers, mainProducer(reading, 1));
  const own = placed(reading.ways, { by: "layer", tier: 1 });
  let { list: producers } = main;
  let { list: ways } = own;
  let of2 = main.at;
  let way2 = own.at;
  if (tier2 !== null && tier2.pages.size > 0) {
    const worker = placed(producers, {
      tier: 2,
      program: "pdf-worker",
      build: tier2.build,
      engine: null,
      version: null,
    });
    const way = placed(ways, { by: "layer", tier: 2 });
    producers = worker.list;
    ways = way.list;
    of2 = worker.at;
    way2 = way.at;
  }
  const keptLines = new Map(reading.kept.map((line) => [line.page, line]));
  const lines = [];
  for (const page of pages) {
    const why = unread(page);
    const isPicture = picturePages([page]).length > 0;
    const held = keptLines.get(page.page);
    if (held !== undefined && (isPicture || isBarePicture(page))) {
      kept.push(page.page);
      lines.push(held);
      continue;
    }
    const at2 = tier2?.pages.has(page.page) ?? false;
    const by = [at2 ? of2 : main.at];
    const at = [at2 ? way2 : own.at];
    const painted = regions === null ? null : (regions[page.page - first] ?? []);
    const read = await readPage({
      page,
      producers: producersAt(producers, by),
      by,
      ways: at,
      unread: why,
      regions: painted,
    });
    reads.push(read);
    lines.push(read.line);
    if (isPicture && ocr && why === "not-reached") {
      const hasText = read.line.glyphs > 0;
      pictures.push({
        ...openPicture(page, painted, [...reading.pictures, ...pictures]),
        by: hasText ? by : [],
        ways: hasText ? at : [],
        standing: false,
      });
    }
  }
  const to = first + pages.length;
  const total = reading.pageCount ?? to;
  return landed(
    {
      ...next,
      producers,
      ways,
      pages: withLines(reading.pages, lines),
      pictures: [...reading.pictures, ...pictures],
      kept: reading.kept.filter((line) => line.page >= to),
    },
    {
      units: reads.flatMap((read) => read.units),
      pages: reads.map((read) => read.record),
      kept,
      scope: first === 0 && to >= total ? null : { of: "pages", from: first, to },
    },
  );
}

/** Pages nobody read, landed with why. */
const landUnread = (
  reading: Reading,
  range: { readonly from: number; readonly count: number },
  why: PageUnread,
  next: Reading,
): Promise<Reading> =>
  landPages(
    reading,
    {
      pages: Array.from({ length: range.count }, (_, i) => ({ page: range.from + i, text: "", undetermined: [] })),
      tier2: null,
      regions: null,
      unread: () => why,
    },
    next,
  );

// ---- a picture ----

/** A picture file is a document of one page, which is a picture. */
export function openPictureFile(
  reading: Reading,
  row: FormatRow,
  detection: StoredFirst["detection"],
): Promise<Reading> {
  const opened: Reading = {
    ...reading,
    pageCount: 1,
    facts: { ...noFacts(row.container), pages: 1 },
    first: { detection, title: null, head: null, structure: null, pageCount: 1, notes: [] },
    at: { at: "pictures" },
  };
  const page: LadderPage = { page: 0, text: "", undetermined: [pictureMark(0)] };
  return landPages(
    opened,
    { pages: [page], tier2: null, regions: null, unread: (of) => unreadOf(of, reading.told.workers.ocr) },
    opened,
  );
}

// ---- a PDF ----

export const openPdfFile = (reading: Reading, row: FormatRow, detection: StoredFirst["detection"]): Reading => ({
  ...reading,
  facts: noFacts(row.container),
  first: { detection, title: null, head: null, structure: null, pageCount: null, notes: [] },
  at: { at: "pages", from: 0, count: RANGE, failing: null },
});

/** What the first range says of the document. */
function counted(reading: Reading, range: PdfRangeReading): Reading {
  if (reading.pageCount !== null) return reading;
  const { pages, notes, metadata, pageBoxes, producer } = range;
  // Pages the file declares and nobody found are left out of its count, and never silently.
  const missing = notes.reduce((n, note) => n + (note.code === "pages-missing" ? note.missing : 0), 0);
  return {
    ...reading,
    pageCount: pages,
    layerMaker: producer,
    facts: reading.facts && { ...reading.facts, pages, pageBoxes: boxesOf(pageBoxes) },
    first: reading.first && { ...reading.first, title: titleOf(metadata?.title), pageCount: pages, notes },
    tally: { ...reading.tally, skipped: reading.tally.skipped + missing },
  };
}

const failure = (answer: StepFailed): StatedWhy =>
  answer.ended ? { why: "reader-ended" } : { why: "reader-failed", code: answer.code };

/** A range that was not read and will not be: asked for again by halves, until one page alone is given up. Where the
 *  document's pages are not even counted, the page after the first is tried once before the document is. */
function halved(reading: Reading, at: RangeAt, answer: StepFailed): Promise<Reading> | Reading {
  if (at.count > 1)
    return {
      ...reading,
      at: { at: "pages", from: at.from, count: Math.floor(at.count / 2), failing: at.from + at.count },
    };
  const unread: PageUnread = answer.ended ? "reader-ended" : "page-unreadable";
  if (reading.pageCount === null)
    return at.from > 0
      ? refusedWhole(reading, failure(answer))
      : {
          ...reading,
          lost: { page: at.from, unread },
          at: { at: "pages", from: at.from + 1, count: 1, failing: null },
        };
  return landUnread(reading, { from: at.from, count: 1 }, unread, onwards(reading, at.from + 1, at.failing, false));
}

/** The answer is a range that begins at another page. */
export const isElsewhere = (at: RangeAt, answer: { readonly ok: boolean; readonly range?: PdfRangeReading }): boolean =>
  answer.range !== undefined && answer.range.from !== at.from;

export async function takePages(
  reading: Reading,
  at: RangeAt,
  answer: PagesAnswer | NotAPdf | PdfUnreadable | StepFailed,
): Promise<Reading> {
  if (!answer.ok) {
    if ("again" in answer) return answer.again ? reading : halved(reading, at, answer);
    // A file that opened once is a PDF: a later range of it that cannot be read is that range's failure.
    return reading.pageCount === null
      ? refusedWhole(reading, { why: "refused", refusal: answer })
      : halved(reading, at, { ok: false, code: answer.code, again: false, ended: false });
  }
  const { range } = answer;
  const { workers } = reading.told;
  const encrypted = range.final === true || (range.pages === 0 && range.notes.some(({ code }) => code === "encrypted"));
  if (encrypted && (!workers.pdf || range.pages === 0)) return refusedWhole(reading, { why: "encrypted" });
  // A PDF has a page, so a file in which none was found is damaged and not empty.
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  if (range.pages === 0)
    return refusedWhole(reading, { why: "refused", refusal: { ok: false, code: "pdf-unreadable" } });
  // canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
  if (range.pages > PAGES_MAX.standard)
    return refusedWhole(reading, {
      why: "refused",
      refusal: { ok: false, code: "over-limit", key: PAGES_MAX.key, limit: PAGES_MAX.standard, size: range.pages },
    });
  let known = counted(reading, range);
  const total = known.pageCount ?? range.pages;
  if (known.lost !== null) {
    // The page given up before the pages were counted is landed now, and this range is asked for again after it.
    const { page, unread } = known.lost;
    known = { ...known, lost: null };
    return landUnread(known, { from: page, count: 1 }, unread, onwards(known, page + 1, null, encrypted));
  }
  if (encrypted) return onwards(known, at.from, null, true);
  // The pages from the first asked for, as far as they follow one another: any other is asked for in its turn.
  const pages: LadderPage[] = [];
  for (const { page, text, undetermined } of range.text.pages) {
    const due = at.from + pages.length;
    if (page === due && due < Math.min(total, at.from + at.count)) pages.push({ page, text, undetermined });
  }
  if (pages.length === 0) return halved(known, at, { ok: false, code: "no-page-read", again: false, ended: false });
  const hand: Hand = { pages, regions: regionsOf(range, at.from, pages.length) };
  if (workers.pdf && needsPdfWorker(pages))
    return { ...known, at: { at: "pdf-worker", hand, from: at.from, count: pages.length, failing: at.failing } };
  return landHand(known, at, hand, null);
}

/** The rectangles of the pictures on each page of a range, or `null` where they could not be listed. */
function regionsOf(range: PdfRangeReading, from: number, count: number): Hand["regions"] {
  if (range.images === null) return null;
  const regions: Rect[][] = Array.from({ length: count }, () => []);
  for (const { page, rect } of range.images) regions[page - from]?.push(rect);
  return regions;
}

/** Lands the range in hand, with what the PDF worker gave of it. */
function landHand(reading: Reading, at: RangeAt, hand: Hand, answer: PdfWorkerAnswer | null): Promise<Reading> {
  const asked = new Set(hand.pages.map((page) => page.page));
  const merged =
    answer === null
      ? null
      : mergePdfWorker(
          hand.pages,
          answer.pages.filter(({ page }) => asked.has(page)),
        );
  return landPages(
    reading,
    {
      pages: merged?.pages ?? hand.pages,
      tier2: merged && { pages: new Set(merged.tier2), build: answer?.build ?? null },
      regions: hand.regions,
      unread: (page) => unreadOf(page, reading.told.workers.ocr),
    },
    onwards(reading, at.from + hand.pages.length, at.failing, false),
  );
}

export async function takePdfWorker(
  reading: Reading,
  at: RangeAt & { readonly hand: Hand | null },
  answer: PdfWorkerAnswer | StepFailed,
): Promise<Reading> {
  if (!answer.ok && answer.again) return reading;
  // canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
  if (at.hand !== null) return landHand(reading, at, at.hand, answer.ok ? answer : null);
  return takeEncrypted(reading, at, answer);
}

/** An encrypted document's pages, which only the PDF worker reads: what it left unread stays so, since no picture of an
 *  encrypted document is read. */
function takeEncrypted(reading: Reading, at: RangeAt, answer: PdfWorkerAnswer | StepFailed): Promise<Reading> {
  const next = onwards(reading, at.from + at.count, null, true);
  if (!answer.ok) {
    if (reading.pages.length === 0 && reading.n === 0)
      return refusedWhole(reading, answer.ended ? { why: "reader-ended" } : { why: "encrypted" });
    return landUnread(reading, at, answer.ended ? "reader-ended" : "encrypted", next);
  }
  const inRange = (page: number): boolean => page >= at.from && page < at.from + at.count;
  const given = answer.pages.filter(({ page }) => inRange(page));
  const whys = new Map(given.map(({ page, unread }) => [page, unread]));
  const merged = mergePdfWorker([], given);
  const read = new Map(merged.pages.map((page) => [page.page, page]));
  return landPages(
    reading,
    {
      pages: Array.from({ length: at.count }, (_, i): LadderPage => {
        const page = at.from + i;
        return read.get(page) ?? { page, text: "", undetermined: [] };
      }),
      tier2: { pages: new Set(merged.tier2), build: answer.build },
      regions: null,
      unread: ({ page, text }) => {
        if (glyphs(text) > 0) return null;
        return whys.get(page) === "page-unreadable" ? "page-unreadable" : "encrypted";
      },
    },
    next,
  );
}

/** Whether the file is over its kind's published limit, as the refusal states it. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export function overLimit(row: FormatRow, { size }: Pick<ReadingInput, "size">): StatedWhy | null {
  const [kind, name] = row.limit;
  const bounds: Readonly<Record<string, { readonly standard: number; readonly key: typeof PAGES_MAX.key }>> =
    readBounds[kind] as never;
  const limit = bounds[name];
  if (limit === undefined || size <= limit.standard) return null;
  return {
    why: "refused",
    refusal: { ok: false, code: "over-limit", key: limit.key, limit: limit.standard, size },
  };
}
