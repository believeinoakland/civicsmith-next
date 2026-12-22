// One page of a capture as pixels: a PDF's page cut from the file by ranges, or a picture file read whole. Nothing of
// the file is kept once the pixels are made, so the engine's memory never stands beside the capture's.

import { openPdf, type PageFacts, pageFacts, pageSource } from "@civicsmith/found-formats-pdf";
import { decodePng, type ImagePixels, type PixelsRefusal, pagePixels, picturePixels } from "@civicsmith/found-images";
import { type BoundRef, boundOf, statement } from "@civicsmith/found-runtime-limits";
import type { Answerer, PageImage, PageKind, PageRefusal } from "../contract.ts";
import type { Capture } from "./capture.ts";
import type { Frame } from "./engine.ts";
import { isPicture, pictureSize } from "./picture-header.ts";

/** An answer as this package makes it, before the Worker says which build and engine answered. */
export type Bare<T> = T extends unknown ? Omit<T, keyof Answerer> : never;

/** A page image and what is said of it; or the refusal. `frame` is null when a picture holds no line of text, so the
 *  engine has nothing to read: given such a picture, it reads marks as letters. */
export type Rendered =
  { readonly ok: true; readonly image: PageImage; readonly frame: Frame | null } | Bare<PageRefusal>;

const PICTURE_EDGE = boundOf("ocr", "picture_edge");

/** What the capture is, by its first bytes. */
export const kindOf = (capture: Capture): PageKind => (isPicture(capture.head) ? "picture" : "page");

const frameBytes = (width: number, height: number): number => width * height * 4;

function frameTooLarge(width: number, height: number): Bare<PageRefusal> | null {
  const size = frameBytes(width, height);
  if (size <= boundOf("ocr", "frame_bytes")) return null;
  return { ok: false, code: "frame-too-large", width, height, ...statement("ocr", "frame_bytes", size) };
}

function tooLarge(size: number, ...ref: BoundRef): Bare<PageRefusal> | null {
  return size <= boundOf(...ref) ? null : { ok: false, code: "capture-too-large", ...statement(...ref, size) };
}

const notRenderable = (r: PixelsRefusal): Bare<PageRefusal> => ({
  ok: false,
  code: "page-not-renderable",
  why: r.code,
  ...(r.feature === undefined ? {} : { feature: r.feature }),
  ...(r.detail === undefined ? {} : { detail: r.detail }),
  ...(r.facts === undefined ? {} : { facts: r.facts }),
});

/** The facts of the PDF page at `page`, from a PDF of that page alone cut out of the capture, or, where the file's own
 *  tables do not lead to it, from the whole file. */
async function factsOf(capture: Capture, page: number): Promise<PageFacts | Bare<PageRefusal>> {
  const cut = await pageSource(capture, page);
  if (cut.ok) {
    const doc = await openPdf(cut.bytes);
    const facts = doc === null ? null : await pageFacts(doc, 0);
    if (facts !== null) return { ...facts, page };
  } else {
    if (capture.failure !== null) throw capture.failure;
    if (cut.why === "not-a-pdf") return { ok: false, code: "neither-pdf-nor-picture" };
  }
  const over = tooLarge(capture.size, "pdf", "worker_bytes");
  if (over !== null) return over;
  const doc = await openPdf(await capture.readRange(0, capture.size));
  if (doc === null) return { ok: false, code: "neither-pdf-nor-picture" };
  if (page >= doc.pageCount) return { ok: false, code: "no-such-page", pages: doc.pageCount };
  return (await pageFacts(doc, page)) ?? { ok: false, code: "page-not-renderable", why: "page-unreadable" };
}

/** What is made of a page's or picture's pixels: the frame, once the size it is really drawn at is judged. */
async function framed(
  pixels: ImagePixels,
  about: Pick<PageImage, "rotateDeg" | "turnedDeg" | "dpi">,
  blank: boolean,
): Promise<Rendered> {
  const { width, height, route, bytes, pixelsSha256 } = pixels;
  const over = frameTooLarge(width, height);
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

async function renderPicture(capture: Capture, page: number, turn: number): Promise<Rendered> {
  if (page !== 0) return { ok: false, code: "no-such-page", pages: 1 };
  const over = tooLarge(capture.size, "image", "cover_bytes");
  if (over !== null) return over;
  // The decoder reduces a picture by a whole factor and its preparation only enlarges it, so a frame too large by its
  // header is refused before the picture is decoded.
  const stated = pictureSize(capture.head);
  if (stated !== null) {
    const by = Math.max(1, Math.ceil(Math.max(stated.width, stated.height) / PICTURE_EDGE));
    const large = frameTooLarge(Math.ceil(stated.width / by), Math.ceil(stated.height / by));
    if (large !== null) return large;
  }
  const pixels = await picturePixels(await capture.readRange(0, capture.size), 0, {
    maxEdge: PICTURE_EDGE,
    grey: true,
    prepare: true,
    ...(turn === 0 ? {} : { turn }),
  });
  if (!pixels.ok) return notRenderable(pixels);
  const about = { rotateDeg: null, turnedDeg: pixels.turnedDeg, dpi: null };
  return framed(pixels, about, pixels.prepared?.textFound === false);
}

async function renderPdfPage(capture: Capture, page: number, turn: number): Promise<Rendered> {
  const facts = await factsOf(capture, page);
  if ("ok" in facts) return facts;
  const only = facts.images?.length === 1 ? facts.images[0] : undefined;
  const large = only === undefined ? null : frameTooLarge(only.width, only.height);
  if (large !== null) return large;
  // A page sent here was judged to need reading, whatever text it also shows: a folio stamped on a scan does not
  // refuse it.
  const pixels = await pagePixels(facts, { decodeDct: true, allowTextPage: true, ...(turn === 0 ? {} : { turn }) });
  if (!pixels.ok) return notRenderable(pixels);
  return framed(pixels, { rotateDeg: pixels.rotateDeg, turnedDeg: pixels.turnedDeg, dpi: pixels.geometry.dpi }, false);
}

/** The page at `page` of the capture as pixels, turned clockwise by `turn` beyond its own rotation. */
export const renderPage = (capture: Capture, page: number, turn: number): Promise<Rendered> =>
  kindOf(capture) === "picture" ? renderPicture(capture, page, turn) : renderPdfPage(capture, page, turn);
