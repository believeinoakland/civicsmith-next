// The PNG cover: the image data inflated and unfiltered a row at a time, the pixels an area touches set to the cover
// colour, the row filtered again with its original filter type, but where that would tell of what is covered, and deflated into a fresh file holding IHDR, the
// palette and transparency the pixels need, the orientation alone, the data and IEND. Only two rows are held at a
// time.
//
// The cover is opaque black, alpha 255, so an area's alpha (which can carry a silhouette) is covered too. An indexed
// image covers with a palette entry that is opaque black, added when the palette has room, else its darkest opaque
// entry. A colour key equal to black would make the cover transparent, so the cover is then the nearest grey, 1.

import type { Area } from "../../contract.ts";
import { settled } from "../bytes.ts";
import { orientationOf } from "../exif.ts";
import { crc32 } from "../pixels/encode.ts";
import { compressor, decompressor } from "../platform.ts";
import { Refused, refusedAt } from "../refusal.ts";
import { checkCount, checkPixels, checkStride, orientationTiff, rowSpans, storedRects } from "./geometry.ts";

const SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const CHANNELS: Readonly<Record<number, number>> = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

/** The filter of a row in which something is covered, and of the row after one: each point by the one before it. */
const COVERED_FILTER = 1;

const u32 = (d: Uint8Array, p: number): number =>
  d[p]! * 0x1000000 + ((d[p + 1]! << 16) | (d[p + 2]! << 8) | d[p + 3]!);
const truncated = (detail: string) => refusedAt("truncated-image-data", detail);
const corrupt = (detail: string) => refusedAt("image-data-corrupt", detail);

function put32(d: Uint8Array, p: number, v: number): void {
  d[p] = v >>> 24;
  d[p + 1] = (v >>> 16) & 255;
  d[p + 2] = (v >>> 8) & 255;
  d[p + 3] = v & 255;
}

interface Chunks {
  readonly idat: Uint8Array[];
  plte: Uint8Array | null;
  trns: Uint8Array | null;
  exif: Uint8Array | null;
  ihdr: Uint8Array | null;
}

// The chunks the cover reads, up to IEND; everything else is passed over and not carried.
function readChunks(d: Uint8Array): Chunks & { ihdr: Uint8Array } {
  const got: Chunks = { idat: [], plte: null, trns: null, exif: null, ihdr: null };
  let idatDone = false;
  let p = 8;
  let end = false;
  let count = 0;
  while (!end) {
    checkCount(++count, "chunks");
    if (p + 12 > d.length) throw truncated("chunk-past-end");
    const len = u32(d, p);
    const type = String.fromCharCode(d[p + 4]!, d[p + 5]!, d[p + 6]!, d[p + 7]!);
    if (p + 12 + len > d.length) throw truncated("chunk-past-end");
    const body = d.subarray(p + 8, p + 8 + len);
    const read = type === "IHDR" || type === "PLTE" || type === "tRNS" || type === "IDAT" || type === "eXIf";
    if (read && crc32(d.subarray(p + 4, p + 8), body) !== u32(d, p + 8 + len)) throw corrupt("chunk-crc");
    if (type === "IHDR") got.ihdr = body;
    else if (!got.ihdr) throw corrupt("first-chunk-not-ihdr");
    else if (type === "IDAT") {
      if (idatDone) throw corrupt("idat-not-consecutive");
      got.idat.push(body);
    } else {
      if (got.idat.length) idatDone = true;
      if (type === "PLTE") got.plte = body;
      else if (type === "tRNS") got.trns = body;
      else if (type === "eXIf" && !got.exif) got.exif = body;
      else if (type === "IEND") end = true;
    }
    p += 12 + len;
  }
  if (!got.idat.length || !got.ihdr) throw truncated("no-idat");
  return { ...got, ihdr: got.ihdr };
}

// The cover pixel's bytes, and the palette and transparency the answer carries.
function coverColour(
  ct: number,
  plte: Uint8Array | null,
  trns: Uint8Array | null,
): { px: number[]; plte: Uint8Array | null; trns: Uint8Array | null } {
  if (ct === 6) return { px: [0, 0, 0, 255], plte, trns };
  if (ct === 4) return { px: [0, 255], plte, trns };
  if (ct === 0) {
    const key = trns && trns.length >= 2 ? (trns[0]! << 8) | trns[1]! : -1;
    return { px: [key === 0 ? 1 : 0], plte, trns };
  }
  if (ct === 2) {
    const black = trns !== null && trns.length >= 6 && trns.every((v) => v === 0);
    return { px: black ? [1, 1, 1] : [0, 0, 0], plte, trns };
  }
  const pal = plte!;
  const n = pal.length / 3;
  const alpha = (i: number): number => (trns && i < trns.length ? trns[i]! : 255);
  for (let i = 0; i < n; i++)
    if (pal[3 * i] === 0 && pal[3 * i + 1] === 0 && pal[3 * i + 2] === 0 && alpha(i) === 255)
      return { px: [i], plte, trns };
  if (n < 256) {
    const grown = new Uint8Array(pal.length + 3);
    grown.set(pal);
    return { px: [n], plte: grown, trns };
  }
  let best = 0;
  let bestKey = Number.POSITIVE_INFINITY;
  for (let i = 0; i < n; i++) {
    const key = (255 - alpha(i)) * 1e6 + pal[3 * i]! * 299 + pal[3 * i + 1]! * 587 + pal[3 * i + 2]! * 114;
    if (key < bestKey) {
      best = i;
      bestKey = key;
    }
  }
  return { px: [best], plte, trns };
}

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function unfilter(type: number, row: Uint8Array, prev: Uint8Array, bpp: number): void {
  const n = row.length;
  switch (type) {
    case 0:
      return;
    case 1:
      for (let i = bpp; i < n; i++) row[i] = (row[i]! + row[i - bpp]!) & 255;
      return;
    case 2:
      for (let i = 0; i < n; i++) row[i] = (row[i]! + prev[i]!) & 255;
      return;
    case 3:
      for (let i = 0; i < n; i++) row[i] = (row[i]! + (((i >= bpp ? row[i - bpp]! : 0) + prev[i]!) >> 1)) & 255;
      return;
    case 4:
      for (let i = 0; i < n; i++) {
        const a = i >= bpp ? row[i - bpp]! : 0;
        const b = prev[i]!;
        const c = i >= bpp ? prev[i - bpp]! : 0;
        row[i] = (row[i]! + paeth(a, b, c)) & 255;
      }
      return;
    default:
      throw corrupt("filter-type");
  }
}

function filter(type: number, row: Uint8Array, prev: Uint8Array, bpp: number, out: Uint8Array): void {
  const n = row.length;
  out[0] = type;
  for (let i = 0; i < n; i++) {
    const a = i >= bpp ? row[i - bpp]! : 0;
    const b = prev[i]!;
    const c = i >= bpp ? prev[i - bpp]! : 0;
    const pred = type === 1 ? a : type === 2 ? b : type === 3 ? (a + b) >> 1 : type === 4 ? paeth(a, b, c) : 0;
    out[1 + i] = (row[i]! - pred) & 255;
  }
}

/** What a PNG is covered by, as its chunks tell it. Throws a refusal where none of it can be covered. */
export function pngToCover(d: Uint8Array, maxPixels: number) {
  for (let i = 0; i < 8; i++) if (d[i] !== SIGNATURE[i]) throw refusedAt("not-a-coverable-format", "not-a-png");
  const c = readChunks(d);
  const ih = c.ihdr;
  if (ih.length !== 13) throw corrupt("ihdr-length");
  const W = u32(ih, 0);
  const H = u32(ih, 4);
  const depth = ih[8]!;
  const ct = ih[9]!;
  if (!W || !H) throw corrupt("zero-dimension");
  checkPixels(W, H, maxPixels);
  const bpp = CHANNELS[ct];
  if (bpp === undefined) throw refusedAt("not-a-coverable-format", "colour-type", { colour_type: ct });
  if (depth !== 8) throw refusedAt("not-a-coverable-format", "bit-depth", { bit_depth: depth });
  if (ih[10] !== 0 || ih[11] !== 0) throw refusedAt("not-a-coverable-format", "compression-or-filter-method");
  if (ih[12] !== 0) throw refusedAt("png-interlaced", "adam7");
  const stride = W * bpp;
  checkStride(stride);
  if (ct === 3 && (!c.plte || c.plte.length % 3 || !c.plte.length)) throw corrupt("palette-missing");
  return { c, W, H, ct, bpp, stride };
}

/** A covered 8-bit, non-interlaced PNG. Throws a refusal. */
export async function coverPng(
  d: Uint8Array,
  areas: readonly Area[],
  maxPixels: number,
): Promise<{ bytes: Uint8Array; format: "png"; width: number; height: number; covered: number }> {
  const { c, W, H, ct, bpp, stride } = pngToCover(d, maxPixels);
  const ih = c.ihdr;
  // A PNG is never turned by its own data, so its areas are in the pixels as stored, as `picturePixels` shows them; its
  // eXIf orientation is only kept, written alone, in the copy.
  const orientation = c.exif ? orientationOf(c.exif) : 1;
  const spansOf = rowSpans(storedRects(areas, W, H, 1));
  const { px, plte, trns } = coverColour(ct, ct === 3 ? c.plte : null, c.trns);

  // inflate, unfilter, cover, filter, deflate: a row at a time.
  const inflate = decompressor("deflate");
  const deflate = compressor("deflate");
  // The inflate's feeding and the deflate's collecting run beside the rows; each is settled, and awaited once the rows
  // end, whether they end whole or by a refusal.
  const feeding = settled(
    (async () => {
      const w = inflate.writable.getWriter();
      for (const part of c.idat) await w.write(part);
      await w.close();
    })(),
  );
  const collecting = settled(
    (async () => {
      const parts: Uint8Array[] = [];
      const rd = deflate.readable.getReader();
      for (;;) {
        const r = await rd.read();
        if (r.done) break;
        parts.push(r.value);
      }
      return parts;
    })(),
  );
  const dw = deflate.writable.getWriter();
  let prev = new Uint8Array(stride);
  let cur = new Uint8Array(stride);
  let outPrev = new Uint8Array(stride);
  let out = new Uint8Array(stride);
  const filtered = new Uint8Array(stride + 1);
  // `at`: the bytes of the current row read; -1 before its filter byte.
  let y = 0;
  let at = -1;
  let type = 0;
  let covered = 0;
  let isAfterCovered = false;
  const finishRow = async (): Promise<void> => {
    unfilter(type, cur, prev, bpp);
    out.set(cur);
    const spans = spansOf(y);
    for (const [x0, x1] of spans) {
      covered += x1 - x0;
      for (let x = x0; x < x1; x++) for (let k = 0; k < bpp; k++) out[x * bpp + k] = px[k]!;
    }
    // An encoder chooses a row's filter by what the row and the one above it show, so the choice made for one with
    // something covered would tell of that: try a name in the same letters, and see whether it comes to the same.
    filter(spans.length > 0 || isAfterCovered ? COVERED_FILTER : type, out, outPrev, bpp, filtered);
    isAfterCovered = spans.length > 0;
    await dw.write(filtered.slice());
    [prev, cur] = [cur, prev];
    [outPrev, out] = [out, outPrev];
    y++;
    at = -1;
  };
  const rd = inflate.readable.getReader();
  try {
    while (y < H) {
      let r: Awaited<ReturnType<typeof rd.read>>;
      try {
        r = await rd.read();
      } catch {
        throw corrupt("image-data-does-not-inflate");
      }
      if (r.done) break;
      const v = r.value;
      for (let i = 0; i < v.length && y < H; ) {
        if (at < 0) {
          type = v[i++]!;
          at = 0;
          continue;
        }
        const k = Math.min(stride - at, v.length - i);
        cur.set(v.subarray(i, i + k), at);
        at += k;
        i += k;
        if (at === stride) await finishRow();
      }
    }
  } catch (e) {
    await settled(dw.abort(e));
    await collecting;
    if (e instanceof Refused) throw e;
    throw corrupt("image-data-does-not-inflate");
  } finally {
    // The inflate is no longer read: cancelling it ends its feeding, which is then awaited.
    await settled(rd.cancel());
    await feeding;
  }
  if (y < H) {
    await settled(dw.abort());
    await collecting;
    throw refusedAt("truncated-image-data", "image-data-short", { rows: y, height: H });
  }
  await dw.close();
  const collected = await collecting;
  if (!collected.ok) throw collected.error;
  const parts = collected.value;

  // Each deflated part is its own IDAT chunk, so the data is copied once.
  const pieces: [string, Uint8Array][] = [["IHDR", ih]];
  if (orientation !== 1) pieces.push(["eXIf", orientationTiff(orientation)]);
  if (plte) pieces.push(["PLTE", plte]);
  if (trns) pieces.push(["tRNS", trns]);
  for (const part of parts) if (part.length) pieces.push(["IDAT", part]);
  pieces.push(["IEND", new Uint8Array(0)]);
  const bytes = new Uint8Array(8 + pieces.reduce((n, [, b]) => n + 12 + b.length, 0));
  bytes.set(SIGNATURE);
  let o = 8;
  for (const [t, body] of pieces) {
    const tb = Uint8Array.from(t, (ch) => ch.charCodeAt(0));
    put32(bytes, o, body.length);
    bytes.set(tb, o + 4);
    bytes.set(body, o + 8);
    put32(bytes, o + 8 + body.length, crc32(tb, body));
    o += 12 + body.length;
  }
  return { bytes, format: "png", width: W, height: H, covered };
}
