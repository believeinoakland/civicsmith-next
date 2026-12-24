// The code pages text in a legacy office file is written in, by their Windows numbers.

import { type Decoder, decoder } from "../platform.ts";
import { DOS_PAGES } from "./dos.ts";

const LABELS: ReadonlyMap<number, string> = new Map([
  [866, "ibm866"],
  [874, "windows-874"],
  [932, "shift_jis"],
  [936, "gbk"],
  [949, "euc-kr"],
  [950, "big5"],
  [1200, "utf-16le"],
  [1201, "utf-16be"],
  [10000, "macintosh"],
  [10007, "x-mac-cyrillic"],
  [20866, "koi8-r"],
  [21866, "koi8-u"],
  [54936, "gb18030"],
  [65001, "utf-8"],
]);

/** The name of a code page's encoding, as the platform's decoder knows it where it does, or null for a code page that is
 * not read. */
export function encodingOfCodePage(codePage: number): string | null {
  if (codePage >= 1250 && codePage <= 1258) return `windows-${codePage}`;
  if (codePage >= 28592 && codePage <= 28606) return `iso-8859-${codePage - 28590}`;
  return LABELS.get(codePage) ?? (DOS_PAGES.has(codePage) ? `ibm${codePage}` : null);
}

/** The number Windows gives the code page of DOS, whichever the machine's was. */
export const DOS_UNKNOWN = 1;

/** Whether a code page that is not read writes the characters of ASCII as ASCII does: those of DOS, of the Macintosh,
 * Korean's Johab and ASCII itself. */
const holdsAscii = (codePage: number): boolean =>
  codePage === DOS_UNKNOWN ||
  (codePage >= 437 && codePage <= 869 && codePage !== 500) ||
  (codePage > 10000 && codePage <= 10082) ||
  codePage === 1361 ||
  codePage === 20127;

const NONE = 0xfffd;
/** The bytes made characters at once. */
const AT_ONCE = 4096;

/** A decoder for a code page. A byte that is no character in it, or that cannot be told in one that is not read, is the
 * replacement character, and never a guess; with `fatal` such a text throws, as the platform's decoder does. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export function codePageDecoder(codePage: number, fatal = false): Decoder {
  const encoding = encodingOfCodePage(codePage);
  const upper = DOS_PAGES.get(codePage);
  const made = encoding === null || upper !== undefined ? null : decoder(encoding, fatal);
  if (made !== null) return made;
  const ascii = holdsAscii(codePage);
  const units = Uint16Array.from({ length: 256 }, (_, b) =>
    b < 0x80 ? (ascii ? b : NONE) : (upper?.charCodeAt(b - 0x80) ?? NONE),
  );
  return {
    encoding: encoding ?? `code page ${codePage}`,
    decode(bytes = new Uint8Array(0)) {
      let text = "";
      for (let at = 0; at < bytes.length; at += AT_ONCE)
        text += String.fromCharCode(...Uint16Array.from(bytes.subarray(at, at + AT_ONCE), (b) => units[b] ?? NONE));
      if (fatal && text.includes("\ufffd")) throw new TypeError(`not of ${this.encoding}`);
      return text;
    },
  };
}
