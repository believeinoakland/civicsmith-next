// Word for Windows 1 and 2, and Word for the Macintosh 3, 4 and 5. All keep Word 6's tables of places and pages of
// properties, with smaller numbers; the Macintosh's write their bytes the other way round, and their flags from the
// other end. What each part of a form rests on is in `former.ts`.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentProperties } from "../../contract.ts";
import { unread } from "../units.ts";
import { encodingRead } from "./charset.ts";
import { type Fib, fibOf, type PageRun, type Range, STORIES, type StoryName, type TableName } from "./fib.ts";
import {
  type FormerEntry,
  type FormerReader,
  four,
  joined,
  plex,
  type StyleRead,
  styleTable,
  TO,
  TURNED,
  two,
} from "./former.ts";
import { textsOf, timeOf } from "./lists.ts";
import { MAIN_STREAM } from "./names.ts";
import { malformed, stop } from "./stop.ts";
import type { Streams } from "./streams.ts";

// ---- numbers, in either order ----

/** The numbers of a file: a personal computer's or a Macintosh's. */
class Numbers {
  readonly big: boolean;
  constructor(big: boolean) {
    this.big = big;
  }
  short(b: Uint8Array, at: number): number {
    const [first, second] = [b[at] ?? 0, b[at + 1] ?? 0];
    return this.big ? (first << 8) | second : first | (second << 8);
  }
  long(b: Uint8Array, at: number): number {
    const [first, second] = [this.short(b, at), this.short(b, at + 2)];
    return this.big ? first * 0x10000 + second : first + second * 0x10000;
  }
  /** Flags as a personal computer has them, from the lowest bit. */
  flags(b: Uint8Array, at: number, bytes: 1 | 2): number {
    let flags = 0;
    for (let i = 0; i < 8 * bytes; i++) {
      const byte = b[at + (i >> 3)] ?? 0;
      if ((byte & (this.big ? 0x80 >> (i & 7) : 1 << (i & 7))) !== 0) flags |= 1 << i;
    }
    return flags;
  }
}

// ---- lists of changes ----

/** How many bytes the value of each change takes, by its number; `n` for one that states its own length in a byte, `N`
 * in two. The numbers are those of Word for Windows 2, and the older ones' and the Macintosh's are among them. */
const LENGTHS: ReadonlyMap<number, number | "n" | "N"> = new Map<number, number | "n" | "N">([
  ...[0, 52, 58].map((c): [number, 0] => [c, 0]),
  ...[
    ...[2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 24, 25, 29, 37, 44, 50, 51, 53, 54, 55],
    ...[60, 61, 62, 63, 64, 65, 66, 67, 69, 73, 74, 75, 76, 77, 80, 81, 84, 85, 86, 87, 94],
    ...[112, 114, 117, 118, 121, 122, 125, 126, 127, 128, 133, 134, 137, 138, 149],
  ].map((c): [number, 1] => [c, 1]),
  ...[
    ...[16, 17, 18, 19, 20, 21, 22, 26, 27, 28, 30, 31, 32, 33, 34, 35, 36, 38, 39, 40, 41, 42, 43, 45, 46, 47, 48, 49],
    ...[68, 71, 72, 82, 83, 96, 97, 98, 99, 115, 116, 119, 120, 123, 124, 129, 130, 131, 132, 135, 136],
    ...[139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 153, 159, 161, 162],
  ].map((c): [number, 2] => [c, 2]),
  [70, 3],
  ...[158, 160, 164].map((c): [number, 4] => [c, 4]),
  ...[157, 163].map((c): [number, 5] => [c, 5]),
  ...[3, 15, 23, 57, 78, 95, 155].map((c): [number, "n"] => [c, "n"]),
  ...[152, 154].map((c): [number, "N"] => [c, "N"]),
]);
const TAB_STOPS = 23;

/** The numbers Word 6 gives the changes read. */
const NUMBERED: ReadonlyMap<number, number> = new Map([
  [2, TO.style],
  [13, TO.numbered],
  [24, TO.inTable],
  [25, TO.rowEnd],
  [53, TO.deleted],
  [54, TO.inserted],
  [58, TO.plain],
  [67, TO.hidden],
  [68, TO.font],
  [128, TO.headerKinds],
  [152, TO.row],
  [154, TO.row],
  [161, TO.mergeAcross],
]);

/** A list of changes in Word 6's form, those of them that are read. One that runs past its list, or that is none known,
 * ends it. */
function changed(list: Uint8Array, numbers: Numbers): Uint8Array {
  const parts: (Uint8Array | readonly number[])[] = [];
  for (let at = 0; at < list.length; ) {
    const code = list[at] ?? 0;
    const length = LENGTHS.get(code);
    if (length === undefined) break;
    at += 1;
    let size: number;
    if (length === "n") {
      size = 1 + (list[at] ?? 0);
      if (code === TAB_STOPS && size === 256) {
        const removed = list[at + 1] ?? 0;
        size = 3 + 4 * removed + 3 * (list[at + 2 + 4 * removed] ?? 0);
      }
    }
    // The length of a row counts one byte more than follows it.
    else size = length === "N" ? 1 + Math.max(1, numbers.short(list, at)) : length;
    if (at + size > list.length) break;
    const to = NUMBERED.get(code);
    if (to === TO.style) parts.push([to, list[at] ?? 0, 0]);
    else if (to === TO.font) parts.push([to, ...two(numbers.short(list, at))]);
    else if (to === TO.row) parts.push([to], rowIn(list.subarray(at, at + size), numbers));
    else if (to !== undefined) parts.push([to], list.subarray(at, at + size));
    at += size;
  }
  return joined(parts);
}

/** A row's definition: its length, its cells' number, their edges, and ten bytes of each, the first two its flags. */
function rowIn(b: Uint8Array, numbers: Numbers): Uint8Array {
  const out = b.slice();
  out.set(two(numbers.short(b, 0)));
  const cells = b[2] ?? 0;
  const edges = 3 + 2 * (cells + 1);
  for (let at = 3; at + 2 <= Math.min(edges, b.length); at += 2) out.set(two(numbers.short(b, at)), at);
  for (let at = edges; at + 2 <= b.length; at += 10) out.set(two(numbers.flags(b, at, 2)), at);
  return out;
}

/** What the look of a run changes of its style's, which these write as a record of the look and no list: a flag for each
 * word that is turned about, then the font, the size and more, and last where its picture is. */
function lookIn(b: Uint8Array, numbers: Numbers, windows2: boolean): Uint8Array {
  const parts: (readonly number[])[] = [];
  const flags = numbers.flags(b, 0, 2);
  const is = (bit: number): boolean => ((flags >>> bit) & 1) !== 0;
  if (is(7)) parts.push([TO.hidden, TURNED]);
  if (windows2) {
    // LibreOffice takes the third flag for a deletion and antiword the fourth; Word 6, whose record of a look is
    // published, has the third.
    if (is(2)) parts.push([TO.deleted, 1]);
    if (is(8)) parts.push([TO.inserted, 1]);
  }
  if (is(9) && !numbers.big) parts.push([TO.special, 1]);
  const named = !numbers.big && (windows2 ? ((b[2] ?? 0) & 2) !== 0 : is(11));
  const fontAt = windows2 ? 4 : 2;
  if (named && b.length >= fontAt + 2) parts.push([TO.font, ...two(numbers.short(b, fontAt))]);
  // Word 2's record is longer where it is of a Word for languages written from the right.
  const pictureAt = !windows2 ? 8 : b.length > 18 ? 20 : 14;
  if (b.length > pictureAt) {
    const whole = new Uint8Array(4);
    whole.set(b.subarray(pictureAt, pictureAt + 4));
    const picture = numbers.long(whole, 0);
    // On the Macintosh what stands there may be another number of the look's, told by its first byte or its length.
    if (picture !== 0 && !(numbers.big && (b.length < 11 || whole[0] !== 0)))
      parts.push([TO.pictureAt, 4, ...four(picture)]);
  }
  return joined(parts);
}

/** The kinds of table read, and where each file states it: the places of the tables' offsets and lengths, which follow
 * one another from a place of each form's own. */
type Places = { readonly from: number; readonly tables: { readonly [T in TableName]?: number } };
const COMMON = { styles: 1, footnoteMarks: 2, footnoteTexts: 3 } as const;
const WINDOWS = {
  ...COMMON,
  commentMarks: 4,
  commentTexts: 5,
  sections: 6,
  headerTexts: 11,
  runPages: 12,
  paragraphPages: 13,
  fonts: 15,
  bookmarkNames: 21,
  bookmarkStarts: 22,
  oldMacros: 25,
} as const;
const MACINTOSH = { ...COMMON, sections: 4, headerTexts: 8, runPages: 9, paragraphPages: 10 } as const;
const PLACES: { readonly [F in Form]: Places } = {
  windows1: { from: 0x58, tables: { ...WINDOWS, settings: 29, associations: 30, pieces: 31, commentAuthors: 34 } },
  windows2: { from: 0x58, tables: { ...WINDOWS, settings: 31, associations: 32, pieces: 33, commentAuthors: 36 } },
  macintosh3: { from: 0x1e, tables: { ...MACINTOSH, pieces: 14 } },
  macintosh4: { from: 0x40, tables: { ...MACINTOSH, pieces: 18 } },
};
type Form = "windows1" | "windows2" | "macintosh3" | "macintosh4";

const NO_STYLE = 222;
/** The number a style of a heading has, less its level. */
const HEADINGS = 255;

/** The styles: the number of those Word names itself; then for each style its name, its runs' look and its paragraphs'
 * changes, each behind a length that is 255 for a style there is not; then the style after it and the one it is based
 * on. The styles Word names have the highest numbers. */
function stylesIn(b: Uint8Array, numbers: Numbers, form: Form): Uint8Array | null {
  const own = numbers.short(b, 0);
  const lists: Uint8Array[][] = [];
  let at = 2;
  for (let k = 0; k < 3; k++) {
    const end = at + numbers.short(b, at);
    if (end < at + 2 || end > b.length) return null;
    const list: Uint8Array[] = [];
    for (let i = at + 2; i < end; ) {
      const length = b[i] ?? 0;
      const size = length === 0xff ? 0 : length;
      if (i + 1 + size > end) return null;
      list.push(b.subarray(i + 1, i + 1 + size));
      i += 1 + size;
    }
    lists.push(list);
    at = end;
  }
  const [names = [], looks = [], paragraphs = []] = lists;
  const count = numbers.short(b, at);
  const styles = new Map<number, StyleRead>();
  // Before its changes a paragraph's list has its style's number and what Word knew of its lines.
  const before = form === "macintosh3" ? 3 : 7;
  for (let n = 0; n < Math.min(count, names.length, 256); n++) {
    const style = (n - own) & 0xff;
    const base = b[at + 2 + 2 * n + 1] ?? NO_STYLE;
    const level = HEADINGS - style;
    styles.set(style, {
      name: names[n] ?? new Uint8Array(0),
      builtIn: level >= 1 && level <= 9 ? level : 0,
      basedOn: base === NO_STYLE || base === style ? null : base,
      paragraph: changed((paragraphs[n] ?? new Uint8Array(0)).subarray(before), numbers),
      run: lookIn(looks[n] ?? new Uint8Array(0), numbers, form === "windows2"),
    });
  }
  return styleTable(styles);
}

/** The pieces of a file saved in haste: lists of changes, then the pieces, each with where it is and its own change. */
function piecesIn(b: Uint8Array, numbers: Numbers): Uint8Array | null {
  const parts: (Uint8Array | readonly number[])[] = [];
  let at = 0;
  for (; b[at] === 1; at += 3 + numbers.short(b, at + 1)) {
    const list = changed(b.subarray(at + 3, at + 3 + numbers.short(b, at + 1)), numbers);
    parts.push([1, ...two(list.length)], list);
  }
  const size = numbers.short(b, at + 1);
  const count = Math.floor((size - 4) / 12);
  if (b[at] !== 2 || count < 1 || at + 3 + size > b.length) return null;
  const from = at + 3;
  const places = Array.from({ length: count + 1 }, (_, i) => numbers.long(b, from + 4 * i));
  const pieces = Array.from({ length: count }, (_, i) => {
    const piece = from + 4 * (count + 1) + 8 * i;
    return [0, 0, ...four(numbers.long(b, piece + 2)), ...changeOf(b, piece + 6, numbers)];
  });
  const table = plex(places, pieces);
  return joined([...parts, [2, ...four(table.length)], table]);
}

/** A piece's own change: the number of a list, or one change and its value in a byte. */
function changeOf(b: Uint8Array, at: number, numbers: Numbers): readonly number[] {
  const [first = 0, second = 0] = b.subarray(at, at + 2);
  const listed = numbers.big ? (first & 0x80) !== 0 : (first & 1) !== 0;
  if (listed) return two(((numbers.big ? ((first & 0x7f) << 8) | second : (first | (second << 8)) >>> 1) << 1) | 1);
  const to = NUMBERED.get(numbers.big ? first : first >>> 1);
  return to === undefined || to > 0x7f ? [0, 0] : [to << 1, second];
}

/** The pages of properties: the places each entry begins at, then a byte for each that says where its list is. */
function entriesIn(page: Uint8Array, of: "runs" | "paragraphs", numbers: Numbers, form: Form): readonly FormerEntry[] {
  const small = form === "macintosh3";
  const count = page.at(-1) ?? 0;
  if (5 * count + 4 > page.length - 1) return [];
  return Array.from({ length: count }, (_, i): FormerEntry => {
    const [from, to] = [numbers.long(page, 4 * i), numbers.long(page, 4 * i + 4)];
    const at = (page[4 * (count + 1) + i] ?? 0) * (small ? 1 : 2);
    if (at === 0) return { from, to, value: null };
    if (of === "runs") {
      const look = page.subarray(at + 1, Math.min(page.length - 1, at + 1 + (page[at] ?? 0)));
      return { from, to, value: lookIn(look, numbers, form === "windows2") };
    }
    // The length is in bytes after it; or, but on the small pages, in pairs of bytes with itself among them.
    const length = small ? (page[at] ?? 0) + 1 : 2 * (page[at] ?? 0);
    const list = page.subarray(at + 1, Math.min(page.length - 1, at + length));
    return { from, to, value: joined([[list[0] ?? 0, 0], changed(list.subarray(small ? 3 : 7), numbers)]) };
  });
}

/** A Macintosh's marks in the text: the pictures, the places of notes and the ends are Word 6's; a page's number, a date
 * and a time stand for what they show as they are printed, which is in no file. */
const MARKS: ReadonlyMap<number, string> = new Map([
  ...[2, 3, 4, 5, 8, 0x10, 0x12, 0x13, 0x15, 0x16, 0x17, 0x18, 0x19, 0x1a, 0x1b, 0x1c, 0x1d].map(
    (c): [number, string] => [c, "\0"],
  ),
  [0x06, "\\"],
  [0x11, "\u2318"],
  [0x14, "\uf8ff"],
]);
const MARKED = /[\u0002-\u0006\u0008\u0010-\u001d]/g;
const shownOnMacintosh = (text: string): string =>
  text.replace(MARKED, (mark) => MARKS.get(mark.charCodeAt(0)) ?? mark);

const MACINTOSH_ROMAN = 10000;

/** Reads what a file of one of these states. */
export const readFormerWord =
  (form: Form): FormerReader =>
  async (streams, head) => {
    const numbers = new Numbers(form.startsWith("macintosh"));
    const { from, tables } = PLACES[form];
    const at: Fib["at"] = (name) => {
      const n = tables[name];
      return n === undefined
        ? { offset: 0, length: 0 }
        : { offset: numbers.long(head, from + 6 * n), length: numbers.short(head, from + 6 * n + 4) };
    };
    const fib = numbers.big ? macintosh(head, numbers, form, at) : windows(head, form, at);
    // One under a password states that at its head, and the rest of it says nothing.
    const given = fib.encrypted ? {} : await tablesIn(streams, fib, head, numbers, form);
    const texts = given.associations === undefined ? [] : textsOf(given.associations, fib);
    return {
      fib: { ...fib, at: (name) => ({ offset: at(name).offset, length: (given[name] ?? NONE).length }) },
      tables: new Map(Object.entries(given) as [TableName, Uint8Array][]),
      page: form === "macintosh3" ? 128 : 512,
      entries: (page, of) => entriesIn(page, of, numbers, form),
      section: (list) => changed(list, numbers),
      unsureHeaders: numbers.big,
      shown: numbers.big ? shownOnMacintosh : (text) => text,
      headers: null,
      properties: numbers.big ? null : propertiesOf(texts, await streams.table(fib, "settings")),
      foreignPictures: numbers.big,
      barePictures: false,
    };
  };

const NONE = new Uint8Array(0);

/** Where the first pages of Word 2's properties are told, the last numbers of its head that are read. */
const PAGES_AT = 0x13e;

/** The head of a Word for Windows: Word 6's own, up to where its tables' places begin. */
function windows(head: Uint8Array, form: Form, at: Fib["at"]): Fib {
  if (form === "windows2" && head.length < PAGES_AT + 8) return stop(malformed(MAIN_STREAM));
  const six = head.slice();
  // Word 6's number, for what of the head is the same.
  six.set(two(101), 2);
  const fib = fibOf(six);
  if (fib === "older") return stop(malformed(MAIN_STREAM));
  // Neither has notes at the end nor boxes of text, and Word 2 has no more than the comments' story.
  const end = fib.stories.comments.to;
  const pages = (n: number): PageRun => {
    const v = new DataView(head.buffer, head.byteOffset, head.byteLength);
    return { first: v.getUint16(PAGES_AT + n, true), count: v.getUint16(PAGES_AT + 4 + n, true) };
  };
  return {
    ...fib,
    at,
    // antiword takes the flag for a password's in Word 1 too. LibreOffice 4.0's w1struct.hxx, which describes Word 1's own
    // head, has that bit and where Word 2 keeps its key unused, and is followed.
    encrypted: form === "windows2" && fib.encrypted,
    extended: false,
    stories: {
      ...fib.stories,
      endnotes: { from: end, to: end },
      boxes: { from: end, to: end },
      headerBoxes: { from: end, to: end },
    },
    pages: form === "windows2" ? { runs: pages(0), paragraphs: pages(2) } : null,
  };
}

/** The head of a Word for the Macintosh. */
function macintosh(head: Uint8Array, numbers: Numbers, form: Form, at: Fib["at"]): Fib {
  const small = form === "macintosh3";
  const lengths = small ? 0x7c : 0x24;
  let from = 0;
  const stories = Object.fromEntries(
    STORIES.map((name) => {
      const n = ["body", "footnotes", "headers"].indexOf(name);
      const range: Range = { from, to: from + (n < 0 ? 0 : numbers.long(head, lengths + 4 * n)) };
      from = range.to;
      return [name, range];
    }),
  ) as { readonly [S in StoryName]: Range };
  const flags = numbers.flags(head, 0x0a, 1);
  return {
    old: true,
    template: !small && (flags & 1) !== 0,
    encrypted: false,
    glossary: false,
    codePage: MACINTOSH_ROMAN,
    tablesPage: MACINTOSH_ROMAN,
    // Which script the Macintosh wrote it in, the file does not say.
    encoding: { ...encodingRead(256, MACINTOSH_ROMAN), assumed: true },
    extended: false,
    tables: MAIN_STREAM,
    stories,
    textAt: small ? 0x100 : numbers.long(head, 0x14),
    at,
    pages: null,
    former: null,
  };
}

/** Which of a Macintosh's tables says where its comments are marked. */
const MARKED_COMMENTS = 6;

type Given = { [T in TableName]?: Uint8Array };

/** Every table of the file that is read, in Word 6's form. */
async function tablesIn(streams: Streams, fib: Fib, head: Uint8Array, numbers: Numbers, form: Form): Promise<Given> {
  const given: Given = {};
  /** The places of a table, and its records of `size` bytes; `known` is how many there are, where another table tells
   * it, and the size of its records is then what is left for each. */
  const places = async (name: TableName, size: number, known?: number) => {
    const b = await streams.table(fib, name);
    if (b === null) return null;
    if (known !== undefined && known > 0) size = Math.max(0, Math.floor((b.length - 4) / known) - 4);
    const count = Math.max(0, Math.floor((b.length - 4) / (4 + size)));
    const cps = Array.from({ length: count + 1 }, (_, i) => numbers.long(b, 4 * i));
    const record = (n: number): Uint8Array => b.subarray(4 * (count + 1) + n * size, 4 * (count + 1) + (n + 1) * size);
    return { cps, count, size, record };
  };
  const bare = async (name: TableName): Promise<number> => {
    const table = await places(name, 0);
    if (table !== null) given[name] = plex(table.cps);
    return table === null ? 0 : table.cps.length;
  };
  const paired = async (name: TableName, size: number, to: (b: Uint8Array) => readonly number[] | Uint8Array) => {
    const table = await places(name, size);
    if (table !== null)
      given[name] = plex(
        table.cps,
        Array.from({ length: table.count }, (_, n) => to(table.record(n))),
      );
  };
  const short = (b: Uint8Array): readonly number[] => two(numbers.short(b, 0));
  await paired("footnoteMarks", 2, short);
  await bare("footnoteTexts");
  await bare("headerTexts");
  await paired("runPages", 2, short);
  await paired("paragraphPages", 2, short);
  await paired("sections", 6, (b) => [0, 0, ...four(numbers.long(b, 2)), 0, 0, 0, 0, 0, 0]);

  // Each comment's mark has its author's initials and number, in Word 6's record.
  const comments = (await bare("commentTexts")) - 2;
  const marks = await places("commentMarks", 20, comments > 0 ? comments : undefined);
  if (marks !== null)
    given.commentMarks = plex(
      marks.cps,
      Array.from({ length: marks.count }, (_, n) => (marks.size === 20 ? marks.record(n) : new Uint8Array(20))),
    );

  for (const name of ["bookmarkNames", "associations", "commentAuthors", "oldMacros"] as const) {
    const b = await streams.table(fib, name);
    if (b !== null) given[name] = b;
  }
  const bookmarks = given.bookmarkNames === undefined ? 0 : textsOf(given.bookmarkNames, fib).length;
  const starts = await places("bookmarkStarts", 0, bookmarks);
  if (starts !== null)
    given.bookmarkStarts = plex(
      starts.cps,
      Array.from({ length: starts.count }, () => [0, 0]),
    );

  // Each font: its bytes less one, its weight, its character set and its name. Word 1 states no character set.
  const fonts = form === "windows2" ? await streams.table(fib, "fonts") : null;
  if (fonts !== null) {
    const list: (readonly number[])[] = [[0, 0]];
    for (let at = 2; at + 3 < fonts.length; at += (fonts[at] ?? 0) + 1) list.push([4, 0, 0, 0, fonts[at + 2] ?? 0]);
    given.fonts = joined(list);
  }
  const settings = await streams.table(fib, "settings");
  if (settings !== null) given.settings = settings;

  const styles = await streams.table(fib, "styles");
  const styled = styles === null ? null : stylesIn(styles, numbers, form);
  if (styled !== null) given.styles = styled;
  else if (styles !== null) streams.broken(MAIN_STREAM);
  const pieces = await streams.table(fib, "pieces");
  if (pieces !== null) {
    const { key, standard } = readBounds.office.structural_part_bytes;
    const read = piecesIn(pieces, numbers);
    if (read === null) return stop(malformed(MAIN_STREAM));
    if (read.length > standard) return stop({ ok: false, code: "over-limit", key, limit: standard, size: read.length });
    given.pieces = read;
  } else if (fib.at("pieces").length > 0) return stop(malformed(MAIN_STREAM));
  // The Macintosh keeps the words of its comments in a form of their own, which no one has told whole.
  if (form === "macintosh4" && numbers.short(head, PLACES[form].from + 6 * MARKED_COMMENTS + 4) > 6)
    streams.state(unread("part-not-opened", { part: MAIN_STREAM }));
  return given;
}

// Where among the names a document goes with its own properties are.
const TITLE = 2;
const AUTHOR = 6;
const LAST_AUTHOR = 7;

/** What a Word for Windows file states of itself: no property set, but texts beside its template's name, and its times
 * among its settings. */
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
function propertiesOf(texts: readonly string[], settings: Uint8Array | null): DocumentProperties | null {
  if (texts.length === 0 && settings === null) return null;
  const numbers = new Numbers(false);
  const time = (at: number): string | null =>
    settings === null || at + 4 > settings.length ? null : timeOf(numbers.long(settings, at));
  const revision = settings === null || settings.length < 0x22 ? 0 : numbers.short(settings, 0x20);
  return {
    creator: texts[AUTHOR] || null,
    lastModifiedBy: texts[LAST_AUTHOR] || null,
    created: time(0x14),
    modified: time(0x18),
    title: texts[TITLE] || null,
    revision: revision === 0 ? null : String(revision),
  };
}
