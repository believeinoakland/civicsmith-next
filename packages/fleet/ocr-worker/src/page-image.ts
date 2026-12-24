// One page of a capture as pixels: a PDF's page cut from the file by ranges, or a picture's file read whole. Nothing of
// the file is kept once the pixels are made, so the engine's memory never stands beside the capture's.

import { openPdf, type PageFacts, pageFacts, pageSource } from "@civicsmith/found-formats-pdf";
import {
  decodePng,
  type ImagePixels,
  type PicturePixels,
  type PixelsRefusal,
  pagePixels,
  picturePixels,
} from "@civicsmith/found-images";
import { type BoundRow, boundOf, readBounds, statement } from "@civicsmith/found-runtime-limits";
import type { Answerer, PageImage, PageKind, PageRefusal } from "../contract.ts";
import type { Capture } from "./capture.ts";
import { ENGINE_EDGE, type Frame } from "./engine.ts";
import { isPicture } from "./picture-header.ts";

/** An answer as this package makes it, before the Worker says which build and engine answered. */
export type Bare<T> = T extends unknown ? Omit<T, keyof Answerer> : never;

/** A page image and what is said of it; or the refusal. `frame` is null when a picture holds no line of text, so the
 *  engine has nothing to read: given such a picture, it reads marks as letters. */
export type Rendered =
  { readonly ok: true; readonly image: PageImage; readonly frame: Frame | null } | Bare<PageRefusal>;

const PICTURE_EDGE = boundOf("ocr", "picture_edge");
const FRAME_BYTES = boundOf("ocr", "frame_bytes");

/** What the capture is, by its first bytes. */
export const kindOf = (capture: Capture): PageKind => (isPicture(capture.head) ? "picture" : "page");

const frameBytes = (width: number, height: number): number => width * height * 4;

/** Why the engine cannot be given an image of this size, null when it can. */
function frameRefused(width: number, height: number): Bare<PageRefusal> | null {
  if (Math.max(width, height) > ENGINE_EDGE)
    return { ok: false, code: "frame-too-long", width, height, bound: ENGINE_EDGE };
  const size = frameBytes(width, height);
  if (size <= FRAME_BYTES) return null;
  return { ok: false, code: "frame-too-large", width, height, ...statement("ocr", "frame_bytes", size) };
}

/** The refusal of a whole file over its kind's published limit, null within it. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
function tooLarge(size: number, { standard: bound, key }: BoundRow): Bare<PageRefusal> | null {
  return size <= bound ? null : { ok: false, code: "capture-too-large", size, bound, key };
}

/** The refusal `found/images` gave, as the contract tells it. */
export const notRenderable = (r: PixelsRefusal): Bare<PageRefusal> => ({
  ok: false,
  code: "page-not-renderable",
  why: r.code,
  ...(r.feature === undefined ? {} : { feature: r.feature }),
  ...(r.detail === undefined ? {} : { detail: r.detail }),
  ...(r.facts === undefined ? {} : { facts: r.facts }),
  ...(r.size === undefined ? {} : { size: r.size }),
  ...(r.bound === undefined ? {} : { bound: r.bound }),
  ...(r.key === undefined ? {} : { key: r.key }),
});

/** The facts of the PDF page at `page`, from a PDF of that page alone cut out of the capture, or, where the file's own
 *  tables do not lead to it, from the whole file. A document whose tables say that it is encrypted is refused with
 *  `encrypted`, where given, and not read whole for nothing. */
export async function factsOf(
  capture: Capture,
  page: number,
  encrypted?: Bare<PageRefusal>,
): Promise<PageFacts | Bare<PageRefusal>> {
  const cut = await pageSource(capture, page);
  if (cut.ok) {
    const doc = await openPdf(cut.bytes);
    const facts = doc === null ? null : await pageFacts(doc, 0);
    if (facts !== null) return { ...facts, page };
  } else {
    if (capture.failure !== null) throw capture.failure;
    if (cut.why === "encrypted" && encrypted !== undefined) return encrypted;
    if (cut.why === "not-a-pdf") return { ok: false, code: "neither-pdf-nor-picture" };
  }
  const over = tooLarge(capture.size, readBounds.pdf.worker_bytes);
  if (over !== null) {
    // The page tree's own count, which is all there is to go by when the file is not read whole; read whole, a file
    // that states fewer pages than it has still gives them all.
    const isPastEnd = !cut.ok && cut.why === "page-out-of-range" && cut.pages !== null;
    return isPastEnd ? { ok: false, code: "no-such-page", pages: cut.pages } : over;
  }
  const doc = await openPdf(await capture.readRange(0, capture.size));
  if (doc === null) return { ok: false, code: "neither-pdf-nor-picture" };
  if (page >= doc.pageCount) return { ok: false, code: "no-such-page", pages: doc.pageCount };
  return (await pageFacts(doc, page)) ?? { ok: false, code: "page-not-renderable", why: "page-unreadable" };
}

/** What is made of a page's or picture's pixels: the frame, once the size it is really drawn at is judged. */
async function framed(
  pixels: ImagePixels,
  about: Pick<PageImage, "rotateDeg" | "turnedDeg" | "dpi" | "maxEdge">,
  blank: boolean,
): Promise<Rendered> {
  const { width, height, route, bytes, pixelsSha256 } = pixels;
  const over = frameRefused(width, height);
  if (over !== null) return over;
  // Both routes were asked for decoded pixels, which always carry their digest.
  if (pixelsSha256 === undefined) throw new Error("page pixels without a digest");
  const image = { width, height, route, ...about, pixelsSha256 };
  if (blank) return { ok: true, image, frame: null };
  const png = await decodePng(bytes);
  if (!png.ok) throw new Error(`a page image written as a PNG does not read back: ${png.code}`);
  const { comps, samples } = png;
  const rgba = new Uint8Array(frameBytes(width, height));
  const [green, blue] = comps === 1 ? [0, 0] : [1, 2];
  for (let from = 0, to = 0; to < rgba.length; from += comps, to += 4) {
    rgba[to] = samples[from]!;
    rgba[to + 1] = samples[from + green]!;
    rgba[to + 2] = samples[from + blue]!;
    rgba[to + 3] = 0xff;
  }
  return { ok: true, image, frame: { rgba, width, height } };
}

/** A picture's file, read again each time it is asked for, so that nobody holds it; or why it can't be given. */
export type PictureFile = () => Promise<Uint8Array | Bare<PageRefusal>>;

/** The capture itself, a picture file of one page, page 0. */
const wholePicture =
  (capture: Capture, page: number): PictureFile =>
  async () => {
    if (page !== 0) return { ok: false, code: "no-such-page", pages: 1 };
    return tooLarge(capture.size, readBounds.image.cover_bytes) ?? capture.readRange(0, capture.size);
  };

/** The file made ready for the engine. It is let go here, before anything is made of the pixels. */
async function preparedPixels(
  file: PictureFile,
  maxEdge: number,
  turn: number,
): Promise<PicturePixels | Bare<PageRefusal>> {
  const bytes = await file();
  if (!(bytes instanceof Uint8Array)) return bytes;
  const pixels = await picturePixels(bytes, 0, { maxEdge, grey: true, prepare: true, ...(turn === 0 ? {} : { turn }) });
  return pixels.ok ? pixels : notRenderable(pixels);
}

/** The picture of `file` as pixels, turned clockwise by `turn`. */
export async function renderPicture(file: PictureFile, turn: number): Promise<Rendered> {
  // Preparation enlarges small print and turns a tilted page level on a larger canvas, so a picture no larger than its
  // edge allows can still make a frame that is too large: it is then made again smaller, until the frame fits.
  // canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
  for (let maxEdge = PICTURE_EDGE; ; ) {
    const pixels = await preparedPixels(file, maxEdge, turn);
    if (!pixels.ok) return pixels;
    const { width, height, source, reducedBy, prepared } = pixels;
    const size = frameBytes(width, height);
    if (size <= FRAME_BYTES)
      return framed(
        pixels,
        { rotateDeg: null, turnedDeg: pixels.turnedDeg, dpi: null, maxEdge },
        prepared?.textFound === false,
      );
    // Not enlarged, a picture is made smaller only by an edge under its own. The hundredth is for the rounding of the
    // enlargement.
    const enlarged = prepared !== undefined && prepared.scale > 1;
    const edge = enlarged ? Math.max(width, height) : Math.ceil(Math.max(source.width, source.height) / reducedBy);
    maxEdge = Math.floor(Math.min(maxEdge, edge) * Math.sqrt(FRAME_BYTES / size) * 0.99);
  }
}

async function renderPdfPage(capture: Capture, page: number, turn: number): Promise<Rendered> {
  const facts = await factsOf(capture, page);
  if ("ok" in facts) return facts;
  const only = facts.images?.length === 1 ? facts.images[0] : undefined;
  const large = only === undefined ? null : frameRefused(only.width, only.height);
  if (large !== null) return large;
  // A page sent here was judged to need reading, whatever text it also shows: a folio stamped on a scan does not
  // refuse it.
  const pixels = await pagePixels(facts, { decodeDct: true, allowTextPage: true, ...(turn === 0 ? {} : { turn }) });
  if (!pixels.ok) return notRenderable(pixels);
  const { rotateDeg, turnedDeg, geometry } = pixels;
  return framed(pixels, { rotateDeg, turnedDeg, dpi: geometry.dpi, maxEdge: null }, false);
}

/** The page at `page` of the capture as pixels, turned clockwise by `turn` beyond its own rotation. */
export const renderPage = (capture: Capture, page: number, turn: number): Promise<Rendered> =>
  kindOf(capture) === "picture" ? renderPicture(wholePicture(capture, page), turn) : renderPdfPage(capture, page, turn);
