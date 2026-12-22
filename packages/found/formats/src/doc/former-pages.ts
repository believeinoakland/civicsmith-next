// Word for DOS, every version, and the first Word for the Macintosh. The file is pages of 128 bytes: its head, its text
// in one run, then the look of its runs and of its paragraphs, its notes and its sections. A paragraph that is a header
// or a footer stands among the body's, before the first page it is on, and the notes' text after the body's. So the
// text is given in pieces, as Word 6 gives a file saved in haste: the body's, the notes', the comments', the headers'.
//
// What each part rests on is in `former.ts`. The names of styles are in a file of their own, and are not here.

import type { DocumentProperties, TextEncodingRead } from "../../contract.ts";
import { codePageDecoder, encodingOfCodePage } from "../ole/text.ts";
import { type Fib, lastAtOrBefore, type TableName } from "./fib.ts";
import {
  type FormerEntry,
  type FormerReader,
  four,
  joined,
  opensFormer,
  plex,
  type StandingHeader,
  type StyleRead,
  styleTable,
  TO,
  writerOf,
} from "./former.ts";
import { MAIN_STREAM } from "./names.ts";
import { malformed, stop } from "./stop.ts";
import type { Streams } from "./streams.ts";

const PAGE = 128;
const TEXT_AT = 128;
/** The styles of a paragraph that are headings, by their numbers, from the first level; and how many levels there are. */
const HEADINGS = 88;
const LEVELS = 7;
const DOS_PAGE = 437;
const MACINTOSH_PAGE = 10000;

/** A range of the file's text that is of one kind. */
type Part = { readonly from: number; readonly to: number };

/** The controls of a text of DOS: a line ends with two marks, of which the second is the paragraph's end, and a soft
 * hyphen shows nothing. */
const DOS_MARKS: ReadonlyMap<string, string> = new Map([
  ["\0", "\0"],
  ["\n", "\r"],
  ["\r", "\0"],
  ["\u000f", "\u2014"],
  ["\u001f", "\0"],
]);
const DOS_MARKED = /[\u0000-\u0008\n\r\u000f-\u001f]/g;
/** In a run of marks, those the program puts for a page's number, a date, a time, a note or a number of a sequence, which
 * show nothing that is in the file. */
const DOS_SPECIAL = /[\u0001-\u0005\u0007-\u0009]/g;
// Every other code there is one that DOS's code pages show as a sign, § and ¶ among them, and that no reader of these
// files knows Word to have kept as that sign.
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
const shownInDos = (text: string, special: boolean): string =>
  (special ? text.replace(DOS_SPECIAL, "\0") : text).replace(DOS_MARKED, (mark) => DOS_MARKS.get(mark) ?? "\ufffd");
const MACINTOSH_MARKED = /[\u0002-\u0008\u000e-\u001f]/g;
const shownOnMacintosh = (text: string): string => text.replace(MACINTOSH_MARKED, "\0");

/** Reads what such a file states. */
export const readFormerPages: FormerReader = async (streams, head) => {
  const big = writerOf(head)?.of === "macintosh";
  const v = new DataView(head.buffer, head.byteOffset, head.byteLength);
  if (head.length < PAGE || !opensFormer(head)) return stop(malformed(MAIN_STREAM));
  const end = v.getUint32(14, !big);
  if (end < TEXT_AT || end > streams.main.size) return stop(malformed(MAIN_STREAM));
  // One saved in haste keeps its text in pieces of a form nobody who reads these files has told.
  if (!big && ((head[0x75] ?? 0) & 2) !== 0) return stop({ ok: false, code: "format-differs", detail: "legacy-word" });

  const places = [18, 20, 22, 24, 26].map((at) => v.getUint16(at, !big) * PAGE);
  const [paragraphsAt = 0, notesAt = 0, afterNotes = 0] = places;
  const runsAt = Math.ceil(end / PAGE) * PAGE;

  // ---- its paragraphs, of which some are headers ----

  const paragraphs = await pagesFrom(streams, paragraphsAt, notesAt, end, big);
  const ends: number[] = [];
  const standing: (Part & { readonly where: number })[] = [];
  for (const { page } of paragraphs)
    for (const { from, to: stated, value } of entriesIn(page, big)) {
      if (from >= end) break;
      // The last may be said to end after the text does.
      const to = Math.min(stated, end);
      ends.push(to);
      const where = value === null ? 0 : headerBits(value, big);
      if ((where & 0xe) === 0) continue;
      const last = standing.at(-1);
      // Those of the same pages are paragraphs of one; one of odd pages and one of even stand apart.
      if (last?.to === from && last.where === where) standing[standing.length - 1] = { ...last, to };
      else standing.push({ from, to, where });
    }

  // ---- its notes ----

  const { notes, bodyEnd } = await notesIn(streams, { at: notesAt, to: afterNotes }, end, big);
  const inBody = standing.filter((s) => s.to <= bodyEnd);
  const body: Part[] = [];
  let at = TEXT_AT;
  for (const { from, to } of inBody) {
    if (from > at) body.push({ from: at, to: from });
    at = Math.max(at, to);
  }
  if (bodyEnd > at) body.push({ from: at, to: bodyEnd });

  // ---- the text in the order it is given, by where each part of it is ----

  const footnotes = notes.filter((n) => !n.comment);
  const comments = notes.filter((n) => n.comment);
  const order = [body, footnotes, inBody, comments] as const;
  const starts: number[] = [0];
  const pieces: Part[] = [];
  const stories = order.map((parts) => {
    const from = starts.at(-1) ?? 0;
    for (const part of parts) {
      pieces.push(part);
      starts.push((starts.at(-1) ?? 0) + part.to - part.from);
    }
    return { from, to: starts.at(-1) ?? 0 };
  });
  const [inText = NOWHERE, inNotes = NOWHERE, inHeaders = NOWHERE, inComments = NOWHERE] = stories;
  const bodyFrom = body.map((p) => p.from);
  /** The place in the text given of one in the file's body; for one that is none of its text, that of what of the body
   * stands after it. */
  const placeOf = (offset: number): number => {
    const n = lastAtOrBefore(bodyFrom, offset);
    const part = body[n];
    if (part !== undefined && offset < part.to) return (starts[n] ?? 0) + offset - part.from;
    return n + 1 < body.length ? (starts[n + 1] ?? 0) : Math.max(0, inText.to - 1);
  };
  const isBody = (offset: number): boolean => offset < (body[lastAtOrBefore(bodyFrom, offset)]?.to ?? 0);

  const tables = new Map<TableName, Uint8Array>();
  if (pieces.length > 0) {
    const table = plex(
      starts,
      pieces.map((p) => [0, 0, ...four(p.from), 0, 0]),
    );
    tables.set("pieces", joined([[2, ...four(table.length)], table]));
  }
  for (const [marks, texts, of, story, record] of [
    ["footnoteMarks", "footnoteTexts", footnotes, inNotes, 2],
    ["commentMarks", "commentTexts", comments, inComments, 20],
  ] as const) {
    if (of.length === 0) continue;
    const none = new Uint8Array(record);
    const cps = [...of.map((n) => placeOf(n.mark)), inText.to];
    tables.set(
      marks,
      plex(
        cps,
        of.map(() => none),
      ),
    );
    let from = 0;
    const own = of.map((n) => (from += n.to - n.from) - (n.to - n.from));
    // The last range of Word 6's is of the mark that ends the story.
    tables.set(texts, plex([...own, story.to - story.from, story.to - story.from]));
  }
  // A page's end ends a paragraph where a paragraph's look does.
  const bodyEnds = ends.filter((to) => isBody(to - 1));
  tables.set(
    "sections",
    plex(
      [0, ...bodyEnds.map((to) => placeOf(to - 1) + 1)],
      bodyEnds.map(() => [0, 0, 0xff, 0xff, 0xff, 0xff, 0, 0, 0, 0, 0, 0]),
    ),
  );
  const pagesTable = (pages: readonly PageAt[]): Uint8Array =>
    plex(
      [...pages.map((p) => p.first), end],
      pages.map((p) => [p.number & 0xff, p.number >>> 8]),
    );
  const runs = await pagesFrom(streams, runsAt, paragraphsAt, end, big);
  tables.set("runPages", pagesTable(runs));
  tables.set("paragraphPages", pagesTable(paragraphs));
  tables.set("styles", headingStyles);

  const stated = big ? 0 : v.getUint16(126, true);
  const codePage = big ? MACINTOSH_PAGE : stated || DOS_PAGE;
  let header = inHeaders.from;
  const headers = inBody.map((h): StandingHeader => {
    const range = { from: header, to: header + h.to - h.from };
    header = range.to;
    return { ...range, kind: (h.where & 1) !== 0 ? "footer" : "header", anchor: inText.to > 0 ? placeOf(h.to) : null };
  });
  const none = (from: number) => ({ from, to: from });
  const at6: Fib["at"] = (name) => ({ offset: 0, length: tables.get(name)?.length ?? 0 });
  return {
    fib: {
      old: true,
      template: false,
      encrypted: false,
      glossary: false,
      codePage,
      tablesPage: codePage,
      encoding: encodingOf(codePage, big || stated === 0),
      extended: false,
      tables: MAIN_STREAM,
      stories: {
        body: inText,
        footnotes: inNotes,
        headers: inHeaders,
        macros: none(inHeaders.to),
        comments: inComments,
        endnotes: none(inComments.to),
        boxes: none(inComments.to),
        headerBoxes: none(inComments.to),
      },
      textAt: TEXT_AT,
      at: at6,
      pages: null,
    },
    tables,
    page: PAGE,
    entries: (page, of) =>
      entriesIn(page, big).map(({ from, to, value }) => ({
        from,
        to,
        value: value === null ? null : of === "runs" ? lookIn(value, big) : styleIn(value),
      })),
    section: () => new Uint8Array(0),
    unsureHeaders: true,
    shown: big ? shownOnMacintosh : shownInDos,
    headers,
    properties: big ? null : await summaryOf(streams, v.getUint16(28, true), v.getUint16(106, true), codePage),
    // Where the first Macintosh Word's pictures are, no one has told.
    foreignPictures: big,
    barePictures: big,
  };
};

const NOWHERE = { from: 0, to: 0 };

const encodingOf = (codePage: number, assumed: boolean): TextEncodingRead => ({
  encoding: encodingOfCodePage(codePage) ?? codePageDecoder(codePage).encoding,
  assumed,
  replaced: 0,
  disagree: null,
});

/** Small parts of the file asked for in the order they stand in, which the source is asked for a window at a time. */
class Ahead {
  private readonly streams: Streams;
  private from = 0;
  private window: Uint8Array = EMPTY;
  constructor(streams: Streams) {
    this.streams = streams;
  }
  /** The bytes at a place, as many of them as the file has; null where they could not be read. */
  async read(offset: number, length: number): Promise<Uint8Array | null> {
    if (offset < this.from || offset + length > this.from + this.window.length) {
      const read = await this.streams.range(this.streams.main, offset, Math.max(length, WINDOW));
      if (!(read instanceof Uint8Array)) return null;
      this.from = offset;
      this.window = read;
    }
    return this.window.subarray(offset - this.from, offset - this.from + length);
  }
}
const WINDOW = 64 * 1024;

/** A page of properties, the place its first entry begins at, and its number. */
type PageAt = { readonly page: Uint8Array; readonly first: number; readonly number: number };

/** The pages of properties from a place in the file on, each beginning where the one before it ends, and each of its
 * entries too, up to the text's end; `to` is where what is stated to stand after them begins. Text that no page is of,
 * where the file does not state that it has none, is stated. */
async function pagesFrom(
  streams: Streams,
  from: number,
  to: number,
  textEnd: number,
  big: boolean,
): Promise<readonly PageAt[]> {
  const pages: PageAt[] = [];
  const last = Math.min(streams.main.size, to > from ? to : Number.POSITIVE_INFINITY);
  const ahead = new Ahead(streams);
  let reached = TEXT_AT;
  for (let at = from; at >= PAGE && at + PAGE <= last && reached < textEnd; at += PAGE) {
    const page = await ahead.read(at, PAGE);
    if (page === null || page.length < PAGE) break;
    const entries = entriesIn(page, big);
    if (entries[0]?.from !== reached || entries.some(({ from, to }) => to <= from)) break;
    pages.push({ page, first: reached, number: at / PAGE });
    reached = entries.at(-1)?.to ?? reached;
    if (pages.length % 64 === 0) await streams.breathe();
  }
  // canon:8ghvb1 — Undetermined is a first-class answer
  if (reached < textEnd && (from !== to || from < PAGE)) streams.broken(MAIN_STREAM);
  return pages;
}

/** The entries of a page: where each ends, and where its record is, or that it has none. */
function entriesIn(page: Uint8Array, big: boolean): readonly FormerEntry[] {
  const v = new DataView(page.buffer, page.byteOffset, page.byteLength);
  const count = page.at(-1) ?? 0;
  if (4 + 6 * count > page.length - 1) return [];
  return Array.from({ length: count }, (_, i): FormerEntry => {
    const at = 4 + v.getUint16(6 * i + 8, !big);
    const value =
      at + 1 < page.length - 1 ? page.subarray(at + 1, Math.min(page.length - 1, at + 1 + (page[at] ?? 0))) : null;
    return { from: v.getUint32(i === 0 ? 0 : 6 * i - 2, !big), to: v.getUint32(6 * i + 4, !big), value };
  });
}

/** Whether a paragraph is a header's or a footer's: on which pages, from the second bit, and that it is a footer. */
const headerBits = (record: Uint8Array, big: boolean): number =>
  big ? (record[16] ?? 0) >>> 4 : (record[16] ?? 0) & 0xf;

/** A run's look in Word 6's form: whether it is hidden, which of the Macintosh's is not known, and whether it is a mark. */
function lookIn(record: Uint8Array, big: boolean): Uint8Array {
  const flags = record[3] ?? 0;
  const [hidden, special] = big ? [0, flags & 0x02] : [flags & 0x80, flags & 0x40];
  return joined([hidden !== 0 ? [TO.hidden, 1] : [], special !== 0 ? [TO.special, 1] : []]);
}

/** A paragraph's style in Word 6's form: a heading's number is its level. */
function styleIn(record: Uint8Array): Uint8Array {
  const stated = record[0] ?? 0;
  const styled = (stated & 1) !== 0 ? stated >>> 1 : (record[2] ?? 0) & 0x7f;
  const level = styled - HEADINGS + 1;
  return Uint8Array.of(level >= 1 && level <= LEVELS ? level : 0, 0);
}

const EMPTY = new Uint8Array(0);
const headingStyles = styleTable(
  new Map(
    Array.from({ length: LEVELS + 1 }, (_, n): [number, StyleRead] => [
      n,
      { name: EMPTY, builtIn: n, basedOn: null, paragraph: EMPTY, run: EMPTY },
    ]),
  ),
);

/** A note: where its mark is in the text and where its own text is, and whether it is a comment. */
type Note = Part & { readonly mark: number; readonly comment: boolean };

const COMMENT_MARK = 4;

/** The most bytes a table of notes takes, whose count is of two. */
const NOTES_BYTES = 4 + 8 * 0xffff;

/** The notes: for each the place of its mark and that of its text, and then one that ends the last. Where they begin the
 * body ends. A table that is not there whole is stated, since what it does not tell apart is read as the body's. */
async function notesIn(
  streams: Streams,
  { at, to }: { readonly at: number; readonly to: number },
  end: number,
  big: boolean,
): Promise<{ readonly notes: readonly Note[]; readonly bodyEnd: number }> {
  const none = { notes: [], bodyEnd: end };
  if (at === 0 || to === at) return none;
  const length = Math.min(to, streams.main.size) - at;
  const head = length < 4 ? null : await streams.range(streams.main, at, Math.min(length, NOTES_BYTES));
  // canon:8ghvb1 — Undetermined is a first-class answer
  if (!(head instanceof Uint8Array) || head.length < 4) {
    streams.broken(MAIN_STREAM);
    return none;
  }
  const v = new DataView(head.buffer, head.byteOffset, head.byteLength);
  const stated = v.getUint16(0, !big);
  const count = Math.min(stated, Math.floor((head.length - 4) / 8));
  const listed = Array.from({ length: count }, (_, i) => ({
    mark: TEXT_AT + v.getUint32(4 + 8 * i, !big),
    text: TEXT_AT + v.getUint32(8 + 8 * i, !big),
  }));
  const all = listed.filter(({ text }) => text <= end);
  // The one that ends the last may lead nowhere.
  if (count < stated || listed.slice(0, -1).some(({ text }) => text > end)) streams.broken(MAIN_STREAM);
  all.sort((a, b) => a.text - b.text);
  const bodyEnd = all[0]?.text ?? end;
  const notes: Note[] = [];
  for (const [i, { mark, text }] of all.entries()) {
    const next = all[i + 1]?.text ?? end;
    if (next <= text) continue;
    if (mark >= bodyEnd) {
      // What no mark in the body names is the end of the notes; words there are read with the last of them.
      const last = notes.pop();
      notes.push(
        last === undefined ? { from: text, to: next, mark: bodyEnd - 1, comment: false } : { ...last, to: next },
      );
      continue;
    }
    notes.push({ from: text, to: next, mark, comment: false });
  }
  // Their marks are read in the order they stand in, whatever the notes' is.
  const ahead = new Ahead(streams);
  const comments = new Set<number>();
  for (const mark of notes.map((n) => n.mark).sort((a, b) => a - b))
    if ((await ahead.read(mark, 1))?.[0] === COMMENT_MARK) comments.add(mark);
  return { notes: notes.map((n) => ({ ...n, comment: comments.has(n.mark) })), bodyEnd };
}

// Where the summary's texts begin, after a list of where each is, and the places among them of those read.
const SUMMARY_AT = 20;
const TITLE = 0;
const AUTHOR = 1;
const VERSION = 5;
const SUMMARY_BYTES = 4096;

/** What a file of DOS states of itself, in texts each ended by a zero. */
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
async function summaryOf(
  streams: Streams,
  page: number,
  after: number,
  codePage: number,
): Promise<DocumentProperties | null> {
  const [from, to] = [page * PAGE, Math.min(after * PAGE, streams.main.size, page * PAGE + SUMMARY_BYTES)];
  if (page === 0 || to <= from + SUMMARY_AT) return null;
  const b = await streams.range(streams.main, from, to - from);
  // It may hold what the program left there by chance; where it is one, its first number is small.
  if (!(b instanceof Uint8Array) || ((b[0] ?? 0) | ((b[1] ?? 0) << 8)) >= PAGE) return null;
  const decoder = codePageDecoder(codePage);
  const texts: string[] = [];
  for (let at = SUMMARY_AT; texts.length <= VERSION; ) {
    const end = b.indexOf(0, at);
    if (end < 0) return null;
    texts.push(decoder.decode(b.subarray(at, end)));
    at = end + 1;
  }
  const text = (n: number): string | null => texts[n] || null;
  return {
    creator: text(AUTHOR),
    lastModifiedBy: null,
    // Two dates stand after these, and those who read them don't agree which is which.
    // canon:8ghvb1 — Undetermined is a first-class answer
    created: null,
    modified: null,
    title: text(TITLE),
    revision: text(VERSION),
  };
}
