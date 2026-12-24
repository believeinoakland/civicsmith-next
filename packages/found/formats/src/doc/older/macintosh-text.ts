// The characters of Word for the Macintosh: its marks, and the code page of a font, by the font's number or its name.

import { codePageDecoder } from "../../ole/text.ts";
import { NO_CHARACTER, narrow, SYMBOLS } from "../charset.ts";
import type { Older } from "./form.ts";

/** The code page of the Macintosh in the West. No file states it. */
export const ROMAN = 10000;
/** ASCII, for what is written in a script of no number known. */
const ASCII = 20127;

// What Word prints for the number of the page, a date, a time, their parts and a note's own number is in no file, so
// those show nothing, and neither does a hyphen that a line may be divided at. A code no description has is U+FFFD.
const NOTHING = [2, 3, 4, 5, 0x10, 0x13, 0x15, 0x16, 0x17, 0x18, 0x19, 0x1a, 0x1b, 0x1d, 0x1f];
const SHOWN: readonly (readonly [number, string])[] = [
  ...[1, 7, 9, 0x0b, 0x0c, 0x0d, 0x1e].map((code) => [code, String.fromCharCode(code)] as const),
  // The backslash that begins a formula's command, the sign of the command key and Apple's own.
  [6, "\\"],
  [0x11, "\u2318"],
  [0x14, "\uf8ff"],
];
const marks = (shown: Iterable<readonly [number, string]>, nothing: readonly number[]): readonly string[] => {
  const told = new Map([...shown, ...nothing.map((code) => [code, NO_CHARACTER] as const)]);
  return Array.from({ length: 0x20 }, (_, code) => told.get(code) ?? "\ufffd");
};
export const MARKS = marks(SHOWN, NOTHING);
/** Those told of the first Word. */
export const MARKS_OF_FIRST = marks(
  SHOWN.filter(([code]) => [1, 9, 0x0c, 0x0d].includes(code)),
  [5],
);

/** How a file's characters are decoded: by the marks its Word has and the code page of the run's font. */
export function decoding(marks: readonly string[], pageOf: (font: number) => number): NonNullable<Older["decode"]> {
  const ways = new Map<number, ReturnType<typeof narrow>>();
  return (bytes, { special, font }, last) => {
    const page = font === null ? ROMAN : pageOf(font);
    const way = ways.get(page) ?? narrow(page);
    ways.set(page, way);
    // Text with no properties has no place for a picture either.
    return way(bytes, last).replace(/[\0-\x1f]/g, (c) =>
      c === "\x01" && !special ? "\ufffd" : (marks[c.charCodeAt(0)] ?? c),
    );
  };
}

/** Zapf Dingbats, Symbol and Wingdings. */
const SYMBOL_FONTS = [13, 23, 2011];
const SYMBOL_NAMES = /^(symbol|(itc )?zapf ?dingbats|(monotype )?sorts|monotype sorts|wingdings( [23])?|webdings)$/i;
/** From here on each script has 512 numbers, Japanese the first. */
const SCRIPTS = 16384;
const OF_SCRIPT = 512;
const LAST_SCRIPT = 32;
const PAGES: ReadonlyMap<number, number> = new Map([
  [1, 932],
  [2, 950],
  [3, 949],
  [25, 936],
]);

/** The code page of a font by its number, as Apple gave them out; no more than Japanese is borne out by a description of
 * Word's. Windows numbers a script's page of the Macintosh from 10000. */
function pageOfNumber(font: number): number {
  if (font < SCRIPTS) return ROMAN;
  const script = Math.floor((font - SCRIPTS) / OF_SCRIPT) + 1;
  return PAGES.get(script) ?? (script <= LAST_SCRIPT ? ROMAN + script : ASCII);
}

/** The code page a font's name tells, or null. */
function pageOfName(name: string): number | null {
  if (/ CE$/.test(name)) return 10029;
  if (/ (CY|CYR)$/.test(name)) return 10007;
  if (/ TC$/.test(name)) return 10081;
  return /^(osaka|heisei|hiragino|ryumin|gothicbbb)/i.test(name) ? 932 : null;
}

/** The fonts whose characters are symbols, for the reader, and the code page of any font, by the names Word 5 gives them
 * and else by their numbers. */
export function fontsOf(names: ReadonlyMap<number, string>): {
  readonly symbols: ReadonlyMap<number, number>;
  readonly pageOf: (font: number) => number;
} {
  const numbers = SYMBOL_FONTS.filter((font) => !names.has(font));
  const named = [...names].filter(([, name]) => SYMBOL_NAMES.test(name)).map(([font]) => font);
  const pages = new Map([...names].map(([font, name]) => [font, pageOfName(name)]));
  return {
    symbols: new Map([...numbers, ...named].map((font) => [font, SYMBOLS])),
    pageOf: (font) => pages.get(font) ?? pageOfNumber(font),
  };
}

/** The names in Word 5's list of fonts by their numbers; `lost` is told where it is cut short. */
export function namesOfFonts(b: Uint8Array | null, lost: () => void): ReadonlyMap<number, string> {
  const names = new Map<number, string>();
  if (b === null) return names;
  const decoder = codePageDecoder(ROMAN);
  const count = ((b[0] ?? 0) << 8) | (b[1] ?? 0);
  for (let n = 0, at = 2; n < count; n++) {
    const end = at + 5 + (b[at + 4] ?? 0);
    if (end > b.length) {
      lost();
      break;
    }
    names.set(((b[at + 2] ?? 0) << 8) | (b[at + 3] ?? 0), decoder.decode(b.subarray(at + 5, end)));
    at = end;
  }
  return names;
}
