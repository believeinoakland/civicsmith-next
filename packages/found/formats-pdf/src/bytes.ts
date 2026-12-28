// Byte helpers the reader shares: bytes as one code unit a byte, the PDF's white space and delimiters, ASCII search
// over bytes, hexadecimal, and the Adler-32 a zlib stream ends with.

/** Bytes as a string of one code unit a byte, each unit the byte's value. Not a `latin1` decoder: that label is
 *  windows-1252, which reads 0x80-0x9F as other code points. Anything not a `Uint8Array` reads as no bytes. */
export function binaryString(u8: unknown): string {
  if (!(u8 instanceof Uint8Array)) return "";
  let out = "";
  // `apply` reads a typed array as it stands, where spreading one goes through each of its bytes: a ninth of the time.
  for (let i = 0; i < u8.length; i += 8192)
    out += String.fromCharCode.apply(null, u8.subarray(i, i + 8192) as unknown as number[]);
  return out;
}

/** A string of one code unit a byte back to its bytes. */
export function bytesOfBinary(s: string): Uint8Array {
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i) & 0xff;
  return out;
}

/** The PDF's white-space bytes. */
export function isWhitespace(c: number | undefined): boolean {
  return c === 0x00 || c === 0x09 || c === 0x0a || c === 0x0c || c === 0x0d || c === 0x20;
}

/** The PDF's delimiter bytes. */
export function isDelimiter(c: number | undefined): boolean {
  return (
    c === 0x28 ||
    c === 0x29 ||
    c === 0x3c ||
    c === 0x3e ||
    c === 0x5b ||
    c === 0x5d ||
    c === 0x7b ||
    c === 0x7d ||
    c === 0x2f ||
    c === 0x25
  );
}

/** JavaScript's `\s` for one byte read as one code unit; the object scan finds headers by it. */
export const isJsSpaceByte = (c: number | undefined): boolean =>
  c !== undefined && ((c >= 0x09 && c <= 0x0d) || c === 0x20 || c === 0xa0);

/** The numbers written in the first `end` of a source read through `at`, apart by white space, as many as `most`; a word
 *  that is none is not a number. Made as they are read: a list of the words would weigh many times its source. */
export function numbersIn(at: (i: number) => number, end: number, most: number): number[] {
  const found: number[] = [];
  for (let i = 0; found.length < most; ) {
    while (i < end && isJsSpaceByte(at(i))) i++;
    if (i >= end) break;
    let word = "";
    for (; i < end && !isJsSpaceByte(at(i)); i++) if (word.length <= WORD_MOST) word += String.fromCharCode(at(i));
    found.push(Number(word));
  }
  return found;
}
/** No number that is of use is written longer. */
const WORD_MOST = 400;

/** A byte of a word: a digit, a letter or `_`. */
export const isWordByte = (c: number | undefined): boolean =>
  c !== undefined && ((c >= 0x30 && c <= 0x39) || (c >= 0x41 && c <= 0x5a) || (c >= 0x61 && c <= 0x7a) || c === 0x5f);

/** The first index of ASCII `needle` in `b` at or after `from`; -1 for none. */
export function firstAscii(b: Uint8Array, needle: string, from = 0): number {
  const c0 = needle.charCodeAt(0);
  for (let i = b.indexOf(c0, from); i !== -1; i = b.indexOf(c0, i + 1)) {
    let k = 1;
    while (k < needle.length && b[i + k] === needle.charCodeAt(k)) k++;
    if (k === needle.length) return i;
  }
  return -1;
}

/** The last index of ASCII `needle` in `b` starting at or before `from`; -1 for none. */
export function lastAscii(b: Uint8Array, needle: string, from = b.length - needle.length): number {
  const c0 = needle.charCodeAt(0);
  for (let i = from < 0 ? -1 : b.lastIndexOf(c0, from); i !== -1; i = i > 0 ? b.lastIndexOf(c0, i - 1) : -1) {
    let k = 1;
    while (k < needle.length && b[i + k] === needle.charCodeAt(k)) k++;
    if (k === needle.length) return i;
  }
  return -1;
}

/** The first position at or after `p` that is not white space. */
export function skipWsBytes(b: Uint8Array, p: number): number {
  while (p < b.length && isWhitespace(b[p])) p++;
  return p;
}

/** Whether ASCII `s` stands at `p` of `b`. */
export function startsAscii(b: Uint8Array, p: number, s: string): boolean {
  for (let k = 0; k < s.length; k++) if (b[p + k] !== s.charCodeAt(k)) return false;
  return true;
}

const HEX = "0123456789abcdef";

/** Bytes as lowercase hexadecimal. */
export function toHex(u8: Uint8Array): string {
  let out = "";
  for (const b of u8) out += HEX[b >> 4]! + HEX[b & 15]!;
  return out;
}

/** The first `cap` bytes as hexadecimal, `…` after when there are more. */
export function bytesToHex(bytes: Uint8Array, cap = 64): string {
  const out = toHex(bytes.subarray(0, Math.min(bytes.length, cap)));
  return bytes.length > cap ? `${out}…` : out;
}

/** The Adler-32 of `u8`, unsigned. */
export function adler32(u8: Uint8Array): number {
  let a = 1;
  let b = 0;
  for (let i = 0; i < u8.length; ) {
    // 5552 bytes is the most that can be summed before the sums can overflow.
    const end = Math.min(u8.length, i + 5552);
    for (; i < end; i++) {
      a += u8[i]!;
      b += a;
    }
    a %= 65521;
    b %= 65521;
  }
  return ((b << 16) | a) >>> 0;
}

/** Parts joined into one array. */
export function concat(parts: readonly Uint8Array[], total?: number): Uint8Array {
  const out = new Uint8Array(total ?? parts.reduce((n, p) => n + p.length, 0));
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}
