// The picture of a page as a model is given it: a scanned page of a PDF, cut out of the file by itself, or a picture file;
// upright, and never more of the document than that page.
import { openPdf, pageFacts, pageSource } from "@civicsmith/found-formats-pdf";
import { pagePixels, picturePixels } from "@civicsmith/found-images";
import type * as C from "../contract.ts";
import { giveWay } from "./platform.ts";
import { type FileSource, rangesOf } from "./source.ts";

/** The long edge of a picture file as it is sent, in pixels: a letter page at some 200 dots an inch. */
const EDGE = 2400;

/** One page's picture, `null` where the page has none that can be made; `FileSource.kept` says where the file wasn't
 *  given. */
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
export async function pictureOf(source: FileSource, page: number): Promise<C.PagePicture | null> {
  const cut = await pageSource(rangesOf(source), page);
  await giveWay();
  if (source.kept !== null) return null;
  if (!cut.ok) return cut.why === "not-a-pdf" && page === 0 ? pictureFile(source) : null;
  const opened = await openPdf(cut.bytes);
  const facts = opened === null ? null : await pageFacts(opened, 0);
  if (facts === null) return null;
  // A page number of the page's own may stand beside its picture.
  const given = await pagePixels(facts, { allowTextPage: true });
  // The publisher's own JPEG lies as it was scanned where the page is turned.
  const upright =
    given.ok && !given.upright ? await pagePixels(facts, { allowTextPage: true, decodeDct: true }) : given;
  return upright.ok ? { page, bytes: upright.bytes, mediaType: upright.mediaType } : null;
}
async function pictureFile(source: FileSource): Promise<C.PagePicture | null> {
  const bytes = await source.read(0, source.size).catch(() => null);
  if (bytes === null) return null;
  const pixels = await picturePixels(bytes, 0, { maxEdge: EDGE });
  return pixels.ok ? { page: 0, bytes: pixels.bytes, mediaType: pixels.mediaType } : null;
}
