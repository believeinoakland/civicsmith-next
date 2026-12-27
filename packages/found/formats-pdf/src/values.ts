// A lenient PDF object parser over text of one code unit a byte. Values are tagged so a name is never a string and a
// reference never two numbers; an unknown token is absent, never an error. A string is its bytes, with its text beside
// them, so a binary or odd-length string survives a rewrite.

import type { PdfArray, PdfDict, PdfDictMap, PdfName, PdfStream, PdfString, PdfValue } from "../contract.ts";
import { getBound, WEIGHT_MOST } from "./bounds.ts";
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
  /** Whether the source ended before the value did, and then whether in a string or a comment of it. */
  readonly open?: Open;
}

/** How a value was left open where its source ended: `text` in a string or a comment, `value` elsewhere. */
export type Open = "text" | "value";

/** What a parse kept of its source: the names and strings that are part of the value, as pairs of where each begins and
 *  ends, in order; and in the same way what it dropped, each key that is stated again after it, with its value. */
export interface Kept {
  readonly spans: number[];
  readonly dropped: number[];
}

/** What one parsed value weighs in memory, in bytes about, as measured of large lists of each kind: a string or a name
 *  more by its length, a list by each item and a dictionary by each key. */
export const WEIGHT = { item: 10, name: 48, ref: 48, key: 48, list: 100, dict: 200, str: 200, strByte: 3 } as const;

/** What parsing may still make, by its weight. */
export interface Room {
  left: number;
}

const TOO_HEAVY = new Error("a value weighs more than one may");

/** One parse: what it may still make, and what it keeps of its source. */
interface Parse extends Room {
  readonly kept: Kept | null;
}

function weigh(room: Room, weight: number): void {
  room.left -= weight;
  if (room.left < 0) throw TOO_HEAVY;
}

/** A text up to this long is made a character at a time; a longer one by blocks, since each addition weighs some 30
 *  bytes until the whole is done. */
const SHORT_TEXT = 64;
const BLOCK = 4096;
/** No number that is of use is written longer. */
const NUMBER_MOST = 400;
const joined = (text: string, codes: readonly number[]): string =>
  codes.length === 0 ? text : text + String.fromCharCode(...codes);

/** The bytes of a literal `( … )` string at `pos` of a source of `n` bytes read through `at`, per ISO 32000-1
 *  §7.3.4.2: escapes decoded, a backslash before an end of line a continuation, an unknown escape the character after
 *  it, nested parentheses kept, and an end of line written without a backslash one line feed. */
export function readLiteral(
  at: (i: number) => number,
  n: number,
  pos: number,
): { readonly bytes: Uint8Array; readonly pos: number; readonly isOpen: boolean } {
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
    return { bytes: out, pos: q + 1, isOpen: false };
  }
  // Its end first, so that the room it takes is no more than its source's.
  let depth = 1;
  for (q = pos; q < n && depth > 0; q++) {
    const c = at(q);
    if (c === 0x5c) q++;
    else if (c === 0x28) depth++;
    else if (c === 0x29) depth--;
  }
  const bytes = new Uint8Array(Math.min(q, n) - pos);
  let made = 0;
  depth = 1;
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
        bytes[made++] = v;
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
      bytes[made++] = escaped[nc] ?? nc;
      pos += 2;
      continue;
    }
    if (c === 0x0d) {
      bytes[made++] = 0x0a;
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
    bytes[made++] = c;
    pos++;
  }
  return { bytes: bytes.slice(0, made), pos, isOpen: depth > 0 };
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
  let end = pos;
  while (end < n && at(end) !== 0x3e) end++;
  const bytes = new Uint8Array((end - pos + 1) >> 1);
  let digits = 0;
  for (; pos < end; pos++) {
    const d = hexDigit(at(pos));
    if (d < 0) continue;
    bytes[digits >> 1]! |= digits % 2 ? d : d << 4;
    digits++;
  }
  const length = (digits + 1) >> 1;
  return { bytes: length === bytes.length ? bytes : bytes.slice(0, length), pos: end + 1 };
}

/** A name's characters from `pos` (at its `/`), `#xx` escapes decoded; a NUL among them ends it, as common readers
 *  have it. */
export function readName(
  at: (i: number) => number,
  n: number,
  pos: number,
): { readonly v: string; readonly pos: number } {
  pos++;
  let out = "";
  let more: number[] = [];
  const add = (c: number): void => {
    if (out.length < SHORT_TEXT) out += String.fromCharCode(c);
    else if (more.push(c) === BLOCK) {
      out = joined(out, more);
      more = [];
    }
  };
  while (pos < n) {
    const c = at(pos);
    if (isWhitespace(c) || isDelimiter(c)) break;

    if (c === 0x23 && pos + 2 < n) {
      const h = hexDigit(at(pos + 1));
      const l = hexDigit(at(pos + 2));
      if (h >= 0 && l >= 0) {
        add((h << 4) | l);
        pos += 3;
        continue;
      }
    }
    add(c);
    pos++;
  }
  out = joined(out, more);
  const nul = out.indexOf("\0");
  return { v: nul === -1 ? out : out.slice(0, nul), pos };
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
  for (let k = start; k < Math.min(pos, start + NUMBER_MOST); k++) t += String.fromCharCode(at(k));
  const v = Number.parseFloat(t);
  return { v: Number.isNaN(v) ? 0 : v, pos };
}

/** A string's text: UTF-16BE after the `FE FF` mark (a trailing odd byte is left to `raw`), else a unit a byte. */
export function decodePdfText(raw: Uint8Array): string {
  if (raw[0] === 0xfe && raw[1] === 0xff) {
    let out = "";
    let units: number[] = [];
    for (let i = 2; i + 1 < raw.length; i += 2) {
      if (units.push((raw[i]! << 8) | raw[i + 1]!) < BLOCK) continue;
      out = joined(out, units);
      units = [];
    }
    out = joined(out, units);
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

/** How a value is open whose source ended at white space or comments that began at `from`. */
const openAfter = (s: string, from: number): Open => {
  const line = Math.max(from, s.lastIndexOf("\n") + 1, s.lastIndexOf("\r") + 1);
  return s.indexOf("%", line) === -1 ? "value" : "text";
};

const REF = /^(\d+)\s+(\d+)\s+R(?![a-zA-Z0-9])/;

/** A value as it may stand inside an array or dictionary: a stream there is read as its dictionary. */
const inner = (v: Obj): PdfValue =>
  v !== null && typeof v === "object" && v.t === "stream" ? { t: "dict", map: v.dict } : v;

/** Parses one value at `pos` of `s`; `base` is where `s` begins in the file, so a stream's `start` is a file offset. */
function parseValue(base: number, s: string, pos: number, parse: Parse): Parsed | null {
  const { kept } = parse;
  pos = skipWs(s, pos);
  if (pos >= s.length) return null;
  const c = s.charCodeAt(pos);
  const at = (i: number): number => s.charCodeAt(i);
  if (c === 0x2f) {
    const r = readName(at, s.length, pos);
    kept?.spans.push(pos, r.pos);
    weigh(parse, WEIGHT.name + r.v.length);
    return { value: nameValue(r.v), pos: r.pos };
  }
  if (c === 0x28) {
    const r = readLiteral(at, s.length, pos);
    // From where an object may begin in it, it may be that object's.
    const word = kept ? s.slice(pos, r.pos).indexOf("obj") : -1;
    kept?.spans.push(pos, word === -1 ? r.pos : pos + word);
    weigh(parse, WEIGHT.str + WEIGHT.strByte * r.bytes.length);
    return { value: strValue(r.bytes), pos: r.pos, ...(r.isOpen ? { open: "text" } : {}) };
  }
  if (c === 0x3c && s.charCodeAt(pos + 1) === 0x3c) return parseDict(base, s, pos, parse);
  if (c === 0x3c) {
    const r = readHex(at, s.length, pos);
    weigh(parse, WEIGHT.str + WEIGHT.strByte * r.bytes.length);
    return { value: strValue(r.bytes), pos: r.pos, ...(r.pos > s.length ? { open: "value" } : {}) };
  }
  if (c === 0x5b) return parseArray(base, s, pos, parse);
  if (s.startsWith("true", pos)) return { value: true, pos: pos + 4 };
  if (s.startsWith("false", pos)) return { value: false, pos: pos + 5 };
  if (s.startsWith("null", pos)) return { value: null, pos: pos + 4 };
  if (c === 0x2b || c === 0x2d || c === 0x2e || (c >= 0x30 && c <= 0x39)) {
    const m = REF.exec(s.slice(pos, pos + 32));
    if (m) {
      weigh(parse, WEIGHT.ref);
      return { value: { t: "ref", n: Number(m[1]), g: Number(m[2]) }, pos: pos + m[0].length };
    }
    const r = readNumber(at, s.length, pos);
    return { value: r.v, pos: r.pos };
  }
  return null;
}

function parseArray(base: number, s: string, pos: number, parse: Parse): Parsed {
  pos++;
  weigh(parse, WEIGHT.list);
  let open: Open | undefined;
  const items: PdfValue[] = [];
  for (;;) {
    const from = pos;
    pos = skipWs(s, pos);
    if (pos >= s.length || s.charCodeAt(pos) === 0x5d) {
      if (pos >= s.length) open ??= openAfter(s, from);
      pos++;
      break;
    }
    const r = parseValue(base, s, pos, parse);
    if (!r) {
      pos++;
      continue;
    }
    weigh(parse, WEIGHT.item);
    items.push(inner(r.value));
    open = r.open;
    pos = r.pos;
  }
  const value: PdfArray = { t: "arr", items };
  return { value, pos, ...(open ? { open } : {}) };
}

function parseDict(base: number, s: string, pos: number, parse: Parse): Parsed {
  const { kept } = parse;
  pos += 2;
  weigh(parse, WEIGHT.dict);
  let open: Open | undefined;
  const map = newDict();
  const placed = kept && new Map<string, readonly number[]>();
  const at = (i: number): number => s.charCodeAt(i);
  for (;;) {
    const from = pos;
    pos = skipWs(s, pos);
    if (pos >= s.length) {
      open ??= openAfter(s, from);
      break;
    }
    if (s.charCodeAt(pos) === 0x3e && s.charCodeAt(pos + 1) === 0x3e) {
      pos += 2;
      break;
    }
    if (s.charCodeAt(pos) !== 0x2f) {
      pos++;
      continue;
    }
    const key = readName(at, s.length, pos);
    const keyAt = pos;
    kept?.spans.push(keyAt, key.pos);
    pos = key.pos;
    weigh(parse, WEIGHT.key + key.v.length);
    const val = parseValue(base, s, pos, parse);
    if (!val) {
      if (skipWs(s, pos) >= s.length) open = openAfter(s, pos);
      break;
    }
    map[key.v] = inner(val.value);
    open = val.open;
    pos = val.pos;
    if (placed) {
      kept.dropped.push(...(placed.get(key.v) ?? []));
      placed.set(key.v, [keyAt, pos]);
    }
  }
  const after = skipWs(s, pos);
  if (!open && s.startsWith("stream", after)) {
    let p = after + 6;
    if (s.charCodeAt(p) === 0x0d) p++;
    if (s.charCodeAt(p) === 0x0a) p++;
    const stream: PdfStream = { t: "stream", dict: map, start: p + base };
    return { value: stream, pos: p };
  }
  const dict: PdfDict = { t: "dict", map };
  return { value: dict, pos, ...(open ? { open } : {}) };
}

/** One value parsed at `pos` of `s`, or null; never throws. What it makes is taken from `room`, all that one reader
 *  keeps: null, and less than nothing left, for a value that passes it. */
export function parseValueSafe(s: string, pos: number, room: Room): Parsed | null {
  const parse: Parse = { left: room.left, kept: null };
  try {
    return parseValue(0, s, pos, parse);
  } catch {
    return null;
  } finally {
    room.left = parse.left;
  }
}

/** What the parse of the value of `len` bytes at `pos` keeps of them, its places counted in `bytes`; null for one left
 *  open there, or that can't be parsed. */
export function keptOf(bytes: Uint8Array, pos: number, len: number): Kept | null {
  const kept: Kept = { spans: [], dropped: [] };
  try {
    const parse: Parse = { left: WEIGHT_MOST, kept };
    const r = parseValue(pos, binaryString(bytes.subarray(pos, pos + len)), 0, parse);
    if (r === null || r.open) return null;
  } catch {
    return null;
  }
  for (const list of [kept.spans, kept.dropped]) for (let i = 0; i < list.length; i++) list[i]! += pos;
  return kept;
}

/** Why a value isn't read: it runs past the direct-object bound, would weigh more once parsed than one may, or is nested
 *  deeper than can be read at all. */
export type Over = "size" | "weight" | "depth";

/** A window's parse: the value, the bytes it spans, what it weighs and how it was left open, if it was. */
export type WindowParse =
  | { readonly value: Obj; readonly len: number; readonly weight: number; readonly open?: Open }
  | { readonly over: Over }
  | null;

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
    let r: Parsed | null;
    const parse: Parse = { left: WEIGHT_MOST, kept: null };
    try {
      r = parseValue(pos, s, 0, parse);
    } catch (e) {
      // Else the stack ended before the nesting did.
      return { over: e === TOO_HEAVY ? "weight" : "depth" };
    }
    const weight = WEIGHT_MOST - parse.left;
    const more = hi < limit;
    // A stream is whole at its keyword: what follows is its data, which may open with any bytes, white space among them.
    const isWhole = r !== null && (isStream(r.value) ? r.pos < s.length : skipWs(s, r.pos) + 16 <= s.length);
    const unfinished = more && !isWhole && (r !== null || skipWs(s, 0) + 16 > s.length);
    // At the bound, a value that ends well inside the window is whole, however much white space follows it.
    if (unfinished && size >= max)
      return r && r.pos + 16 <= s.length ? { value: r.value, len: r.pos, weight } : { over: "size" };
    if (unfinished) continue;
    if (!r) return null;
    // A value left open at the fence ends with it.
    return { value: r.value, len: Math.min(r.pos, s.length), weight, ...(r.open ? { open: r.open } : {}) };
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
