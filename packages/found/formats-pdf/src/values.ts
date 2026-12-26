// A lenient PDF object parser over text of one code unit a byte. Values are tagged so a name is never a string and a
// reference never two numbers; an unknown token is absent, never an error. A string is its bytes, with its text beside
// them, so a binary or odd-length string survives a rewrite.

import type { PdfArray, PdfDict, PdfDictMap, PdfName, PdfStream, PdfString, PdfValue } from "../contract.ts";
import { getBound } from "./bounds.ts";
import { binaryString, isDelimiter, isWhitespace } from "./bytes.ts";

/** A value as parsed: a PDF value, or a stream when a dictionary is followed by `stream`. */
export type Obj = PdfValue | PdfStream;

/** A mutable dictionary while it is parsed. */
export type MutableDict = Record<string, PdfValue>;

/** A dictionary map with no inherited key, so `constructor` or `__proto__` is an ordinary key. */
export const newDict = (): MutableDict => Object.create(null) as MutableDict;

interface Parsed {
  readonly value: Obj;
  readonly pos: number;
}

/** The bytes of a literal `( … )` string at `pos` of a source of `n` bytes read through `at`, per ISO 32000-1
 *  §7.3.4.2: escapes decoded, a backslash before an end of line a continuation, an unknown escape the character after
 *  it, nested parentheses kept, and an end of line written without a backslash one line feed. */
export function readLiteral(
  at: (i: number) => number,
  n: number,
  pos: number,
): { readonly bytes: Uint8Array; readonly pos: number } {
  pos++;
  let q = pos;
  while (q < n) {
    const c = at(q);
    if (c === 0x29 || c === 0x28 || c === 0x5c || c === 0x0d) break;
    q++;
  }
  if (q < n && at(q) === 0x29) {
    const out = new Uint8Array(q - pos);
    for (let i = 0; i < out.length; i++) out[i] = at(pos + i);
    return { bytes: out, pos: q + 1 };
  }
  const bytes: number[] = [];
  let depth = 1;
  while (pos < n) {
    const c = at(pos);
    if (c === 0x5c) {
      if (pos + 1 >= n) {
        pos++;
        break;
      }
      const nc = at(pos + 1);
      if (nc >= 0x30 && nc <= 0x37) {
        let v = nc - 0x30;
        let p = pos + 2;
        for (let k = 1; k < 3 && p < n; k++, p++) {
          const d = at(p);
          if (d < 0x30 || d > 0x37) break;
          v = v * 8 + d - 0x30;
        }
        bytes.push(v & 0xff);
        pos = p;
        continue;
      }
      const escaped: Record<number, number> = { 110: 0x0a, 114: 0x0d, 116: 0x09, 98: 0x08, 102: 0x0c };
      if (nc === 0x0a) {
        pos += 2;
        continue;
      }
      if (nc === 0x0d) {
        pos += pos + 2 < n && at(pos + 2) === 0x0a ? 3 : 2;
        continue;
      }
      bytes.push(escaped[nc] ?? nc);
      pos += 2;
      continue;
    }
    if (c === 0x0d) {
      bytes.push(0x0a);
      pos += pos + 1 < n && at(pos + 1) === 0x0a ? 2 : 1;
      continue;
    }
    if (c === 0x28) depth++;
    if (c === 0x29) {
      depth--;
      if (depth === 0) {
        pos++;
        break;
      }
    }
    bytes.push(c);
    pos++;
  }
  return { bytes: Uint8Array.from(bytes), pos };
}

const hexDigit = (c: number): number =>
  c >= 0x30 && c <= 0x39 ? c - 0x30 : c >= 0x41 && c <= 0x46 ? c - 0x37 : c >= 0x61 && c <= 0x66 ? c - 0x57 : -1;

/** The bytes of a hex `< … >` string: anything but a digit skipped, an odd final digit read as followed by 0. */
export function readHex(
  at: (i: number) => number,
  n: number,
  pos: number,
): { readonly bytes: Uint8Array; readonly pos: number } {
  pos++;
  const digits: number[] = [];
  while (pos < n && at(pos) !== 0x3e) {
    const d = hexDigit(at(pos));
    if (d >= 0) digits.push(d);
    pos++;
  }
  pos++;
  if (digits.length % 2) digits.push(0);
  const bytes = new Uint8Array(digits.length / 2);
  for (let k = 0; k < digits.length; k += 2) bytes[k / 2] = (digits[k]! << 4) | digits[k + 1]!;
  return { bytes, pos };
}

/** A name's characters from `pos` (at its `/`), `#xx` escapes decoded. */
export function readName(
  at: (i: number) => number,
  n: number,
  pos: number,
): { readonly v: string; readonly pos: number } {
  pos++;
  let out = "";
  while (pos < n) {
    const c = at(pos);
    if (isWhitespace(c) || isDelimiter(c)) break;
    if (c === 0x23 && pos + 2 < n) {
      const h = hexDigit(at(pos + 1));
      const l = hexDigit(at(pos + 2));
      if (h >= 0 && l >= 0) {
        out += String.fromCharCode((h << 4) | l);
        pos += 3;
        continue;
      }
    }
    out += String.fromCharCode(c);
    pos++;
  }
  return { v: out, pos };
}

/** A number from `pos`: an optional sign, digits and points; 0 when it reads as none. */
export function readNumber(
  at: (i: number) => number,
  n: number,
  pos: number,
): { readonly v: number; readonly pos: number } {
  const start = pos;
  if (at(pos) === 0x2b || at(pos) === 0x2d) pos++;
  while (pos < n) {
    const c = at(pos);
    if ((c >= 0x30 && c <= 0x39) || c === 0x2e) pos++;
    else break;
  }
  let t = "";
  for (let k = start; k < pos; k++) t += String.fromCharCode(at(k));
  const v = Number.parseFloat(t);
  return { v: Number.isNaN(v) ? 0 : v, pos };
}

/** A string's text: UTF-16BE after the `FE FF` mark (a trailing odd byte is left to `raw`), else a unit a byte. */
export function decodePdfText(raw: Uint8Array): string {
  if (raw[0] === 0xfe && raw[1] === 0xff) {
    let out = "";
    for (let i = 2; i + 1 < raw.length; i += 2) out += String.fromCharCode((raw[i]! << 8) | raw[i + 1]!);
    return out;
  }
  return binaryString(raw);
}

/** A string value from its bytes. */
export const strValue = (raw: Uint8Array): PdfString => ({ t: "str", v: decodePdfText(raw), raw });

const nameValue = (v: string): PdfName => ({ t: "name", v });

function skipWs(s: string, pos: number): number {
  while (pos < s.length) {
    const c = s.charCodeAt(pos);
    if (c === 0x25) {
      while (pos < s.length && s.charCodeAt(pos) !== 0x0a && s.charCodeAt(pos) !== 0x0d) pos++;
    } else if (isWhitespace(c)) pos++;
    else break;
  }
  return pos;
}

/** `pos` past white space and comments. */
export const skipWhite = skipWs;

const REF = /^(\d+)\s+(\d+)\s+R(?![a-zA-Z0-9])/;

/** A value as it may stand inside an array or dictionary: a stream there is read as its dictionary. */
const inner = (v: Obj): PdfValue =>
  v !== null && typeof v === "object" && v.t === "stream" ? { t: "dict", map: v.dict } : v;

/** Parses one value at `pos` of `s`; `base` is where `s` begins in the file, so a stream's `start` is a file offset. */
function parseValue(base: number, s: string, pos: number): Parsed | null {
  pos = skipWs(s, pos);
  if (pos >= s.length) return null;
  const c = s.charCodeAt(pos);
  const at = (i: number): number => s.charCodeAt(i);
  if (c === 0x2f) {
    const r = readName(at, s.length, pos);
    return { value: nameValue(r.v), pos: r.pos };
  }
  if (c === 0x28) {
    const r = readLiteral(at, s.length, pos);
    return { value: strValue(r.bytes), pos: r.pos };
  }
  if (c === 0x3c && s.charCodeAt(pos + 1) === 0x3c) return parseDict(base, s, pos);
  if (c === 0x3c) {
    const r = readHex(at, s.length, pos);
    return { value: strValue(r.bytes), pos: r.pos };
  }
  if (c === 0x5b) return parseArray(base, s, pos);
  if (s.startsWith("true", pos)) return { value: true, pos: pos + 4 };
  if (s.startsWith("false", pos)) return { value: false, pos: pos + 5 };
  if (s.startsWith("null", pos)) return { value: null, pos: pos + 4 };
  if (c === 0x2b || c === 0x2d || c === 0x2e || (c >= 0x30 && c <= 0x39)) {
    const m = REF.exec(s.slice(pos, pos + 32));
    if (m) return { value: { t: "ref", n: Number(m[1]), g: Number(m[2]) }, pos: pos + m[0].length };
    const r = readNumber(at, s.length, pos);
    return { value: r.v, pos: r.pos };
  }
  return null;
}

function parseArray(base: number, s: string, pos: number): Parsed {
  pos++;
  const items: PdfValue[] = [];
  for (;;) {
    pos = skipWs(s, pos);
    if (pos >= s.length || s.charCodeAt(pos) === 0x5d) {
      pos++;
      break;
    }
    const r = parseValue(base, s, pos);
    if (!r) {
      pos++;
      continue;
    }
    items.push(inner(r.value));
    pos = r.pos;
  }
  const value: PdfArray = { t: "arr", items };
  return { value, pos };
}

function parseDict(base: number, s: string, pos: number): Parsed {
  pos += 2;
  const map = newDict();
  const at = (i: number): number => s.charCodeAt(i);
  for (;;) {
    pos = skipWs(s, pos);
    if (pos >= s.length) break;
    if (s.charCodeAt(pos) === 0x3e && s.charCodeAt(pos + 1) === 0x3e) {
      pos += 2;
      break;
    }
    if (s.charCodeAt(pos) !== 0x2f) {
      pos++;
      continue;
    }
    const key = readName(at, s.length, pos);
    pos = key.pos;
    const val = parseValue(base, s, pos);
    if (!val) break;
    map[key.v] = inner(val.value);
    pos = val.pos;
  }
  const after = skipWs(s, pos);
  if (s.startsWith("stream", after)) {
    let p = after + 6;
    if (s.charCodeAt(p) === 0x0d) p++;
    if (s.charCodeAt(p) === 0x0a) p++;
    const stream: PdfStream = { t: "stream", dict: map, start: p + base };
    return { value: stream, pos: p };
  }
  const dict: PdfDict = { t: "dict", map };
  return { value: dict, pos };
}

/** One value parsed at `pos` of `s` (whose first unit is at `base` of the file), or null; never throws. */
export function parseValueSafe(s: string, pos: number, base = 0): Parsed | null {
  try {
    return parseValue(base, s, pos);
  } catch {
    return null;
  }
}

/** A window's parse: the value and the bytes it spans; `over` when its dictionary runs past the direct-object bound. */
export type WindowParse = { readonly value: Obj; readonly len: number } | { readonly over: true } | null;

/**
 * One value parsed at `pos` of `bytes`, from a window that grows eightfold while the parse ends within 16 bytes of its
 * end, so a value, a stream keyword or a reference the window cuts is never taken for what is left of it. A value still
 * unfinished at the direct-object bound is absent and says so. `end`, where given, is a fence the window never passes
 * (the next object's header): a value unfinished there is read as far as it goes, so an unclosed dictionary costs the
 * bytes up to the next object and not the rest of the file.
 */
export function parseWindow(bytes: Uint8Array, pos: number, first = 512, end = bytes.length): WindowParse {
  if (!Number.isFinite(pos) || pos < 0 || pos >= bytes.length) return null;
  pos = Math.trunc(pos);
  const limit = Math.max(pos + 1, Math.min(bytes.length, Number.isFinite(end) ? Math.trunc(end) : bytes.length));
  const max = getBound("direct_object");
  for (let size = Math.min(Math.max(32, first), max); ; size = Math.min(size * 8, max)) {
    const hi = Math.min(limit, pos + size);
    const s = binaryString(bytes.subarray(pos, hi));
    const r = parseValueSafe(s, 0, pos);
    const more = hi < limit;
    // A stream is whole at its keyword: what follows is its data, which may open with any bytes, white space among them.
    const isWhole = r !== null && (isStream(r.value) ? r.pos < s.length : skipWs(s, r.pos) + 16 <= s.length);
    const unfinished = more && !isWhole && (r !== null || skipWs(s, 0) + 16 > s.length);
    // At the bound, a value that ends well inside the window is whole, however much white space follows it.
    if (unfinished && size >= max) return r && r.pos + 16 <= s.length ? { value: r.value, len: r.pos } : { over: true };
    if (unfinished) continue;
    if (!r) return null;
    // A value left open at the fence ends with it.
    return { value: r.value, len: Math.min(r.pos, s.length) };
  }
}

/** A dictionary map of a dictionary or stream value, or null. */
export const mapOf = (v: Obj | undefined): PdfDictMap | null =>
  v !== null && v !== undefined && typeof v === "object"
    ? v.t === "dict"
      ? v.map
      : v.t === "stream"
        ? v.dict
        : null
    : null;

/** A name value's name, or null. */
export const nameIn = (v: Obj | undefined): string | null =>
  v !== null && v !== undefined && typeof v === "object" && v.t === "name" ? v.v : null;

/** Whether a value is a reference. */
export const isRef = (v: Obj | undefined): v is { readonly t: "ref"; readonly n: number; readonly g: number } =>
  v !== null && v !== undefined && typeof v === "object" && v.t === "ref";

/** Whether a value is an array. */
export const isArr = (v: Obj | undefined): v is PdfArray =>
  v !== null && v !== undefined && typeof v === "object" && v.t === "arr";

/** Whether a value is a stream. */
export const isStream = (v: Obj | undefined): v is PdfStream =>
  v !== null && v !== undefined && typeof v === "object" && v.t === "stream";

/** Whether a value is a string. */
export const isStr = (v: Obj | undefined): v is PdfString =>
  v !== null && v !== undefined && typeof v === "object" && v.t === "str";

/** Whether a value is a dictionary. */
export const isDict = (v: Obj | undefined): v is PdfDict =>
  v !== null && v !== undefined && typeof v === "object" && v.t === "dict";

/** Whether a stream says that it is a picture or an attached file: neither holds text the pages show. */
export function isPictureOrAttachment(dict: PdfDictMap): boolean {
  const type = nameIn(dict.Type);
  return type === "EmbeddedFile" || (nameIn(dict.Subtype) === "Image" && (type === null || type === "XObject"));
}
