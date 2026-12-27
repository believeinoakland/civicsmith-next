// The stream filters the reader decodes itself: ASCII85 and ASCIIHex (exact, a byte for a byte, applied first as the
// chain states them), Flate through the platform's decoder against a cap, and the PNG predictors. Any other stage is
// stated as undecodable by the caller, never guessed.

import { adler32, concat, isWhitespace } from "./bytes.ts";
import { inflateSync, zlibHeaded } from "./inflate.ts";
import { inflatingReader } from "./platform.ts";

const ASCII_FILTERS = new Set(["ASCII85Decode", "A85", "ASCIIHexDecode", "AHx"]);

/** The bytes an ASCII85 stream states (ISO 32000-1 §7.4.3); null for a character outside it, a group over 32 bits,
 *  or a lone final character. */
export function ascii85Decode(src: Uint8Array): Uint8Array | null {
  let i = 0;
  while (i < src.length && isWhitespace(src[i])) i++;
  if (src[i] === 0x3c && src[i + 1] === 0x7e) i += 2;
  let zs = 0;
  for (let k = src.indexOf(0x7a); k !== -1; k = src.indexOf(0x7a, k + 1)) zs++;
  // A `z` is one character for four bytes.
  const out = new Uint8Array(Math.ceil((src.length * 4) / 5) + 3 * zs + 4);
  let o = 0;
  let n = 0;
  let acc = 0;
  for (; i < src.length; i++) {
    const c = src[i]!;
    if (isWhitespace(c)) continue;
    if (c === 0x7e) break;
    if (c === 0x7a && n === 0) {
      o += 4;
      continue;
    }
    if (c < 0x21 || c > 0x75) return null;
    acc = acc * 85 + (c - 0x21);
    if (++n === 5) {
      if (acc > 0xffffffff) return null;
      out[o++] = acc >>> 24;
      out[o++] = (acc >>> 16) & 0xff;
      out[o++] = (acc >>> 8) & 0xff;
      out[o++] = acc & 0xff;
      n = 0;
      acc = 0;
    }
  }
  if (n === 1) return null;
  if (n > 1) {
    for (let k = n; k < 5; k++) acc = acc * 85 + 84;
    if (acc > 0xffffffff) return null;
    const four = [acc >>> 24, (acc >>> 16) & 0xff, (acc >>> 8) & 0xff, acc & 0xff];
    for (let k = 0; k < n - 1; k++) out[o++] = four[k]!;
  }
  return out.slice(0, o);
}

/** The bytes an ASCIIHex stream states (§7.4.2), an odd last digit read as followed by 0; null for another character. */
export function asciiHexDecode(src: Uint8Array): Uint8Array | null {
  const out = new Uint8Array((src.length >> 1) + 1);
  let o = 0;
  let hi = -1;
  for (const c of src) {
    if (isWhitespace(c)) continue;
    if (c === 0x3e) break;
    const d =
      c >= 0x30 && c <= 0x39 ? c - 0x30 : c >= 0x41 && c <= 0x46 ? c - 0x37 : c >= 0x61 && c <= 0x66 ? c - 0x57 : -1;
    if (d < 0) return null;
    if (hi < 0) hi = d;
    else {
      out[o++] = (hi << 4) | d;
      hi = -1;
    }
  }
  if (hi >= 0) out[o++] = hi << 4;
  return out.slice(0, o);
}

/** `raw` with the leading ASCII filters of `names` undone, and the names left; null for a malformed ASCII stream. */
export function undoAscii(
  names: readonly (string | null)[],
  raw: Uint8Array,
): { readonly data: Uint8Array; readonly rest: readonly (string | null)[] } | null {
  let data: Uint8Array | null = raw;
  let i = 0;
  for (; i < names.length && ASCII_FILTERS.has(names[i] ?? ""); i++) {
    data = names[i] === "ASCIIHexDecode" || names[i] === "AHx" ? asciiHexDecode(data) : ascii85Decode(data);
    if (!data) return null;
  }
  return { data, rest: names.slice(i) };
}

/** Whether a filter name is Flate's. */
export const isFlate = (n: string | null): boolean => n === "FlateDecode" || n === "Fl";

/** The PNG predictor's parameters. */
export interface Predictor {
  readonly predictor: number;
  readonly colors: number;
  readonly columns: number;
  readonly bpc: number;
}

/** `data` with a PNG predictor (10 and above) undone, row by row and in its own place, so that a large one isn't held
 *  twice, so `data` is never bytes of the file; any lower predictor leaves it as it is. Null for data that holds no
 *  whole row of the declared size: such a stream does not decode. */
export function unpredict(data: Uint8Array, { predictor, colors, columns, bpc }: Predictor): Uint8Array | null {
  if (predictor < 10) return data;
  const bpp = Math.max(1, Math.ceil((colors * bpc) / 8));
  const rowLen = Math.ceil((colors * bpc * columns) / 8);
  if (rowLen <= 0) return data;
  const rows = Math.floor(data.length / (rowLen + 1));
  // The row is the file's word and the data is what is there: nothing is made for a row that the data doesn't hold.
  if (!Number.isSafeInteger(rowLen)) return null;
  if (!(rows > 0)) return data.length ? null : data;
  // Each row is written a byte or more before where it is read, so nothing is written over that is still to be read.
  const out = data.subarray(0, rows * rowLen);
  let prev: Uint8Array | null = null;
  for (let r = 0; r < rows; r++) {
    const filter = data[r * (rowLen + 1)];
    const src = data.subarray(r * (rowLen + 1) + 1, r * (rowLen + 1) + 1 + rowLen);
    const cur = out.subarray(r * rowLen, r * rowLen + rowLen);
    for (let i = 0; i < rowLen; i++) {
      const a = i >= bpp ? cur[i - bpp]! : 0;
      const b = prev ? prev[i]! : 0;
      const c = prev && i >= bpp ? prev[i - bpp]! : 0;
      let v = src[i] ?? 0;
      switch (filter) {
        case 1:
          v = (v + a) & 0xff;
          break;
        case 2:
          v = (v + b) & 0xff;
          break;
        case 3:
          v = (v + ((a + b) >> 1)) & 0xff;
          break;
        case 4: {
          const p = a + b - c;
          const pa = Math.abs(p - a);
          const pb = Math.abs(p - b);
          const pc = Math.abs(p - c);
          v = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 0xff;
          break;
        }
        default:
          break;
      }
      cur[i] = v;
    }
    prev = cur;
  }
  return out;
}

type Read = { readonly data: Uint8Array } | { readonly over: number } | { readonly refusedAt: number };

/** The most that is held in pieces and as one array of them. A stream that comes to more is inflated once for its length
 *  and once more into its place. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const HELD_TWICE_MOST = 4 * 1024 * 1024;

/** One format's output read chunk by chunk: its bytes; `{ over }` as soon as it passes `cap`; or how much was decoded
 *  before the decoder refused the stream. `made` counts it once. */
async function readInflated(
  u8: Uint8Array,
  format: "deflate" | "deflate-raw",
  cap: number,
  made: { bytes: number },
): Promise<Read> {
  const chunks: Uint8Array[] = [];
  let total = 0;
  let isLarge = false;
  const reader = inflatingReader(u8, format);
  try {
    for (;;) {
      const r = await reader.read();
      if (r.done) break;
      total += r.value.length;
      made.bytes += r.value.length;
      if (total > cap) {
        await reader.cancel().catch(() => {});
        return { over: total };
      }
      isLarge ||= total > HELD_TWICE_MOST;
      if (isLarge) chunks.length = 0;
      else chunks.push(r.value);
    }
  } catch {
    return { refusedAt: total };
  }
  if (!isLarge) return { data: concat(chunks, total) };
  const data = new Uint8Array(total);
  let at = 0;
  for (const again = inflatingReader(u8, format); ; ) {
    const r = await again.read();
    if (r.done) return { data };
    data.set(r.value, at);
    at += r.value.length;
  }
}

/**
 * A Flate stream decoded by the platform against `cap`: its bytes and the count of bytes after its own end; `{ over }`
 * when it passes the cap; null on any other failure. A zlib stream the decoder refuses for bytes after its end is kept
 * only when its output is provably whole: the prefix that ends where its data does inflates to as many bytes, and their
 * Adler-32 stands there in the input. One that looks back further than its header says is kept where its last bytes are
 * its Adler-32. Raw deflate, with no checksum, is tried after zlib and gets no such recovery. `made` counts all that was
 * inflated.
 */
export async function inflate(
  u8: Uint8Array,
  cap: number,
  made: { bytes: number } = { bytes: 0 },
): Promise<{ readonly data: Uint8Array; readonly trailing: number } | { readonly over: number } | null> {
  const first = await readInflated(u8, "deflate", cap, made);
  if ("data" in first) return { data: first.data, trailing: 0 };
  if ("over" in first) return first;
  const kept = keptWithTrailing(u8, first.refusedAt);
  if (kept) return kept;
  const wide = await pastItsWindow(u8, cap, made);
  if (wide) return wide;
  const raw = await readInflated(u8, "deflate-raw", cap, made);
  if ("data" in raw) return { data: raw.data, trailing: 0 };
  if ("over" in raw) return raw;
  return null;
}

// Some programs state a smaller window than they used, which the decoder holds them to and other readers don't.
async function pastItsWindow(
  u8: Uint8Array,
  cap: number,
  made: { bytes: number },
): Promise<{ readonly data: Uint8Array; readonly trailing: number } | { readonly over: number } | null> {
  const isNarrow = u8.length > 6 && zlibHeaded(u8) && u8[0]! >> 4 < 7 && !(u8[1]! & 0x20);
  if (!isNarrow) return null;
  const at = u8.length - 4;
  const read = await readInflated(u8.subarray(2, at), "deflate-raw", cap, made);
  if ("over" in read) return read;
  return "data" in read && isSumAt(u8, at, read.data) ? { data: read.data, trailing: 0 } : null;
}

const isSumAt = (u8: Uint8Array, at: number, data: Uint8Array): boolean => {
  const sum = adler32(data);
  return [24, 16, 8, 0].every((shift, k) => u8[at + k] === ((sum >>> shift) & 0xff));
};

function keptWithTrailing(
  u8: Uint8Array,
  total: number,
): { readonly data: Uint8Array; readonly trailing: number } | null {
  if (u8.length < 6 || !zlibHeaded(u8) || u8[1]! & 0x20) return null;
  // Its data ends in one place alone, and there its checksum begins.
  const kept = inflateSync(u8, total + 1, total);
  if (!kept?.data || !kept.full || kept.len !== total) return null;
  const { data, end: at } = kept;
  if (at + 4 >= u8.length || !isSumAt(u8, at, data)) return null;
  return { data, trailing: u8.length - at - 4 };
}

/** A zlib stream decoded by the platform, each chunk handed to `sink`, awaited, and none kept: its length; `{ over }` as soon as
 *  it passes `cap`; null when the decoder refuses it (what `sink` took is then not to be used). */
export async function streamInflated(
  u8: Uint8Array,
  cap: number,
  sink: (chunk: Uint8Array) => Promise<void>,
): Promise<{ readonly total: number } | { readonly over: number } | null> {
  const reader = inflatingReader(u8, "deflate");
  let total = 0;
  try {
    for (;;) {
      const r = await reader.read();
      if (r.done) break;
      total += r.value.length;
      if (total > cap) {
        await reader.cancel().catch(() => {});
        return { over: total };
      }
      await sink(r.value);
    }
  } catch {
    return null;
  }
  return { total };
}
