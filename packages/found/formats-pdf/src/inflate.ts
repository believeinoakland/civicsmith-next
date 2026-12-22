// Deflate (RFC 1951) inflated here, synchronously: what a title read uses (its answer is a value, the platform's
// decoder is asynchronous), and what proves a large zlib stream by its own checksum so it is decoded once at its exact
// size. The decoder follows puff's structure and never writes past `max`, so a stream that would inflate to gigabytes
// is cut, not followed.

import { adler32 } from "./bytes.ts";

const LEN_BASE = [
  3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258,
];
const LEN_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DIST_BASE = [
  1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145,
  8193, 12289, 16385, 24577,
];
const DIST_EXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const CODE_LENGTH_ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

interface Huffman {
  readonly count: Int32Array;
  readonly symbol: Int32Array;
}

/** A canonical Huffman table from code lengths (RFC 1951 §3.2.2), or null when they over-subscribe the code space. */
function huffman(lengths: readonly number[]): Huffman | null {
  const count = new Int32Array(16);
  for (const l of lengths) count[l]!++;
  let left = 1;
  for (let len = 1; len <= 15; len++) {
    left = left * 2 - count[len]!;
    if (left < 0) return null;
  }
  const offs = new Int32Array(16);
  for (let len = 1; len < 15; len++) offs[len + 1] = offs[len]! + count[len]!;
  const symbol = new Int32Array(lengths.length);
  lengths.forEach((l, s) => {
    if (l) symbol[offs[l]!++] = s;
  });
  return { count, symbol };
}

const fixedLengths = (): number[] => {
  const l = new Array<number>(288).fill(8);
  for (let i = 144; i < 256; i++) l[i] = 9;
  for (let i = 256; i < 280; i++) l[i] = 7;
  return l;
};
// Built once at load and never changed.
const FIXED_LIT = huffman(fixedLengths()) as Huffman;
const FIXED_DIST = huffman(new Array<number>(30).fill(5)) as Huffman;

/** An inflation: the bytes (null when only counted), their length, whether the stream ended within `max`, and where
 *  its data ended (for zlib, where the checksum begins). */
export interface Inflated {
  readonly data: Uint8Array | null;
  readonly len: number;
  readonly full: boolean;
  readonly end: number;
}

const STOP = { stop: true };

/** Is `src` headed as zlib: deflate, a window, a header whose check holds. */
export const zlibHeaded = (src: Uint8Array): boolean =>
  src.length >= 2 && (src[0]! & 0x0f) === 8 && ((src[0]! << 8) | src[1]!) % 31 === 0;

/**
 * Inflates zlib or raw deflate `src`, never past `max`; null when it is not valid deflate. `expect`, when the length is
 * known, sizes the output once; `count` keeps no output and answers only the length.
 */
export function inflateSync(src: Uint8Array, max: number, expect?: number, count = false): Inflated | null {
  let pos = zlibHeaded(src) ? 2 : 0;
  let bitBuf = 0;
  let bitCnt = 0;
  // Counting keeps a 64 KiB ring, which holds the 32 KiB a match can reach back.
  const M = count ? 0xffff : -1;
  const first =
    expect !== undefined && Number.isInteger(expect) && expect >= 0 ? expect : Math.max(1024, src.length * 4);
  let out = new Uint8Array(count ? 65536 : Math.min(max, first));
  let o = 0;
  const bits = (n: number): number => {
    while (bitCnt < n) {
      if (pos >= src.length) throw new Error("eof");
      bitBuf |= src[pos++]! << bitCnt;
      bitCnt += 8;
    }
    const v = bitBuf & ((1 << n) - 1);
    bitBuf >>>= n;
    bitCnt -= n;
    return v;
  };
  const decode = (h: Huffman): number => {
    let code = 0;
    let firstCode = 0;
    let index = 0;
    for (let len = 1; len <= 15; len++) {
      code |= bits(1);
      const c = h.count[len]!;
      if (code - c < firstCode) return h.symbol[index + (code - firstCode)]!;
      index += c;
      firstCode = (firstCode + c) << 1;
      code <<= 1;
    }
    throw new Error("bad code");
  };
  const room = (n: number): void => {
    if (count) {
      if (o + n > max) throw STOP;
      return;
    }
    if (o + n <= out.length) return;
    if (o + n > max) throw STOP;
    let size = Math.max(1, out.length);
    while (size < o + n) size *= 2;
    const bigger = new Uint8Array(Math.min(size, max));
    bigger.set(out.subarray(0, o));
    out = bigger;
  };
  try {
    for (let last = 0; !last; ) {
      last = bits(1);
      const type = bits(2);
      if (type === 0) {
        bitBuf = 0;
        bitCnt = 0;
        if (pos + 4 > src.length) throw new Error("eof");
        const len = src[pos]! | (src[pos + 1]! << 8);
        if ((len ^ 0xffff) !== (src[pos + 2]! | (src[pos + 3]! << 8))) throw new Error("stored length");
        pos += 4;
        if (pos + len > src.length) throw new Error("eof");
        const take = Math.min(len, max - o);
        room(take);
        if (count) for (let i = 0; i < take; i++) out[(o + i) & M] = src[pos + i]!;
        else out.set(src.subarray(pos, pos + take), o);
        o += take;
        pos += len;
        if (take < len) throw STOP;
        continue;
      }
      if (type === 3) throw new Error("block type");
      let lit: Huffman;
      let dist: Huffman;
      if (type === 1) {
        lit = FIXED_LIT;
        dist = FIXED_DIST;
      } else {
        const nlen = bits(5) + 257;
        const ndist = bits(5) + 1;
        const ncode = bits(4) + 4;
        if (nlen > 286 || ndist > 30) throw new Error("counts");
        const cl = new Array<number>(19).fill(0);
        for (let i = 0; i < ncode; i++) cl[CODE_LENGTH_ORDER[i]!] = bits(3);
        const clh = huffman(cl);
        if (!clh) throw new Error("code lengths");
        const lens: number[] = [];
        while (lens.length < nlen + ndist) {
          const sym = decode(clh);
          if (sym < 16) lens.push(sym);
          else {
            let rep: number;
            let val = 0;
            if (sym === 16) {
              if (!lens.length) throw new Error("repeat");
              val = lens[lens.length - 1]!;
              rep = 3 + bits(2);
            } else if (sym === 17) rep = 3 + bits(3);
            else rep = 11 + bits(7);
            if (lens.length + rep > nlen + ndist) throw new Error("repeat");
            for (let i = 0; i < rep; i++) lens.push(val);
          }
        }
        if (lens[256] === 0) throw new Error("no end of block");
        const l = huffman(lens.slice(0, nlen));
        const d = huffman(lens.slice(nlen));
        if (!l || !d) throw new Error("tables");
        lit = l;
        dist = d;
      }
      for (;;) {
        const sym = decode(lit);
        if (sym < 256) {
          room(1);
          out[o++ & M] = sym;
          continue;
        }
        if (sym === 256) break;
        const li = sym - 257;
        if (li >= 29) throw new Error("length symbol");
        const len = LEN_BASE[li]! + bits(LEN_EXTRA[li]!);
        const ds = decode(dist);
        if (ds >= 30) throw new Error("distance symbol");
        const d = DIST_BASE[ds]! + bits(DIST_EXTRA[ds]!);
        if (d > o) throw new Error("distance");
        const take = Math.min(len, max - o);
        room(take);
        for (let i = 0; i < take; i++, o++) out[o & M] = out[(o - d) & M]!;
        if (take < len) throw STOP;
      }
    }
  } catch (e) {
    if (e === STOP) return { data: count ? null : out.subarray(0, o), len: o, full: false, end: pos };
    return null;
  }
  return { data: count ? null : out.subarray(0, o), len: o, full: true, end: pos };
}

/**
 * A zlib stream inflated and proved: made once at its exact size (counted first unless `expect` says it), and answered
 * only when the stream ends where its checksum begins and the checksum is the output's; `{ over }` with the bytes
 * counted when it passed `max`; null for anything it cannot prove (no zlib header, a preset dictionary, trailing bytes,
 * a wrong sum, damage), which the caller gives to the platform's decoder.
 */
export function inflateProved(
  src: Uint8Array,
  max: number,
  expect?: number,
): { readonly data: Uint8Array } | { readonly over: number } | null {
  if (!(src.length >= 6 && zlibHeaded(src) && !(src[1]! & 0x20))) return null;
  let len = expect;
  if (len === undefined || !Number.isInteger(len) || len < 0) {
    const c = inflateSync(src, max, undefined, true);
    if (!c) return null;
    if (!c.full) return { over: c.len };
    len = c.len;
  }
  const r = inflateSync(src, max, len);
  if (!r?.data) return null;
  if (!r.full) return { over: r.len };
  if (r.data.length !== len || r.end + 4 !== src.length) return null;
  const want = ((src[r.end]! << 24) | (src[r.end + 1]! << 16) | (src[r.end + 2]! << 8) | src[r.end + 3]!) >>> 0;
  return adler32(r.data) === want ? { data: r.data } : null;
}

/** `inflateProved`'s bytes, or null. */
export function inflateChecked(src: Uint8Array, max: number, expect?: number): Uint8Array | null {
  const r = inflateProved(src, max, expect);
  return r && "data" in r ? r.data : null;
}
