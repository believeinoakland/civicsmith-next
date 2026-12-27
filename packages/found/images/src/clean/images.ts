// One embedded image of a member's document, judged from its bytes and stripped, left as it is, or refused. Nothing
// here reads a name or a declared type.

import { compress, decompressCapped, latin1 } from "../bytes.ts";
import { stripMetadata } from "../cover/cover.ts";
import { refused, refusedAt } from "../refusal.ts";
import { editXml, type Scan } from "./xml.ts";

const at = (d: Uint8Array, o: number, ...b: number[]): boolean =>
  d.length >= o + b.length && b.every((x, i) => d[o + i] === x);
const ascii = latin1;
const u32le = (d: Uint8Array, o: number): number =>
  ((d[o] ?? 0) | ((d[o + 1] ?? 0) << 8) | ((d[o + 2] ?? 0) << 16) | ((d[o + 3] ?? 0) << 24)) >>> 0;

/** The ISO-BMFF brands of HEIF and AVIF files. */
const HEIF_BRANDS = new Set(["heic", "heix", "hevc", "hevx", "heim", "heis", "mif1", "msf1", "avif", "avis", "mif2"]);

/** The image formats told from leading bytes. */
export type ImageKind =
  | "jpeg"
  | "png"
  | "gif"
  | "webp"
  | "jp2"
  | "j2k"
  | "tiff"
  | "jxl"
  | "heif"
  | "bmp"
  | "emf"
  | "wmf"
  | "svm"
  | "gzip"
  | "svg";

/** The image format of `d`, from its leading bytes, or null. */
export function imageKind(d: Uint8Array): ImageKind | null {
  if (at(d, 0, 0xff, 0xd8, 0xff)) return "jpeg";
  if (at(d, 0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "png";
  if (at(d, 0, 0x47, 0x49, 0x46, 0x38) && (d[4] === 0x37 || d[4] === 0x39) && d[5] === 0x61) return "gif";
  if (d.length >= 12 && ascii(d, 0, 4) === "RIFF" && ascii(d, 8, 4) === "WEBP") return "webp";
  if (at(d, 0, 0, 0, 0, 0x0c, 0x6a, 0x50, 0x20, 0x20)) return "jp2";
  if (at(d, 0, 0xff, 0x4f, 0xff, 0x51)) return "j2k";
  if (
    at(d, 0, 0x49, 0x49, 0x2a, 0) ||
    at(d, 0, 0x4d, 0x4d, 0, 0x2a) ||
    at(d, 0, 0x49, 0x49, 0x2b, 0) ||
    at(d, 0, 0x4d, 0x4d, 0, 0x2b)
  )
    return "tiff";
  if (at(d, 0, 0xff, 0x0a) || at(d, 0, 0, 0, 0, 0x0c, 0x4a, 0x58, 0x4c, 0x20)) return "jxl";
  if (d.length >= 12 && ascii(d, 4, 4) === "ftyp") {
    const n = Math.min(d.length, ((d[0]! << 24) | (d[1]! << 16) | (d[2]! << 8) | d[3]!) >>> 0);
    for (let o = 8; o + 4 <= n; o += 4) if (o !== 12 && HEIF_BRANDS.has(ascii(d, o, 4))) return "heif";
    return null;
  }
  if (at(d, 0, 0x42, 0x4d) && d.length >= 18 && [12, 40, 52, 56, 64, 108, 124].includes(u32le(d, 14))) return "bmp";
  if (d.length >= 44 && u32le(d, 0) === 1 && ascii(d, 40, 4) === " EMF") return "emf";
  if (
    at(d, 0, 0xd7, 0xcd, 0xc6, 0x9a) ||
    ((at(d, 0, 1, 0, 9, 0) || at(d, 0, 2, 0, 9, 0)) && d[4] === 0 && (d[5] === 1 || d[5] === 3))
  )
    return "wmf";
  if (d.length >= 6 && ascii(d, 0, 6) === "VCLMTF") return "svm";
  if (at(d, 0, 0x1f, 0x8b, 0x08)) return "gzip";
  if (rootElement(d) === "svg") return "svg";
  return null;
}

/** The kind of video or audio `d` is, from its leading bytes, as a code; null when it is neither. */
export function mediaKind(d: Uint8Array): string | null {
  if (d.length >= 12 && ascii(d, 4, 4) === "ftyp" && !imageKind(d)) return "iso-media";
  if (d.length >= 12 && ascii(d, 0, 4) === "RIFF" && ["AVI ", "WAVE", "RMID", "CDXA"].includes(ascii(d, 8, 4)))
    return `riff-${ascii(d, 8, 4).trim().toLowerCase()}`;
  if (d.length >= 12 && ascii(d, 0, 4) === "FORM" && ["AIFF", "AIFC"].includes(ascii(d, 8, 4))) return "aiff";
  if (at(d, 0, 0x1a, 0x45, 0xdf, 0xa3)) return "matroska";
  if (at(d, 0, 0x30, 0x26, 0xb2, 0x75, 0x8e, 0x66, 0xcf, 0x11)) return "windows-media";
  const d1 = d[1] ?? 0;
  const d2 = d[2] ?? 0;
  if (
    at(d, 0, 0x49, 0x44, 0x33) ||
    (d[0] === 0xff && (d1 & 0xe0) === 0xe0 && d1 < 0xfe && (d1 & 0x06) !== 0 && d2 >> 4 !== 15 && ((d2 >> 2) & 3) !== 3)
  )
    return "mpeg-audio";
  if (d.length >= 4 && ["OggS", "fLaC", "MThd", ".snd", "FLV\x01"].includes(ascii(d, 0, 4))) return "audio-video";
  if (
    at(d, 0, 0, 0, 1, 0xba) ||
    at(d, 0, 0, 0, 1, 0xb3) ||
    (d[0] === 0x47 && d[188] === 0x47 && d.length > 376 && d[376] === 0x47)
  )
    return "mpeg-video";
  if (at(d, 0, 0x23, 0x21, 0x41, 0x4d, 0x52)) return "amr-audio";
  return null;
}

/** The lower-cased local name of an XML document's first element (after a BOM, the declaration, comments, processing
 *  instructions and a doctype), read from at most its first 4 KB; null when it does not start as XML. */
export function rootElement(d: Uint8Array): string | null {
  const s = ascii(d, d[0] === 0xef && d[1] === 0xbb && d[2] === 0xbf ? 3 : 0, Math.min(d.length, 4096));
  const m =
    /^\s*(?:(?:<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE[^>[]*(?:\[[\s\S]*?\])?\s*>)\s*)*<([A-Za-z_][\w.-]*:)?([A-Za-z_][\w.-]*)/.exec(
      s,
    );
  return m ? m[2]!.toLowerCase() : null;
}

// Whether `d` holds a whole JPEG or PNG inside it (a metafile's embedded bitmap), and which.
function holdsRaster(d: Uint8Array): "jpeg" | "png" | null {
  for (let i = 0; i + 8 <= d.length; i++) {
    if (d[i] === 0xff && d[i + 1] === 0xd8 && d[i + 2] === 0xff) return "jpeg";
    if (
      d[i] === 0x89 &&
      d[i + 1] === 0x50 &&
      d[i + 2] === 0x4e &&
      d[i + 3] === 0x47 &&
      d[i + 4] === 0x0d &&
      d[i + 5] === 0x0a
    )
      return "png";
  }
  return null;
}

// A fresh gzip carries no name, comment or time in its header.
async function gzip(d: Uint8Array): Promise<Uint8Array> {
  const out = await compress(d, "gzip");
  out[4] = 0;
  out[5] = 0;
  out[6] = 0;
  out[7] = 0;
  out[9] = 0xff;
  return out;
}

// An EMF with its header's description (the producing application and the picture's name) emptied: its characters
// zeroed and its length and offset set to 0.
function emfWithoutDescription(d: Uint8Array): { bytes: Uint8Array; changed: boolean } {
  const n = u32le(d, 60);
  const off = u32le(d, 64);
  if (d.length < 68 || u32le(d, 4) < 88 || (n === 0 && off === 0)) return { bytes: d, changed: false };
  const out = d.slice();
  if (off >= 88 && off + 2 * n <= Math.min(out.length, u32le(d, 4))) out.fill(0, off, off + 2 * n);
  out.fill(0, 60, 68);
  return { bytes: out, changed: true };
}

/** A JBIG2 segment stream (as a PDF embeds it) with its comment extension segments dropped and every other segment
 *  copied as it is. Throws a refusal when its segments cannot be walked. */
export function jbig2WithoutComments(d: Uint8Array, where: string): { bytes: Uint8Array; changed: boolean } {
  // Made with the first comment, and what is kept is put in it at once: a segment may be of eleven bytes, so what is
  // kept is not listed.
  let out: Uint8Array | null = null;
  let kept = 0;
  let o = 0;
  const bad = (why: string) => refusedAt("image-not-cleanable", "jbig2-segments-unwalkable", { where, why });
  while (o < d.length) {
    const start = o;
    if (o + 6 > d.length) throw bad("segment-header-short");
    const num = ((d[o]! << 24) | (d[o + 1]! << 16) | (d[o + 2]! << 8) | d[o + 3]!) >>> 0;
    const flags = d[o + 4]!;
    o += 5;
    let count = d[o]! >> 5;
    if (count === 7) {
      count = (((d[o]! & 0x1f) << 24) | (d[o + 1]! << 16) | (d[o + 2]! << 8) | d[o + 3]!) >>> 0;
      o += 4 + Math.ceil((count + 1) / 8);
    } else if (count > 4) throw bad("referred-to-count");
    else o += 1;
    o += count * (num <= 256 ? 1 : num <= 0x10000 ? 2 : 4) + (flags & 0x40 ? 4 : 1);
    if (o + 4 > d.length) throw bad("segment-header-short");
    const len = ((d[o]! << 24) | (d[o + 1]! << 16) | (d[o + 2]! << 8) | d[o + 3]!) >>> 0;
    o += 4;
    if (len === 0xffffffff) throw bad("segment-length-unstated");
    if (o + len > d.length) throw bad("segment-past-stream");
    const ext =
      (flags & 0x3f) === 62 && len >= 4
        ? (((d[o]! << 24) | (d[o + 1]! << 16) | (d[o + 2]! << 8) | d[o + 3]!) >>> 0) & 0x7fffffff
        : null;
    o += len;
    // The comment extensions: ASCII and Unicode text.
    if (ext === 0x20000000 || ext === 0x20000002) {
      if (out === null) {
        out = new Uint8Array(d.length);
        out.set(d.subarray(0, start));
        kept = start;
      }
      continue;
    }
    if (out === null) continue;
    out.set(d.subarray(start, o), kept);
    kept += o - start;
  }
  return out === null ? { bytes: d, changed: false } : { bytes: out.subarray(0, kept), changed: true };
}

// A gzip member's header rewritten to carry no name, comment, extra field or time, the deflate data and trailer
// unchanged; null when the header cannot be walked.
function bareGzip(d: Uint8Array): Uint8Array | null {
  const flg = d[3] ?? 0;
  let o = 10;
  if (flg & 4) {
    if (o + 2 > d.length) return null;
    o += 2 + (d[o]! | (d[o + 1]! << 8));
  }
  for (const bit of [8, 16])
    if (flg & bit) {
      while (o < d.length && d[o] !== 0) o++;
      o++;
    }
  if (flg & 2) o += 2;
  if (o > d.length) return null;
  if (o === 10 && (flg & 0x1e) === 0 && d[4] === 0 && d[5] === 0 && d[6] === 0 && d[7] === 0) return d;
  const out = new Uint8Array(10 + d.length - o);
  out.set([0x1f, 0x8b, 0x08, 0, 0, 0, 0, 0, d[8] ?? 0, 0xff]);
  out.set(d.subarray(o), 10);
  return out;
}

// An SVG's editor-namespace elements and attributes (Inkscape, Sodipodi, Adobe) removed.
const SVG_RULES = { removeNs: ["editor"] };

/** One image stripped, kept or refused; `kind` is `imageKind(bytes)`. Throws a refusal. */
export async function cleanImage(
  bytes: Uint8Array,
  kind: ImageKind,
  where: string,
  maxInflated: number,
  scan?: Scan,
): Promise<{ bytes: Uint8Array; changed: boolean }> {
  switch (kind) {
    case "jpeg":
    case "png":
    case "gif":
    case "webp":
    case "jp2":
    case "j2k": {
      const r = stripMetadata(bytes);
      if (!r.ok) throw refused(r.code, { ...r, facts: { ...r.facts, where } });
      return { bytes: r.bytes, changed: r.changed };
    }
    case "tiff":
    case "heif":
    case "jxl":
      throw refusedAt("image-not-cleanable", "format-not-strippable", { where, format: kind });
    case "bmp": {
      const header = u32le(bytes, 14);
      const compression = bytes.length >= 34 ? u32le(bytes, 30) : 0;
      if (header >= 40 && (compression === 4 || compression === 5))
        throw refusedAt("image-not-cleanable", "bmp-holds-raster", {
          where,
          holds: compression === 4 ? "jpeg" : "png",
        });
      const cs = header >= 108 && bytes.length >= 14 + 60 ? ascii(bytes, 14 + 56, 4) : "";
      if (cs === "DEBM" || cs === "KNIL") throw refusedAt("image-not-cleanable", "bmp-colour-profile", { where });
      return { bytes, changed: false };
    }
    case "emf":
    case "wmf":
    case "svm": {
      const held = holdsRaster(bytes);
      if (held) throw refusedAt("image-not-cleanable", "metafile-holds-raster", { where, format: kind, holds: held });
      return kind === "emf" ? emfWithoutDescription(bytes) : { bytes, changed: false };
    }
    case "svg": {
      const s = ascii(bytes, 0, bytes.length);
      const m = /<([\w.-]+:)?(image|metadata)(?=[\s/>])/i.exec(s);
      if (m) throw refusedAt("image-not-cleanable", "svg-element", { where, element: m[2]!.toLowerCase() });
      const out = await editXml(bytes, SVG_RULES, scan === undefined ? { where } : { where, scan });
      return { bytes: out, changed: out !== bytes };
    }
    case "gzip": {
      const inner = await decompressCapped(bytes, "gzip", maxInflated);
      if (!inner) throw refusedAt("image-not-cleanable", "compressed-image-unreadable", { where });
      const k = imageKind(inner);
      const media = k ? null : mediaKind(inner);
      if (media) throw refusedAt("embedded-media", "compressed-media", { where, media });
      // A gzip inside a gzip is not opened again: no image format nests so, and a gzip may hold itself.
      if (k === "gzip") throw refusedAt("image-not-cleanable", "compressed-image-nested", { where });
      if (k) {
        const r = await cleanImage(inner, k, where, maxInflated, scan);
        if (r.changed) return { bytes: await gzip(r.bytes), changed: true };
      }
      const bare = bareGzip(bytes);
      if (!bare) throw refusedAt("image-not-cleanable", "compressed-image-header", { where });
      return { bytes: bare, changed: bare !== bytes };
    }
  }
  throw refusedAt("image-not-cleanable", "unknown-format", { where });
}
