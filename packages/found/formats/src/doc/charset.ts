// Which code page the text of a Word 6 or 95 file is written in. The head names one for the whole text, by a character
// set or else by the language of the Word that wrote it; a run's own character set, or its font's, goes before it.

import type { TextEncodingRead } from "../../contract.ts";
import { codePageDecoder, DOS_UNKNOWN, encodingOfCodePage } from "../ole/text.ts";
import type { Decoder } from "../platform.ts";

// The code page Windows gives each language, by the language's number without its country. Every other is written in
// windows-1252.
const OF_LANGUAGE: ReadonlyMap<number, number> = new Map([
  ...[0x05, 0x0e, 0x15, 0x18, 0x1a, 0x1b, 0x1c, 0x24].map((l): [number, number] => [l, 1250]),
  ...[0x02, 0x19, 0x22, 0x23, 0x2f].map((l): [number, number] => [l, 1251]),
  [0x08, 1253],
  [0x1f, 1254],
  [0x0d, 1255],
  ...[0x01, 0x20, 0x29].map((l): [number, number] => [l, 1256]),
  ...[0x25, 0x26, 0x27].map((l): [number, number] => [l, 1257]),
  [0x2a, 1258],
  [0x1e, 874],
  [0x11, 932],
  [0x12, 949],
  [0x04, 936],
]);
const TRADITIONAL_CHINESE: ReadonlySet<number> = new Set([0x0404, 0x0c04, 0x1404]);
// Serbian in its Latin letters shares its number with Croatian.
const CYRILLIC_SERBIAN = 0x0c1a;

/** The code page of a document's language. */
function ofLanguage(language: number): number {
  if (TRADITIONAL_CHINESE.has(language)) return 950;
  if (language === CYRILLIC_SERBIAN) return 1251;
  return OF_LANGUAGE.get(language & 0x3ff) ?? 1252;
}

// The code page of each character set Windows gives a font. ANSI (0), the default (1) and the Macintosh's (77) say no
// more than the head does. The last is that of DOS, whose own code page depends on the country and is in no file: it is
// given the page that says so, of which ASCII alone is read.
const OF_CHARSET: ReadonlyMap<number, number> = new Map([
  [128, 932],
  [129, 949],
  [130, 1361],
  [134, 936],
  [136, 950],
  [161, 1253],
  [162, 1254],
  [163, 1258],
  [177, 1255],
  [178, 1256],
  [186, 1257],
  [204, 1251],
  [222, 874],
  [238, 1250],
  [255, DOS_UNKNOWN],
]);

/** The character set of a font of symbols, whose characters are its own and stand for no text. */
export const SYMBOLS = 2;
const MACINTOSH = 256;

/** The code page a character set names, or null for one that says no more than the document does. */
export const pageOfCharset = (charset: number): number | null => OF_CHARSET.get(charset) ?? null;

/** The code page a head's own character set names, or where it names none, its language's. */
export const pageOfHead = (charset: number, language: number): number =>
  charset === MACINTOSH ? 10000 : (pageOfCharset(charset) ?? ofLanguage(language));

/** How a text in a code page is decoded where no font says otherwise, and whether the page is assumed. */
export const encodingIn = (codePage: number, assumed: boolean): TextEncodingRead => ({
  encoding: encodingOfCodePage(codePage) ?? codePageDecoder(codePage).encoding,
  assumed,
  replaced: 0,
  disagree: null,
});

/** The same as a Word 6 file's head says it: assumed where it gives its language alone. */
// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
export const encodingRead = (charset: number, codePage: number): TextEncodingRead =>
  encodingIn(codePage, charset !== MACINTOSH && pageOfCharset(charset) === null);

/** Whether a code page writes some characters in two bytes. */
export const isEastAsian = (codePage: number): boolean => [932, 936, 949, 950, 1361].includes(codePage);

/** Whether a code page keeps each character in one byte, or in two as `narrow` tells them: not Unicode's forms and
 * China's of four bytes. */
export const isNarrow = (codePage: number): boolean => ![1200, 1201, 54936, 65001].includes(codePage);

/** The value put for the second place of a character that takes two in the file's code page. */
export const NO_CHARACTER = "\uffff";

/** The first byte of a character of two. */
const leads = (codePage: number, b: number): boolean =>
  b >= 0x81 && b !== 0xff && !(codePage === 932 && b >= 0xa0 && b < 0xe0);

/** Characters kept a byte each, or, in a code page of an East Asian language, some of them two. Every byte is one place:
 * the second of a character's two is given as no character. What it leaves of its bytes begins a character. */
export function narrow(codePage: number): (bytes: Uint8Array, last: boolean) => string {
  const text = codePageDecoder(codePage);
  if (!isEastAsian(codePage)) return (bytes) => text.decode(bytes);
  return (bytes, last) => {
    const parts: string[] = [];
    let from = 0;
    let i = 0;
    for (; i < bytes.length; i++) {
      if (!leads(codePage, bytes[i] ?? 0)) continue;
      if (i + 1 >= bytes.length && !last) break;
      if (i > from) parts.push(text.decode(bytes.subarray(from, i)));
      const two = text.decode(bytes.subarray(i, i + 2));
      parts.push(
        i + 1 < bytes.length ? two.charAt(0) + (two.length > 1 ? two.charAt(1) : NO_CHARACTER) : two.charAt(0),
      );
      from = ++i + 1;
    }
    if (i > from) parts.push(text.decode(bytes.subarray(from, i)));
    return parts.join("");
  };
}

/** Characters kept two bytes each in a code page: a character of two has its first byte in the higher half, and one of
 * one byte stands in the lower. `pages` are those of the characters of one byte and of two, null where no East Asian
 * one is known. */
export function extended(pages: { readonly one: number; readonly two: number | null }): (bytes: Uint8Array) => string {
  const one = codePageDecoder(pages.one);
  const two = pages.two === null ? null : codePageDecoder(pages.two);
  // Each character has one place, so a decoding that gives another number of them is done again one by one.
  const each = (text: Decoder, bytes: Uint8Array, size: number): string => {
    const whole = text.decode(bytes);
    if (whole.length === bytes.length / size) return whole;
    return Array.from({ length: bytes.length / size }, (_, i) => {
      const read = text.decode(bytes.subarray(size * i, size * (i + 1)));
      return read.length === 1 ? read : "\ufffd";
    }).join("");
  };
  return (bytes) => {
    const count = bytes.length >>> 1;
    const parts: string[] = [];
    for (let from = 0; from < count; ) {
      const double = (bytes[2 * from + 1] ?? 0) !== 0;
      let to = from + 1;
      while (to < count && ((bytes[2 * to + 1] ?? 0) !== 0) === double) to++;
      if (!double)
        parts.push(
          each(
            one,
            Uint8Array.from({ length: to - from }, (_, i) => bytes[2 * (from + i)] ?? 0),
            1,
          ),
        );
      else if (two === null) parts.push("\ufffd".repeat(to - from));
      // The code page writes the higher half first.
      else
        parts.push(
          each(
            two,
            Uint8Array.from({ length: 2 * (to - from) }, (_, i) => bytes[2 * from + (i ^ 1)] ?? 0),
            2,
          ),
        );
      from = to;
    }
    return parts.join("");
  };
}
