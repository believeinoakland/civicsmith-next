// A PDF opened for its pages, which stay this program's to read however large the file is: held whole where it is small
// enough, else as a copy without the data of its pictures and attached files, else cut out of the file page by page. To
// open one is what takes the most memory, so it is a try of its own: a file that ended the program at each is not opened
// again for every range of its pages, and is read a page at a time.
// canon:pwc60v — A Worker has a 128 MB memory ceiling
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
import {
  classifyProducer,
  type Marker,
  openPdfRange,
  type PageBoxes,
  type PageSourceWhy,
  type PdfImage,
  type PdfRangeReading,
  type Producer,
  pageSource,
} from "@civicsmith/found-formats-pdf";
import type { Rect } from "@civicsmith/found-passages";
import type { PagesStep, ReadingAnswer, StepFailed } from "@civicsmith/found-reading";
import { readBounds } from "@civicsmith/found-runtime-limits";
import { aboutOf } from "../body.ts";
import { pdfHeld } from "../parts/file.ts";
import { beginTry, ENDED_BY_PLATFORM, failTry, passTry } from "../queue.ts";
import { asJson } from "../state.ts";
import { refusedAs, yieldNow } from "./file.ts";
import { giveBack, landing, type Run } from "./run.ts";
import { type Carried, saveLadder } from "./saved.ts";

type PagesGiven = Extract<ReadingAnswer, { readonly to: "pages" }>["answer"];
/** A file open for its pages. `as`: held `whole`, as a `copy` without its pictures, or not held and cut into `pages`. */
export type Pdf = {
  readonly as: "whole" | "copy" | "pages";
  readonly range: (step: PagesStep) => Promise<PagesGiven>;
};

const OPEN = "open";
export const failed = (code: string, ended = false): StepFailed => ({ ok: false, code, again: false, ended });
/** That the storage gave nothing of the file as often as it may be asked, which is of no page's making. */
export const ungiven = (code: string): StepFailed => ({ ...failed(code), unavailable: true });

/** The turn's open PDF, opened where it isn't yet; `down`, what every step that asks for pages is answered by, since the
 *  file can't be opened; `null` where that is to be tried again later or nothing may land, the row being moved then. */
export async function openedPdf(run: Run): Promise<Pdf | { readonly down: PagesGiven } | null> {
  const { state, held, file } = run;
  const { fileDown, isInPages } = run.ladder.carried;
  if (fileDown !== null) return { down: fileDown };
  if (run.pdf !== null) return run.pdf;
  if (isInPages) return hold(run, inPages(run));
  const go = beginTry(state, held, OPEN);
  if (!go.go && go.why === "lost") return null;
  if (!go.go) return go.ended ? toPages(run) : spent(run, go.code);
  file.again();
  const got = await pdfHeld({ source: file, refused: file.refused });
  if (!got.ok) {
    const code = got.code === "range-unreadable" ? "source-unreadable" : got.code;
    if (code === "over-limit") return toPages(run);
    if (code === "not-a-pdf") return passed(run) ? { down: { ok: false, code } } : null;
    if (code === "unreadable") return passed(run) ? { down: { ok: false, code: "pdf-unreadable" } } : null;
    if (refusedAs(code) !== null) return giveBack(run, OPEN);
    const then = landing(run, OPEN, (tx) => failTry(state, tx, held, OPEN, code));
    return then === "spent" ? spent(run, code) : null;
  }
  const { bytes, isCopy } = got.value;
  const opened = await openPdfRange(bytes, { yieldNow });
  if (!passed(run)) return null;
  if (!opened.ok) return { down: opened };
  return hold(run, {
    as: isCopy ? "copy" : "whole",
    range: async ({ from, count, maxBytes }) => {
      const range = await opened.range({ from, count, maxBytes });
      return range.ok ? { ok: true, range } : range;
    },
  });
}
/** Lets go of all of the file that the turn holds. */
export function letGo(run: Run): void {
  run.pdf = null;
  run.reader.release();
}

/** A turn goes on for so long from when its file is open, since to open a large one may take most of that. */
function hold(run: Run, pdf: Pdf): Pdf {
  run.pdf = pdf;
  run.openedAt = run.state.now();
  return pdf;
}
const passed = (run: Run): boolean =>
  landing(run, OPEN, (tx) => {
    passTry(tx, run.held, OPEN);
    return true;
  }) !== null;
/** The file is read a page at a time from here on, in this turn and in every later one. */
function toPages(run: Run): Pdf | null {
  const { state, held, ladder } = run;
  const carried: Carried = { ...ladder.carried, isInPages: true };
  const kept = landing(run, OPEN, (tx) => {
    passTry(tx, held, OPEN);
    return saveLadder(state, tx, held.document, ladder, { carried }, null);
  });
  if (kept === null) return null;
  run.ladder = kept;
  return hold(run, inPages(run));
}
/** The storage gave nothing as often as a step may be tried, which is not waited for again at every range. */
function spent(run: Run, code: string): { readonly down: StepFailed } {
  const fileDown = ungiven(code);
  const { carried } = run.ladder;
  run.ladder = { ...run.ladder, carried: { ...carried, failed: code, isSpent: true, fileDown } };
  run.open = { step: OPEN, isPaid: false, took: null };
  return { down: fileDown };
}

// ---- a page at a time ----

/** Why a page can't be cut, by a code that has words: over its bound, or damaged, whatever in the file is. */
const codeOf = (why: PageSourceWhy): string => {
  if (why === "no-source") throw new TypeError("acquisition: a PDF to be read has no file");
  if (why === "range-unreadable") return "source-unreadable";
  return why === "page-over-bound" ? why : "pdf-unreadable";
};
/** Each step is answered by its first page alone, as a range that ended early. */
const inPages = (run: Run): Pdf => ({
  as: "pages",
  range: async ({ from: page, maxBytes }) => {
    const { state, row, file, ladder } = run;
    const readRange = async (offset: number, length: number) => (await file.read(offset, length)) as Uint8Array;
    const cut = await pageSource({ size: file.size, readRange }, page, { withoutPictures: true });
    if (!cut.ok && cut.why === "encrypted") return { ok: true, range: locked(page, cut.pages) };
    if (!cut.ok) return failed(codeOf(cut.why));
    // Pages were read before by an index that counts them otherwise, so that this one might be another's.
    const { pages } = aboutOf(state, { document: row.document, body: ladder.body });
    if (pages !== null && pages !== cut.pages) {
      const fileDown = failed(ENDED_BY_PLATFORM, true);
      run.ladder = { ...ladder, carried: { ...ladder.carried, fileDown } };
      return fileDown;
    }
    const opened = await openPdfRange(cut.bytes, { yieldNow });
    const range = opened.ok ? await opened.range({ from: 0, count: 1, maxBytes }) : opened;
    return range.ok ? { ok: true, range: placed(range, page, cut.pages, cut.producer) } : failed(range.code);
  },
});
/** The most pages a document has. */
const PAGES_MOST = readBounds.document.pages.standard;
/** What the reader answers of an encrypted file, whose pages are the PDF worker's to read, for one that can't be opened
 *  here: none of its pages, and how many it has. Of none, as where that is encrypted too, it is refused as locked. */
const locked = (from: number, counted: number | null): PdfRangeReading => ({
  ok: true,
  pages: counted !== null && counted <= PAGES_MOST ? counted : 0,
  from,
  count: 0,
  text: {
    pages: [],
    undetermined: [{ page: null, reason: "encrypted", font: null, codes: "", count: 0 }],
    counts: { chars: 0, undetermined: 1 },
  },
  notes: [{ code: "encrypted", textLost: false }],
  metadata: null,
  pageBoxes: null,
  links: [],
  images: null,
  imagesWhy: { code: "encrypted" },
  producer: classifyProducer({ unreadable: "encrypted" }),
  textGlyphs: 0,
  wordsTotal: 0,
  final: true,
});
/** A page's own file read as that page of the document, whose text layer's maker the page's file doesn't say. Its links are
 *  left out: they lead to pages of the cut file. */
function placed(range: PdfRangeReading, page: number, pages: number, producer: Producer): PdfRangeReading {
  const marker = (one: Marker): Marker => (one.page === null ? one : { ...one, page });
  const image = (one: PdfImage): PdfImage => ({ ...one, page });
  const { text, images, imagesWhy, imagesListed, pageBoxes } = range;
  return {
    ...range,
    pages,
    from: page,
    count: 1,
    text: {
      ...text,
      pages: text.pages.map((one) => ({ ...one, page, undetermined: one.undetermined.map(marker) })),
      undetermined: text.undetermined.map(marker),
    },
    links: [],
    producer,
    images: images && images.map(image),
    ...(imagesWhy === undefined ? {} : { imagesWhy: "page" in imagesWhy ? { ...imagesWhy, page } : imagesWhy }),
    ...(imagesListed === undefined ? {} : { imagesListed: imagesListed.map(image) }),
    pageBoxes: pageBoxes && {
      boxes: pageBoxes.boxes,
      ofPage: Array.from({ length: pages }, (_, i) => (i === page ? (pageBoxes.ofPage[0] ?? null) : null)),
    },
  };
}

/** The boxes of pages read alone, each run of pages of one box once: a file has thousands of pages, and seldom more than
 *  a few boxes. */
export type Boxes = readonly (readonly [from: number, to: number, box: Rect])[];
export function boxesWith(boxes: Boxes, page: number, all: PageBoxes | null): Boxes {
  const box = all?.boxes[all.ofPage[page] ?? -1]?.mediaBox;
  if (box === undefined) return boxes;
  const last = boxes.at(-1);
  if (last !== undefined && last[1] === page - 1 && asJson(last[2]) === asJson(box))
    return [...boxes.slice(0, -1), [last[0], page, box]];
  return [...boxes, [page, page, box]];
}
/** The document's boxes, with those of the pages read alone, of which no one range told more than its own. */
export function boxesAll(told: ReadonlyMap<number, Rect> | null, boxes: Boxes): ReadonlyMap<number, Rect> | null {
  if (boxes.length === 0) return told;
  const all = new Map(told ?? []);
  for (const [from, to, box] of boxes) for (let page = from; page <= to; page += 1) all.set(page, box);
  return all;
}
