// Reads the text of a range of a document's pages.

import { openPdfRange } from "@civicsmith/found-formats-pdf";
import { boundOf } from "@civicsmith/found-runtime-limits";
import type { PagesRead, PageText } from "../contract.ts";
import { closedView, isCutShort } from "./cut-file.ts";
import { type OpenDocument, type OpenRefusal, withDocument } from "./engine.ts";

/** The pages asked for: `count` from `from`, every page left when `count` is null. */
export interface Range {
  readonly from: number;
  readonly count: number | null;
}

type Reading = Pick<PagesRead, "pageCount" | "from" | "pages">;

/** The pages the file holds or its page tree declares, as the PDF reader finds them; 0 for bytes it does not open. The
 *  engine stops counting at the first damaged page, so its count alone would drop the pages after it unsaid. A count
 *  declared over the most pages a document may have is disregarded: each page declared in the range is answered. */
async function pagesFound(bytes: Uint8Array): Promise<number> {
  const opened = await openPdfRange(bytes);
  if (!opened.ok) return 0;
  for (const note of opened.notes) {
    if (note.code === "pages-missing" && note.declared <= boundOf("document", "pages")) return note.declared;
  }
  return opened.pages;
}

async function readPage(document: OpenDocument, page: number): Promise<PageText> {
  try {
    const text = await document.pageText(page);
    // canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
    return { page, text, unread: text.trim() === "" ? "no-text-recovered" : null };
  } catch {
    // The rest of the range is still read.
    return { page, text: "", unread: "page-unreadable" };
  }
}

async function readRange(document: OpenDocument, found: number, range: Range): Promise<Reading> {
  const pageCount = Math.max(document.pageCount, found);
  const end = Math.min(pageCount, range.from + (range.count ?? pageCount));
  const pages: PageText[] = [];
  for (let page = range.from; page < end; page++) pages.push(await readPage(document, page));
  return { pageCount, from: range.from, pages };
}

/** Reads the range of the document `load` gives. `load` is called again for a cut file the engine cannot open as it
 *  stands, since the engine takes over the bytes it is given: a second read of the store in place of a second copy in
 *  memory. */
export async function readPages(
  load: () => Promise<Uint8Array>,
  range: Range,
): Promise<(Reading & { readonly cutShort: boolean }) | OpenRefusal> {
  const bytes = await load();
  const cutShort = isCutShort(bytes);
  const found = await pagesFound(bytes);
  let reading = await withDocument(bytes, (document) => readRange(document, found, range));
  if (cutShort && reading === "document-unreadable") {
    const view = closedView(await load());
    if (view !== null) {
      const foundInView = await pagesFound(view);
      reading = await withDocument(view, (document) => readRange(document, foundInView, range));
    }
  }
  return typeof reading === "string" ? reading : { ...reading, cutShort };
}
