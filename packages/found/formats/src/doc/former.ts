// A Word file from before Word 6, given table by table as Word 6 writes one, so that nothing after this knows more than
// two forms. Such a file is one stream with no compound file around it; its first two bytes say which Word wrote it.
//
// Microsoft published none of these forms. What is read here is what the programs that read them say of them, each
// opened: LibreOffice's import of Word for Windows 1 and 2 (sw/source/filter/ww8/ww8scan.cxx, ww8par2.cxx and
// wwstyles.cxx, and release 4.0's sw/source/filter/ww1/w1struct.hxx), antiword 0.37 (worddos.c, wordwin.c, wordmac.c,
// prop0.c, prop2.c, stylesheet.c, notes.c), libwps 0.4.14 (src/lib/DosWord.cpp, MSWrite.cpp) for Word for DOS, and
// libmwaw 0.3.22 (src/lib/MsWrdParser.cxx, MsWrdText.cxx, MsWrdTextStyles.cxx, MsWrdStruct.cxx, MsWrd1Parser.cxx) for
// Word for the Macintosh. Where two of them differ, the place where it matters says which is followed.

import type { DocumentProperties } from "../../contract.ts";
import type { Fib, TableName } from "./fib.ts";
import type { Streams } from "./streams.ts";

/** One entry of a page of properties: the bytes of the text it is of, and its list of changes in Word 6's form, a
 * paragraph's behind the number of its style; null for what has none of its own. */
export type FormerEntry = { readonly from: number; readonly to: number; readonly value: Uint8Array | null };

/** A header or a footer that stands as a paragraph among the body's, as in Word for DOS: its range, and the place in the
 * body it stands before. */
export type StandingHeader = {
  readonly from: number;
  readonly to: number;
  readonly kind: "header" | "footer";
  readonly anchor: number | null;
};

/** What a file from before Word 6 states, in Word 6's form. */
export type Former = {
  readonly fib: Omit<Fib, "former">;
  readonly tables: ReadonlyMap<TableName, Uint8Array>;
  /** The bytes of a page of properties. */
  readonly page: number;
  entries(page: Uint8Array, of: "runs" | "paragraphs"): readonly FormerEntry[];
  /** The changes a section is given, as they stand at a place in the file behind their length in one byte. */
  section(list: Uint8Array): Uint8Array;
  /** Whether nothing says which header each piece of the headers' text is where their number is not the one stated. */
  readonly unsureHeaders: boolean;
  /** The text of characters whose codes mean something else than Word 6's do, one for one; `special` for those of a run
   * that says it is of marks. */
  shown(text: string, special: boolean): string;
  /** The headers and footers, where they stand among the body's paragraphs. */
  readonly headers: readonly StandingHeader[] | null;
  readonly properties: DocumentProperties | null;
  /** Whether a picture in the text is in a form that is not read. */
  readonly foreignPictures: boolean;
  /** Whether a picture's mark stands for one in any run, with nothing that says where the picture is. */
  readonly barePictures: boolean;
};

/** Which program wrote a file, by its first bytes. */
export type Writer =
  | { readonly of: "dos" }
  | { readonly of: "windows"; readonly version: 1 | 2 }
  | { readonly of: "macintosh"; readonly version: 1 | 3 | 4 | 5 };

const starts = (b: Uint8Array, ...bytes: readonly number[]): boolean => bytes.every((x, i) => b[i] === x);

/** What a file's first bytes say of who wrote it, null where they are no old Word file's. The number after the first two
 * bytes is asked too, since those alone are too few to be sure. */
export function writerOf(b: Uint8Array): Writer | null {
  if (starts(b, 0x31, 0xbe, 0, 0, 0, 0xab)) return { of: "dos" };
  // Word 1 for OS/2 has a number of its own and the same form.
  if ((starts(b, 0x9b, 0xa5) || starts(b, 0x9c, 0xa5)) && b[2] === 33 && b[3] === 0)
    return { of: "windows", version: 1 };
  if (starts(b, 0xdb, 0xa5, 45, 0)) return { of: "windows", version: 2 };
  if (starts(b, 0xfe, 0x32, 0, 0)) return { of: "macintosh", version: 1 };
  if (starts(b, 0xfe, 0x34, 0, 0)) return { of: "macintosh", version: 3 };
  if (starts(b, 0xfe, 0x37, 0, 28)) return { of: "macintosh", version: 4 };
  if (starts(b, 0xfe, 0x37, 0, 35)) return { of: "macintosh", version: 5 };
  return null;
}

/** Whether a file's first bytes are an old Word file's. */
export const opensFormer = (head: Uint8Array): boolean => writerOf(head) !== null;

/** Reads what a file of one of these states. */
export type FormerReader = (streams: Streams, head: Uint8Array) => Promise<Former>;

// ---- what every one of them is given in ----

export const two = (n: number): readonly [number, number] => [n & 0xff, (n >>> 8) & 0xff];
export const four = (n: number): readonly number[] => [...two(n), ...two(n >>> 16)];

export function joined(parts: readonly (Uint8Array | readonly number[])[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

/** A table of places, each with a record: Word 6's plex. */
export function plex(places: readonly number[], records: readonly (Uint8Array | readonly number[])[] = []): Uint8Array {
  const cps = new Uint8Array(4 * places.length);
  const v = new DataView(cps.buffer);
  places.forEach((cp, i) => {
    v.setUint32(4 * i, cp, true);
  });
  return joined([cps, ...records]);
}

/** The changes Word 6 numbers as below that are written here. */
export const TO = {
  style: 2,
  numbered: 13,
  inTable: 24,
  rowEnd: 25,
  deleted: 65,
  inserted: 66,
  pictureAt: 68,
  plain: 83,
  hidden: 92,
  font: 93,
  special: 117,
  headerKinds: 153,
  row: 190,
  mergeAcross: 197,
} as const;

/** A run's hidden mark that turns about what its style says. */
export const TURNED = 0x81;

/** A name of a style that every Word reads as a heading's, by its level. */
export type StyleRead = {
  readonly name: Uint8Array;
  /** The number Word 6 gives a style of its own: 1 to 9 for the headings, 0 for any other. */
  readonly builtIn: number;
  readonly basedOn: number | null;
  readonly paragraph: Uint8Array;
  readonly run: Uint8Array;
};

const NO_STYLE = 0xfff;
const STYLE_BASE = 8;

/** Word 6's table of styles, of these by their numbers. */
export function styleTable(styles: ReadonlyMap<number, StyleRead>): Uint8Array {
  const count = Math.max(-1, ...styles.keys()) + 1;
  const parts: (Uint8Array | readonly number[])[] = [[4, 0, ...two(count), ...two(STYLE_BASE)]];
  for (let n = 0; n < count; n++) {
    const style = styles.get(n);
    if (style === undefined) {
      parts.push([0, 0]);
      continue;
    }
    const { name, builtIn, basedOn, paragraph, run } = style;
    const head = [...two(builtIn), ...two(((basedOn ?? NO_STYLE) << 4) | 1), ...two(2), 0, 0, name.length];
    const even = (list: Uint8Array | readonly number[]): readonly number[] => [
      ...two(list.length),
      ...list,
      ...(list.length % 2 === 0 ? [] : [0]),
    ];
    const lists = [...even(joined([two(n), paragraph])), ...even(run)];
    const own = joined([head, name, [0], (STYLE_BASE + 2 + name.length) % 2 === 0 ? [] : [0], lists]);
    parts.push(two(own.length), own);
  }
  return joined(parts);
}
