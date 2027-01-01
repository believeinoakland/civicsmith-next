// Reads the text of a range of a document's pages.

import { openPdfRange, pageSource, pdfWithoutPictures } from "@civicsmith/found-formats-pdf";
import { boundOf } from "@civicsmith/found-runtime-limits";
import type { PagesRead, PageText } from "../contract.ts";
import type { CaptureRanges } from "./capture.ts";
import { type OpenDocument, type OpenRefusal, withDocument } from "./engine.ts";
import { hasLostKey, isCutShort, repaired, TAIL_ROOM } from "./repair.ts";

/** The pages asked for: `count` from `from`, every page left when `count` is null. */
export interface Range {
  readonly from: number;
  readonly count: number | null;
}

type Reading = Pick<PagesRead, "pageCount" | "from" | "pages">;

/** A file loaded to be read: its bytes, with the room asked for after them, and how many of the first are the file's
 *  own, which say whether it is cut short. */
export interface Loaded {
  readonly bytes: Uint8Array;
  readonly kept: number;
}

/** The pages the PDF reader finds: how many, and whether they are counted on the page tree's word, some not found. */
interface Found {
  readonly pages: number;
  readonly isDeclared: boolean;
}

/** The pages the file holds or its page tree declares; none for bytes the reader does not open. The engine stops
 *  counting at the first damaged page, so its count alone would drop the pages after it unsaid. A count declared over
 *  the most pages a document may have is disregarded: each page declared in the range is answered. */
async function pagesFound(bytes: Uint8Array): Promise<Found> {
  const opened = await openPdfRange(bytes);
  if (!opened.ok) return { pages: 0, isDeclared: false };
  for (const note of opened.notes) {
    if (note.code !== "pages-missing") continue;
    const isWithin = note.declared <= boundOf("document", "pages");
    return { pages: isWithin ? note.declared : opened.pages, isDeclared: true };
  }
  return { pages: opened.pages, isDeclared: false };
}

async function readPage(document: OpenDocument, page: number): Promise<PageText> {
  try {
    const { text, lines, undetermined } = await document.pageText(page);
    // canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
    if (text.trim() === "") return { page, text: "", unread: "no-text-recovered", undetermined };
    return { page, text, ...(lines && { lines }), unread: null, undetermined };
  } catch {
    // The rest of the range is still read.
    return { page, text: "", unread: "page-unreadable", undetermined: null };
  }
}

/** Reads the range of `bytes`, and says whether it holds pages the PDF reader found whole in the page tree and the
 *  engine, going by the tree's count, will not give. */
async function readRange(
  bytes: Uint8Array,
  range: Range,
): Promise<{ readonly reading: Reading; readonly isMiscounted: boolean } | OpenRefusal> {
  const found = await pagesFound(bytes);
  return withDocument(bytes, async (document) => {
    const pageCount = Math.max(document.pageCount, found.pages);
    const end = Math.min(pageCount, range.from + (range.count ?? pageCount));
    const isMiscounted = !found.isDeclared && range.from < end && document.pageCount < end;
    const pages: PageText[] = [];
    for (let page = range.from; page < end; page++) pages.push(await readPage(document, page));
    return { reading: { pageCount, from: range.from, pages }, isMiscounted };
  });
}

/** Reads the range of the document `load` gives. `load` gives the file's bytes with `room` more after them. It is called
 *  again for a file the engine cannot read whole as it stands, since the engine takes over the bytes it is given: a
 *  second read of the store in place of a second copy in memory. */
export async function readPages(
  load: (room: number) => Promise<Loaded>,
  range: Range,
): Promise<(Reading & { readonly cutShort: boolean }) | OpenRefusal> {
  const { bytes, kept } = await load(0);
  const size = bytes.length;
  const cutShort = isCutShort(bytes.subarray(0, kept));
  // Read without its key, an encrypted document would be answered as pages that show no text.
  if (cutShort && (await hasLostKey(bytes))) return "document-unreadable";
  let read = await readRange(bytes, range);
  if (typeof read === "string" ? cutShort && read === "document-unreadable" : read.isMiscounted) {
    const mended = await repaired((await load(TAIL_ROOM)).bytes, size);
    const again = mended === null ? null : await readRange(mended, range);
    if (again !== null && (typeof read === "string" || typeof again !== "string")) read = again;
  }
  return typeof read === "string" ? read : { ...read.reading, cutShort };
}

/** Without its pictures and attached files, the file is still larger than is held at once. */
class CopyOverBound extends Error {}

/** Reads the range of a capture larger than `bound`, the most held of it at once: whole but for its pictures and
 *  attached files, which hold no text, or, when what is left is still over the bound, each page cut out alone. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export async function readLargePages(
  capture: CaptureRanges,
  bound: number,
  range: Range,
): Promise<(Reading & { readonly cutShort: boolean }) | OpenRefusal | "over-bound"> {
  try {
    return await readPages(async (room) => {
      const copy = await pdfWithoutPictures(capture, { maxBytes: bound, room });
      capture.release();
      if (copy.ok) return copy;
      if (capture.failure !== null) throw capture.failure;
      if (copy.why === "over-bound") throw new CopyOverBound();
      return { bytes: new Uint8Array(room), kept: 0 };
    }, range);
  } catch (error) {
    if (!(error instanceof CopyOverBound)) throw error;
    return readPagesAlone(capture, range);
  }
}

/** Where a file's closing index is looked for, from its end. */
const TAIL_BYTES = 2048;

/** Reads one page out of a PDF of it alone, which is let go before the next is made, and gives the number of pages, null
 *  when the file does not lead to it. */
async function readPageAlone(
  capture: CaptureRanges,
  page: number,
): Promise<{ readonly pageCount: number | null; readonly read: PageText }> {
  const alone = await pageSource(capture, page, { withoutPictures: true });
  if (capture.failure !== null) throw capture.failure;
  if (alone.ok) {
    const read = await withDocument(alone.bytes, (document) => readPage(document, 0));
    if (typeof read !== "string") return { pageCount: alone.pages, read: { ...read, page } };
  }
  const isOver = !alone.ok && (alone.why === "page-over-bound" || alone.why === "stream-over-bound");
  const unread = isOver ? "page-over-bound" : "page-unreadable";
  return { pageCount: alone.pages, read: { page, text: "", unread, undetermined: null } };
}

/** Reads each page of the range out of a PDF of that page alone, found through the file's own index. Where that index
 *  does not lead to the number of pages, or there are more than a document may have, the file is over the bound. */
async function readPagesAlone(
  capture: CaptureRanges,
  range: Range,
): Promise<(Reading & { readonly cutShort: boolean }) | "over-bound"> {
  const pages: PageText[] = [];
  let pageCount = 0;
  let end = range.from + 1;
  // The first page asked for says how many there are, whether or not it is there or can be cut.
  for (let page = range.from; page < end; page++) {
    const alone = await readPageAlone(capture, page);
    if (page === range.from) {
      if (alone.pageCount === null || alone.pageCount > boundOf("document", "pages")) return "over-bound";
      pageCount = alone.pageCount;
      end = Math.min(pageCount, range.from + (range.count ?? pageCount));
    }
    if (page < end) pages.push(alone.read);
  }
  const tail = await capture.readRange(Math.max(0, capture.size - TAIL_BYTES), TAIL_BYTES);
  return { pageCount, from: range.from, pages, cutShort: isCutShort(tail) };
}
