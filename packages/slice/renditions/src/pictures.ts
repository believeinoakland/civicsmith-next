// The picture of a part of a document: made from the capture and the place as it is asked for, and kept nowhere.
import { readContainerByRanges, readPart } from "@civicsmith/found-formats-container";
import { openPdf, pageFacts, pageSource } from "@civicsmith/found-formats-pdf";
import {
  cropImage,
  decodePng,
  type PageFacts,
  type PixelsRefusal,
  pagePixels,
  picturePixels,
} from "@civicsmith/found-images";
import type { Extent } from "@civicsmith/found-passages";
import { boundOf, readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentNotInUse, DocumentUnknown, FilesUnavailable, NothingCaptured } from "@civicsmith/intake-capture";
import { citedFacts } from "@civicsmith/intake-text";
import { type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type PlaceFinding, type PlaceMalformed, type PlaceOutside, placeInDocument } from "@civicsmith/slice-content";
import type { NotPictured, PictureShown, PictureUnmade, Renditions } from "../contract.ts";
import { FileSource, type Unread, wholeFile } from "./bytes.ts";
import { accept, refuse } from "./outcome.ts";
import { type Box, cutPicture } from "./png.ts";
import { RenditionsState } from "./state.ts";
import { plain } from "./values.ts";
import { inUse, isRegisterFile, ownSession, seenNow, useLimitOf } from "./viewer.ts";

/** A picture made: its file, and what is told of it. */
type Made = {
  readonly bytes: Uint8Array;
  readonly mediaType: string;
  readonly width: number;
  readonly height: number;
  readonly upright: true | null;
};
type Pictured = Outcome<Made, Unread | PictureUnmade, { readonly why?: NotPictured }>;

const unmade = (why: NotPictured) => refuse("picture_unmade", { why });

/** Text and marks on a page: it is no scan, and is looked at in its safe view. */
const NO_SCAN: readonly PixelsRefusal["code"][] = ["page-has-text-layer", "not-image-only", "no-image-on-page"];

const EDGE = readBounds.ocr.picture_edge.standard;
/** The largest file taken whole for a picture of it. */
const PICTURE_BYTES = boundOf("image", "cover_bytes");
const PDF_BYTES = boundOf("document", "clean_bytes");

/** A picture file as members see it, upright. */
async function pictureFile(bytes: Uint8Array): Promise<Pictured> {
  const made = await picturePixels(bytes, 0, { maxEdge: EDGE });
  if (!made.ok) return unmade(made.code);
  return accept({ ...made, upright: made.upright ? true : null });
}

/** One page of a PDF, cut from its file, which is read whole only where that cannot be done. */
async function pageOfPdf(source: FileSource, page: number): Promise<Outcome<PageFacts | null, Unread>> {
  try {
    const readRange = (offset: number, length: number) => source.read(offset, length);
    const cut = await pageSource({ size: source.size, readRange }, page);
    if (source.refused !== null) return refuse(source.refused);
    if (!cut.ok && source.size > PDF_BYTES) return accept(null);
    const document = await openPdf(cut.ok ? cut.bytes : await source.read(0, source.size));
    return accept(document === null ? null : await pageFacts(document, cut.ok ? 0 : page));
  } catch (error) {
    if (source.refused !== null) return refuse(source.refused);
    throw error;
  }
}

/** The pixels of a page's one picture that a rectangle of the page takes in, or `null` for none. The picture is
 *  painted over its own rectangle, and is shown turned as the page is. */
function boxOn(
  { images, rotate }: PageFacts,
  rect: readonly [number, number, number, number],
  width: number,
  height: number,
): Box | null {
  const [painted] = images ?? [];
  if (painted?.rect === null || painted === undefined) return null;
  const [left, bottom, right, top] = painted.rect;
  const [x, y] = [right - left, top - bottom];
  if (x <= 0 || y <= 0) return null;
  const across = [(Math.min(rect[0], rect[2]) - left) / x, (Math.max(rect[0], rect[2]) - left) / x] as const;
  const down = [(top - Math.max(rect[1], rect[3])) / y, (top - Math.min(rect[1], rect[3])) / y] as const;
  const flipped = ([from, to]: readonly [number, number]) => [1 - to, 1 - from] as const;
  const [h, v] =
    rotate === 90
      ? [flipped(down), across]
      : rotate === 180
        ? [flipped(across), flipped(down)]
        : rotate === 270
          ? [down, flipped(across)]
          : [across, down];
  const pixel = (part: number, of: number, round: (value: number) => number): number =>
    Math.min(of, Math.max(0, round(part * of)));
  const box: Box = [
    pixel(h[0], width, Math.floor),
    pixel(v[0], height, Math.floor),
    pixel(h[1], width, Math.ceil),
    pixel(v[1], height, Math.ceil),
  ];
  return box[0] < box[2] && box[1] < box[3] ? box : null;
}

/** A page that is a scan, or a region of one. */
async function scan(facts: PageFacts, rect: readonly [number, number, number, number] | undefined): Promise<Pictured> {
  // A region is cut from the picture's own pixels, so what the file holds of it is not handed on whole.
  const made = await pagePixels(facts, { decodeDct: rect !== undefined || facts.rotate !== 0 });
  if (!made.ok) return unmade(NO_SCAN.includes(made.code) ? "place_not_a_picture" : made.code);
  if (rect === undefined) return accept({ ...made, upright: made.upright ? true : null });
  const read = await decodePng(made.bytes);
  if (!read.ok) return unmade("decode-failed");
  const box = boxOn(facts, rect, read.width, read.height);
  if (box === null) return unmade("no-image-on-page");
  const bytes = await cutPicture(read, box);
  return accept({
    bytes,
    mediaType: "image/png",
    width: box[2] - box[0],
    height: box[3] - box[1],
    upright: made.upright ? true : null,
  });
}

/** The picture a member of a container holds. */
async function memberPicture(source: FileSource, part: string): Promise<Pictured> {
  const container = await readContainerByRanges({
    size: source.size,
    read: (offset, length) => source.read(offset, length).catch(() => null),
  });
  if (source.refused !== null) return refuse(source.refused);
  if (container === null || !container.ok) return unmade("image-unreadable");
  const read = await readPart(source, container, part);
  if (source.refused !== null) return refuse(source.refused);
  return read.ok ? pictureFile(read.bytes) : unmade("image-unreadable");
}

type Refused =
  | "not_a_session"
  | DocumentUnknown
  | DocumentNotInUse
  | NothingCaptured
  | PlaceMalformed
  | PlaceOutside
  | PictureUnmade
  | FilesUnavailable;

// canon:xsda2k — A crop shown to a member is a derived rendition and says so
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
export async function pictureOf(
  renditions: Renditions,
  ctx: CallContext,
  document: Id<string>,
  value: JsonValue,
): Promise<
  Outcome<
    { readonly shown: PictureShown; readonly file: Uint8Array },
    Refused,
    PlaceFinding & { readonly why?: NotPictured }
  >
> {
  if (!ownSession(ctx)) return refuse("not_a_session");
  const state = RenditionsState.of(renditions);
  const { contents, text } = state.given;
  const found = placeInDocument(contents, ctx, document, value);
  if (!found.ok) return found;
  const { capture, place } = found.value;
  if (isRegisterFile(state, document)) return unmade("place_not_a_picture");
  const size = seenNow(state, ctx, document)?.held.bytes ?? 0;
  const read = citedFacts(text, document);
  const isPdf = read.ok && read.value.facts.container === "pdf";
  const made = await pictured(new FileSource(state, ctx, document, size), place, isPdf, (most) =>
    wholeFile(state, ctx, document, size, most),
  );
  const usable = inUse(state, ctx, document);
  if (!usable.ok) return usable;
  if (!made.ok) return made;
  const { bytes, mediaType, width, height, upright } = made.value;
  const shown: PictureShown = {
    derived: true,
    of: { capture, place: plain(place) },
    digest: sha256(bytes),
    bytes: bytes.length,
    mediaType,
    width,
    height,
    upright,
    useLimit: useLimitOf(state, document),
  };
  return accept({ shown, file: bytes });
}

/** Makes the picture of a place, by what its document is: `isPdf` where a reading said so, else as its bytes begin. */
async function pictured(
  source: FileSource,
  place: Extent,
  isPdf: boolean,
  whole: (most: number) => ReturnType<typeof wholeFile>,
): Promise<Pictured> {
  if (place.kind === "image" && place.part !== undefined) return memberPicture(source, place.part);
  if (place.kind !== "document" && place.kind !== "pdf-page" && place.kind !== "image")
    return unmade("place_not_a_picture");
  const head = await source.read(0, Math.min(source.size, 5)).catch(() => null);
  if (head === null) return refuse(source.refused ?? "files_unavailable");
  if (!isPdf && String.fromCharCode(...head) !== "%PDF-") {
    const file = await whole(PICTURE_BYTES);
    if (!file.ok) return file;
    if (file.value === null) return unmade("image-too-large");
    const made = await pictureFile(file.value);
    return made.ok || made.code !== "picture_unmade" || made.why !== "not-a-picture"
      ? made
      : unmade("place_not_a_picture");
  }
  if (place.kind === "document") return unmade("place_not_a_picture");
  const facts = await pageOfPdf(source, place.page);
  if (!facts.ok) return facts;
  if (facts.value === null) return unmade(place.kind === "image" ? "page-unwalkable" : "page-unreadable");
  if (place.kind === "pdf-page") return scan(facts.value, place.rect);
  const cut = await cropImage(facts.value.images, place);
  if (!cut.ok) return unmade(cut.decoder?.code ?? cut.code);
  return accept(cut);
}
