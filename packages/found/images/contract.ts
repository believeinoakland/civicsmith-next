// The contract of `found/images`: pure decoders of the image codings documents carry (JPEG, PNG, CCITT fax, JBIG2,
// JPEG 2000); a painted page image or a picture file turned into upright PNG pixels; the crop of a cited page image;
// a photo's marked areas covered in a fresh copy; an image's metadata stripped without re-encoding it, or all of it
// but what the picture isn't shown rightly without; and a member's
// document cleaned of its hidden details. Pure: no storage, no clock, no words. Every input is untrusted bytes, held
// to a `found/runtime-limits` row before anything is sized for it; every refusal is a returned code, never a throw.
//
// The PDF structure a page is read from is not read here: the caller (the PDF reader) states the page's facts and the
// image it paints as plain data (`PageFacts`, `PaintedImage`), and a PDF is cleaned through the reader the caller
// gives (`PdfOpener`).

import type { Flavour } from "@civicsmith/found-formats-container";
import type { ImageExtent } from "@civicsmith/found-passages";
import type { BoundKey } from "@civicsmith/found-runtime-limits";
import { cleanDocument as cleanDocumentImpl } from "./src/clean/clean.ts";
import { decodeCcitt as decodeCcittImpl } from "./src/codecs/ccitt.ts";
import { decodeJpeg as decodeJpegImpl } from "./src/codecs/dct.ts";
import { decodeJbig2 as decodeJbig2Impl } from "./src/codecs/jbig2.ts";
import { decodeJpx as decodeJpxImpl } from "./src/codecs/jpx.ts";
import { decodePng as decodePngImpl } from "./src/codecs/png.ts";
import {
  coverAreas as coverAreasImpl,
  stripMetadata as stripMetadataImpl,
  whyNotCovered as whyNotCoveredImpl,
  withoutDetails as withoutDetailsImpl,
} from "./src/cover/cover.ts";
import { cropImage as cropImageImpl } from "./src/pixels/crop.ts";
import { imagePixels as imagePixelsImpl, pagePixels as pagePixelsImpl } from "./src/pixels/page.ts";
import { picturePixels as picturePixelsImpl, uprightRows as uprightRowsImpl } from "./src/pixels/picture.ts";

// ---- shared ----

declare const sha256Brand: unique symbol;
/** A SHA-256 digest as 64 lowercase hexadecimal characters. */
export type Sha256Hex = string & { readonly [sha256Brand]: true };

/** Facts a refusal states from the data it refused: measured numbers and the data's own names (a marker, a process,
 *  a filter), never words for a person. */
export type Facts = Readonly<Record<string, string | number | boolean | null>>;

/**
 * A refusal: its code; for `unsupported`, the feature; `detail`, a diagnostic code naming the check that failed (for
 * logs, never branched on); the facts read; and, for `image-too-large`, the size measured, the ceiling's figure and
 * its code. Refusing the same bytes again gives the same refusal.
 */
export interface Refusal<Code extends string, Feature extends string = never> {
  readonly ok: false;
  readonly code: Code;
  readonly feature?: Feature;
  readonly detail?: string;
  readonly facts?: Facts;
  readonly key?: BoundKey;
  readonly size?: number;
  readonly bound?: number;
}

/** The size of an image, a bitmap or a decode is over its `found/runtime-limits` ceiling; judged from the headers,
 *  before it is allocated. */
export type TooLargeCode = "image-too-large";
/** The data ends before the image does. */
export type TruncatedCode = "truncated";
/** The data cannot be read as its coding says. */
export type CorruptCode = "corrupt";
/** The data uses a feature the decoder does not decode; `feature` names it. */
export type UnsupportedCode = "unsupported";

/** Decoded samples: `comps` interleaved 8-bit samples a pixel, rows top to bottom; `facts` how the data was coded. */
export interface DecodedSamples {
  readonly ok: true;
  readonly width: number;
  readonly height: number;
  readonly comps: number;
  readonly samples: Uint8Array;
  readonly facts: Facts;
}

/** A decoded bilevel image: packed rows, a bit a pixel, the first pixel in each byte's high bit, rows padded to a
 *  byte; `facts` how the data was coded. */
export interface DecodedBilevel {
  readonly ok: true;
  readonly width: number;
  readonly height: number;
  readonly packed: Uint8Array;
  readonly facts: Facts;
}

// ---- JPEG ----

/** Why a JPEG is refused. */
export type JpegCode =
  /** The bytes do not open with a JPEG's SOI marker. */
  | "not-a-jpeg"
  /** The coding process is not baseline or 8-bit extended-sequential Huffman (`facts.process` names it). */
  | "unsupported-process"
  /** The sample precision is not 8 bits. */
  | "unsupported-precision"
  /** The frame has neither one nor three components. */
  | "unsupported-components"
  /** The frame's components are not the count the caller declared. */
  | "component-mismatch"
  /** The sampling factors are not 1 or 2 in each direction. */
  | "unsupported-sampling"
  /** The caller's colour transform contradicts the file's markers. */
  | "color-transform-conflict"
  /** The turn asked for is not a multiple of 90 degrees. */
  | "unsupported-rotation"
  /** A frame of zero width or height (its height given later, by DNL), or a scan before the frame. */
  | "unsupported-frame"
  | TruncatedCode
  | CorruptCode
  | TooLargeCode;

/** A JPEG refused. */
export type JpegRefusal = Refusal<JpegCode>;

/** How a JPEG is decoded: turned clockwise by `rotate` degrees; `expectComps`, when given, the component count the
 *  caller's own description declares; `colorTransform`, when given, the caller's declared colour transform (0 none). */
export interface JpegOptions {
  readonly rotate?: number;
  readonly expectComps?: number | null;
  readonly colorTransform?: number | null;
}

/**
 * Decodes a baseline (or 8-bit extended-sequential Huffman) JPEG, one or three components, bit-exact with libjpeg's
 * integer decode: its samples, turned by `rotate`, grey or RGB. The frame is held to the image pixels and working-set
 * ceilings before its buffer is sized.
 */
export const decodeJpeg: (bytes: Uint8Array, options?: JpegOptions) => DecodedSamples | JpegRefusal = decodeJpegImpl;

// ---- PNG ----

/** A feature of a PNG the decoder does not decode. */
export type PngFeature =
  /** Adam7 interlacing. */
  | "interlaced"
  /** A critical chunk the standard does not define. */
  | "unknown-critical-chunk";

/** Why a PNG is refused. */
export type PngCode =
  /** The bytes do not open with the PNG signature. */
  "not-a-png" | UnsupportedCode | TruncatedCode | CorruptCode | TooLargeCode;

/** A PNG refused. */
export type PngRefusal = Refusal<PngCode, PngFeature>;

/**
 * Decodes a PNG of any colour type and depth, non-interlaced, every critical chunk's CRC checked, to 8-bit grey or RGB
 * as Pillow decodes it: a palette expanded, 16-bit samples taken to their high byte, an alpha channel and a tRNS key
 * composited over white. The frame is held to the image pixels, edge, chunks and working-set ceilings, and data past
 * the frame is refused.
 */
export const decodePng: (bytes: Uint8Array) => Promise<DecodedSamples | PngRefusal> = decodePngImpl;

// ---- CCITT fax ----

/** Why a CCITT stream is refused. */
export type CcittCode = CorruptCode | TooLargeCode;

/** A CCITT stream refused. */
export type CcittRefusal = Refusal<CcittCode>;

/** A CCITT stream's parameters as its filter states them: `k` below 0 for Group 4, 0 for Group 3 one-dimensional;
 *  `columns` wide; `rows` high when known (0 reads to the end); `byteAlign` when each row starts on a byte. */
export interface CcittOptions {
  readonly k: number;
  readonly columns: number;
  readonly rows: number;
  readonly byteAlign: boolean;
}

/** A decoded CCITT stream: packed rows in which a set bit is white, and how many rows the stream held. */
export interface DecodedCcitt {
  readonly ok: true;
  readonly packed: Uint8Array;
  readonly rowsDecoded: number;
}

/** Decodes a CCITT Group 4 or Group 3 one-dimensional stream; mixed mode (`k` above 0) is not decoded. The picture
 *  is held to the image pixels and edge ceilings. */
export const decodeCcitt: (bytes: Uint8Array, options: CcittOptions) => DecodedCcitt | CcittRefusal = decodeCcittImpl;

// ---- JBIG2 ----

/** A feature of a JBIG2 stream the decoder does not decode. */
export type Jbig2Feature =
  /** A region's colour-extension flag is set. */
  | "colour-extension"
  /** A generic region's extended template is used. */
  | "extended-template"
  /** A symbol dictionary reuses a previous dictionary's arithmetic contexts. */
  | "reused-contexts"
  /** A Huffman-coded symbol dictionary or text region refines its symbols. */
  | "huffman-refinement"
  /** An extension segment the decoder must understand. */
  | "necessary-extension"
  /** A segment type the standard does not define. */
  | "segment-type"
  /** The stream holds more than one page. */
  | "several-pages"
  /** The stream holds no page information segment. */
  | "no-page";

/** Why a JBIG2 stream is refused. */
export type Jbig2Code = UnsupportedCode | TruncatedCode | CorruptCode | TooLargeCode;

/** A JBIG2 stream refused. */
export type Jbig2Refusal = Refusal<Jbig2Code, Jbig2Feature>;

/**
 * Decodes an embedded JBIG2 stream (as a PDF carries one, without a file header) and its shared globals: the page's
 * bitmap, a set bit black, pixel-exact with jbig2dec for every region type a page composes from. Every bitmap is held
 * to the image pixels and edge ceilings, those that live at once to the bitmaps ceiling, a dictionary's symbols to the
 * retained-objects ceiling, and what is drawn in all to four times the pixels ceiling.
 */
export const decodeJbig2: (bytes: Uint8Array, globals?: Uint8Array | null) => DecodedBilevel | Jbig2Refusal =
  decodeJbig2Impl;

// ---- JPEG 2000 ----

/** A feature of a JPEG 2000 file the decoder does not decode. */
export type JpxFeature =
  /** Part 15 (HTJ2K) block coding. */
  | "high-throughput"
  /** Samples that index a palette. */
  | "palette"
  /** sYCC colour, whose conversion is not bit-defined. */
  | "sycc"
  /** A Part 2 extension the decoder must understand. */
  | "extended-capability"
  /** Packet headers carried apart from the packets. */
  | "packed-headers";

/** Why a JPEG 2000 file is refused. */
export type JpxCode =
  /** Samples whose depth, sign or component count the decoder does not turn into 8-bit grey or RGB. */
  "unsupported-samples" | UnsupportedCode | TruncatedCode | CorruptCode | TooLargeCode;

/** A JPEG 2000 file refused. */
export type JpxRefusal = Refusal<JpxCode, JpxFeature>;

/**
 * Decodes a JPEG 2000 file (JP2 or a bare codestream), 8-bit grey or RGB, pixel-exact with OpenJPEG. The image is held
 * to the pixels and edge ceilings, the decode to the working-set ceiling, and the codestream's precincts and
 * code-blocks to the retained-objects ceiling, all before the first is built; the segments a tile's packets state are
 * held to that ceiling as they are read.
 */
export const decodeJpx: (bytes: Uint8Array) => DecodedSamples | JpxRefusal = decodeJpxImpl;

// ---- page pixels ----

/** A painted image's colour space as the PDF names it, resolved: a device or calibrated space by name, an ICC-based
 *  one by its component count (null when unreadable), an indexed or separation space, or another. */
export type ColourSpace =
  | { readonly kind: "name"; readonly name: string }
  | { readonly kind: "icc"; readonly n: number | null }
  | { readonly kind: "indexed" }
  | { readonly kind: "separation" }
  | { readonly kind: "other" };

/** The decode parameters of an image's last filter, as numbers and flags; each absent when the PDF does not state it. */
export interface DecodeParms {
  readonly k?: number;
  readonly columns?: number;
  readonly rows?: number;
  readonly blackIs1?: boolean;
  readonly encodedByteAlign?: boolean;
  readonly predictor?: number;
  readonly colorTransform?: number;
}

/** An image XObject's stream, read through the PDF reader: its bytes as stored; decoded through every filter of its
 *  chain (the reader's own decode, predictor included); with only the Flate filters before its last applied and no
 *  predictor; and its JBIG2 globals stream decoded. Each answers null when it cannot be read. */
export interface ImageStream {
  raw(): Uint8Array | null;
  decoded(): Promise<Uint8Array | null>;
  inflated(): Promise<Uint8Array | null>;
  jbig2Globals(): Promise<Uint8Array | null>;
}

/** One image a page paints, as the PDF reader resolved it: its name, its placement (the rectangle in user space and
 *  the transformation it is painted through, when known), its declared size, filter chain and sample layout, and its
 *  stream (null for an inline image). */
export interface PaintedImage {
  readonly name: string | null;
  readonly inline: boolean;
  readonly rect: readonly [number, number, number, number] | null;
  readonly ctm: readonly number[] | null;
  readonly width: number;
  readonly height: number;
  readonly filters: readonly string[];
  readonly bitsPerComponent: number | null;
  readonly colorSpace: ColourSpace | null;
  readonly imageMask: boolean;
  readonly decode: readonly (number | null)[] | null;
  readonly parms: DecodeParms | null;
  readonly hasJbig2Globals: boolean;
  readonly hasSMask: boolean;
  readonly hasMask: boolean;
  readonly stream: ImageStream | null;
}

/** A page's facts as the PDF reader read them: its index from zero; its `/Rotate`, inherited and normalised to 0, 90,
 *  180 or 270 (null when not a multiple of 90); its media box size in points; whether something on it shows text
 *  (null when undetermined); whether it paints vector marks or an inline image; and the images it paints in painting
 *  order, Form XObjects included, or null with `imagesUnread` naming why they could not be listed. */
export interface PageFacts {
  readonly page: number;
  readonly rotate: number | null;
  readonly mediaBox: { readonly w: number; readonly h: number } | null;
  readonly textShown: boolean | null;
  readonly vectorMarks: boolean;
  readonly inlineImage: boolean;
  readonly images: readonly PaintedImage[] | null;
  readonly imagesUnread?: string;
}

/** Why a page or picture gives no pixels. */
export type PixelsCode =
  /** The bytes are neither a JPEG nor a PNG file. */
  | "not-a-picture"
  /** The page index is outside the document. */
  | "no-such-page"
  /** The page could not be read: its `/Rotate` is not a multiple of 90, or its images could not be listed. */
  | "page-unreadable"
  /** The page carries a text layer; it does not need pixels. */
  | "page-has-text-layer"
  /** The page carries marks that are not an embedded image. */
  | "not-image-only"
  /** The page paints no image. */
  | "no-image-on-page"
  /** The page composes several images; compositing is not built. */
  | "multiple-images-on-page"
  /** The image's stream could not be read, or the image is inline. */
  | "image-unreadable"
  /** The image's filter chain, or a feature of its coding (`feature`), has no decoder here. */
  | "unsupported-filter"
  /** The image's sample layout has no decoder here. */
  | "unsupported-samples"
  /** The decoded image is short of its declared height. */
  | "truncated-image-data"
  /** The decoder could not read the image data. */
  | "decode-failed"
  /** The JPEG is not baseline: progressive, arithmetic-coded, lossless, hierarchical or not 8-bit. */
  | "unsupported-jpeg-process"
  /** Decoding the image would pass a `found/runtime-limits` ceiling. */
  | "image-too-large"
  /** The image's true pixels cannot be given here (a mask, a predictor, a `/Decode` array, a header disagreeing with
   *  its dictionary), so none are given. */
  | "pixels-undetermined";

/** A page or picture refused: the code, the codec feature when one decides it, and the page. */
export interface PixelsRefusal extends Refusal<PixelsCode, string> {
  readonly page?: number;
}

/** How the pixels were produced: the publisher's JPEG handed on untouched, or decoded here from the named coding. */
export type PixelsRoute =
  | "passthrough-dct"
  | "decoded-dct"
  | "decoded-ccitt-g4"
  | "decoded-jbig2"
  | "decoded-jpx"
  | "raw-samples-1bit"
  | "raw-samples-grey8"
  | "raw-samples-rgb8"
  | "decoded-picture";

/** An image's pixels: the route, the file (a PNG written here, or the publisher's JPEG), its size, whether it is
 *  upright as a reader sees the page, and, for a decoded route, the SHA-256 of the samples before any container, which
 *  an independent decoder reproduces whatever the runtime's deflate. `facts` how the source was coded. */
export interface ImagePixels {
  readonly ok: true;
  readonly route: PixelsRoute;
  readonly mediaType: "image/png" | "image/jpeg";
  readonly bytes: Uint8Array;
  readonly width: number;
  readonly height: number;
  readonly upright: boolean;
  readonly pixelsSha256?: Sha256Hex;
  readonly facts?: Facts;
}

/** A page's pixels: the image's, with the page, its own and the asked turn, and the page's geometry. */
export interface PagePixels extends ImagePixels {
  readonly page: number;
  readonly rotateDeg: number;
  readonly turnedDeg: number;
  readonly source: {
    readonly filters: readonly string[];
    readonly colorSpace: ColourSpace | null;
    readonly bitsPerComponent: number | null;
    readonly imageMask: boolean;
  };
  readonly geometry: {
    readonly mediaBoxPt: { readonly w: number; readonly h: number } | null;
    readonly dpi: { readonly x: number; readonly y: number } | null;
  };
  readonly marks: { readonly textShown: boolean; readonly vectorMarks: boolean };
}

/** How a page or image is turned to pixels: `decodeDct` decodes a JPEG rather than handing it on; `turn` (90, 180 or
 *  270) turns the page clockwise beyond its own `/Rotate`; `allowTextPage` gives the pixels of a page showing text. */
export interface PageOptions {
  readonly decodeDct?: boolean;
  readonly turn?: number;
  readonly allowTextPage?: boolean;
}

/**
 * A scanned page as pixels, never a blank or partial frame: the one image the page paints, decoded and turned upright
 * by the page's `/Rotate` and the asked turn. A JPEG is handed on as the publisher's own bytes, never turned, unless
 * `decodeDct` asks for its pixels or a turn is asked; on a page whose `/Rotate` is not 0 it is then not upright, and
 * `upright` says so. A page showing text, painting vector marks or an inline image, painting no image or several, is
 * refused by name. The image's declared size is judged against the image ceilings before its stream is read, and the
 * samples a decode and a turn hold against the working-set ceiling before they are made.
 */
// canon:vv43kp — A page has a text layer when something on it shows text
// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
export const pagePixels: (page: PageFacts, options?: PageOptions) => Promise<PagePixels | PixelsRefusal> =
  pagePixelsImpl;

/** One painted image as pixels, decoded as `pagePixels` decodes a page's image, turned clockwise by `rotate`
 *  degrees (0, 90, 180 or 270). */
export const imagePixels: (
  image: PaintedImage,
  options?: { readonly decodeDct?: boolean; readonly rotate?: number },
) => Promise<ImagePixels | PixelsRefusal> = imagePixelsImpl;

/** What a picture file's pixels are made as: the long edge at most `maxEdge` (a positive integer, stated by the
 *  caller's code and never read from a file, so any other value is the caller's defect and throws a `TypeError`; the
 *  picture is reduced by a whole factor), grey when asked, `prepare` to make a grey picture ready for text recognition
 *  (light levelled, lines turned level, small print enlarged), and `turn` (90, 180 or 270) clockwise beyond its EXIF
 *  orientation. */
export interface PictureOptions {
  readonly maxEdge: number;
  readonly grey?: boolean;
  readonly prepare?: boolean;
  readonly turn?: number;
}

/** What preparation found: text lines or none, the tilt corrected, the enlargement, the text line height after it. */
export interface Prepared {
  readonly textFound: boolean;
  readonly tiltDeg: number;
  readonly scale: number;
  readonly linePx: number;
}

/** A picture's pixels: a PNG written here, its EXIF orientation applied, the reduction factor, and the source frame. */
export interface PicturePixels extends ImagePixels {
  readonly page: 0;
  readonly orientation: number;
  readonly turnedDeg: number;
  readonly reducedBy: number;
  readonly source: {
    readonly format: "jpeg" | "png";
    readonly width: number;
    readonly height: number;
    readonly comps: number;
  };
  readonly prepared?: Prepared;
}

/**
 * A picture file (a JPEG or PNG a member uploaded, a photographed page) as an upright PNG written here, never the
 * file's own bytes: decoded, a JPEG's EXIF orientation (its EXIF APP1, read as `coverAreas` and `stripMetadata` read
 * it) applied as Pillow's `exif_transpose` applies it, reduced to `maxEdge` as Pillow's `reduce` would, grey as
 * Pillow's `convert("L")` when asked. A PNG is never turned by its own data: its eXIf orientation is not applied
 * (the old requirement `pdf-pixels` R43, from Bob's ruling K4831 (10)); a caller that has read the picture and found
 * it turned passes `turn`, which turns a PNG as it turns a JPEG. A JPEG is judged from its header against the
 * picture-source ceiling and decoded while reduced; a PNG is decoded whole within the picture-frame ceiling. A picture
 * has one page, `page` 0.
 */
export const picturePixels: (
  bytes: Uint8Array,
  page: number,
  options: PictureOptions,
) => Promise<PicturePixels | PixelsRefusal> = picturePixelsImpl;

/** What is given a picture's rows, from the top down: some whole rows of it, red, green and blue interleaved at 8 bits
 *  a sample, a grey picture's one sample standing for all three; and the picture's size, the same each time. */
export type UprightRows = (rows: Uint8Array, size: { readonly width: number; readonly height: number }) => void;

/**
 * The pixels `picturePixels` gives of a picture file at its own size, never reduced, handed over some rows at a time,
 * so that a photo too large to be held is still read whole, as for `slice/case-facts`' `startPixelsDigest`. A JPEG
 * that its EXIF orientation turns is decoded once for each part of it that is held. It answers the picture's size, or
 * refuses, by the pixels and rows ceilings and never the frame's; a refusal may follow rows already given, which are
 * then to be dropped.
 */
// canon:fdjans — A published rendering that is an image is verified by its pixels
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export const uprightRows: (
  bytes: Uint8Array,
  take: UprightRows,
) => Promise<{ readonly ok: true; readonly width: number; readonly height: number } | PixelsRefusal> = uprightRowsImpl;

// ---- crop ----

/** Why a crop is refused. */
export type CropCode =
  /** The extent names an image by its container member, not by the page that paints it. */
  | "not-a-painted-image"
  /** The extent names a page and no rectangle, so it names no one image. */
  | "rect-required"
  /** The page's content could not be interpreted, so what it paints is undetermined. */
  | "page-unwalkable"
  /** The page paints no image at exactly that rectangle. */
  | "no-image-at-rect"
  /** The page paints more than one image at exactly that rectangle. */
  | "ambiguous-rect"
  /** The image at that rectangle is inline in the content stream. */
  | "inline-image"
  /** The image was found and its samples could not be decoded; `decoder` is the decoder's refusal. */
  | "decode-refused";

/** A crop refused. */
export interface CropRefusal extends Refusal<CropCode> {
  readonly derived: true;
  readonly decoder?: PixelsRefusal;
}

/** The crop of a cited image: a derived rendition for display, the image the page paints at the extent's rectangle as
 *  the file stores it (no marks over it composited, its placement's flip or turn not applied), with the SHA-256 of its
 *  file; `upright` is true only for a plain scale-and-translate placement of upright samples, else null. */
export interface Crop extends Omit<ImagePixels, "upright"> {
  readonly derived: true;
  readonly of: { readonly page: number; readonly rect: readonly [number, number, number, number] };
  readonly placement: { readonly name: string | null; readonly filters: readonly string[] };
  readonly upright: true | null;
  readonly fileSha256: Sha256Hex;
}

/**
 * The crop an image extent names, from the images its page paints (`images`, null when the page could not be walked):
 * the one image placed at exactly its rectangle, to a thousandth of a point, decoded as `imagePixels` decodes it. The
 * evidence is the capture and the extent; the crop is re-derived from them.
 */
export const cropImage: (images: readonly PaintedImage[] | null, extent: ImageExtent) => Promise<Crop | CropRefusal> =
  cropImageImpl;

// ---- covering ----

/** Why a photo is not covered. */
export type CoverCode =
  /** The photo is neither a JPEG nor a PNG, or a PNG of a depth, colour type or method not covered. */
  | "not-a-coverable-format"
  /** The JPEG is not baseline or extended-sequential Huffman, 8-bit, one scan, grey or three components. */
  | "unsupported-jpeg-process"
  /** The PNG is interlaced. */
  | "png-interlaced"
  /** An area is not four integers `[x0, y0, x1, y1]` with `x0 < x1` and `y0 < y1`. */
  | "area-malformed"
  /** An area lies wholly outside the picture. */
  | "area-outside"
  /** More areas are given for one photo than the `image.areas` row of `found/runtime-limits` (1,024); `size` is the
   *  count, `bound` the ceiling and `key` the row. */
  | "too-many-areas"
  /** The photo's bytes or declared pixels are over the cover ceilings. */
  | "photo-too-large"
  /** The data ends before the image does. */
  | "truncated-image-data"
  /** The data cannot be read. */
  | "image-data-corrupt"
  /** A row, or the count of chunks or markers, is over its ceiling. */
  | "image-too-large";

/** A photo not covered. */
export type CoverRefusal = Refusal<CoverCode>;

/** A rectangle `[x0, y0, x1, y1]`, half-open, in the pixels of the picture as `picturePixels` shows it: a JPEG's EXIF
 *  orientation applied, a PNG as stored, never turned by its eXIf. */
export type Area = readonly [number, number, number, number];

/** A covered photo: a fresh file carrying nothing of the original but its pixels and its orientation, its format,
 *  its size as `picturePixels` shows it, and how many 8x8 blocks (JPEG) or pixels (PNG) the cover replaced. */
export interface Covered {
  readonly ok: true;
  readonly bytes: Uint8Array;
  readonly format: "jpeg" | "png";
  readonly width: number;
  readonly height: number;
  readonly covered: number;
}

/**
 * A photo with each area covered in opaque black, in a fresh image: a JPEG in the DCT domain, never decoded to
 * pixels, its cover snapped out to whole MCUs; a PNG row by row. Nothing of the original's metadata is carried but the
 * orientation, written alone. The photo's size and declared pixels are judged before it is read.
 */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const coverAreas: (bytes: Uint8Array, areas: unknown) => Promise<Covered | CoverRefusal> = coverAreasImpl;

/**
 * Why no area of a photo can be covered, whatever areas are marked, as the head of its file tells it at once and nothing
 * of its picture is decoded: the refusal that `coverAreas` gives of it; `null` where its head says that one can be. Then a
 * copy may still fail, by what its coded data holds.
 */
// canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
export const whyNotCovered: (bytes: Uint8Array) => CoverRefusal | null = whyNotCoveredImpl;

/** Why an image's metadata is not stripped. */
export type StripCode =
  /** The image is none of JPEG, PNG, GIF, WebP, JP2 or a J2K codestream, or holds a structure that cannot be judged. */
  | "not-a-strippable-format"
  /** The image's bytes are over the cover ceiling. */
  | "photo-too-large"
  /** The data ends before the image does. */
  | "truncated-image-data"
  /** The structure cannot be walked. */
  | "image-data-corrupt"
  /** The image has more than one frame. */
  | "animated-image"
  /** A row, or the count of chunks, markers or boxes, is over its ceiling. */
  | "image-too-large";

/** An image not stripped. */
export type StripRefusal = Refusal<StripCode>;

/** An image stripped: its bytes, its format, and whether anything was removed (when not, the bytes equal the
 *  input's). */
export interface Stripped {
  readonly ok: true;
  readonly bytes: Uint8Array;
  readonly format: "jpeg" | "png" | "gif" | "webp" | "jp2" | "j2k";
  readonly changed: boolean;
}

/**
 * An image's metadata stripped without re-encoding it: each format's container walked and only what decides how the
 * coded data decodes, and the coded data, copied byte for byte; EXIF, XMP, IPTC, comments, colour profiles,
 * thumbnails, second images and trailing bytes left behind, those after a PNG's deflated stream too; the orientation alone
 * written back. A PNG whose stream says more than its rows, or is none, is `image-data-corrupt`.
 */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const stripMetadata: (bytes: Uint8Array) => Stripped | StripRefusal = stripMetadataImpl;

/**
 * A copy of a JPEG, PNG, GIF or WebP to be shown as the picture is, without its hidden details and without decoding it,
 * so of any process or depth: stripped as `stripMetadata` strips it, the coded data byte for byte, but keeping what the
 * picture isn't shown rightly without. That is its colour profile, less its name, its maker, its device and its date (one
 * that can't be read is left behind), and what a PNG says of its colours in numbers; and of a GIF or WebP that moves
 * every frame, with its times and how often they are gone through. A PNG of several frames is `animated-image`, and any
 * other format `not-a-strippable-format`.
 */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const withoutDetails: (bytes: Uint8Array) => Promise<Stripped | StripRefusal> = withoutDetailsImpl;

// ---- cleaning a member's document ----

/** A PDF value as the PDF reader gives it. */
export type PdfValue =
  | null
  | boolean
  | number
  | { readonly t: "name"; readonly v: string }
  | { readonly t: "str"; readonly raw: Uint8Array }
  | { readonly t: "ref"; readonly n: number; readonly g: number }
  | { readonly t: "arr"; readonly items: readonly PdfValue[] }
  | { readonly t: "dict"; readonly map: Readonly<Record<string, PdfValue>> };

/** A PDF stream object: its dictionary; its bytes are read through the document. */
export interface PdfStream {
  readonly t: "stream";
  readonly dict: Readonly<Record<string, PdfValue>>;
}

/** A PDF's latest revision, read one object at a time however many it has: what a value leads to, and an object by its
 *  number. What it may read is bounded; past that every answer is null, and `isSpent` says so. */
export interface PdfRevision {
  readonly trailer: Readonly<Record<string, PdfValue>>;
  /** The numbers of the objects that `from` leads to, ascending, and of its references that lead to nothing that of the
   *  lowest number; null once spent. */
  reached(from: PdfValue): {
    readonly numbers: readonly number[];
    readonly lost: { readonly n: number; readonly g: number } | null;
  } | null;
  /** The object `num`, through any object that only names another; parsed anew, it may be, at each asking. */
  object(num: number): PdfValue | PdfStream;
  streamRawBytes(stream: PdfStream): Uint8Array | null;
  streamDecoded(stream: PdfStream): Promise<Uint8Array | null>;
  /** Whether the stream last asked for was not given since it comes to more than its ceiling. */
  isOver(): boolean;
  isSpent(): boolean;
  /** Lets go of what is kept to be asked for again. */
  release(): void;
}

/** An opened PDF, as far as cleaning reads one. */
export interface PdfDocument {
  isEncrypted(): boolean;
  /** Null when no trailer can be read. */
  revision(): PdfRevision | null;
}

/** The PDF reader's open: a document, or null when the bytes are not a readable PDF. */
export type PdfOpener = (bytes: Uint8Array) => Promise<PdfDocument | null>;

/** The counts of one clean's markup scan: bytes scanned, tags walked, yields made. */
export interface ScanCounts {
  scanned: number;
  tokens: number;
  yields: number;
}

/** What a clean is given: the PDF reader's open, the office flavour table (the format registry's), and, optionally,
 *  what to await every 65,536 tags of markup scanned and counters to fill. */
export interface CleanOptions {
  readonly openPdf: PdfOpener;
  readonly flavours: readonly Flavour[];
  readonly yieldNow?: () => Promise<void>;
  readonly scan?: ScanCounts;
}

/** The formats cleaned. */
export type CleanFormat = "pdf" | "docx" | "xlsx" | "pptx" | "odt" | "ods" | "odp" | "html" | "text";

/** Why a document is not cleaned. */
export type CleanCode =
  /** The document is encrypted. */
  | "encrypted"
  /** The document carries an embedded file: a PDF attachment, an office embedding or macro project, an ODF object. */
  | "embedded-file"
  /** An embedded image is of a kind whose metadata cannot be stripped. */
  | "image-not-cleanable"
  /** An HTML document embeds an image as a `data:` URI. */
  | "html-embeds-image"
  /** The document carries a video, audio, RichMedia or 3D part. */
  | "embedded-media"
  /** The file is a ZIP archive, not an office package. */
  | "archive"
  /** The file is of no format cleaned here. */
  | "not-a-cleanable-format"
  /** The document, or one of its parts, is over its ceiling. */
  | "document-too-large"
  /** The document's structure cannot be read whole. */
  | "document-unreadable"
  /** The package holds more entries than its ceiling. */
  | "too-many-entries"
  | StripCode;

/** A document not cleaned. */
export type CleanRefusal = Refusal<CleanCode>;

/** A document that carries nothing to remove, and may travel whole. */
export interface AlreadyClean {
  readonly ok: true;
  readonly clean: true;
  readonly format: CleanFormat;
}

/** A document's cleaned copy, its format, and its embedded images stripped and left unchanged. */
export interface Cleaned {
  readonly ok: true;
  readonly clean: false;
  readonly bytes: Uint8Array;
  readonly format: CleanFormat;
  readonly images: { readonly stripped: number; readonly unchanged: number };
}

/**
 * A member's document cleaned of its hidden details, its format judged from its bytes alone: a PDF's latest revision
 * rewritten whole without its document and object metadata, signatures or earlier revisions, nor anything else that it
 * says and no page shows: bookmarks, texts for those who can't see a page, the words before its pages' numbers, scripts,
 * links to other files, and the names of its form's fields, layers and places, for which a number stands or to which a link leads
 * without them; nor a page that is no longer among its pages, what a field holds that no page shows, or a small picture of
 * a page; an office or ODF package
 * copied part by part without any of its properties, its title and subject among them, its writers' names, whoever keeps other figures for a sheet among them, the dates its program recorded, logs of who edited it, signatures,
 * the picture of its first page, the numbers of the sittings it was written in, the addresses of files on somebody's computer and
 * printer settings, a date its format requires being written as the first of January 1980 at midnight; every embedded
 * image stripped or refused; a web page's bytes as they are without its comments, the properties an office program left in
 * it, its record of itself for programs, its title, what its scripts and its hidden fields hold, and every description of it but those that say how it is shown. Text
 * carries nothing to remove. Where a field in an office file draws one of its properties, the copy shows what the field
 * showed, as text or as a field that is never drawn anew. A PDF whose pages are drawn from a form of another kind alone
 * (XFA, drawn as the file is opened) is refused as `document-unreadable`, since its copy would show none of it. A PDF's copy is opened and read again, and refused as `document-unreadable` where any of this is
 * still in it. Not taken out, since a reader of the document is given them: a picture's description in an office file or a
 * web page, and the names of sheets, styles and bookmarks. Nor is what the document itself holds hidden, as a sheet, a
 * layer or words in white, since what it shows may rest on it: `findUnseen` of `found/redaction` lists all of this from the
 * copy's own file, for the member who sends it. The document's and each part's size are judged first.
 */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export const cleanDocument: (
  bytes: Uint8Array,
  options: CleanOptions,
) => Promise<AlreadyClean | Cleaned | CleanRefusal> = cleanDocumentImpl;
