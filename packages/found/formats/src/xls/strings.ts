// The texts of a workbook stream. BIFF8 writes UTF-16, or its low bytes alone where every character fits one (MS-XLS
// 2.5.294); BIFF5 writes bytes in the workbook's code page. A shared string may be cut by a record's end anywhere.

import { pageOfCharset } from "../doc/charset.ts";
import { codePageDecoder } from "../ole/text.ts";
import { type Decoder, decoder } from "../platform.ts";
import type { OlderVersion } from "./older.ts";
import { u16, u32 } from "./records.ts";

/** A text read: null where its bytes are in an encoding this package does not decode; its bytes; and where it ends. */
export type Told = { readonly text: string | null; readonly raw: Uint8Array; readonly end: number };

/** Bytes, or units of two of them, as the characters of the same numbers. */
export function low(b: Uint8Array | Uint16Array): string {
  if (b.length <= 1024) return String.fromCharCode(...b);
  let out = "";
  for (let at = 0; at < b.length; at += 1024) out += String.fromCharCode(...b.subarray(at, at + 1024));
  return out;
}

const wide = (b: Uint8Array): string => decoder("utf-16le")?.decode(b) ?? "";

/** UTF-16 as its units stand, for a part of a text that may end between the two units of one character; and a text
 * joined of such parts, where a unit left without its other is U+FFFD, as in one decoded at once. */
const units = (b: Uint8Array): string => low(Uint16Array.from({ length: b.length >> 1 }, (_, i) => u16(b, 2 * i)));
const joinedText = (text: string): string => text.replace(/\p{Surrogate}/gu, "\uFFFD");

/** A text for a name that must be had: a character that cannot be read is U+FFFD. */
export const roughly = (told: Pick<Told, "text" | "raw">): string =>
  told.text ?? low(told.raw).replace(/[\x80-\xff]/g, "\uFFFD");

// The code pages a workbook writes by numbers of its own.
const OWN_PAGES: Readonly<Record<number, number>> = { 32768: 10000, 32769: 1252 };

const MACINTOSH = 77;
const OF_DOS = 255;

/** The code page a font's character set names for the bytes shown in it, or null where they are in the workbook's: of a
 * set that names none, and of DOS's, which does not say which of its pages. */
export const pageOfFont = (charset: number): number | null =>
  charset === MACINTOSH ? 10000 : charset === OF_DOS ? null : pageOfCharset(charset);

/** Reads a workbook's texts: BIFF8's, or BIFF5's in the code page it states, which `older` versions write alike. */
export class Texts {
  readonly biff8: boolean;
  /** The code page, by Windows' number for it. */
  readonly codePage: number;
  /** Which Excel before 5 wrote them, whose formulas have tokens of their own form, or null. */
  readonly older: OlderVersion | null;
  private readonly page: Decoder | null;
  constructor(biff8: boolean, codePage: number, older: OlderVersion | null = null) {
    this.biff8 = biff8;
    this.older = older;
    this.codePage = OWN_PAGES[codePage] ?? codePage;
    this.page = biff8 ? null : codePageDecoder(this.codePage, true);
  }
  /** Bytes of the code page. ASCII is the same in every one of them. */
  bytes(b: Uint8Array): string | null {
    if (b.every((x) => x < 0x80)) return low(b);
    try {
      return this.page?.decode(b) ?? null;
    } catch {
      return null;
    }
  }
  /** A text of `count` characters at `at`, less its count; null where the record ends before it does. Its fonts and
   * phonetics are passed. */
  body(b: Uint8Array, at: number, count: number): Told | null {
    if (!this.biff8) {
      const end = at + count;
      const raw = b.subarray(at, end);
      return end > b.length ? null : { text: this.bytes(raw), raw, end };
    }
    if (at >= b.length) return count === 0 ? { text: "", raw: b.subarray(at), end: at } : null;
    const flags = b[at] ?? 0;
    let from = at + 1;
    let after = 0;
    if ((flags & 8) !== 0) {
      after += 4 * u16(b, from);
      from += 2;
    }
    if ((flags & 4) !== 0) {
      after += u32(b, from);
      from += 4;
    }
    const end = from + ((flags & 1) !== 0 ? 2 : 1) * count;
    if (end > b.length) return null;
    const raw = b.subarray(from, end);
    return { text: (flags & 1) !== 0 ? wide(raw) : low(raw), raw, end: end + after };
  }
  /** A text after its count in one byte. */
  short(b: Uint8Array, at: number): Told | null {
    return at < b.length ? this.body(b, at + 1, b[at] ?? 0) : null;
  }
  /** A text after its count in two bytes. */
  long(b: Uint8Array, at: number): Told | null {
    return at + 2 <= b.length ? this.body(b, at + 2, u16(b, at)) : null;
  }
}

/** A text whose characters go on over records: each record begins with a byte that says how wide its characters are.
 * `next` gives each record after `first`; null where they end before the text does. */
export async function textOver(
  first: Uint8Array | null,
  count: number,
  next: () => Promise<Uint8Array | null>,
): Promise<string | null> {
  let text = "";
  for (let part = first; text.length < count; part = await next()) {
    if (part === null || part.length === 0) return null;
    const left = count - text.length;
    text += ((part[0] ?? 0) & 1) !== 0 ? units(part.subarray(1, 1 + 2 * left)) : low(part.subarray(1, 1 + left));
    if (text.length >= count) break;
  }
  return joinedText(text);
}

/** Reads the shared strings from the bytes of their record and of each CONTINUE record after it, pushed in order
 * (MS-XLS 2.4.265). A record that ends inside a text's characters is followed by one that says anew how wide they are;
 * one that ends elsewhere is followed by the bytes themselves. */
export class SharedStrings {
  /** The record cannot be read as strings from here on. */
  broken = false;
  private readonly walk: Generator<undefined, void, Uint8Array>;
  constructor(take: (text: string) => void) {
    this.walk = stringsOf(take);
    this.walk.next();
  }
  push(bytes: Uint8Array): void {
    if (bytes.length > 0) this.walk.next(bytes);
  }
  /** Whether every string the record states was read. */
  get whole(): boolean {
    return this.walk.next(NONE).done === true;
  }
}
const NONE = new Uint8Array(0);

function* stringsOf(take: (text: string) => void): Generator<undefined, void, Uint8Array> {
  let b: Uint8Array = NONE;
  let at = 0;
  while (b.length === 0) b = yield;
  const texts = new Texts(true, 0);
  const more = function* (): Generator<undefined, void, Uint8Array> {
    b = NONE;
    at = 0;
    while (b.length === 0) b = yield;
  };
  const number = function* (bytes: 2 | 4): Generator<undefined, number, Uint8Array> {
    let n = 0;
    for (let k = 0; k < bytes; k++) {
      if (at >= b.length) yield* more();
      n += (b[at++] ?? 0) * 256 ** k;
    }
    return n;
  };
  yield* number(4);
  const unique = yield* number(4);
  for (let i = 0; i < unique; i++) {
    // Most strings stand whole in one record.
    if (at + 3 <= b.length) {
      const here = texts.long(b, at);
      if (here !== null && here.end <= b.length) {
        take(here.text ?? "");
        at = here.end;
        continue;
      }
    }
    const count = yield* number(2);
    if (at >= b.length) yield* more();
    let flags = b[at++] ?? 0;
    let after = (flags & 8) !== 0 ? 4 * (yield* number(2)) : 0;
    after += (flags & 4) !== 0 ? yield* number(4) : 0;
    let text = "";
    while (text.length < count) {
      if (at >= b.length) {
        yield* more();
        flags = b[at++] ?? 0;
      }
      const width = (flags & 1) !== 0 ? 2 : 1;
      const end = Math.min(b.length, at + width * (count - text.length));
      const own = b.subarray(at, end - ((end - at) % width));
      if (own.length === 0 && end >= b.length) {
        at = b.length;
        continue;
      }
      text += width === 2 ? units(own) : low(own);
      at = end;
    }
    take(joinedText(text));
    while (after > b.length - at) {
      after -= b.length - at;
      yield* more();
    }
    at += after;
  }
}
