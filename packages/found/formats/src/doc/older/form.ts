// What a Word file from before Word 6 answers the reader of the later ones. Each family of them has a form of its own;
// its module finds there what the reader asks of a file and gives it as Word 6 writes it, so one reader makes the
// paragraphs, tables, notes and headings of them all. The text itself is not given: the reader takes it from the file,
// where each byte is one place of the document, and the pages of properties are asked for as the text comes to them.

import type { DocumentProperties, TextEncodingRead, Unread } from "../../../contract.ts";
import type { Range, StoryName, TableName } from "../fib.ts";
import type { Streams } from "../streams.ts";

/** One entry of a page of properties: the bytes of text it is of, by their places in the file, and what it says. */
export type Entry<T> = { readonly from: number; readonly to: number; readonly value: T };

/** The pages of properties of runs or of paragraphs: each by the place in the file where the text it is of begins, in the
 * order of those places, and by a number that is the family's own; and the entries of one, in order, each with its list
 * of changes (`list` of `sprm.ts`), null for a page that is damaged. A paragraph's list names its style too. */
export type Pages = {
  readonly pages: readonly { readonly from: number; readonly page: number }[];
  read(page: number): Promise<readonly Entry<Uint8Array | null>[] | null>;
};

/** The tables a family may give, each in Word 6's form, made by the functions below. */
export type OlderTable = Extract<
  TableName,
  | "styles"
  | "footnoteMarks"
  | "footnoteTexts"
  | "endnoteMarks"
  | "endnoteTexts"
  | "commentMarks"
  | "commentTexts"
  | "commentAuthors"
  | "sections"
  | "headerTexts"
  | "bookmarkNames"
  | "bookmarkStarts"
  | "associations"
  | "authors"
>;

/** Which headers and footers there are, for a file that keeps their texts as Word 6 does: a bit each, from the lowest,
 * for the lines and words before notes (`separators`: footnotes' separator, its continuation and the notice of one, then
 * endnotes'), and for a section's even header, header, even footer, footer, first header and first footer. */
export type HeaderKinds = { readonly separators: number; ofSection(section: number): Promise<number> };

/** A header or footer by its range in the document, for a file that names them otherwise. */
export type Header = Range & {
  readonly kind: "header" | "footer";
  readonly name: string;
  readonly anchor: number | null;
};

/** What stands at a picture's place in the file: a metafile's bytes, a picture that is not read, or the name of one that
 * is in another file; null where it is damaged. */
export type PictureTold = { readonly at: number; readonly length: number } | "unread" | "elsewhere" | null;

/** What is known of the run some bytes are of: whether its characters are marks, and the number of its font, its own or
 * its styles', null where none names one. */
export type RunTold = { readonly special: boolean; readonly font: number | null };

/** A file from before Word 6. */
export type Older = {
  readonly template: boolean;
  /** Whether it holds macros, and a second document of the texts a template keeps to insert. */
  readonly macros: boolean;
  readonly glossary: boolean;
  /** The code page of its text and of the texts in its tables, and what is said of it. */
  readonly codePage: number;
  readonly encoding: TextEncodingRead;
  /** Bytes of a run as characters, one unit of UTF-16 for each byte, `NO_CHARACTER` for one that shows nothing; null
   * where the code page tells them. Where more of the run follows (`last` false), it may leave a byte that begins a
   * character of two at the end, which is given again with the next. */
  readonly decode: ((bytes: Uint8Array, run: RunTold, last: boolean) => string) | null;
  /** The characters of each of its texts; none for one it has not. */
  readonly lengths: { readonly [S in StoryName]?: number };
  /** Where the characters of all of them stand in the file, in the order of `STORIES`, each piece with the changes it
   * makes to its runs and paragraphs (`list`). */
  readonly pieces: readonly { readonly length: number; readonly at: number; readonly changes: Uint8Array | null }[];
  readonly runs: Pages;
  readonly paragraphs: Pages;
  /** The character set of its fonts by their numbers, as Windows numbers them, `SYMBOLS` for one whose characters stand
   * for no text. One not here says nothing. */
  readonly fonts: ReadonlyMap<number, number>;
  readonly tables: { readonly [T in OlderTable]?: Uint8Array };
  readonly headers: HeaderKinds | readonly Header[];
  /** What is at a place that a run's `pictureAt` gives; null for a file that writes its pictures as Word 6 does. */
  readonly picture: ((at: number) => Promise<PictureTold>) | null;
  readonly properties: DocumentProperties | null;
  /** What of the whole file is not read, said with its units and its structure; and what of its text cannot be told, said
   * with its units alone. */
  readonly unread: readonly Unread[];
  readonly untold: readonly Unread[];
};

/** A family of such files: whether a file begins as one, and what one answers, null where its head has the number of no
 * version known. */
export type Family = {
  begins(head: Uint8Array): boolean;
  open(head: Uint8Array, streams: Streams): Promise<Older | null>;
};

// ---- the tables, written as Word 6 writes them ----

const u16 = (...all: number[]): number[] => all.flatMap((n) => [n & 0xff, (n >>> 8) & 0xff]);

/** Places in the text, each with a record of `size` bytes but the last, which ends the one before it. */
export function places(cps: readonly number[], size = 0, records: readonly Uint8Array[] = []): Uint8Array {
  const count = Math.max(0, cps.length - 1);
  const out = new Uint8Array(4 * cps.length + size * count);
  const v = new DataView(out.buffer);
  for (const [i, cp] of cps.entries()) v.setUint32(4 * i, cp, true);
  for (let i = 0; i < count; i++)
    out.set((records[i] ?? out.subarray(0, 0)).subarray(0, size), 4 * cps.length + size * i);
  return out;
}

/** The record of a comment's mark, by the initials it shows, in the code page. */
export const COMMENT_BYTES = 20;
export function comment(initials: Uint8Array): Uint8Array {
  const short = initials.subarray(0, 9);
  const out = new Uint8Array(COMMENT_BYTES);
  out[0] = short.length;
  out.set(short, 1);
  // Who wrote it is a place in a list of names: none.
  out.set([0xff, 0xff], 10);
  return out;
}

/** Texts in the code page, as a table lists them; `extra` bytes follow each in the list of `authors`, which are 2. */
export function texts(all: readonly Uint8Array[], extra = 0): Uint8Array {
  const body = all.flatMap((text) => {
    const short = text.subarray(0, 0xff);
    return [short.length, ...short, ...new Uint8Array(extra)];
  });
  return Uint8Array.from([...u16(body.length + 2), ...body]);
}

/** The number Word gives its own styles: 1 to 9 for the headings, and this for the title. */
export const TITLE = 62;
const OWN = 0xffe;
const NO_BASE = 0xfff;

/** A paragraph's style: its name in the code page, its number where it is one of Word's own, the style it is based on by
 * its place in the table, and what it says of its paragraphs and of their runs (`list`). */
export type StyleMade = {
  readonly name: Uint8Array;
  readonly builtIn: number | null;
  readonly basedOn: number | null;
  readonly paragraph: Uint8Array;
  readonly run: Uint8Array;
};

/** The style sheet; a style is named by its place in it, null for a place with none. */
export function styles(all: readonly (StyleMade | null)[]): Uint8Array {
  const even = (b: number[]): number[] => (b.length % 2 === 0 ? b : [...b, 0]);
  const fixed = 8;
  const entries = all.map((style): number[] => {
    if (style === null) return u16(0);
    const { name, builtIn, basedOn, paragraph, run } = style;
    const short = name.subarray(0, 0xff);
    const head = [...u16(builtIn ?? OWN, 1 | ((basedOn ?? NO_BASE) << 4), 2, 0), short.length, ...short, 0];
    const lists = [[0, 0, ...paragraph], [...run]];
    const body = lists.reduce((b, one) => even([...b, ...u16(one.length), ...one]), even(head));
    return [...u16(body.length), ...body];
  });
  return Uint8Array.from([...u16(4, all.length, fixed), ...entries.flat()]);
}

/** The value of a row's definition, `["row", row(...)]`: the edges of its cells from the left, one more than the cells,
 * and which cells are merged with those beside them, 1 for the first of a set, 2 for the others, 0 for none. */
export const row = (edges: readonly number[], across: readonly number[] = []): readonly number[] => [
  edges.length - 1,
  ...u16(...edges),
  ...edges.slice(1).flatMap((_, i) => [...u16(across[i] ?? 0), 0, 0, 0, 0, 0, 0, 0, 0]),
];
