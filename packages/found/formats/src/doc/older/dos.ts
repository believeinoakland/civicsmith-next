// Word for DOS, to its version 6: a head, the text whole and in one run, and tables after it, all on pages of 128 bytes.
//
// Headers and footers stand anywhere among the paragraphs of the body, told by their properties, and the texts of
// footnotes and annotations after it, in one order; each is put into its own story by the pieces answered here. What the
// file's two descriptions (libwps, antiword) don't say is stated or left untold: a run struck out may be one deleted with
// changes tracked, and is read as text, since no mark of a deletion is known.

import type { DocumentProperties, Unread } from "../../../contract.ts";
import { codePageDecoder } from "../../ole/text.ts";
import { unread } from "../../units.ts";
import { encodingIn, NO_CHARACTER, narrow } from "../charset.ts";
import { MAIN_STREAM } from "../names.ts";
import { list } from "../sprm.ts";
import { malformed, stop } from "../stop.ts";
import type { Streams } from "../streams.ts";
import { lastAtOrBefore } from "../text.ts";
import {
  COMMENT_BYTES,
  comment,
  type Family,
  type Header,
  type Older,
  type Pages,
  places,
  type RunTold,
  styles,
} from "./form.ts";
import { SMALL_PAGE, type SmallForm, smallEntriesOf, smallPagesOf } from "./small-pages.ts";

// Where the head says things. A table's is the number of its first page, and a table the file hasn't has the next one's.
const TEXT_END = 14;
const PARAGRAPHS = 18;
const NOTES = 20;
const BOOKMARKS = 22;
const SECTIONS = 24;
const AFTER_SECTIONS = 26;
const SUMMARY = 28;
const WRITE_PAGES = 96;
const PAGES_END = 106;
const VERSION = 116;
const FLAGS = 117;
const CODE_PAGE = 126;

const FAST_SAVED = 2;
/** The number each Word wrote: to 4, 5.0, 5.5 and 6. Another is a program's that is no Word, or one that isn't known. */
const isKnown = (version: number): boolean => [0, 4, 7, 9].includes(version);
/** What a file that states no code page is read in: the PC's first. antiword takes 850 for every file; libwps this. */
const ASSUMED_PAGE = 437;

const viewOf = (b: Uint8Array): DataView => new DataView(b.buffer, b.byteOffset, b.byteLength);

/** Whether a file begins as one of Word for DOS. Write for Windows begins alike and states the number of its pages where
 * Word for DOS has zero. */
export function beginsAsDos(head: Uint8Array): boolean {
  return (
    head.length >= SMALL_PAGE &&
    [0x31, 0xbe, 0, 0, 0, 0xab].every((b, i) => head[i] === b) &&
    viewOf(head).getUint16(WRITE_PAGES, true) === 0
  );
}

export const dos: Family = { begins: beginsAsDos, open };

// ---- the records of properties ----

/** Headings are styles 88 to 94. A paragraph changed by hand has no style of its own any more, and still names in its
 * third byte the one its words are of. */
function headingOf(record: Uint8Array): number {
  const [style = 0, , words = 0] = record;
  const level = ((style & 1) !== 0 ? style >>> 1 : words & 0x7f) - 87;
  return level >= 1 && level <= 7 ? level : 0;
}

const ofParagraphs = (record: Uint8Array): Uint8Array => list([["style", headingOf(record)]]);

function ofRuns(record: Uint8Array): Uint8Array {
  const flags = record[3] ?? 0;
  return list([
    ["inserted", (flags >>> 3) & 1],
    ["special", (flags >>> 6) & 1],
    ["hidden", (flags >>> 7) & 1],
  ]);
}

/** Where a paragraph says it is a header or a footer: on odd, even or first pages, and the lowest bit for a footer. */
const HEAD_AT = 16;
const PAGES_SHOWN = 0x0e;
const HEAD = 0x0f;
/** The style, with the bit that says there is one, of an annotation's paragraphs. */
const ANNOTATION = (87 << 1) | 1;

// ---- the characters ----

/** Marks in a run that says it is special: a page's number, a date, a time, an annotation's and a footnote's own number,
 * a sequence's and one that refers to it, and the next page's number. What Word prints for them is in no file. */
const isMark = (code: number): boolean => (code >= 1 && code <= 5) || (code >= 7 && code <= 9);
const LINE = "\v";

function characterOf(code: number, special: boolean): string {
  if (special && isMark(code)) return NO_CHARACTER;
  switch (code) {
    case 0x0c:
      return "\f";
    case 0x0d:
      return NO_CHARACTER;
    case 0x0a:
      return "\r";
  }
  if (special) return "\ufffd";
  switch (code) {
    case 0x0e:
      return LINE;
    case 0x0f:
      return "\u2014";
    // A place where a word may be divided.
    case 0x1f:
      return NO_CHARACTER;
    default:
      return "\ufffd";
  }
}

/** Reads a run's bytes, one character each. Of the two bytes that end a paragraph the second is its mark, since its
 * properties reach that far; either by itself is a line's end, but at the edge of a run, where the other may be next. */
function decoding(codePage: number): NonNullable<Older["decode"]> {
  const decode = narrow(codePage);
  return (bytes, { special }: RunTold, last) =>
    decode(bytes, last)
      .replace(/\r(?!\n|$)|(?<!^|\r)\n/g, LINE)
      .replace(special ? /[^\v]/g : /[\0-\x08\x0a\x0c-\x1f]/g, (c) => characterOf(c.charCodeAt(0), special));
}

// ---- the file ----

type Span = { readonly from: number; readonly to: number };
/** A header or footer: paragraphs that follow one another and are shown on the same pages. */
export type Head = { readonly from: number; to: number; readonly kind: number };
type Note = Span & { readonly mark: number; readonly annotation: boolean };

/** The body as it is without what stands in it and is of another story: the parts left, by their places in the text. */
export class Body {
  readonly parts: Span[] = [];
  readonly length: number;
  private readonly starts: number[] = [];
  private readonly own: number[] = [];

  constructor(length: number, taken: readonly Span[]) {
    let own = 0;
    const add = (from: number, to: number): void => {
      if (to <= from) return;
      this.parts.push({ from, to });
      this.starts.push(from);
      this.own.push(own);
      own += to - from;
    };
    let from = 0;
    for (const one of taken) {
      add(from, one.from);
      from = Math.max(from, one.to);
    }
    add(from, length);
    this.length = own;
  }

  /** The place in the body of one in the text; for one not in the body, where what holds it stands. */
  at(place: number): number {
    const k = lastAtOrBefore(this.starts, place);
    const part = this.parts[k];
    return part === undefined ? 0 : (this.own[k] ?? 0) + Math.min(place, part.to) - part.from;
  }
}

async function open(head: Uint8Array, streams: Streams): Promise<Older | null> {
  const v = viewOf(head);
  const word = (at: number): number => v.getUint16(at, true);
  if (!isKnown(v.getUint8(VERSION)) || (v.getUint8(FLAGS) & FAST_SAVED) !== 0) return null;
  const { main } = streams;
  const end = v.getUint32(TEXT_END, true);
  // The pages of properties stand after the text: where the head says otherwise, where the text ends can't be told, and
  // what is no text would be read as words.
  if (end < SMALL_PAGE || end > SMALL_PAGE * word(PARAGRAPHS)) return stop(malformed(MAIN_STREAM));
  // A text said to reach past the file is one character longer than what there is, which the reader then states.
  const length = Math.min(end, main.size + 1) - SMALL_PAGE;
  const limit = Math.min(end, main.size);

  /** The pages of properties from one on, by what they say of their entries. */
  const pagesFrom = async (first: number): Promise<(changes: SmallForm["changes"]) => Pages> => {
    const read = async (offset: number, size: number): Promise<Uint8Array> => {
      const bytes = await streams.range(main, offset, Math.max(0, Math.min(size, main.size - offset)));
      await streams.breathe();
      return bytes instanceof Uint8Array ? bytes : new Uint8Array(0);
    };
    const last = Math.ceil(main.size / SMALL_PAGE);
    // A document with no text has none.
    const { pages, sound } =
      limit === SMALL_PAGE
        ? { pages: [], sound: true }
        : await smallPagesOf(read, { first, end: last, limit, littleEndian: true });
    if (!sound) streams.broken(MAIN_STREAM);
    return (changes) => ({
      pages,
      read: async (page) => {
        const bytes = await streams.exactly(page * SMALL_PAGE, SMALL_PAGE);
        if (bytes === null) return null;
        const read = smallEntriesOf(bytes, { littleEndian: true, changes });
        if (!read.sound) streams.broken(MAIN_STREAM);
        return read.entries;
      },
    });
  };
  const runs = await pagesFrom(Math.ceil(end / SMALL_PAGE));
  const paragraphs = await pagesFrom(word(PARAGRAPHS));
  const { heads, annotations } = await headsOf(
    paragraphs((record) => record),
    streams,
    length,
  );

  /** The records of a table behind their number and another, none where the file hasn't the table. */
  const table = async (at: number, next: number, size: number): Promise<DataView | null> => {
    const page = word(at);
    if (page === 0 || page === word(next)) return null;
    const count = await streams.held(main, page * SMALL_PAGE, 2);
    if (count === null) return null;
    const bytes = await streams.held(main, page * SMALL_PAGE + 4, size * viewOf(count).getUint16(0, true));
    return bytes === null ? null : viewOf(bytes);
  };
  const notes = await notesOf(await table(NOTES, BOOKMARKS, NOTE), streams, length, annotations);
  // The notes' texts follow one another, and what says it is a header among them is a note's all the same.
  const [first, last] = [notes[0]?.from ?? length, notes.at(-1)?.to ?? length];
  const beside = heads.filter(({ from, to }) => to <= first || from >= last);
  const body = new Body(
    length,
    [...beside, ...notes].sort((a, b) => a.from - b.from),
  );

  const footnotes = notes.filter((note) => !note.annotation);
  const comments = notes.filter((note) => note.annotation);
  const total = (spans: readonly Span[]): number => spans.reduce((n, { from, to }) => n + to - from, 0);
  const texts = (spans: readonly Span[]): Uint8Array => {
    const cps = [0];
    for (const { from, to } of spans) cps.push((cps.at(-1) ?? 0) + to - from);
    return places([...cps, cps.at(-1) ?? 0]);
  };
  const marks = (of: readonly Note[]): number[] => [...of.map(({ mark }) => body.at(mark)), body.length];

  const unreadParts: Unread[] = [];
  // The form of the table of bookmarks is described nowhere.
  if (word(BOOKMARKS) !== 0 && word(BOOKMARKS) !== word(SECTIONS))
    unreadParts.push(unread("part-not-opened", { part: MAIN_STREAM }));
  const stated = word(CODE_PAGE);
  const codePage = stated === 0 ? ASSUMED_PAGE : stated;
  const summary = await summaryOf(streams, word(SUMMARY), word(PAGES_END), codePage);
  if (summary === "unread") unreadParts.push(unread("properties-unread", { part: MAIN_STREAM }));

  return {
    template: false,
    macros: false,
    glossary: false,
    codePage,
    encoding: encodingIn(codePage, stated === 0),
    decode: decoding(codePage),
    lengths: { body: body.length, footnotes: total(footnotes), headers: total(beside), comments: total(comments) },
    pieces: [...body.parts, ...footnotes, ...beside, ...comments].map(({ from, to }) => ({
      length: to - from,
      at: SMALL_PAGE + from,
      changes: null,
    })),
    runs: runs(ofRuns),
    paragraphs: paragraphs(ofParagraphs),
    fonts: new Map(),
    tables: {
      styles: headings(),
      sections: places(sectionsOf(await table(SECTIONS, AFTER_SECTIONS, SECTION), streams, body), 12),
      ...(footnotes.length === 0
        ? {}
        : { footnoteMarks: places(marks(footnotes), 2), footnoteTexts: texts(footnotes) }),
      ...(comments.length === 0
        ? {}
        : {
            commentMarks: places(
              marks(comments),
              COMMENT_BYTES,
              comments.map(() => comment(new Uint8Array(0))),
            ),
            commentTexts: texts(comments),
          }),
    },
    headers: named(beside, body, body.length + total(footnotes)),
    picture: null,
    properties: summary === "unread" ? null : summary,
    unread: unreadParts,
    untold: [],
  };
}

/** The made style sheet: the default, then the headings by their levels. */
function headings(): Uint8Array {
  const none = new Uint8Array(0);
  return styles(
    Array.from({ length: 8 }, (_, level) => ({
      name: none,
      builtIn: level === 0 ? null : level,
      basedOn: null,
      paragraph: none,
      run: none,
    })),
  );
}

/** The headers and footers among the paragraphs, and where paragraphs of annotations begin. */
async function headsOf(
  { pages, read }: Pages,
  streams: Streams,
  length: number,
): Promise<{ readonly heads: readonly Head[]; readonly annotations: ReadonlySet<number> }> {
  const heads: Head[] = [];
  const annotations = new Set<number>();
  for (const [n, { page }] of pages.entries()) {
    if (n % 256 === 0) await streams.breathe();
    for (const { from: first, to: end, value } of (await read(page)) ?? []) {
      const from = Math.max(0, first - SMALL_PAGE);
      const to = Math.min(length, end - SMALL_PAGE);
      if (to <= from) continue;
      if (value?.[0] === ANNOTATION) annotations.add(from);
      const kind = (value?.[HEAD_AT] ?? 0) & HEAD;
      if ((kind & PAGES_SHOWN) === 0) continue;
      const before = heads.at(-1);
      if (before?.to === from && before.kind === kind) before.to = to;
      else heads.push({ from, to, kind });
    }
  }
  return { heads, annotations };
}

export function named(heads: readonly Head[], body: Body, story: number): readonly Header[] {
  const counts = { header: 0, footer: 0 };
  let at = story;
  return heads.map(({ from, to, kind: shown }) => {
    const kind = (shown & 1) === 0 ? "header" : "footer";
    const start = at;
    at += to - from;
    return { kind, name: `${kind} ${++counts[kind]}`, from: start, to: at, anchor: body.at(from) };
  });
}

const NOTE = 8;
const ANNOTATION_MARK = 4;
const FOOTNOTE_MARK = 5;

/** The footnotes and annotations, in the order of their texts: each one's mark and its text, which ends where the next
 * one's begins, the last record of the table being an end alone. */
async function notesOf(
  table: DataView | null,
  streams: Streams,
  length: number,
  annotations: ReadonlySet<number>,
): Promise<readonly Note[]> {
  const notes: Note[] = [];
  const count = (table?.byteLength ?? 0) / NOTE - 1;
  for (let n = 0; table !== null && n < count; n++) {
    const mark = table.getUint32(NOTE * n, true);
    const from = table.getUint32(NOTE * n + 4, true);
    const to = table.getUint32(NOTE * n + 12, true);
    if (from < (notes.at(-1)?.to ?? 0) || to < from || to > length || mark >= length) {
      streams.broken(MAIN_STREAM);
      break;
    }
    if (n % 256 === 0) await streams.breathe();
    // One with a mark its author wrote is told by the style of its text.
    const code = (await streams.exactly(SMALL_PAGE + mark, 1))?.[0];
    const annotation = code === ANNOTATION_MARK || (code !== FOOTNOTE_MARK && annotations.has(from));
    notes.push({ mark, from, to, annotation });
  }
  return notes;
}

const SECTION = 10;

/** Where each section ends in the body, from its beginning on. */
function sectionsOf(table: DataView | null, streams: Streams, body: Body): readonly number[] {
  const ends = [0];
  let last = 0;
  for (let at = 0; table !== null && at < table.byteLength; at += SECTION) {
    const end = table.getUint32(at, true);
    if (end < last) {
      streams.broken(MAIN_STREAM);
      break;
    }
    last = end;
    const own = body.at(end);
    if (own > (ends.at(-1) ?? 0) && own < body.length) ends.push(own);
  }
  return [...ends, body.length];
}

// ---- the summary ----

const SUMMARY_TEXTS = 20;
/** The most of it that is read: its texts are lines of a form on the screen. */
const SUMMARY_BYTES = 4096;
const DATE = 8;

/** What the file says of itself: null where it says nothing. Its texts follow one another, each ended by a zero: title,
 * author, operator, keywords, comments and version, then the days it was made and last changed. antiword takes the two
 * days the other way round; libwps's order is followed, which is that of the form Word shows. */
async function summaryOf(
  streams: Streams,
  page: number,
  next: number,
  codePage: number,
): Promise<DocumentProperties | "unread" | null> {
  if (page === 0 || page === next) return null;
  const at = page * SMALL_PAGE;
  const b = await streams.exactly(at, Math.max(0, Math.min(SUMMARY_BYTES, streams.main.size - at)));
  // The first of the places that stand before the texts is small, but in a page that was never written.
  if (b === null || b.length < SUMMARY_TEXTS || viewOf(b).getUint16(0, true) >= SMALL_PAGE) return "unread";
  const decoder = codePageDecoder(codePage);
  let from = SUMMARY_TEXTS;
  const text = (): string | null => {
    const end = b.indexOf(0, from);
    const said = b.subarray(from, end < 0 ? b.length : end);
    from += said.length + 1;
    return decoder.decode(said).trim() || null;
  };
  // A day of eight characters has no zero after it.
  const day = (): string | null => {
    const field = b.subarray(from, from + DATE);
    const end = field.indexOf(0);
    from += end < 0 ? DATE : end + 1;
    return dayOf(decoder.decode(end < 0 ? field : field.subarray(0, end)));
  };
  const [title = null, creator = null, , , , revision = null] = Array.from({ length: 6 }, text);
  const [created, modified] = [day(), day()];
  return { title, creator, lastModifiedBy: null, created, modified, revision };
}

/** A day written month, day and year. One written otherwise may have its day first, and a year of two digits that is
 * neither of Word for DOS's time nor of the years since says nothing: such a day is not told. */
// canon:8ghvb1 — Undetermined is a first-class answer
function dayOf(said: string): string | null {
  const [, month, day, written = ""] = /^\s*(\d{1,2})\/(\d{1,2})\/(\d{4}|\d{2})\s*$/.exec(said) ?? [];
  const short = Number(written);
  const year = written.length === 4 ? short : short >= 80 ? 1900 + short : short <= 50 ? 2000 + short : null;
  if (month === undefined || day === undefined || year === null) return null;
  const iso = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  const time = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(time.getTime()) && time.toISOString().startsWith(iso) ? iso : null;
}
