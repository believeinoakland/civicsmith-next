// Reads the text of a range of a document's pages.

import { openPdfRange } from "@civicsmith/found-formats-pdf";
import { boundOf } from "@civicsmith/found-runtime-limits";
import type { PagesRead, PageText } from "../contract.ts";
import { type OpenDocument, type OpenRefusal, withDocument } from "./engine.ts";
import { hasLostKey, isCutShort, repaired, TAIL_ROOM } from "./repair.ts";

/** The pages asked for: `count` from `from`, every page left when `count` is null. */
export interface Range {
  readonly from: number;
  readonly count: number | null;
}

type Reading = Pick<PagesRead, "pageCount" | "from" | "pages">;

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
    const { text, undetermined } = await document.pageText(page);
    // canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
    if (text.trim() === "") return { page, text: "", unread: "no-text-recovered", undetermined };
    return { page, text, unread: null, undetermined };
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
  load: (room: number) => Promise<Uint8Array>,
  range: Range,
): Promise<(Reading & { readonly cutShort: boolean }) | OpenRefusal> {
  const bytes = await load(0);
  const size = bytes.length;
  const cutShort = isCutShort(bytes);
  // Read without its key, an encrypted document would be answered as pages that show no text.
  if (cutShort && (await hasLostKey(bytes))) return "document-unreadable";
  let read = await readRange(bytes, range);
  if (typeof read === "string" ? cutShort && read === "document-unreadable" : read.isMiscounted) {
    const mended = await repaired(await load(TAIL_ROOM), size);
    const again = mended === null ? null : await readRange(mended, range);
    if (again !== null && (typeof read === "string" || typeof again !== "string")) read = again;
  }
  return typeof read === "string" ? read : { ...read.reading, cutShort };
}
