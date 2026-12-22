// A scanned page as pixels, by extracting the one image the page paints and decoding it: not a rasteriser. A page
// showing text, painting vector marks, or composed of several images is refused by name, and no path allocates a
// frame and answers it without having decoded real samples into it: an OCR pass over a blank frame reads nothing,
// which is indistinguishable from a page with no text on it.
//
// A JPEG is handed on as the publisher's own bytes unless decoded pixels are asked for or a turn is needed; every
// other coding is decoded here and written as a PNG, whose `pixelsSha256` is taken over the samples, because the
// platform's deflate differs between runtimes while the samples do not.

import { boundOf, statement } from "@civicsmith/found-runtime-limits";
import type {
  ColourSpace,
  Facts,
  ImagePixels,
  PageFacts,
  PageOptions,
  PagePixels,
  PaintedImage,
  PixelsCode,
  PixelsRefusal,
  PixelsRoute,
  Sha256Hex,
} from "../../contract.ts";
import { sha256Hex } from "../bytes.ts";
import { decodeCcitt } from "../codecs/ccitt.ts";
import { decodeJpeg } from "../codecs/dct.ts";
import { decodeJbig2 } from "../codecs/jbig2.ts";
import { decodeJpx } from "../codecs/jpx.ts";
import type { AnyRefusal } from "../refusal.ts";
import { encodePng1, encodePng8, normalisePacked, rotate8, rotateBilevel } from "./encode.ts";

const PIXELS_MAX = boundOf("image", "pixels");
const EDGE_MAX = boundOf("image", "edge");
const WORKING_SET_MAX = boundOf("image", "working_set");

/** A refusal of `code`, with what it carries. */
export function refuse(code: PixelsCode, more: Omit<PixelsRefusal, "ok" | "code"> = {}): PixelsRefusal {
  return { ok: false, code, ...more };
}

/** A codec's refusal answered as the page's: its feature and facts kept, its own code in `detail`. */
const CODEC_CODES: Readonly<Record<string, PixelsCode>> = {
  "unsupported-process": "unsupported-jpeg-process",
  "unsupported-precision": "unsupported-jpeg-process",
  "unsupported-components": "unsupported-samples",
  "component-mismatch": "unsupported-samples",
  "unsupported-sampling": "unsupported-samples",
  "color-transform-conflict": "unsupported-samples",
  "unsupported-rotation": "unsupported-samples",
  "unsupported-samples": "unsupported-samples",
  unsupported: "unsupported-filter",
  truncated: "truncated-image-data",
  "image-too-large": "image-too-large",
};

/** The page's code for a codec refusal: a feature the codec does not decode is a filter with no decoder here. */
export function fromCodec(r: AnyRefusal, more: Omit<PixelsRefusal, "ok" | "code"> = {}): PixelsRefusal {
  const code = CODEC_CODES[r.code] ?? "decode-failed";
  return {
    ok: false,
    code,
    detail: r.code,
    ...(r.feature === undefined ? {} : { feature: r.feature }),
    ...(r.facts === undefined ? {} : { facts: r.facts }),
    ...(r.key === undefined ? {} : { key: r.key, size: r.size ?? 0, bound: r.bound ?? 0 }),
    ...more,
  };
}

const isFlate = (f: string): boolean => f === "FlateDecode" || f === "Fl";

// The declared size judged against the ceilings before the stream is read, inflated, copied or decoded.
function declaredTooLarge(im: PaintedImage): PixelsRefusal | null {
  const { width, height } = im;
  if (!(width > 0 && height > 0)) return null;
  const pixels = width * height;
  if (width <= EDGE_MAX && height <= EDGE_MAX && pixels <= PIXELS_MAX) return null;
  const edge = Math.max(width, height) > EDGE_MAX;
  return refuse("image-too-large", {
    detail: "declared",
    key: edge ? "limit.image.edge" : "limit.image.pixels",
    size: edge ? Math.max(width, height) : pixels,
    bound: edge ? EDGE_MAX : PIXELS_MAX,
    facts: { width, height, pixels },
  });
}

// The decoded samples, and their turned copy when a turn is made, judged against the working set before either is
// made.
function overWorkingSet(bytes: number, turned: boolean, facts: Facts): PixelsRefusal | null {
  const need = turned ? 2 * bytes : bytes;
  if (need <= WORKING_SET_MAX) return null;
  return refuse("image-too-large", { detail: "working-set", ...statement("image", "working_set", need), facts });
}

// A colour space as a component count, null when it cannot be told.
function colourComponents(cs: ColourSpace | null): number | null {
  if (cs === null) return null;
  if (cs.kind === "name")
    return (
      ({ DeviceGray: 1, DeviceRGB: 3, DeviceCMYK: 4, CalGray: 1, CalRGB: 3 } as Record<string, number>)[cs.name] ?? null
    );
  if (cs.kind === "icc") return cs.n;
  if (cs.kind === "indexed" || cs.kind === "separation") return 1;
  return null;
}

// A JPEG 2000 image's colour space as the components it implies: null when absent (the file's own colour decides),
// 1 or 3 for grey or RGB, false for any other.
function jpxColourComponents(cs: ColourSpace | null): number | null | false {
  if (cs === null) return null;
  if (cs.kind === "name") return cs.name === "DeviceGray" ? 1 : cs.name === "DeviceRGB" ? 3 : false;
  if (cs.kind === "icc") return cs.n === 1 || cs.n === 3 ? cs.n : false;
  return false;
}

const colourName = (cs: ColourSpace | null): string | null =>
  cs === null ? null : cs.kind === "name" ? cs.name : cs.kind;

// The frame a JPEG's own header states, of any process (a pass-through never decodes), or null.
function jpegFrame(d: Uint8Array): { width: number; height: number; comps: number } | null {
  let p = 2;
  while (p + 4 <= d.length) {
    if (d[p] !== 0xff) {
      p++;
      continue;
    }
    const m = d[p + 1]!;
    if (m === 0xff) {
      p++;
      continue;
    }
    if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) {
      p += 2;
      continue;
    }
    if (m === 0xd9 || m === 0xda) return null;
    const len = (d[p + 2]! << 8) | d[p + 3]!;
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      if (p + 10 > d.length) return null;
      return { height: (d[p + 5]! << 8) | d[p + 6]!, width: (d[p + 7]! << 8) | d[p + 8]!, comps: d[p + 9]! };
    }
    p += 2 + len;
  }
  return null;
}

/** What a decode of one image answers. */
interface Decoded {
  readonly route: PixelsRoute;
  readonly mediaType: "image/png" | "image/jpeg";
  readonly bytes: Uint8Array;
  readonly width: number;
  readonly height: number;
  readonly upright: boolean;
  readonly pixelsSha256?: Sha256Hex;
  readonly facts?: Facts;
}

const decodeInverts = (im: PaintedImage): boolean => im.decode !== null && im.decode[0] === 1;

// PDF 1-bit samples (packed rows) as a grey-1 PNG, turned. A sample 0 is black in DeviceGray, and is where an
// /ImageMask paints under the default /Decode [0 1]; PNG grey-1's 0 is black too, so the samples are copied as
// they are, and /Decode [1 0] inverts them.
async function bilevelPng(im: PaintedImage, samples: Uint8Array, width: number, height: number, rotate: number) {
  const packed0 = decodeInverts(im) ? Uint8Array.from(samples, (b) => ~b & 0xff) : Uint8Array.from(samples);
  const rot = rotateBilevel(normalisePacked(packed0, width, height), width, height, rotate);
  return {
    width: rot.width,
    height: rot.height,
    pixelsSha256: await sha256Hex(normalisePacked(rot.packed, rot.width, rot.height)),
    bytes: await encodePng1(rot.packed, rot.width, rot.height),
  };
}

// What raw samples alone would show wrongly: a TIFF predictor, a soft mask or mask, a /Decode array that is not the
// default.
function rawUndetermined(im: PaintedImage, comps: number): PixelsRefusal | null {
  const why = (detail: string): PixelsRefusal =>
    refuse("pixels-undetermined", { detail, facts: { filters: im.filters.join(",") } });
  if (im.parms?.predictor === 2) return why("tiff-predictor");
  if (im.hasSMask) return why("smask");
  if (im.hasMask) return why("mask");
  if (im.decode !== null) {
    const dflt = im.decode.length === 2 * comps && im.decode.every((x, i) => x === i % 2);
    if (!dflt) return why("decode-array");
  }
  return null;
}

// A JPEG decoded: the file's own evidence decides the picture, and the PDF's dictionary may only agree with it.
async function decodeDct(im: PaintedImage, raw: Uint8Array, rotate: number): Promise<Decoded | PixelsRefusal> {
  if (im.decode !== null) return refuse("unsupported-samples", { detail: "decode-array-on-dct" });
  const cs = im.colorSpace;
  const name = cs?.kind === "name" ? cs.name : null;
  const expectComps = name === "DeviceGray" ? 1 : name === "DeviceRGB" ? 3 : name === "DeviceCMYK" ? 4 : null;
  const out = decodeJpeg(raw, { rotate, expectComps, colorTransform: im.parms?.colorTransform ?? null });
  if (!out.ok) return fromCodec(out);
  return {
    route: "decoded-dct",
    mediaType: "image/png",
    bytes: await encodePng8(out.samples, out.width, out.height, out.comps),
    width: out.width,
    height: out.height,
    upright: true,
    pixelsSha256: await sha256Hex(out.samples),
    facts: { ...out.facts, comps: out.comps, stream_bytes: raw.length },
  };
}

/** One painted image decoded, turned clockwise by `rotate`; a JPEG is decoded rather than handed on when asked, or when
 *  a turn beyond the page's own was asked, which only the pixels can take. */
export async function decodeImage(
  im: PaintedImage,
  rotate: number,
  decodeDctAsked: boolean,
  turnAsked = false,
): Promise<Decoded | PixelsRefusal> {
  const filters = im.filters;
  const last = filters[filters.length - 1] ?? null;
  const ff = { filters: filters.join(",") };
  const stream = im.stream;
  if (!stream) return refuse("image-unreadable", { detail: "inline-image", facts: ff });

  const large = declaredTooLarge(im);
  if (large) return large;

  if (last === "DCTDecode" || last === "DCT") {
    if (filters.length > 1) return refuse("unsupported-filter", { detail: "dct-behind-another-filter", facts: ff });
    const raw = stream.raw();
    if (!raw || raw.length < 4) return refuse("image-unreadable", { facts: ff });
    if (!(raw[0] === 0xff && raw[1] === 0xd8)) return refuse("decode-failed", { detail: "dct-no-soi", facts: ff });
    // A turn cannot be made on the publisher's bytes: it needs the pixels.
    if (decodeDctAsked || turnAsked) return decodeDct(im, raw, rotate);
    // The pass-through is examined, not trusted: the JPEG's own header must agree with the image dictionary.
    const frame = jpegFrame(raw);
    const pdfComps = colourComponents(im.colorSpace);
    if (
      !frame ||
      frame.width !== im.width ||
      frame.height !== im.height ||
      (pdfComps !== null && frame.comps !== pdfComps)
    ) {
      return refuse("pixels-undetermined", {
        detail: "dct-unexamined",
        facts: {
          ...ff,
          declared_width: im.width,
          declared_height: im.height,
          declared_comps: pdfComps,
          jpeg_width: frame?.width ?? null,
          jpeg_height: frame?.height ?? null,
          jpeg_comps: frame?.comps ?? null,
        },
      });
    }
    return {
      route: "passthrough-dct",
      mediaType: "image/jpeg",
      bytes: raw,
      width: im.width,
      height: im.height,
      upright: true,
    };
  }

  if (!im.width || !im.height) return refuse("image-unreadable", { detail: "no-size", facts: ff });

  if (last === "CCITTFaxDecode" || last === "CCF") {
    let data = stream.raw();
    if (filters.length > 1) {
      if (filters.slice(0, -1).every(isFlate)) data = await stream.inflated();
      else return refuse("unsupported-filter", { facts: ff });
    }
    if (!data) return refuse("image-unreadable", { facts: ff });
    const p = im.parms ?? {};
    const k = p.k ?? 0;
    const columns = p.columns ?? 1728;
    const rows = p.rows ?? im.height;
    // Mixed mode needs the per-row tag bit only an EOL carries, so it has no decoder here: a filter refusal.
    if (k > 0) return refuse("unsupported-filter", { detail: "ccitt-mixed-mode", facts: ff });
    if (columns !== im.width)
      return refuse("pixels-undetermined", { detail: "ccitt-columns", facts: { ...ff, columns, width: im.width } });
    const blackIs1 = p.blackIs1 === true;
    const byteAlign = p.encodedByteAlign === true;
    const heavy = overWorkingSet(Math.ceil(columns / 8) * im.height, rotate !== 0, { ...ff, columns, rows: im.height });
    if (heavy) return heavy;
    const bits = decodeCcitt(data, { k, columns, rows, byteAlign });
    if (!bits.ok) return fromCodec(bits, { facts: ff });
    if (bits.rowsDecoded < im.height)
      return refuse("truncated-image-data", {
        facts: { ...ff, declared_height: im.height, rows_decoded: bits.rowsDecoded },
      });
    // In the decoded rows a set bit is CCITT white, as PNG grey-1's 1 is white; BlackIs1 and /Decode [1 0] each
    // flip it.
    const invert = blackIs1 !== decodeInverts(im);
    const packed0 = invert ? bits.packed.map((b) => ~b & 0xff) : bits.packed;
    const rot = rotateBilevel(normalisePacked(packed0, columns, im.height), columns, im.height, rotate);
    return {
      route: "decoded-ccitt-g4",
      mediaType: "image/png",
      bytes: await encodePng1(rot.packed, rot.width, rot.height),
      width: rot.width,
      height: rot.height,
      upright: true,
      pixelsSha256: await sha256Hex(normalisePacked(rot.packed, rot.width, rot.height)),
      facts: { k, columns, rows, black_is_1: blackIs1, byte_align: byteAlign, rows_decoded: bits.rowsDecoded },
    };
  }

  if (last === "JBIG2Decode") {
    let data = stream.raw();
    if (filters.length > 1) {
      if (!filters.slice(0, -1).every(isFlate)) return refuse("unsupported-filter", { facts: ff });
      data = await stream.inflated();
    }
    if (!data) return refuse("image-unreadable", { facts: ff });
    let globals: Uint8Array | null = null;
    if (im.hasJbig2Globals) {
      globals = await stream.jbig2Globals();
      if (!globals) return refuse("image-unreadable", { detail: "jbig2-globals-unreadable", facts: ff });
    }
    if (!im.imageMask && (im.bitsPerComponent ?? 1) !== 1)
      return refuse("unsupported-samples", { detail: "jbig2-not-1-bit", facts: { ...ff, bpc: im.bitsPerComponent } });
    const out = decodeJbig2(data, globals);
    if (!out.ok) return fromCodec(out, { facts: { ...ff, ...out.facts } });
    if (out.width !== im.width || out.height > im.height)
      return refuse("decode-failed", {
        detail: "jbig2-page-size",
        facts: { ...ff, width: out.width, height: out.height, declared_width: im.width, declared_height: im.height },
      });
    if (out.height < im.height)
      return refuse("truncated-image-data", { facts: { ...ff, declared_height: im.height, rows_decoded: out.height } });
    // JBIG2's 1 is black, and a PDF sample 0 is black: the samples are the complement of the decoded page.
    const samples = out.packed.map((b) => ~b & 0xff);
    const bi = await bilevelPng(im, samples, im.width, im.height, rotate);
    return {
      route: "decoded-jbig2",
      mediaType: "image/png",
      ...bi,
      upright: true,
      facts: { ...out.facts, globals_bytes: globals ? globals.length : 0, stream_bytes: data.length },
    };
  }

  if (last === "JPXDecode") {
    let data = stream.raw();
    if (filters.length > 1) {
      if (!filters.slice(0, -1).every(isFlate)) return refuse("unsupported-filter", { facts: ff });
      data = await stream.inflated();
    }
    if (!data) return refuse("image-unreadable", { facts: ff });
    // A /Decode array, or a colour space saying the samples mean other than grey or RGB, would make the PNG a picture
    // no independent decoder of these bytes produces, so each is refused rather than applied or ignored.
    if (im.decode !== null) return refuse("unsupported-samples", { detail: "decode-array-on-jpx", facts: ff });
    if (im.imageMask) return refuse("unsupported-samples", { detail: "jpx-image-mask", facts: ff });
    const pdfComps = jpxColourComponents(im.colorSpace);
    if (pdfComps === false)
      return refuse("unsupported-samples", {
        detail: "jpx-colour-space",
        facts: { ...ff, color_space: colourName(im.colorSpace) },
      });
    const out = decodeJpx(data);
    if (!out.ok) return fromCodec(out, { facts: ff });
    if (pdfComps !== null && pdfComps !== out.comps)
      return refuse("unsupported-samples", {
        detail: "jpx-components",
        facts: { ...ff, declared: pdfComps, comps: out.comps },
      });
    if (out.width !== im.width || out.height !== im.height)
      return refuse("decode-failed", {
        detail: "jpx-size",
        facts: { ...ff, width: out.width, height: out.height, declared_width: im.width, declared_height: im.height },
      });
    const heavy = overWorkingSet(out.samples.length, rotate !== 0, { ...ff, width: out.width, height: out.height });
    if (heavy) return heavy;
    const rot = rotate8(out.samples, out.width, out.height, out.comps, rotate);
    return {
      route: "decoded-jpx",
      mediaType: "image/png",
      upright: true,
      width: rot.width,
      height: rot.height,
      pixelsSha256: await sha256Hex(rot.samples),
      bytes: await encodePng8(rot.samples, rot.width, rot.height, out.comps),
      facts: { ...out.facts, comps: out.comps, stream_bytes: data.length },
    };
  }

  if (filters.length === 0 || filters.every(isFlate)) {
    const bpc = im.imageMask ? 1 : (im.bitsPerComponent ?? 8);
    const name = im.colorSpace?.kind === "name" ? im.colorSpace.name : null;
    const comps = im.imageMask ? 1 : name === "DeviceRGB" ? 3 : name === "DeviceGray" ? 1 : null;
    if (comps === null)
      return refuse("unsupported-samples", { facts: { ...ff, color_space: colourName(im.colorSpace), bpc } });
    const undetermined = rawUndetermined(im, comps);
    if (undetermined) return undetermined;
    const rowBytes = Math.ceil((im.width * comps * bpc) / 8);
    const need = rowBytes * im.height;
    const heavy = overWorkingSet(need, rotate !== 0, { ...ff, width: im.width, height: im.height, comps, bpc });
    if (heavy) return heavy;
    const data = await stream.decoded();
    if (!data) return refuse("image-unreadable", { facts: ff });
    if (data.length < need)
      return refuse("truncated-image-data", {
        facts: { ...ff, declared_height: im.height, have_bytes: data.length, need_bytes: need },
      });
    if (bpc === 1 && comps === 1) {
      const bi = await bilevelPng(im, data.subarray(0, need), im.width, im.height, rotate);
      return { route: "raw-samples-1bit", mediaType: "image/png", upright: true, ...bi };
    }
    if (bpc === 8) {
      const rot = rotate8(data.subarray(0, need), im.width, im.height, comps, rotate);
      return {
        route: comps === 3 ? "raw-samples-rgb8" : "raw-samples-grey8",
        mediaType: "image/png",
        upright: true,
        width: rot.width,
        height: rot.height,
        pixelsSha256: await sha256Hex(rot.samples),
        bytes: await encodePng8(rot.samples, rot.width, rot.height, comps),
      };
    }
    return refuse("unsupported-samples", { facts: { ...ff, color_space: colourName(im.colorSpace), bpc, comps } });
  }

  return refuse("unsupported-filter", { facts: ff });
}

const TURNS = [90, 180, 270];
const turnOf = (turn: number | undefined): number => (turn !== undefined && TURNS.includes(turn) ? turn : 0);

/** The contract's `imagePixels`. */
export async function imagePixels(
  image: PaintedImage,
  options: { readonly decodeDct?: boolean; readonly rotate?: number } = {},
): Promise<ImagePixels | PixelsRefusal> {
  const rotate = turnOf(options.rotate);
  const out = await decodeImage(image, rotate, options.decodeDct === true, rotate !== 0);
  if ("ok" in out) return out;
  // A JPEG handed on is not turned: it is upright only when no turn was asked.
  return { ok: true, ...out, upright: out.route === "passthrough-dct" ? rotate === 0 : out.upright };
}

/** The contract's `pagePixels`. */
// canon:vv43kp — A page has a text layer when something on it shows text
// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
export async function pagePixels(page: PageFacts, options: PageOptions = {}): Promise<PagePixels | PixelsRefusal> {
  const at = { page: page.page };
  if (page.rotate === null) return refuse("page-unreadable", { ...at, detail: "rotate-not-a-multiple-of-90" });
  // An undetermined answer to whether the page shows text is not counted as text.
  if (page.textShown === true && !options.allowTextPage)
    return refuse("page-has-text-layer", { ...at, facts: { image_count: page.images?.length ?? 0 } });
  const images = page.images;
  if (images === null) return refuse("page-unreadable", { ...at, detail: page.imagesUnread ?? "images-unread" });
  if (images.length === 0)
    return refuse(page.vectorMarks ? "not-image-only" : "no-image-on-page", {
      ...at,
      facts: { vector_marks: page.vectorMarks, inline_image: page.inlineImage },
    });
  if (images.length > 1) return refuse("multiple-images-on-page", { ...at, facts: { image_count: images.length } });
  const im = images[0]!;
  // The one image alone would be a partial frame of a page that also paints vector marks or an inline image.
  if (page.vectorMarks || (page.inlineImage && !im.inline))
    return refuse("not-image-only", {
      ...at,
      facts: { vector_marks: page.vectorMarks, inline_image: page.inlineImage, image_count: 1 },
    });
  if (!im.stream)
    return refuse("image-unreadable", { ...at, detail: "inline-image", facts: { filters: im.filters.join(",") } });
  const turn = turnOf(options.turn);
  const rotate = (page.rotate + turn) % 360;
  const out = await decodeImage(im, rotate, options.decodeDct === true, turn !== 0);
  if (!("route" in out)) return { ...out, ...at };
  const mb = page.mediaBox;
  return {
    ok: true,
    ...out,
    // The publisher's JPEG is not turned, so it is upright only on a page with no turn.
    upright: out.route === "passthrough-dct" ? rotate === 0 : out.upright,
    page: page.page,
    rotateDeg: page.rotate,
    turnedDeg: turn,
    source: {
      filters: im.filters,
      colorSpace: im.colorSpace,
      bitsPerComponent: im.bitsPerComponent,
      imageMask: im.imageMask,
    },
    geometry: {
      mediaBoxPt: mb,
      dpi:
        mb && mb.w > 0 && mb.h > 0 && im.width && im.height
          ? { x: +(im.width / (mb.w / 72)).toFixed(1), y: +(im.height / (mb.h / 72)).toFixed(1) }
          : null,
    },
    marks: { textShown: page.textShown === true, vectorMarks: page.vectorMarks },
  };
}
