// A PNG decoder: every colour type and bit depth, non-interlaced, each critical chunk's CRC checked. The answer is
// 8-bit grey or RGB: a palette expanded, 16-bit samples taken to their high byte, alpha and a tRNS key composited over
// white as Pillow composites them. The image data is inflated as it is read and unfiltered a row at a time, so the
// working set is the output, whole or a row of it, and two rows.

import { boundOf } from "@civicsmith/found-runtime-limits";
import type { DecodedSamples, PngRefusal } from "../../contract.ts";
import { settled } from "../bytes.ts";
import { decompressor } from "../platform.ts";
import { catchingAsync, Refused, refused, refusedAt, tooLarge } from "../refusal.ts";

const PIXELS_MAX = boundOf("image", "pixels");
const EDGE_MAX = boundOf("image", "edge");
const CHUNKS_MAX = boundOf("image", "chunks");
const WORKING_SET_MAX = boundOf("image", "working_set");

const SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

// The bit depths each colour type allows, and its channels.
const DEPTHS: Readonly<Record<number, readonly number[]>> = {
  0: [1, 2, 4, 8, 16],
  2: [8, 16],
  3: [1, 2, 4, 8],
  4: [8, 16],
  6: [8, 16],
};
const CHANNELS: Readonly<Record<number, number>> = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

/** The CRC-32 of `d[start, end)`. */
export function crc32Range(d: Uint8Array, start: number, end: number): number {
  let c = -1;
  for (let i = start; i < end; i++) c = CRC_TABLE[(c ^ d[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

const u32 = (d: Uint8Array, p: number): number =>
  ((d[p]! << 24) | (d[p + 1]! << 16) | (d[p + 2]! << 8) | d[p + 3]!) >>> 0;
const u16 = (d: Uint8Array, p: number): number => (d[p]! << 8) | d[p + 1]!;
const KNOWN_CRITICAL = new Set(["IHDR", "PLTE", "IDAT", "IEND"]);
const USED_ANCILLARY = new Set(["tRNS"]);

interface Ihdr {
  readonly width: number;
  readonly height: number;
  readonly depth: number;
  readonly colourType: number;
  readonly interlace: number;
}

const unsupported = (feature: string, facts: Record<string, string | number>): Refused =>
  refused("unsupported", { feature, facts });

function readChunks(d: Uint8Array) {
  let p = 8;
  let ihdr: Ihdr | null = null;
  let plte: Uint8Array | null = null;
  let trns: Uint8Array | null = null;
  let ended = false;
  let chunks = 0;
  let empty = false;
  const idat: Uint8Array[] = [];
  while (!ended) {
    if (++chunks > CHUNKS_MAX) throw tooLarge(["image", "chunks"], chunks, "chunks");
    if (p + 8 > d.length) throw refusedAt("truncated", "chunk-header", { at: p });
    const len = u32(d, p);
    const type = String.fromCharCode(d[p + 4]!, d[p + 5]!, d[p + 6]!, d[p + 7]!);
    if (!/^[A-Za-z]{4}$/.test(type)) throw refusedAt("corrupt", "chunk-type", { at: p });
    if (len > 0x7fffffff) throw refusedAt("corrupt", "chunk-length", { chunk: type });
    if (p + 12 + len > d.length) throw refusedAt("truncated", "chunk-past-end", { chunk: type });
    const start = p + 8;
    const end = start + len;
    const critical = (d[p + 4]! & 0x20) === 0;
    if ((critical || USED_ANCILLARY.has(type)) && crc32Range(d, p + 4, end) !== u32(d, end))
      throw refusedAt("corrupt", "chunk-crc", { chunk: type, at: p });
    if (critical && !KNOWN_CRITICAL.has(type)) throw unsupported("unknown-critical-chunk", { chunk: type });
    if (!ihdr && type !== "IHDR") throw refusedAt("corrupt", "first-chunk-not-ihdr", { chunk: type });
    switch (type) {
      case "IHDR":
        if (ihdr) throw refusedAt("corrupt", "second-ihdr");
        ihdr = readIhdr(d, start, len);
        break;
      case "PLTE":
        if (!idat.length) plte = d.subarray(start, end);
        break;
      case "tRNS":
        if (!idat.length) trns = d.subarray(start, end);
        break;
      case "IDAT":
        if (len) idat.push(d.subarray(start, end));
        else if (!idat.length) empty = true;
        break;
      case "IEND":
        ended = true;
        break;
      default:
        break;
    }
    p = end + 4;
  }
  if (!ihdr || !idat.length) throw refusedAt("corrupt", empty ? "idat-empty" : "no-idat");
  return { ihdr, plte, trns, idat };
}

function readIhdr(d: Uint8Array, p: number, len: number): Ihdr {
  if (len !== 13) throw refusedAt("corrupt", "ihdr-length", { length: len });
  const h = {
    width: u32(d, p),
    height: u32(d, p + 4),
    depth: d[p + 8]!,
    colourType: d[p + 9]!,
    compression: d[p + 10]!,
    filter: d[p + 11]!,
    interlace: d[p + 12]!,
  };
  if (!h.width || !h.height || h.width > 0x7fffffff || h.height > 0x7fffffff)
    throw refusedAt("corrupt", "dimensions", { width: h.width, height: h.height });
  const depths = DEPTHS[h.colourType];
  if (!depths) throw refusedAt("corrupt", "colour-type", { colour_type: h.colourType });
  if (!depths.includes(h.depth))
    throw refusedAt("corrupt", "bit-depth", { colour_type: h.colourType, bit_depth: h.depth });
  if (h.compression !== 0) throw refusedAt("corrupt", "compression-method", { method: h.compression });
  if (h.filter !== 0) throw refusedAt("corrupt", "filter-method", { method: h.filter });
  if (h.interlace > 1) throw refusedAt("corrupt", "interlace-method", { method: h.interlace });
  return h;
}

// Pillow's alpha composite over white, in its own integer rounding.
function overWhite(c: number, a: number): number {
  if (a === 0) return 255;
  const t = (c * a + 255 * (255 - a)) * 128 + 16384;
  return (((t >> 8) + t) >> 8) >> 7;
}

const SCALE: Readonly<Record<number, number>> = { 1: 255, 2: 85, 4: 17, 8: 1 };

/** What a PNG's rows are written into, from its size in samples and the bytes two of its stored rows take. */
type Begin = (width: number, height: number, comps: number, stored: number) => PngTarget;
/** The samples written into: `at` is where a row begins in them, `done` what is called once a row stands there. */
interface PngTarget {
  readonly out: Uint8Array;
  readonly at: (row: number) => number;
  readonly done: () => void;
}

const facts = (width: number, height: number, components: number) => ({ width, height, components });
const NOTHING = (): void => undefined;

/** Decodes a PNG; throws a refusal. */
export async function decodePngWhole(d: Uint8Array): Promise<DecodedSamples> {
  let samples = new Uint8Array();
  const read = await readPng(d, (width, height, comps, stored) => {
    const need = width * height * comps + stored;
    if (need > WORKING_SET_MAX)
      throw tooLarge(["image", "working_set"], need, "working-set", facts(width, height, comps));
    samples = new Uint8Array(width * height * comps);
    return { out: samples, at: (row) => row * width * comps, done: NOTHING };
  });
  return { ...read, samples };
}

/** Decodes a PNG a row at a time, handing each to `onRow`, which is given the same array each time; throws a refusal,
 *  after some rows where the data turns out not to be whole. */
export async function decodePngRows(
  d: Uint8Array,
  onRow: (row: Uint8Array, comps: number) => void,
): Promise<{ readonly width: number; readonly height: number }> {
  return readPng(d, (width, _, comps) => {
    const out = new Uint8Array(width * comps);
    return { out, at: () => 0, done: () => onRow(out, comps) };
  });
}

async function readPng(d: Uint8Array, begin: Begin): Promise<Omit<DecodedSamples, "samples">> {
  if (d.length < 8 || SIGNATURE.some((b, i) => d[i] !== b)) throw refusedAt("not-a-png", "signature");
  const { ihdr, plte, trns, idat } = readChunks(d);
  const { width: W, height: H, depth, colourType } = ihdr;
  if (ihdr.interlace === 1) throw unsupported("interlaced", { width: W, height: H });
  const ch = CHANNELS[colourType]!;
  const comps = colourType === 0 || colourType === 4 ? 1 : 3;
  if (Math.max(W, H) > EDGE_MAX) throw tooLarge(["image", "edge"], Math.max(W, H), "edge", facts(W, H, comps));
  if (W * H > PIXELS_MAX) throw tooLarge(["image", "pixels"], W * H, "pixels", facts(W, H, comps));
  const rowBytes = Math.ceil((W * ch * depth) / 8);
  const target = begin(W, H, comps, 2 * (rowBytes + 1));

  let palette: Uint8Array | null = null;
  let alphaOf: Uint8Array | null = null;
  let key: number[] | null = null;
  let transparency = colourType === 4 || colourType === 6 ? "alpha-channel" : "none";
  if (colourType === 3) {
    if (!plte) throw refusedAt("corrupt", "palette-missing");
    if (!plte.length || plte.length % 3 || plte.length > 768)
      throw refusedAt("corrupt", "palette-length", { length: plte.length });
    palette = plte;
    alphaOf = new Uint8Array(256).fill(255);
    if (trns) {
      alphaOf.set(trns.subarray(0, Math.min(trns.length, plte.length / 3)));
      transparency = "trns";
    }
  } else if (trns && colourType === 0 && trns.length === 2) {
    key = [u16(trns, 0)];
    transparency = "trns";
  } else if (trns && colourType === 2 && trns.length === 6) {
    key = [u16(trns, 0), u16(trns, 2), u16(trns, 4)];
    transparency = "trns";
  }
  const entries = palette ? palette.length / 3 : 0;

  const { out } = target;
  const bpp = Math.max(1, (ch * depth) >> 3);
  let cur = new Uint8Array(rowBytes + 1);
  let prev = new Uint8Array(rowBytes + 1);
  let fill = 0;
  let y = 0;

  const paletteOut = (v: number, o: number): number => {
    if (v >= entries || !palette || !alphaOf) throw refusedAt("corrupt", "palette-index", { index: v, entries });
    const a = alphaOf[v]!;
    const p = 3 * v;
    out[o] = overWhite(palette[p]!, a);
    out[o + 1] = overWhite(palette[p + 1]!, a);
    out[o + 2] = overWhite(palette[p + 2]!, a);
    return o + 3;
  };

  const writeRow = (r: Uint8Array, row: number): void => {
    let o = target.at(row);
    if (depth < 8) {
      const mask = (1 << depth) - 1;
      const scale = SCALE[depth]!;
      for (let x = 0; x < W; x++) {
        const bit = x * depth;
        const v = (r[1 + (bit >> 3)]! >> (8 - depth - (bit & 7))) & mask;
        if (colourType === 3) o = paletteOut(v, o);
        else out[o++] = key && v === key[0] ? 255 : v * scale;
      }
      return;
    }
    const wide = depth === 16;
    const s = wide ? 2 : 1;
    for (let x = 0, i = 1; x < W; x++, i += ch * s) {
      switch (colourType) {
        case 0:
          out[o++] = key && (wide ? u16(r, i) : r[i]) === key[0] ? 255 : r[i]!;
          break;
        case 3:
          o = paletteOut(r[i]!, o);
          break;
        case 4:
          out[o++] = overWhite(r[i]!, r[i + s]!);
          break;
        case 2:
          if (
            key &&
            (wide
              ? u16(r, i) === key[0] && u16(r, i + 2) === key[1] && u16(r, i + 4) === key[2]
              : r[i] === key[0] && r[i + 1] === key[1] && r[i + 2] === key[2])
          ) {
            out[o++] = 255;
            out[o++] = 255;
            out[o++] = 255;
          } else {
            out[o++] = r[i]!;
            out[o++] = r[i + s]!;
            out[o++] = r[i + 2 * s]!;
          }
          break;
        default: {
          const a = r[i + 3 * s]!;
          out[o++] = overWhite(r[i]!, a);
          out[o++] = overWhite(r[i + s]!, a);
          out[o++] = overWhite(r[i + 2 * s]!, a);
        }
      }
    }
  };

  const emit = (): void => {
    const f = cur[0]!;
    const r = cur;
    const q = prev;
    const n = rowBytes + 1;
    if (f === 1) {
      for (let i = 1 + bpp; i < n; i++) r[i] = (r[i]! + r[i - bpp]!) & 0xff;
    } else if (f === 2) {
      for (let i = 1; i < n; i++) r[i] = (r[i]! + q[i]!) & 0xff;
    } else if (f === 3) {
      for (let i = 1; i < n; i++) r[i] = (r[i]! + (((i > bpp ? r[i - bpp]! : 0) + q[i]!) >> 1)) & 0xff;
    } else if (f === 4) {
      for (let i = 1; i < n; i++) {
        const a = i > bpp ? r[i - bpp]! : 0;
        const b = q[i]!;
        const c = i > bpp ? q[i - bpp]! : 0;
        const pa = Math.abs(b - c);
        const pb = Math.abs(a - c);
        const pc = Math.abs(a + b - 2 * c);
        r[i] = (r[i]! + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 0xff;
      }
    } else if (f !== 0) throw refusedAt("corrupt", "filter-type", { row: y, filter: f });
    writeRow(r, y);
    target.done();
    [cur, prev] = [prev, cur];
    y++;
  };

  const ds = decompressor("deflate");
  const writer = ds.writable.getWriter();
  const reader = ds.readable.getReader();
  let extra = 0;
  // The writing runs beside the reading; once the reading ends, by the frame's end or a refusal, the reader is
  // cancelled, which ends the writing, and the writing is awaited.
  const writing = settled(
    (async () => {
      for (const part of idat) await writer.write(part);
      await writer.close();
    })(),
  );
  try {
    for (;;) {
      const r = await reader.read();
      if (r.done) break;
      const value = r.value;
      let i = 0;
      while (i < value.length) {
        if (y === H) {
          extra += value.length - i;
          break;
        }
        const take = Math.min(value.length - i, rowBytes + 1 - fill);
        cur.set(value.subarray(i, i + take), fill);
        fill += take;
        i += take;
        if (fill === rowBytes + 1) {
          fill = 0;
          emit();
        }
      }
      if (extra) break;
    }
  } catch (e) {
    if (e instanceof Refused) throw e;
    throw refusedAt("corrupt", y < H ? "image-data-does-not-inflate" : "image-data-zlib-trailer", {
      rows: y,
      height: H,
    });
  } finally {
    // A cancel of a reader the data has already ended, or one the stream's own error ended, has nothing to report.
    await settled(reader.cancel());
    await writing;
  }
  // Data past the frame is refused rather than ignored: inflation stops at the first byte past the last row.
  if (extra) throw refusedAt("corrupt", "image-data-past-frame", { height: H, row_bytes: rowBytes });
  if (y < H) throw refusedAt("truncated", "image-data-short", { rows: y, height: H });
  return {
    ok: true,
    width: W,
    height: H,
    comps,
    facts: { colour_type: colourType, bit_depth: depth, transparency },
  };
}

/** The contract's `decodePng`. */
export function decodePng(bytes: Uint8Array): Promise<DecodedSamples | PngRefusal> {
  if (!(bytes instanceof Uint8Array)) return Promise.resolve({ ok: false, code: "not-a-png", detail: "not-bytes" });
  return catchingAsync<DecodedSamples, PngRefusal>(() => decodePngWhole(bytes));
}
