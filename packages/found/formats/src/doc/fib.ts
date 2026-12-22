// The head of a Word file: which Word wrote it, where its text's stories begin and end, and where each table is.
//
// Two forms are read. Word 97 and later keep two bytes or one a character and their tables in a stream of their own;
// Word 6 and 95 keep everything in one stream and text in a code page, one byte a character, or two where the head says
// so, as Word 95's East Asian forms do.

import type { TextEncodingRead } from "../../contract.ts";
import { encodingRead, pageOfHead } from "./charset.ts";
import type { Former } from "./former.ts";
import { MAIN_STREAM } from "./names.ts";
import { malformed, stop } from "./stop.ts";

/** The stories of a document, in the order their text stands in the file. */
export const STORIES = [
  "body",
  "footnotes",
  "headers",
  "macros",
  "comments",
  "endnotes",
  "boxes",
  "headerBoxes",
] as const;
export type StoryName = (typeof STORIES)[number];

/** A range of the document's characters, the end excluded. */
export type Range = { readonly from: number; readonly to: number };

// Each table's place in the list of tables of a Word 97 file, and where a Word 6 file states it, null for what that
// form has not or writes otherwise.
const TABLES = {
  styles: [1, 0x60],
  footnoteMarks: [2, 0x68],
  footnoteTexts: [3, 0x70],
  commentMarks: [4, 0x78],
  commentTexts: [5, 0x80],
  sections: [6, 0x88],
  headerTexts: [11, 0xb0],
  runPages: [12, 0xb8],
  paragraphPages: [13, 0xc0],
  fonts: [15, 0xd0],
  bookmarkNames: [21, 0x100],
  bookmarkStarts: [22, 0x108],
  /** The macros of a Word 6 file, which later ones keep in a storage of their own. */
  oldMacros: [26, 0x128],
  settings: [31, 0x150],
  associations: [32, 0x158],
  pieces: [33, 0x160],
  commentAuthors: [36, 0x178],
  shapes: [40, null],
  headerShapes: [41, null],
  endnoteMarks: [46, 0x1d2],
  endnoteTexts: [47, 0x1da],
  drawings: [50, null],
  authors: [51, 0x1fa],
  boxTexts: [56, null],
  headerBoxTexts: [58, null],
  lists: [73, null],
  listUses: [74, null],
  commentDates: [112, null],
} as const satisfies Record<string, readonly [number, number | null]>;
export type TableName = keyof typeof TABLES;

/** The head of a Word file. */
export type Fib = {
  /** Written by Word 6 or 95. */
  readonly old: boolean;
  readonly template: boolean;
  readonly encrypted: boolean;
  /** Whether the file carries a second document, of the texts a template keeps to insert. */
  readonly glossary: boolean;
  /** The code page of a Word 6 file's text, and of the names and texts its tables hold. */
  readonly codePage: number;
  readonly tablesPage: number;
  /** How that text is decoded; null for a later file, which states it of each piece. */
  readonly encoding: TextEncodingRead | null;
  /** Whether a Word 6 file keeps each character of its text in two bytes. */
  readonly extended: boolean;
  /** The stream its tables are in. */
  readonly tables: string;
  readonly stories: { readonly [S in StoryName]: Range };
  /** Where the text begins in a file with no table of its pieces. */
  readonly textAt: number;
  /** Where a table is in its stream; a length of 0 for one the file has not. */
  readonly at: (name: TableName) => { readonly offset: number; readonly length: number };
  /** In a Word 6 file, the first page of the properties of its runs and of its paragraphs, and how many follow it. */
  readonly pages: { readonly runs: PageRun; readonly paragraphs: PageRun } | null;
  /** What a file from before Word 6 states, in Word 6's form; null for one of Word 6 or later. */
  readonly former: Former | null;
};
export type PageRun = { readonly first: number; readonly count: number };

/** The bytes of the main stream that hold the longest head read. */
export const FIB_BYTES = 0x9a + 8 * 183;

/** What a file that is no Word file this reader knows is: Word before 6, or none. */
export type NotRead = "older";

const OLDEST = 101;
const FIRST_NEW = 106;

/** Reads the head from the main stream's first bytes. */
export function fibOf(head: Uint8Array): Fib | NotRead {
  const v = new DataView(head.buffer, head.byteOffset, head.byteLength);
  if (head.length < 0x54) stop(malformed(MAIN_STREAM));
  const version = v.getUint16(2, true);
  if (version < OLDEST) return "older";
  const old = version < FIRST_NEW;
  const flags = v.getUint16(0x0a, true);

  let counts = 0x34;
  let list = 0;
  let listed = 0;
  if (!old) {
    // Both runs of numbers before the list of tables state their own length.
    counts = 0x24 + 2 * v.getUint16(0x20, true);
    if (counts + 32 > head.length) stop(malformed(MAIN_STREAM));
    list = counts + 4 * v.getUint16(counts - 2, true) + 2;
    if (list > head.length) stop(malformed(MAIN_STREAM));
    listed = v.getUint16(list - 2, true);
    counts += 12;
  }
  let from = 0;
  const stories = Object.fromEntries(
    STORIES.map((name, i) => {
      const length = v.getUint32(counts + 4 * i, true);
      const range: Range = { from, to: from + length };
      from = range.to;
      return [name, range];
    }),
  ) as { readonly [S in StoryName]: Range };

  const at: Fib["at"] = (name) => {
    const [index, former] = TABLES[name];
    const place = old ? former : index < listed ? list + 8 * index : null;
    if (place === null || place + 8 > head.length) return { offset: 0, length: 0 };
    return { offset: v.getUint32(place, true), length: v.getUint32(place + 4, true) };
  };
  const page = (n: number): PageRun => ({
    first: v.getUint16(0x18a + n, true),
    count: v.getUint16(0x18e + n, true),
  });
  const [language, charset] = [v.getUint16(6, true), v.getUint16(0x14, true)];
  const codePage = old ? pageOfHead(charset, language) : 1252;
  return {
    old,
    template: (flags & 1) !== 0,
    encrypted: (flags & 0x100) !== 0,
    glossary: (flags & 1) !== 0 && v.getUint16(8, true) !== 0,
    codePage,
    tablesPage: old ? pageOfHead(v.getUint16(0x16, true), language) : 1252,
    encoding: old ? encodingRead(charset, codePage) : null,
    extended: old && (flags & 0x1000) !== 0,
    tables: old ? MAIN_STREAM : (flags & 0x200) !== 0 ? "1Table" : "0Table",
    stories,
    textAt: v.getUint32(0x18, true),
    at,
    pages: old && head.length >= 0x192 ? { runs: page(0), paragraphs: page(2) } : null,
    former: null,
  };
}

/** The index of the last of `sorted` that is not after `value`, -1 for none. */
export function lastAtOrBefore(sorted: ArrayLike<number>, value: number): number {
  let [low, high] = [0, sorted.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if ((sorted[middle] ?? 0) <= value) low = middle + 1;
    else high = middle;
  }
  return low - 1;
}
