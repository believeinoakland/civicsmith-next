// The pages of a PDF, or the one page of a picture: read by ranges, the PDF worker's text set beside the program's own
// where the ladder asks for it, and each range landed before the next.

import type { FormatRow } from "@civicsmith/found-formats";
import type { NotAPdf, Note, PageBoxes, PdfRangeReading, PdfUnreadable } from "@civicsmith/found-formats-pdf";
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
import { placesOf } from "../rules/line-places.ts";
import { mergePdfWorker, needsPdfWorker, picturePages, picturesUnlisted } from "../rules/tiers.ts";
import { isUndecoded, mainProducer, placed, producersAt, withLines } from "./account.ts";
import { emptyBeside, gathered, isReached, propertiesOf, restTaken } from "./beside.ts";
import { inAskOrder, openPicture, type PageRead, pictureMark, readPage, roomFor } from "./pictures.ts";
import { failedWhy, landed, noFacts, refusedWhole, unreadBy } from "./settle.ts";
import type { Hand, LinesAt, OpenPicture, RangeAt, Reading, StoredFacts, StoredFirst } from "./state.ts";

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

/** The box of a page, `null` where it isn't known. */
const boxAt = ({ facts }: Reading, page: number): Rect | null =>
  facts?.pageBoxes?.find(([, of]) => of.includes(page))?.[0] ?? null;

/** The boxes known, with those of the pages a further range tells of: a page keeps the first told of it. */
function withBoxes(known: StoredFacts["pageBoxes"], more: PageBoxes | null, pages: number): StoredFacts["pageBoxes"] {
  const has = new Set(known?.flatMap(([, of]) => of));
  if (more === null || has.size >= pages) return known;
  const boxes = [...(known ?? [])];
  for (const [box, of] of boxesOf(more) ?? []) {
    const added = of.filter((page) => !has.has(page));
    if (added.length === 0) continue;
    const at = boxes.findIndex(([held]) => held.join() === box.join());
    boxes[at < 0 ? boxes.length : at] = [box, [...(boxes[at]?.[1] ?? []), ...added]];
  }
  return boxes;
}

// ---- which pages next ----

/** The reading at the pages from `from`, after the range `before`: inside a range that failed the asking goes on by
 *  halves of what is left of it, past it by whole ranges again; past the last page come the pictures. */
function onwards(reading: Reading, from: number, before: RangeAt | null, encrypted: boolean): Reading {
  const total = reading.pageCount ?? Number.POSITIVE_INFINITY;
  if (from >= total) return { ...reading, at: { at: "pictures" } };
  const failing = before?.failing ?? null;
  const range: RangeAt =
    before !== null && failing !== null && from < failing
      ? {
          from,
          count: Math.min(Math.ceil((failing - from) / 2), total - from),
          failing,
          needed: before.needed,
          noted: before.noted,
        }
      : wholly(from, Math.min(RANGE, total - from));
  return { ...reading, at: rangeStep(range, encrypted) };
}

/** A range that is no part of one that failed. */
const wholly = (from: number, count: number): RangeAt => ({ from, count, failing: null, needed: false, noted: false });

/** The step that reads a range: only the PDF worker reads an encrypted document. */
const rangeStep = (range: RangeAt, encrypted: boolean): Reading["at"] =>
  encrypted ? { at: "pdf-worker", hand: null, ...range } : { at: "pages", ...range };

// ---- pages read ----

/** Why the PDF worker, where it was asked, gave no text of a page: what it said of the page, or how it failed on it. */
type NotGiven = PdfWorkerAnswer["pages"][number]["unread"] | ReturnType<typeof unreadBy<"pdf-worker-failed">>;

/** Whether characters are on a page of text that nobody decoded, for which the PDF worker is asked. */
const lacksText = (page: LadderPage): boolean =>
  page.undetermined.some(isUndecoded) && picturePages([page]).length === 0;

/** Why a page is unread, or `null` where it is read or has nothing on it. One that the PDF worker failed on, or was not
 *  given the file for, is unread whatever text it has: the worker has not found that it can't read the rest. */
function unreadOf(page: LadderPage, ocr: boolean, given: NotGiven = null): PageUnread | null {
  // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  if ((given === "file-unavailable" || given === "pdf-worker-failed") && lacksText(page)) return given;
  // canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
  if (picturePages([page]).length > 0) return ocr ? "not-reached" : "no-ocr-worker";
  if (glyphs(page.text) > 0) return null;
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  if (given === "page-over-bound" || (given === "reader-ended" && lacksText(page))) return given;
  if (page.undetermined.some((mark) => mark.reason === "page-unreadable")) return "page-unreadable";
  if (page.undetermined.some(isUndecoded)) return "undecoded";
  return null;
}

/** Pages settled as far as the text layer goes: each with its text and the tier that gave it, or why it has none. */
interface Settled {
  readonly pages: readonly LadderPage[];
  /** The tiers that were asked for a page and answered. */
  readonly triedBy: (page: number) => { readonly main: boolean; readonly worker: boolean };
  readonly tier2: { readonly pages: ReadonlySet<number>; readonly build: string | null } | null;
  readonly regions: Hand["regions"];
  readonly unread: (page: LadderPage) => PageUnread | null;
  /** The code a page's reader or worker refused or failed with. */
  readonly refusal?: (page: LadderPage) => string | null;
  /** Whether the pages needed the PDF worker and none is installed. */
  readonly noPdfWorker?: boolean;
  readonly notes?: readonly Note[];
}

/** Lands pages, and goes on at `from`. A page an earlier reading transcribed keeps that reading unless it now shows text
 *  of its own, more than a page number: one that is still a picture, or that this reading could not read. A picture the
 *  OCR worker is to be asked for waits for its turn, one of which the earlier reading has a part standing until then. */
async function landPages(
  reading: Reading,
  { pages, triedBy, tier2, regions, unread, refusal, noPdfWorker = false, notes = [] }: Settled,
  next: Reading,
): Promise<Reading> {
  const { ocr } = reading.told.workers;
  const first = pages[0]?.page ?? 0;
  const kept: number[] = [];
  const reads: PageRead[] = [];
  const places: LinesAt[] = [];
  const pictures: OpenPicture[] = [];
  const main = placed(reading.producers, mainProducer(reading, 1));
  const own = placed(reading.ways, { by: "layer", tier: 1 });
  let { list: producers } = main;
  let { list: ways } = own;
  let of2 = main.at;
  let way2 = own.at;
  if (tier2 !== null) {
    const worker = placed(producers, {
      tier: 2,
      program: "pdf-worker",
      build: tier2.build,
      engine: null,
      version: null,
    });
    producers = worker.list;
    of2 = worker.at;
    if (tier2.pages.size > 0) {
      const way = placed(ways, { by: "layer", tier: 2 });
      ways = way.list;
      way2 = way.at;
    }
  }
  const keptLines = new Map(reading.kept.map((line) => [line.page, line]));
  const lines = [];
  const room = roomFor(reading.pictures);
  for (const page of pages) {
    const why = unread(page);
    const isPicture = picturePages([page]).length > 0;
    const at2 = tier2?.pages.has(page.page) ?? false;
    const by = [at2 ? of2 : main.at];
    const at = [at2 ? way2 : own.at];
    const asked = triedBy(page.page);
    const tried = [...(asked.main ? [main.at] : []), ...(asked.worker ? [of2] : [])];
    const listed = regions?.[page.page - first];
    const painted = regions === null || listed === null ? null : (listed ?? []);
    const opens = (hasText: boolean, standing: boolean): void =>
      void pictures.push({
        ...openPicture(page, painted, room),
        by: hasText ? by : [],
        ways: hasText ? at : [],
        tried,
        standing,
      });
    const held = keptLines.get(page.page);
    // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
    if (held !== undefined && (isPicture || glyphs(page.text) === 0)) {
      kept.push(page.page);
      lines.push(held);
      if (isPicture && ocr && held.unread !== null) opens(glyphs(page.text) > 0, true);
      continue;
    }
    const read = await readPage({
      page,
      producers: producersAt(producers, by),
      triedBy: producersAt(producers, tried),
      by,
      ways: at,
      unread: why,
      refusal: refusal?.(page) ?? null,
      regions: painted,
      // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
      noPdfWorker: noPdfWorker && !isPicture && page.undetermined.some(isUndecoded),
    });
    reads.push(read);
    lines.push(read.line);
    const its = page.lines == null ? [] : placesOf(page, read.units, boxAt(reading, page.page));
    if (its.length > 0) places.push([page.page, its]);
    if (isPicture && ocr && why === "not-reached") opens(read.line.glyphs > 0, false);
  }
  const to = first + pages.length;
  return landed(
    {
      ...next,
      producers,
      ways,
      pages: withLines(reading.pages, lines),
      pictures: inAskOrder(reading, [...reading.pictures, ...pictures]),
      kept: reading.kept.filter((line) => line.page >= to),
    },
    {
      units: reads.flatMap((read) => read.units),
      pages: reads.map((read) => read.record),
      places,
      kept,
      notes,
    },
  );
}

const nobody = () => ({ main: false, worker: false });

/** Pages nobody read, landed with why and the code their reader or worker gave. */
const landUnread = (
  reading: Reading,
  range: { readonly from: number; readonly count: number },
  { unread, refusal, notes = [] }: Omit<NonNullable<Reading["lost"]>, "page"> & Pick<Settled, "notes">,
  next: Reading,
): Promise<Reading> =>
  landPages(
    reading,
    {
      pages: Array.from({ length: range.count }, (_, i) => ({ page: range.from + i, text: "", undetermined: [] })),
      triedBy: nobody,
      tier2: null,
      regions: null,
      unread: () => unread,
      refusal: () => refusal,
      notes,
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
    first: { detection, title: null, head: null, pageCount: 1, notes: [] },
    at: { at: "pictures" },
  };
  const page: LadderPage = { page: 0, text: "", undetermined: [pictureMark(0)] };
  return landPages(
    opened,
    {
      pages: [page],
      triedBy: nobody,
      tier2: null,
      regions: null,
      unread: (of) => unreadOf(of, reading.told.workers.ocr),
    },
    opened,
  );
}

// ---- a PDF ----

export const openPdfFile = (reading: Reading, row: FormatRow, detection: StoredFirst["detection"]): Reading => ({
  ...reading,
  facts: noFacts(row.container),
  first: { detection, title: null, head: null, pageCount: null, notes: [] },
  beside: emptyBeside,
  at: { at: "pages", ...wholly(0, RANGE) },
});

/** What a range says of the document: the first, all that is told of it; and each, the boxes of its pages, where the
 *  ranges are of files that hold a page each, and, by its notes, what text may be missing
 *  that no page tells of. One of the document whole is noted again with each range, and counted once; and where pages
 *  are missing, that the file is damaged is no loss beside them. */
function counted(before: Reading, range: PdfRangeReading): Reading {
  const { pages, notes, metadata, pageBoxes, producer } = range;
  const isMissing = notes.some(({ code }) => code === "pages-missing");
  const losses = new Map(
    notes
      .filter(({ code, textLost }) => textLost && !before.noted.includes(code))
      .filter(({ code }) => !(isMissing && code === "structure-reconstructed"))
      .map((note) => [note.code, note]),
  );
  // Pages the file declares and nobody found are left out of its count, and never silently.
  const missing = [...losses.values()].reduce((n, note) => n + (note.code === "pages-missing" ? note.missing : 1), 0);
  const reading: Reading = {
    ...before,
    noted: [...before.noted, ...losses.keys()],
    tally: { ...before.tally, skipped: before.tally.skipped + missing },
  };
  if (reading.pageCount !== null)
    return {
      ...reading,
      facts: reading.facts && {
        ...reading.facts,
        pageBoxes: withBoxes(reading.facts.pageBoxes, pageBoxes, reading.pageCount),
      },
    };
  return {
    ...reading,
    pageCount: pages,
    layerMaker: producer,
    beside: reading.beside && { ...reading.beside, properties: propertiesOf(metadata) },
    facts: reading.facts && { ...reading.facts, pages, pageBoxes: boxesOf(pageBoxes) },
    first: reading.first && { ...reading.first, title: titleOf(metadata?.title), pageCount: pages, notes },
  };
}

/** The PDF worker's code for a document that opens only with a password: no smaller range of it would open either. */
const PASSWORD_REQUIRED = "password-required";

/** The PDF worker's codes for a file it reached and does not read, which the same build would give of it again. */
const FILE_REFUSED: ReadonlySet<string> = new Set([PASSWORD_REQUIRED, "document-unreadable", "over-worker-bound"]);

/** Whether the PDF worker's failure is no finding about the pages asked for: it was not ended on them, was given the
 *  file, and did not refuse it. */
const mayPass = ({ ended, unavailable, code }: StepFailed): boolean =>
  !ended && unavailable !== true && !FILE_REFUSED.has(code);

/** A range that was not read and will not be: asked for again by halves, until one page alone is given up. Where nothing
 *  of the document was read before it, the page after the first is tried once before the document is given up. `needed`
 *  says that the PDF worker ended on it. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
function halved(
  reading: Reading,
  at: RangeAt,
  answer: StepFailed,
  {
    encrypted = false,
    needed = at.needed,
    notes = [],
  }: { readonly encrypted?: boolean; readonly needed?: boolean; readonly notes?: readonly Note[] } = {},
): Promise<Reading> | Reading {
  if (at.count > 1) {
    // The notes of the range that gave the document's facts went with them, those of its halves included.
    const noted = at.noted || (at.from === 0 && reading.pageCount !== null);
    const half: RangeAt = {
      from: at.from,
      count: Math.floor(at.count / 2),
      failing: at.from + at.count,
      needed,
      noted,
    };
    return { ...reading, at: rangeStep(half, encrypted) };
  }
  const unread = unreadBy(answer, "page-unreadable");
  if (encrypted ? reading.n === 0 : reading.pageCount === null)
    return at.from > 0 || reading.pageCount === 1
      ? refusedWhole(reading, failedWhy(answer))
      : {
          ...reading,
          lost: { page: at.from, unread, refusal: answer.code },
          at: rangeStep(wholly(at.from + 1, 1), encrypted),
        };
  return landUnread(
    reading,
    { from: at.from, count: 1 },
    { unread, refusal: answer.code, notes },
    onwards(reading, at.from + 1, at, encrypted),
  );
}

/** The first page, given up before another was read, landed now that one was; the reading goes on after it. */
function landLost(reading: Reading, lost: NonNullable<Reading["lost"]>, encrypted: boolean): Promise<Reading> {
  const known = { ...reading, lost: null };
  return landUnread(known, { from: lost.page, count: 1 }, lost, onwards(known, lost.page + 1, null, encrypted));
}

/** The answer is a range that begins at another page. */
export const isElsewhere = (
  at: Pick<RangeAt, "from">,
  answer: { readonly ok: boolean; readonly range?: PdfRangeReading },
): boolean => answer.range !== undefined && answer.range.from !== at.from;

/** Takes pages read again for what one piece could not give of what they hold beside their text, which is landed by
 *  itself. A failure costs the rest of it alone, and is stated. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
export function takeRest(
  reading: Reading,
  answer: PagesAnswer | NotAPdf | PdfUnreadable | StepFailed,
): Promise<Reading> | Reading {
  if (!answer.ok && "again" in answer && answer.again) return reading;
  const beside = reading.beside && restTaken(reading.beside, answer.ok ? answer.range : null);
  return landed({ ...reading, beside }, { units: [] });
}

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
  const withFacts = counted(reading, range);
  // The first range's notes are the document's, and go with its facts.
  const notes = reading.pageCount === null || at.noted ? [] : range.notes;
  const total = withFacts.pageCount ?? range.pages;
  if (withFacts.lost !== null) return landLost(withFacts, withFacts.lost, encrypted);
  if (encrypted) return onwards(besideOf(withFacts, range, at.from), at.from, null, true);
  // The pages from the first asked for, as far as they follow one another: any other is asked for in its turn.
  const pages: LadderPage[] = [];
  const pictures = new Map(range.picturesPlaced?.map((picture) => [picture.page, picture]));
  for (const [nth, { page, text, undetermined }] of range.text.pages.entries()) {
    const due = at.from + pages.length;
    const lines = range.text.lines?.[nth] ?? null;
    const picture = pictures.get(page);
    if (page === due && due < Math.min(total, at.from + at.count))
      pages.push({ page, text, ...(lines !== null && { lines }), ...(picture && { picture }), undetermined });
  }
  const known = besideOf(withFacts, range, at.from + pages.length);
  if (pages.length === 0)
    return halved(known, at, { ok: false, code: "no-page-read", again: false, ended: false }, { notes });
  const hand: Hand = { pages, regions: regionsOf(range, pages), notes };
  // A half of a range the worker was needed for has what it would have had, had no page of the range ended the worker.
  const needed = needsPdfWorker(pages) || (at.needed && pages.some((page) => page.undetermined.some(isUndecoded)));
  if (workers.pdf && needed) return { ...known, at: { ...at, count: pages.length, at: "pdf-worker", hand } };
  return landHand(known, at, hand, null, needed);
}

const besideOf = (reading: Reading, range: PdfRangeReading, through: number): Reading => ({
  ...reading,
  beside: reading.beside && gathered(reading.beside, range, through),
});

/** The rectangles of the pictures on each of these pages of a range, `null` for a page whose own could not be listed. */
function regionsOf(range: PdfRangeReading, pages: readonly LadderPage[]): Hand["regions"] {
  const images = range.images ?? range.imagesListed;
  if (images === undefined) return null;
  const regions = pages.map((page): Rect[] | null => (picturesUnlisted(page) ? null : []));
  const from = pages[0]?.page ?? 0;
  for (const { page, rect } of images) regions[page - from]?.push(rect);
  return regions;
}

/** Pages with what the PDF worker could not decode on those it gave marked: it leaves such characters out of its text and
 *  counts them. A count it cannot tell is marked as none counted. */
// canon:8ghvb1 — Undetermined is a first-class answer
const withUndecoded = (
  pages: readonly LadderPage[],
  given: PdfWorkerAnswer["pages"],
  of: (page: number) => boolean,
): readonly LadderPage[] => {
  const counts = new Map(given.map(({ page, undetermined }) => [page, undetermined]));
  return pages.map((page) => {
    const count = counts.get(page.page);
    const marked = count === null ? glyphs(page.text) > 0 : count !== undefined && count > 0;
    if (!marked || !of(page.page)) return page;
    const mark = { page: page.page, reason: "unmapped-code", font: null, codes: "", count: count ?? 0 } as const;
    return { ...page, undetermined: [...page.undetermined, mark] };
  });
};

/** The PDF worker's code for a page it gave no text of, or that it left the page out of its answer. */
const codeSaid = (said: ReadonlyMap<number, string | null>, page: number): string | null =>
  said.has(page) ? (said.get(page) ?? null) : "page-not-answered";

/** Lands the range in hand, with what the PDF worker gave of it, or its failure; `noPdfWorker` where the range needed it
 *  and none is installed. */
function landHand(
  reading: Reading,
  at: RangeAt,
  hand: Hand,
  answer: PdfWorkerAnswer | StepFailed | null,
  noPdfWorker = false,
): Promise<Reading> {
  const asked = new Set(hand.pages.map((page) => page.page));
  const given = answer?.ok ? answer.pages.filter(({ page }) => asked.has(page)) : [];
  const merged = answer?.ok ? mergePdfWorker(hand.pages, given) : null;
  const won = new Set(merged?.tier2);
  const said = new Map(given.map(({ page, unread }) => [page, unread]));
  const reached = new Set(hand.pages.filter(isReached).map(({ page }) => page));
  const notGiven = (page: number): NotGiven => {
    if (answer === null) return null;
    // A file it refused it would refuse again: it has done no better than tier 1.
    if (!answer.ok) return FILE_REFUSED.has(answer.code) ? null : unreadBy(answer, "pdf-worker-failed");
    const why = said.get(page);
    return why === undefined ? "pdf-worker-failed" : why;
  };
  return landPages(
    reading,
    {
      pages: withUndecoded(merged?.pages ?? hand.pages, given, (page) => won.has(page)),
      triedBy: (page) => ({ main: reached.has(page), worker: said.has(page) }),
      tier2: answer?.ok ? { pages: won, build: answer.build } : null,
      regions: hand.regions,
      unread: (page) => unreadOf(page, reading.told.workers.ocr, notGiven(page.page)),
      // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
      refusal: ({ page, undetermined }) =>
        answer === null || won.has(page) || (said.get(page) !== "page-over-bound" && !undetermined.some(isUndecoded))
          ? null
          : answer.ok
            ? codeSaid(said, page)
            : answer.code,
      noPdfWorker,
      notes: hand.notes,
    },
    onwards(reading, at.from + hand.pages.length, at, false),
  );
}

export async function takePdfWorker(
  reading: Reading,
  at: RangeAt & { readonly hand: Hand | null },
  answer: PdfWorkerAnswer | StepFailed,
): Promise<Reading> {
  if (!answer.ok && answer.again) return reading;
  // canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
  if (at.hand !== null)
    // Which of several pages ended the worker nobody can tell, and the others may be read without it.
    return !answer.ok && answer.ended && !answer.unavailable && at.count > 1
      ? halved(reading, at, answer, { needed: true })
      : landHand(reading, at, at.hand, answer);
  return takeEncrypted(reading, at, answer);
}

/** A page that was read, with the mark that its pictures are not known: the PDF worker, which alone reads an encrypted
 *  document, gives its text and says nothing of its pictures. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
const withoutList = (page: LadderPage): LadderPage =>
  glyphs(page.text) === 0
    ? page
    : {
        ...page,
        undetermined: [
          ...page.undetermined,
          { page: page.page, reason: "images-undetermined", font: null, codes: "", count: 0 },
        ],
      };

/** An encrypted document's pages, which only the PDF worker reads: what it left unread stays so, since no picture of an
 *  encrypted document is read. */
function takeEncrypted(
  reading: Reading,
  at: RangeAt,
  answer: PdfWorkerAnswer | StepFailed,
): Promise<Reading> | Reading {
  if (!answer.ok && !mayPass(answer))
    return reading.n === 0 && !answer.ended && answer.code === PASSWORD_REQUIRED
      ? refusedWhole(reading, { why: "encrypted" })
      : halved(reading, at, answer, { encrypted: true });
  if (reading.lost !== null) return landLost(reading, reading.lost, true);
  // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
  if (!answer.ok)
    return landUnread(
      reading,
      at,
      { unread: "pdf-worker-failed", refusal: answer.code },
      onwards(reading, at.from + at.count, at, true),
    );
  const inRange = (page: number): boolean => page >= at.from && page < at.from + at.count;
  const given = answer.pages.filter(({ page }) => inRange(page));
  const whys = new Map(given.map(({ page, unread }) => [page, unread]));
  const merged = mergePdfWorker([], given);
  const read = new Map(merged.pages.map((page) => [page.page, page]));
  return landPages(
    reading,
    {
      pages: withUndecoded(
        Array.from({ length: at.count }, (_, i): LadderPage => {
          const page = at.from + i;
          return read.get(page) ?? { page, text: "", undetermined: [] };
        }),
        given,
        () => true,
      ).map(withoutList),
      triedBy: (page) => ({ main: false, worker: whys.has(page) }),
      tier2: { pages: new Set(merged.tier2), build: answer.build },
      regions: null,
      unread: ({ page, text }) => {
        if (glyphs(text) > 0) return null;
        if (!whys.has(page)) return "pdf-worker-failed";
        const why = whys.get(page);
        return why === "page-unreadable" || why === "page-over-bound" ? why : "encrypted";
      },
      refusal: ({ page }) => codeSaid(whys, page),
    },
    onwards(reading, at.from + at.count, at, true),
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
