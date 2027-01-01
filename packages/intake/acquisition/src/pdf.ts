// A PDF's pages as this program reads them: from the file whole; from a copy without its pictures, where it is larger
// than is held; or, where neither can be opened here, from each page cut out of the file by itself.
import {
  type LinesPlaced,
  type Marker,
  type NotAPdf,
  type OpenedPdf,
  openPdfRange,
  type PageBox,
  type PageSourceWhy,
  type PdfImage,
  type PdfRangeReading,
  type PdfUnreadable,
  type PicturePlaced,
  type Producer,
  pageSource,
  pdfWithoutPictures,
  readPdfRange,
} from "@civicsmith/found-formats-pdf";
import type { PagesStep, StepFailed } from "@civicsmith/found-reading";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { giveWay } from "./platform.ts";
import { type FileSource, rangesOf } from "./source.ts";

type Range = Pick<PagesStep, "from" | "count" | "maxBytes">;
type Unopened = NotAPdf | PdfUnreadable;
export type PagesRead = { readonly ok: true; readonly range: PdfRangeReading } | Unopened | StepFailed;

/** Opens a PDF, whole or as a copy without its pictures; or answers why it is none, or `null` where it can only be read a
 *  page at a time, or was not given (`FileSource.kept`). */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export async function openWhole(source: FileSource): Promise<OpenedPdf | Unopened | null> {
  const maxBytes = boundOf("pdf", "bytes");
  if (source.size <= maxBytes) {
    const bytes = await source.read(0, source.size).catch(() => null);
    return bytes === null ? null : openPdfRange(bytes, { yieldNow: giveWay });
  }
  const copy = await pdfWithoutPictures(rangesOf(source), { maxBytes });
  if (copy.ok) return openPdfRange(copy.bytes, { yieldNow: giveWay });
  return copy.why === "not-a-pdf" ? { ok: false, code: copy.why } : null;
}

const UNNAMED: Producer = {
  producer: null,
  creator: null,
  determination: "undetermined",
  ocr: null,
  why: "info-unreadable",
};
const marked = (page: number | null, reason: Marker["reason"]): Marker => ({
  page,
  reason,
  font: null,
  codes: "",
  count: 0,
});
/** What a reading of an encrypted file whole says of it: how many pages it has, 0 where that isn't known, and no more. */
const encrypted = (pages: number, from: number): PdfRangeReading => ({
  ok: true,
  pages,
  from,
  count: 0,
  text: { pages: [], undetermined: [marked(null, "encrypted")], counts: { chars: 0, undetermined: 1 } },
  notes: [{ code: "encrypted", textLost: false }],
  metadata: null,
  pageBoxes: null,
  links: [],
  active: null,
  images: null,
  imagesWhy: { code: "encrypted" },
  producer: { ...UNNAMED, why: "encrypted" },
  textGlyphs: 0,
  wordsTotal: 0,
  final: true,
});

/** One page, cut out of the file and read by itself, under its own number; or, where it could not be, a page that says so,
 *  so that the PDF worker is asked for it. */
type PageCut = Pick<PdfRangeReading, "notes" | "textGlyphs" | "wordsTotal"> & {
  readonly text: PdfRangeReading["text"]["pages"][number];
  readonly lines: LinesPlaced;
  readonly images: readonly PdfImage[];
  readonly imagesWhy: PdfRangeReading["imagesWhy"] | null;
  readonly placed: readonly PicturePlaced[];
  readonly box: PageBox | null;
  readonly producer: Producer | null;
};
function unread(page: number, why: PageSourceWhy | null): PageCut {
  const mark = marked(page, why === "page-over-bound" ? "page-over-bound" : "page-unreadable");
  return {
    text: { page, text: "", undetermined: [mark] },
    lines: null,
    images: [],
    imagesWhy: { code: "page-unreadable", page },
    placed: [],
    box: null,
    notes: [],
    producer: null,
    textGlyphs: 0,
    wordsTotal: 0,
  };
}
async function readCut(page: number, bytes: Uint8Array, producer: Producer): Promise<PageCut> {
  const read = await readPdfRange(bytes, { from: 0, count: 1 });
  const text = read.ok ? read.text.pages[0] : undefined;
  if (!read.ok || text === undefined) return unread(page, null);
  const { imagesWhy = null, notes, pageBoxes, textGlyphs, wordsTotal } = read;
  return {
    text: { page, text: text.text, undetermined: text.undetermined.map((mark) => ({ ...mark, page })) },
    lines: read.text.lines?.[0] ?? null,
    images: (read.images ?? read.imagesListed ?? []).map((image) => ({ ...image, page })),
    imagesWhy: imagesWhy !== null && "page" in imagesWhy ? { ...imagesWhy, page } : imagesWhy,
    placed: (read.picturesPlaced ?? []).map((picture) => ({ ...picture, page })),
    box: pageBoxes?.boxes[pageBoxes.ofPage[0] ?? -1] ?? null,
    notes,
    producer,
    textGlyphs,
    wordsTotal,
  };
}
function rangeOf(pages: number, from: number, cuts: readonly PageCut[]): PdfRangeReading {
  const undetermined = cuts.flatMap(({ text }) => text.undetermined);
  const sum = (of: (cut: PageCut) => number): number => cuts.reduce((all, cut) => all + of(cut), 0);
  const images = cuts.flatMap((cut) => cut.images);
  const imagesWhy = cuts.find((cut) => cut.imagesWhy !== null)?.imagesWhy ?? null;
  const boxes = cuts.flatMap(({ box }) => (box === null ? [] : [box]));
  const boxOf = new Map(cuts.map(({ box }, n) => [from + n, box === null ? null : boxes.indexOf(box)]));
  return {
    ok: true,
    pages,
    from,
    count: cuts.length,
    text: {
      pages: cuts.map(({ text }) => text),
      lines: cuts.map(({ lines }) => lines),
      undetermined,
      counts: {
        chars: sum(({ text }) => text.text.length),
        undetermined: undetermined.length,
      },
    },
    notes: cuts.flatMap(({ notes }) => notes),
    metadata: null,
    // The boxes of the pages that are not in this range are not known.
    pageBoxes: { boxes, ofPage: Array.from({ length: pages }, (_, page) => boxOf.get(page) ?? null) },
    // A page cut out of the file tells nothing of the document whole.
    links: [],
    active: null,
    ...(imagesWhy === null ? { images } : { images: null, imagesWhy, imagesListed: images }),
    picturesPlaced: cuts.flatMap(({ placed }) => placed),
    producer: cuts.find(({ producer }) => producer !== null)?.producer ?? UNNAMED,
    textGlyphs: sum((cut) => cut.textGlyphs),
    wordsTotal: sum((cut) => cut.wordsTotal),
  };
}

/** Reads a range of a PDF's pages, each cut out of the file by itself, so that no more than one is held; as many as come
 *  to `maxBytes` of what was cut, and at least one. What was read stands where the file is given no longer. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export async function readByPage(source: FileSource, { count, from, maxBytes }: Range): Promise<PagesRead> {
  const cuts: PageCut[] = [];
  let [pages, taken] = [0, 0];
  for (let page = from; page < from + count && taken < maxBytes; page += 1) {
    const cut = await pageSource(rangesOf(source), page, { withoutPictures: true });
    if (source.kept !== null) break;
    if (cut.ok) {
      ({ pages } = cut);
      taken += cut.bytes.length;
      cuts.push(await readCut(page, cut.bytes, cut.producer));
    } else {
      if (cut.why === "page-out-of-range") {
        pages = cut.pages ?? 0;
        break;
      }
      if (cut.why === "encrypted") return { ok: true, range: encrypted(cut.pages ?? 0, from) };
      // Nothing then leads to any of its pages.
      if (cut.pages === null) return { ok: false, code: cut.why, again: false, ended: false };
      ({ pages } = cut);
      cuts.push(unread(page, cut.why));
    }
    await giveWay();
  }
  if (cuts.length > 0) source.kept = null;
  return { ok: true, range: rangeOf(pages, from, cuts) };
}
