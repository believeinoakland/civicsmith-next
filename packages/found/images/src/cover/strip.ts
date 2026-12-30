// An image's metadata stripped without re-encoding it: each format's container is walked and only the structures that
// decide how the coded data decodes, and the coded data itself, are copied byte for byte; EXIF, XMP, IPTC, comments,
// colour profiles, thumbnails, second images and anything after the image's end are left behind. The only things
// written fresh are a bare JFIF APP0, an Adobe APP14 carrying the colour transform flag, and the orientation as a
// minimal EXIF holding it alone. A structure kept unchanged keeps its own bytes, so an image holding nothing to remove
// comes back as it came.
//
//   JPEG (any process)  the segments up to and between the scans, each scan's entropy-coded data, EOI.
//   PNG                 IHDR, PLTE, tRNS, IDAT as chunked up to the end of its deflated stream, IEND; interlaced or not,
//                       any bit depth. One whose stream says more than its rows is refused.
//   GIF                 header, screen descriptor and global table, the image's control extension, descriptor,
//                       local table and LZW data, the trailer.
//   WebP                VP8X (its ICC, EXIF and XMP flags cleared), ALPH, VP8 or VP8L.
//   JP2                 signature, ftyp, jp2h (ihdr, bpcc, pclr, cmap, cdef and an enumerated colr; an ICC colr is
//                       replaced by the enumerated space it describes), the first jp2c without COM markers.
//   J2K codestream      every marker but COM, the tile-part lengths adjusted; the packet data copied whole.
//
// A copy of a picture as it is shown (`Shown`) keeps besides what it can't be shown rightly without: its colour profile,
// without what else that tells (`profile.ts`), a PNG's other words on its colours, and of a GIF or WebP that moves every
// frame, with how often they are gone through.

import type { Facts, Stripped } from "../../contract.ts";
import { concat } from "../bytes.ts";
import { jpegOrientation, orientationOf } from "../exif.ts";
import { crc32 } from "../pixels/encode.ts";
import { refusedAt } from "../refusal.ts";
import { zlibExtent } from "./deflate.ts";
import { checkCount, checkStride, orientationTiff } from "./geometry.ts";
import { checkMarkers } from "./jpeg.ts";
import { bareProfile } from "./profile.ts";

/** That a copy is to be shown as the picture is: with the chunk of its profile, of a PNG that has one, which is deflated
 *  and so was made before. */
export type Shown = { readonly iccp: Uint8Array | null };

// Each refusal's detail names the check that failed; its facts carry the format and what was measured.
const truncated = (fmt: string, detail: string, facts: Facts = {}) =>
  refusedAt("truncated-image-data", detail, { format: fmt, ...facts });
const corrupt = (fmt: string, detail: string, facts: Facts = {}) =>
  refusedAt("image-data-corrupt", detail, { format: fmt, ...facts });
const notStrippable = (detail: string, facts: Facts = {}) => refusedAt("not-a-strippable-format", detail, facts);
const animated = (detail: string, facts: Facts = {}) => refusedAt("animated-image", detail, facts);

const u16 = (d: Uint8Array, p: number): number => (d[p]! << 8) | d[p + 1]!;
const u32 = (d: Uint8Array, p: number): number =>
  d[p]! * 0x1000000 + ((d[p + 1]! << 16) | (d[p + 2]! << 8) | d[p + 3]!);
const le32 = (d: Uint8Array, p: number): number =>
  (d[p]! | (d[p + 1]! << 8) | (d[p + 2]! << 16)) + d[p + 3]! * 0x1000000;
const ascii = (d: Uint8Array, p: number, n: number): string => String.fromCharCode(...d.subarray(p, p + n));
const be16 = (v: number): number[] => [v >> 8, v & 0xff];
const be32 = (v: number): number[] => [v >>> 24, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff];
const join = concat;

// Kept: every frame header, DHT, DAC, DNL, DQT, DRI, DHP, EXP, and JPEG-LS's SOF55 and LSE, which decide how the data
// decodes. Every APPn and COM is left behind.
const JPEG_SOF = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf, 0xf7]);
const JPEG_KEEP = new Set([...JPEG_SOF, 0xc4, 0xcc, 0xdb, 0xdc, 0xdd, 0xde, 0xdf, 0xf8]);
const JFIF_FRESH = Uint8Array.from([0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]);

function segment(marker: number, body: Uint8Array): Uint8Array {
  return Uint8Array.from([0xff, marker, ...be16(body.length + 2), ...body]);
}

const ICC_NAME = "ICC_PROFILE\0";
const ICC_PART = 65_519;

// The segments of a JPEG's colour profile, whose parts each say which of how many they are; none where one is wanting.
function profileSegments(parts: readonly Uint8Array[]): Uint8Array[] {
  const inOrder = parts.toSorted((a, b) => a[12]! - b[12]!);
  if (inOrder.some((part, i) => part[12] !== i + 1 || part[13] !== inOrder.length)) return [];
  const bare = bareProfile(join(inOrder.map((part) => part.subarray(14))));
  if (bare === null) return [];
  const count = Math.ceil(bare.length / ICC_PART);
  const name = Uint8Array.from(ICC_NAME, (c) => c.charCodeAt(0));
  return Array.from({ length: count }, (_, i) =>
    segment(0xe2, join([name, Uint8Array.of(i + 1, count), bare.subarray(i * ICC_PART, (i + 1) * ICC_PART)])),
  );
}

function stripJpeg(d: Uint8Array, shown: Shown | null): Uint8Array {
  checkMarkers(d);
  const kept: Uint8Array[] = [];
  let p = 2;
  let frame = false;
  let hierarchical = false;
  let scans = 0;
  let jfif = false;
  let adobe: number | null = null;
  const icc: Uint8Array[] = [];
  for (;;) {
    if (p >= d.length) throw truncated("JPEG", "file-ends-before-eoi");
    if (d[p] !== 0xff) throw corrupt("JPEG", "no-marker", { at: p });
    while (p + 1 < d.length && d[p + 1] === 0xff) p++;
    if (p + 1 >= d.length) throw truncated("JPEG", "file-ends-inside-marker");
    const m = d[p + 1]!;
    if (m === 0xd9) {
      kept.push(d.subarray(p, p + 2));
      break;
    }
    if (m === 0xd8) throw corrupt("JPEG", "second-soi", { at: p });
    if (m === 0x01 || (m >= 0xd0 && m <= 0xd7)) {
      kept.push(d.subarray(p, p + 2));
      p += 2;
      continue;
    }
    if (p + 4 > d.length) throw truncated("JPEG", "marker-length-past-end", { marker: m, at: p });
    const len = u16(d, p + 2),
      end = p + 2 + len;
    if (len < 2) throw corrupt("JPEG", "marker-length-under-2", { marker: m, at: p, length: len });
    if (end > d.length) throw truncated("JPEG", "marker-past-end", { marker: m, at: p, length: len });
    const body = d.subarray(p + 4, end);
    if (m >= 0xe0 && m <= 0xef) {
      if (!scans && m === 0xe0 && body.length >= 5 && ascii(body, 0, 5) === "JFIF\0") jfif = true;
      if (!scans && m === 0xee && adobe === null && body.length >= 12 && ascii(body, 0, 5) === "Adobe")
        adobe = body[11]!;
      if (shown && !scans && m === 0xe2 && body.length > 14 && ascii(body, 0, 12) === ICC_NAME) icc.push(body);
    } else if (m === 0xfe) {
    } else if (m === 0xda) {
      if (!frame) throw corrupt("JPEG", "scan-before-frame-header");
      scans++;
      let q = end;
      for (;;) {
        if (q >= d.length) throw truncated("JPEG", "file-ends-inside-scan");
        if (d[q] !== 0xff) {
          q++;
          continue;
        }
        if (q + 1 >= d.length) throw truncated("JPEG", "file-ends-after-ff-in-scan");
        const n = d[q + 1]!;
        if (n === 0 || (n >= 0xd0 && n <= 0xd7)) {
          q += 2;
          continue;
        }
        if (n === 0xff) {
          q++;
          continue;
        }
        break;
      }
      kept.push(d.subarray(p, q));
      p = q;
      continue;
    } else if (JPEG_KEEP.has(m)) {
      if (m === 0xde) hierarchical = true;
      if (JPEG_SOF.has(m)) {
        if (frame && !hierarchical) throw corrupt("JPEG", "second-frame-header", { marker: m, at: p });
        frame = true;
      }
      kept.push(d.subarray(p, end));
    } else if (m >= 0xf0 && m <= 0xfd) {
      throw notStrippable("jpeg-extension-marker", { marker: m });
    } else if (m === 0xc8) {
      throw notStrippable("jpeg-reserved-jpg-marker");
    } else {
      throw corrupt("JPEG", "reserved-marker", { marker: m, at: p });
    }
    p = end;
  }
  if (!scans) throw corrupt("JPEG", "eoi-before-any-scan");
  const o = jpegOrientation(d);
  const head = [d.subarray(0, 2)];
  if (jfif) head.push(segment(0xe0, JFIF_FRESH));
  if (adobe !== null)
    head.push(segment(0xee, Uint8Array.from([0x41, 0x64, 0x6f, 0x62, 0x65, 0, 100, 0, 0, 0, 0, adobe])));
  if (o !== 1) head.push(segment(0xe1, Uint8Array.from([0x45, 0x78, 0x69, 0x66, 0, 0, ...orientationTiff(o)])));
  if (icc.length > 0) head.push(...profileSegments(icc));
  return join([...head, ...kept]);
}

const PNG_CHANNELS: Readonly<Record<number, number>> = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
const PNG_KEEP = new Set(["IHDR", "PLTE", "tRNS", "IDAT", "IEND"]);
/** The most bytes that a palette's colours, and how far each is seen through, come to. */
const PNG_LIST_MAX: Readonly<Record<string, number>> = { PLTE: 768, tRNS: 256 };
/** What a PNG says of its colours in numbers alone, with the length of each. */
const PNG_COLOURS: Readonly<Record<string, number>> = { gAMA: 4, cHRM: 32, sRGB: 1, cICP: 4 };

// How many bytes a picture's rows are, each with its filter; of an interlaced one those of its seven passes.
function rowBytes(ihdr: Uint8Array): number {
  const [width, height, depth] = [u32(ihdr, 8), u32(ihdr, 12), ihdr[16]!];
  const bits = depth * (PNG_CHANNELS[ihdr[17]!] ?? 8);
  const of = (w: number, h: number): number => (w === 0 ? 0 : h * (1 + Math.ceil((w * bits) / 8)));
  if (ihdr[20] !== 1) return of(width, height);
  const passes = [
    [0, 0, 8, 8],
    [4, 0, 8, 8],
    [0, 4, 4, 8],
    [2, 0, 4, 4],
    [0, 2, 2, 4],
    [1, 0, 2, 2],
    [0, 1, 1, 2],
  ] as const;
  return passes.reduce((n, [x, y, dx, dy]) => n + of(Math.ceil((width - x) / dx), Math.ceil((height - y) / dy)), 0);
}

// Ends a PNG's data where its deflated stream does. What the stream says after the last row can't be taken out of it
// without writing the picture afresh, so one that says any is refused. Of a stream that goes on past the data nothing
// stands after it.
function endData(kept: Uint8Array[]): void {
  const from = kept.findIndex((k) => ascii(k, 4, 4) === "IDAT");
  const chunks = kept.slice(from).filter((k) => ascii(k, 4, 4) === "IDAT");
  const rows = rowBytes(kept[0]!);
  const extent = zlibExtent(
    chunks.map((k) => k.subarray(8, k.length - 4)),
    rows,
  );
  if (extent === null) throw corrupt("PNG", "image-data-past-the-last-row-or-not-deflated", { rows });
  if (extent.taken === null) return;
  let left = extent.taken;
  const ended = chunks.flatMap((k) => {
    const size = Math.min(left, k.length - 12);
    left -= size;
    if (size === k.length - 12) return [k];
    if (size === 0) return [];
    const body = k.subarray(4, 8 + size);
    return [join([Uint8Array.from(be32(size)), body, Uint8Array.from(be32(crc32(body)))])];
  });
  kept.splice(from, chunks.length, ...ended);
}

/** A PNG chunk. */
export function pngChunk(type: string, body: Uint8Array): Uint8Array {
  const said = join([Uint8Array.from(type, (c) => c.charCodeAt(0)), body]);
  return join([Uint8Array.from(be32(body.length)), said, Uint8Array.from(be32(crc32(said)))]);
}

function stripPng(d: Uint8Array, shown: Shown | null): Uint8Array {
  const kept: Uint8Array[] = [];
  let p = 8;
  let first = true;
  let idat: boolean | "done" = false;
  let orientation = 0;
  let exifAt = -1;
  let count = 0;
  for (;;) {
    checkCount(++count, "chunks");
    if (p + 12 > d.length) throw truncated("PNG", "chunk-header-past-end", { at: p });
    const len = u32(d, p),
      type = ascii(d, p + 4, 4);
    if (!/^[A-Za-z]{4}$/.test(type)) throw corrupt("PNG", "chunk-type-not-letters", { at: p });
    if (len > 0x7fffffff) throw corrupt("PNG", "chunk-length-over-2-31", { chunk: type, length: len });
    const end = p + 12 + len;
    if (end > d.length) throw truncated("PNG", "chunk-past-end", { chunk: type, length: len });
    if (first && type !== "IHDR") throw corrupt("PNG", "first-chunk-is-not-ihdr");
    if (!first && type === "IHDR") throw corrupt("PNG", "second-ihdr");
    first = false;
    if (PNG_KEEP.has(type)) {
      if (crc32(d.subarray(p + 4, p + 8 + len)) !== u32(d, p + 8 + len))
        throw corrupt("PNG", "chunk-crc", { chunk: type });
      if (type === "IHDR" && len !== 13) throw corrupt("PNG", "ihdr-length", { length: len });
      if (type === "IHDR") {
        const channels = PNG_CHANNELS[d[p + 17]!];
        if (channels) checkStride(Math.ceil((u32(d, p + 8) * channels * d[p + 16]!) / 8));
      }
      if (type === "IDAT") {
        if (idat === "done") throw corrupt("PNG", "idat-not-consecutive");
        idat = true;
      } else if (idat) idat = "done";
      if (type === "IEND") {
        // It says nothing, and a decoder passes over what one says.
        kept.push(len === 0 ? d.subarray(p, end) : pngChunk(type, new Uint8Array()));
        break;
      }
      // As it does over a list of more colours than a palette can have.
      if (len <= (PNG_LIST_MAX[type] ?? len)) kept.push(d.subarray(p, end));
    } else {
      if (idat) idat = "done";
      if (type.charCodeAt(0) < 0x61) throw notStrippable("png-unknown-critical-chunk", { chunk: type });
      if (type === "acTL" && len >= 4 && u32(d, p + 8) > 1) throw animated("apng-frames", { frames: u32(d, p + 8) });
      if (type === "eXIf" && !orientation) {
        orientation = orientationOf(d.subarray(p + 8, p + 8 + len));
        if (!idat) exifAt = kept.length;
      }
      if (shown && !idat && PNG_COLOURS[type] === len) kept.push(pngChunk(type, d.subarray(p + 8, p + 8 + len)));
    }
    p = end;
  }
  if (!idat) throw corrupt("PNG", "no-idat-chunk");
  endData(kept);
  if (orientation > 1) {
    const chunk = pngChunk("eXIf", orientationTiff(orientation));
    const at = exifAt >= 0 ? exifAt : kept.findIndex((k) => ascii(k, 4, 4) === "IDAT");
    kept.splice(at, 0, chunk);
  }
  if (shown?.iccp) kept.splice(1, 0, shown.iccp);
  return join([d.subarray(0, 8), ...kept]);
}

// The end of the data sub-blocks starting at `q`, past the zero-length terminator; `detail` names the data when it
// ends inside them.
function subBlocks(d: Uint8Array, q: number, detail: string): number {
  for (;;) {
    if (q >= d.length) throw truncated("GIF", detail);
    const n = d[q]!;
    q += 1 + n;
    if (n === 0) return q;
  }
}

/** The two names under which a GIF says how often its frames are gone through. */
const GIF_LOOPS = new Set(["NETSCAPE2.0", "ANIMEXTS1.0"]);

function stripGif(d: Uint8Array, shown: Shown | null): Uint8Array {
  if (d.length < 13) throw truncated("GIF", "file-ends-inside-screen-descriptor");
  const gct = d[10]! & 0x80 ? 3 << ((d[10]! & 7) + 1) : 0;
  let p = 13 + gct;
  if (p > d.length) throw truncated("GIF", "file-ends-inside-global-colour-table");
  const kept = [d.subarray(0, p)];
  let gce: Uint8Array | null = null;
  let image = false;
  let loops = false;
  let count = 0;
  for (;;) {
    checkCount(++count, "blocks");
    if (p >= d.length) throw truncated("GIF", "file-ends-before-trailer");
    const b = d[p]!;
    if (b === 0x3b) {
      kept.push(d.subarray(p, p + 1));
      break;
    }
    if (b === 0x21) {
      if (p + 2 > d.length) throw truncated("GIF", "file-ends-inside-extension");
      const label = d[p + 1]!;
      const end = subBlocks(d, p + 2, "file-ends-inside-extension-data");
      // Its one block of four bytes: a decoder passes over any other.
      if (label === 0xf9)
        gce = end - p === 8 || d[p + 2] !== 4 ? d.subarray(p, end) : join([d.subarray(p, p + 7), new Uint8Array(1)]);
      // How a text is shown, which is left behind, is not how the next image is.
      if (label === 0x01) gce = null;
      if (shown && !loops && label === 0xff && end - p >= 19 && d[p + 2] === 11 && GIF_LOOPS.has(ascii(d, p + 3, 11)))
        if (d[p + 14] === 3 && d[p + 15] === 1) {
          loops = true;
          kept.push(join([d.subarray(p, p + 18), new Uint8Array(1)]));
        }
      p = end;
      continue;
    }
    if (b === 0x2c) {
      if (image && !shown) throw animated("gif-frames");
      if (p + 10 > d.length) throw truncated("GIF", "file-ends-inside-image-descriptor");
      const lct = d[p + 9]! & 0x80 ? 3 << ((d[p + 9]! & 7) + 1) : 0;
      const at = p + 10 + lct;
      if (at + 1 > d.length) throw truncated("GIF", "file-ends-before-image-data");
      if (d[at]! < 1 || d[at]! > 11) throw corrupt("GIF", "lzw-minimum-code-size", { size: d[at]! });
      const end = subBlocks(d, at + 1, "file-ends-inside-image-data");
      if (gce) kept.push(gce);
      kept.push(d.subarray(p, end));
      image = true;
      gce = null;
      p = end;
      continue;
    }
    throw corrupt("GIF", "unknown-block", { block: b, at: p });
  }
  if (!image) throw corrupt("GIF", "trailer-before-any-image");
  return join(kept);
}

const VP8X_ICC = 0x20;
const VP8X_EXIF = 0x08;
const VP8X_XMP = 0x04;
const VP8X_ANIM = 0x02;

function riffChunk(fourcc: string, body: Uint8Array): Uint8Array {
  const n = body.length;
  return join([
    Uint8Array.from(fourcc, (c) => c.charCodeAt(0)),
    Uint8Array.from([n & 0xff, (n >> 8) & 0xff, (n >> 16) & 0xff, n >>> 24]),
    body,
    n & 1 ? new Uint8Array(1) : new Uint8Array(0),
  ]);
}

// A frame of a WebP that moves: where and how long it is shown, and its image, without any other chunk.
function webpFrame(body: Uint8Array): Uint8Array {
  const kept = [body.subarray(0, 16)];
  let image = false;
  for (let p = 16; p < body.length; ) {
    const n = p + 8 > body.length ? Number.POSITIVE_INFINITY : le32(body, p + 4);
    if (p + 8 + n > body.length) throw truncated("WebP", "chunk-past-frame", { at: p });
    const fourcc = ascii(body, p, 4);
    if (!image && (fourcc === "VP8 " || fourcc === "VP8L" || fourcc === "ALPH")) {
      kept.push(riffChunk(fourcc, body.subarray(p + 8, p + 8 + n)));
      image = fourcc !== "ALPH";
    }
    p += 8 + n + (n & 1);
  }
  if (!image) throw corrupt("WebP", "frame-without-image");
  return riffChunk("ANMF", join(kept));
}

function stripWebp(d: Uint8Array, shown: Shown | null): Uint8Array {
  if (d.length < 12) throw truncated("WebP", "file-ends-inside-riff-header");
  const riffEnd = 8 + le32(d, 4);
  if (riffEnd > d.length) throw truncated("WebP", "riff-size-past-end", { size: riffEnd - 8 });
  const kept: Uint8Array[] = [];
  let p = 12;
  let vp8x = -1;
  let image = false;
  let icc = false;
  let orientation = 0;
  let count = 0;
  while (p < riffEnd) {
    checkCount(++count, "chunks");
    if (p + 8 > riffEnd) throw truncated("WebP", "chunk-header-past-riff", { at: p });
    const fourcc = ascii(d, p, 4);
    const n = le32(d, p + 4);
    const end = p + 8 + n + (n & 1);
    if (p + 8 + n > riffEnd) throw truncated("WebP", "chunk-past-riff", { chunk: fourcc, length: n });
    const body = d.subarray(p + 8, p + 8 + n);
    if (fourcc === "VP8X") {
      if (p !== 12 || n < 10) throw corrupt("WebP", "vp8x-misplaced-or-short", { at: p, length: n });
      if (body[0]! & VP8X_ANIM && !shown) throw animated("animated-webp");
      vp8x = kept.length;
      kept.push(n === 10 ? d.subarray(p, end) : riffChunk(fourcc, body.subarray(0, 10)));
    } else if (fourcc === "ANIM" || fourcc === "ANMF") {
      if (!shown) throw animated("animated-webp");
      kept.push(fourcc === "ANIM" ? riffChunk(fourcc, body.subarray(0, 6)) : webpFrame(body));
      if (fourcc === "ANMF") image = true;
    } else if (fourcc === "ICCP" && shown && !icc && vp8x >= 0 && !image) {
      const bare = bareProfile(body);
      if (bare !== null) kept.push(riffChunk(fourcc, bare));
      icc = bare !== null;
    } else if (fourcc === "VP8 " || fourcc === "VP8L" || fourcc === "ALPH") {
      if (!image) kept.push(d.subarray(p, Math.min(end, riffEnd)));
      if (fourcc !== "ALPH") image = true;
    } else if (fourcc === "EXIF" && !orientation) {
      const t = n >= 6 && ascii(body, 0, 6) === "Exif\0\0" ? body.subarray(6) : body;
      orientation = orientationOf(t);
    }
    p = end;
  }
  if (!image) throw corrupt("WebP", "no-vp8-or-vp8l-image");
  if (vp8x >= 0) {
    const old = kept[vp8x]!;
    const flags = old[8]!;
    let next = flags & ~(VP8X_ICC | VP8X_EXIF | VP8X_XMP);
    if (icc) next |= VP8X_ICC;
    if (orientation > 1) next |= VP8X_EXIF;
    if (next !== flags) {
      const x = Uint8Array.from(old);
      x[8] = next;
      kept[vp8x] = x;
    }
    if (orientation > 1) kept.push(riffChunk("EXIF", orientationTiff(orientation)));
  }
  const size = kept.reduce((k, b) => k + b.length, 4);
  return join([
    Uint8Array.from([
      0x52,
      0x49,
      0x46,
      0x46,
      size & 0xff,
      (size >> 8) & 0xff,
      (size >> 16) & 0xff,
      size >>> 24,
      0x57,
      0x45,
      0x42,
      0x50,
    ]),
    ...kept,
  ]);
}

// A J2K codestream with its COM markers removed and the tile-part lengths (Psot, TLM's Ptlm) adjusted; the input's own
// subarray when it held no COM. Everything after EOC is left behind.
function stripCodestream(d: Uint8Array, fmt: string): { bytes: Uint8Array; changed: boolean } {
  if (d.length < 4 || d[0] !== 0xff || d[1] !== 0x4f || d[2] !== 0xff || d[3] !== 0x51)
    throw corrupt(fmt, "no-soc-siz");
  const out: Uint8Array[] = [d.subarray(0, 2)];
  // Each TLM segment's piece, and each tile-part's SOT piece, old Psot and bytes removed.
  const tlms: number[] = [];
  const parts: { sotAt: number; psot: number; cut: number }[] = [];
  let p = 2;
  let removed = 0;
  let markers = 0;
  const marker = (at: number): { m: number; end: number } => {
    checkCount(++markers, "markers");
    if (at + 4 > d.length) throw truncated(fmt, "marker-header-past-end", { at });
    if (d[at] !== 0xff) throw corrupt(fmt, "no-marker", { at });
    const len = u16(d, at + 2);
    if (len < 2) throw corrupt(fmt, "marker-length-under-2", { marker: d[at + 1]!, at, length: len });
    if (at + 2 + len > d.length) throw truncated(fmt, "marker-past-end", { marker: d[at + 1]!, at, length: len });
    return { m: d[at + 1]!, end: at + 2 + len };
  };

  for (;;) {
    if (p + 2 <= d.length && d[p] === 0xff && (d[p + 1] === 0x90 || d[p + 1] === 0xd9)) break;
    const { m, end } = marker(p);
    if (m === 0x64) removed += end - p;
    else {
      if (m === 0x55) tlms.push(out.length);
      out.push(d.subarray(p, end));
    }
    p = end;
  }

  while (!(d[p] === 0xff && d[p + 1] === 0xd9)) {
    const { m, end: sotEnd } = marker(p);
    if (m !== 0x90 || sotEnd - p !== 12) throw corrupt(fmt, "sot-expected", { marker: m, at: p });
    const psot = u32(d, p + 6);
    const start = p;
    const last = psot === 0;
    const partEnd = last ? d.length - 2 : start + psot;
    if (!last && psot < 14) throw corrupt(fmt, "tile-part-length-under-14", { length: psot });
    if (partEnd > d.length || (last && !(d[d.length - 2] === 0xff && d[d.length - 1] === 0xd9)))
      throw truncated(fmt, "tile-part-past-end", { at: start, length: psot });
    const sotAt = out.length;
    out.push(d.subarray(p, sotEnd));
    p = sotEnd;
    let cut = 0;
    for (;;) {
      if (p + 2 > partEnd) throw truncated(fmt, "tile-part-header-past-end", { at: p });
      if (d[p] === 0xff && d[p + 1] === 0x93) break;
      const { m: tm, end } = marker(p);
      if (end > partEnd) throw corrupt(fmt, "tile-part-marker-past-part", { marker: tm, at: p });
      if (tm === 0x64) cut += end - p;
      else out.push(d.subarray(p, end));
      p = end;
    }
    out.push(d.subarray(p, partEnd));
    parts.push({ sotAt, psot, cut });
    removed += cut;
    p = partEnd;
    if (p + 2 > d.length) throw truncated(fmt, "codestream-ends-before-eoc");
  }
  out.push(d.subarray(p, p + 2));
  if (!removed) return { bytes: d.subarray(0, p + 2), changed: false };

  for (const t of parts) {
    if (!t.cut || t.psot === 0) continue;
    const sot = Uint8Array.from(out[t.sotAt]!);
    sot.set(be32(t.psot - t.cut), 6);
    out[t.sotAt] = sot;
  }
  if (parts.some((t) => t.cut && t.psot)) {
    const lengths = parts.map((t) => (t.psot ? t.psot - t.cut : 0));
    let k = 0;
    for (const at of tlms) {
      const seg = Uint8Array.from(out[at]!);
      const st = (seg[5]! >> 4) & 3;
      const sp = (seg[5]! >> 6) & 1;
      const entry = st + (sp ? 4 : 2);
      if (st === 3 || (seg.length - 6) % entry) throw corrupt(fmt, "tlm-unreadable", { st, length: seg.length });
      for (let e = 6; e < seg.length; e += entry, k++) {
        if (k >= lengths.length) throw corrupt(fmt, "tlm-names-more-tile-parts", { tile_parts: lengths.length });
        const v = lengths[k]!;
        const q = e + st;
        if (!parts[k]!.cut) continue;
        if (sp) seg.set(be32(v), q);
        else {
          if (v > 0xffff) throw corrupt(fmt, "tlm-length-over-16-bits", { length: v });
          seg.set(be16(v), q);
        }
      }
      out[at] = seg;
    }
  }
  return { bytes: join(out), changed: true };
}

const JP2_SIGNATURE = [0, 0, 0, 12, 0x6a, 0x50, 0x20, 0x20, 0x0d, 0x0a, 0x87, 0x0a];
const JP2H_KEEP = new Set<string>(["ihdr", "bpcc", "pclr", "cmap", "cdef"]);

interface Box {
  readonly type: string;
  readonly at: number;
  readonly head: number;
  readonly end: number;
  readonly xl: boolean;
  readonly zero: boolean;
}

function boxes(d: Uint8Array, p: number, end: number): Box[] {
  const out: Box[] = [];
  while (p < end) {
    checkCount(out.length + 1, "boxes");
    if (p + 8 > end) throw truncated("JP2", "box-header-past-parent", { at: p });
    let len = u32(d, p);
    let head = 8;
    const type = ascii(d, p + 4, 4);
    const xl = len === 1;
    const zero = len === 0;
    if (xl) {
      if (p + 16 > end) throw truncated("JP2", "box-xl-length-past-parent", { box: type, at: p });
      len = u32(d, p + 8) * 0x100000000 + u32(d, p + 12);
      head = 16;
    } else if (zero) len = end - p;
    if (len < head) throw corrupt("JP2", "box-length-under-header", { box: type, length: len });
    if (p + len > end) throw truncated("JP2", "box-past-parent", { box: type, length: len });
    out.push({ type, at: p, head, end: p + len, xl, zero });
    p += len;
  }
  return out;
}

// A box around `body`, its length written in the form the original used.
function box(b: Box | null, type: string, body: Uint8Array): Uint8Array {
  const t = Uint8Array.from(type, (c) => c.charCodeAt(0));
  const n = body.length;
  if (b?.zero) return join([Uint8Array.from([0, 0, 0, 0]), t, body]);
  if (b?.xl || n + 8 > 0xffffffff) {
    const total = n + 16;
    return join([
      Uint8Array.from([0, 0, 0, 1]),
      t,
      Uint8Array.from([...be32(Math.floor(total / 0x100000000)), ...be32(total >>> 0)]),
      body,
    ]);
  }
  return join([Uint8Array.from(be32(n + 8)), t, body]);
}

function stripJp2(d: Uint8Array): Uint8Array {
  const top = boxes(d, 12, d.length);
  const ftyp = top[0];
  if (!ftyp || ftyp.type !== "ftyp") throw corrupt("JP2", "ftyp-not-first");
  const fb = d.subarray(ftyp.at + ftyp.head, ftyp.end);
  const brands = [ascii(fb, 0, 4)];
  for (let q = 8; q + 4 <= fb.length; q += 4) brands.push(ascii(fb, q, 4));
  if (!brands.includes("jp2 ")) throw notStrippable("jp2-brand-missing", { brands: brands.join(",") });
  const kept: Uint8Array[] = [d.subarray(0, 12)];
  let header = false;
  let stream = false;
  for (const b of top) {
    const body = d.subarray(b.at + b.head, b.end);
    if (b.type === "ftyp") kept.push(d.subarray(b.at, b.end));
    else if (b.type === "jp2h" && !header) {
      header = true;
      const kids = boxes(d, b.at + b.head, b.end);
      const ihdr = kids.find((k) => k.type === "ihdr");
      if (!ihdr || ihdr.end - ihdr.at - ihdr.head < 14) throw corrupt("JP2", "jp2h-no-ihdr");
      const nc = u16(d, ihdr.at + ihdr.head + 8);
      const palette = kids.some((k) => k.type === "pclr");
      const inner: Uint8Array[] = [];
      let colr = false;
      let dropped = false;
      for (const k of kids) {
        if (JP2H_KEEP.has(k.type)) inner.push(d.subarray(k.at, k.end));
        else if (k.type === "colr" && !colr && d[k.at + k.head] === 1) {
          colr = true;
          inner.push(d.subarray(k.at, k.end));
        } else dropped = true;
      }
      if (!colr) {
        const cs = nc >= 3 || palette ? 16 : 17;
        const at = inner.findIndex((x) => ascii(x, 4, 4) !== "ihdr" && ascii(x, 4, 4) !== "bpcc");
        inner.splice(at < 0 ? inner.length : at, 0, box(null, "colr", Uint8Array.from([1, 0, 0, ...be32(cs)])));
      }
      kept.push(dropped || !colr ? box(b, "jp2h", join(inner)) : d.subarray(b.at, b.end));
    } else if (b.type === "jp2c" && !stream) {
      if (!header) throw corrupt("JP2", "jp2c-before-jp2h");
      stream = true;
      const cs = stripCodestream(body, "JP2");
      kept.push(cs.changed || cs.bytes.length !== body.length ? box(b, "jp2c", cs.bytes) : d.subarray(b.at, b.end));
    } else if (b.type === "ftbl") {
      throw notStrippable("jp2-fragment-table");
    }
  }
  if (!header) throw corrupt("JP2", "no-jp2h-box");
  if (!stream) throw corrupt("JP2", "no-jp2c-box");
  return join(kept);
}

// Each format's signature and its walk.
const FORMATS: readonly (readonly [
  Stripped["format"],
  (d: Uint8Array) => boolean,
  (d: Uint8Array, shown: Shown | null) => Uint8Array,
])[] = [
  ["jpeg", (d) => d.length >= 3 && d[0] === 0xff && d[1] === 0xd8 && d[2] === 0xff, stripJpeg],
  [
    "png",
    (d) => d.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => d[i] === v),
    stripPng,
  ],
  ["gif", (d) => d.length >= 6 && (ascii(d, 0, 6) === "GIF87a" || ascii(d, 0, 6) === "GIF89a"), stripGif],
  ["webp", (d) => d.length >= 12 && ascii(d, 0, 4) === "RIFF" && ascii(d, 8, 4) === "WEBP", stripWebp],
  ["jp2", (d) => d.length >= 12 && JP2_SIGNATURE.every((v, i) => d[i] === v), stripJp2],
  [
    "j2k",
    (d) => d.length >= 4 && d[0] === 0xff && d[1] === 0x4f && d[2] === 0xff && d[3] === 0x51,
    (d) => stripCodestream(d, "J2K").bytes,
  ],
];

const SHOWN: ReadonlySet<Stripped["format"]> = new Set(["jpeg", "png", "gif", "webp"]);

/** An image's metadata stripped (its bytes' size already checked), or what is kept of it for a copy to be `shown`.
 *  Throws a refusal. */
export function stripImage(
  d: Uint8Array,
  shown: Shown | null,
): { bytes: Uint8Array; format: Stripped["format"]; changed: boolean } {
  const f = FORMATS.find(([, is]) => is(d));
  if (!f || (shown !== null && !SHOWN.has(f[0]))) throw notStrippable("unknown-format");
  const [format, , strip] = f;
  const out = strip(d, shown);
  const same = out.length === d.length && out.every((v, i) => v === d[i]);
  return { bytes: same ? Uint8Array.from(d) : out, format, changed: !same };
}
