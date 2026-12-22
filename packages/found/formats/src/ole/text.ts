// The code pages text in a legacy office file is written in, by their Windows numbers.

import { type Decoder, decoder } from "../platform.ts";
import { DOS_PAGES } from "./dos-pages.ts";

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

/** The name of a code page's encoding, or null for one that is not decoded. */
export function encodingOfCodePage(codePage: number): string | null {
  if (codePage >= 1250 && codePage <= 1258) return `windows-${codePage}`;
  if (codePage >= 28592 && codePage <= 28606) return `iso-8859-${codePage - 28590}`;
  return LABELS.get(codePage) ?? (DOS_PAGES.has(codePage) ? `ibm${codePage}` : null);
}

/** The number Windows gives the code page of DOS that a machine is set to, whichever that is. */
export const MACHINE_PAGE = 1;

/** Whether a code page that is not decoded writes the characters of ASCII as ASCII does: those of DOS, of the
 * Macintosh, Korean's Johab and ASCII itself. */
const holdsAscii = (codePage: number): boolean =>
  (codePage >= 437 && codePage <= 869 && codePage !== 500) ||
  (codePage > 10000 && codePage <= 10082) ||
  codePage === MACHINE_PAGE ||
  codePage === 1361 ||
  codePage === 20127;

/** A decoder for a code page. In one that is not decoded, a character that cannot be told is the replacement character,
 * and never a guess. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export function codePageDecoder(codePage: number): Decoder {
  const upper = DOS_PAGES.get(codePage);
  if (upper !== undefined)
    return {
      encoding: `ibm${codePage}`,
      decode: (bytes = new Uint8Array(0)) => {
        const text = latin1.decode(bytes);
        // A platform reads the bytes from 0x80 to 0x9f as the characters of windows-1252, so they are asked by the byte.
        return text.replace(/[^\0-\x7f]/g, (_, at: number) => upper.charAt((bytes[at] ?? 0) - 0x80));
      },
    };
  const known = encodingOfCodePage(codePage);
  const made = known === null ? null : decoder(known);
  if (made !== null) return made;
  const ascii = holdsAscii(codePage);
  return {
    encoding: `code page ${codePage}`,
    decode: (bytes = new Uint8Array(0)) =>
      // Its bytes are first made ones that are no UTF-8, each of which is then one replacement character.
      utf8.decode(bytes.map((b) => (ascii && b < 0x80 ? b : 0xff))),
  };
}
const utf8 = decoder("utf-8") as Decoder;
const latin1 = decoder("windows-1252") as Decoder;
