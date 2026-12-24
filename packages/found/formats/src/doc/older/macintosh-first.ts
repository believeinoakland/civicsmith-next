// The first Word for the Macintosh. Its pages of properties are those of Word for DOS with the high byte first, and as
// there headers and footers stand among the body's paragraphs, told by their properties, and the notes after the body.
// Whether it hides words no description says, and what styles it has: neither is given.

import { unread } from "../../units.ts";
import { encodingIn } from "../charset.ts";
import { MAIN_STREAM } from "../names.ts";
import { list } from "../sprm.ts";
import { malformed, stop } from "../stop.ts";
import type { Streams } from "../streams.ts";
import { Body, type Head, named } from "./dos.ts";
import { type Entry, type Older, type Pages, places } from "./form.ts";
import { ofMarks, viewOf } from "./macintosh-changes.ts";
import { decoding, fontsOf, MARKS_OF_FIRST, ROMAN } from "./macintosh-text.ts";
import { SMALL_PAGE, smallEntriesOf, smallPagesOf } from "./small-pages.ts";

const TEXT_END = 0x0e;
/** Six numbers of pages, each the end of a table and the beginning of the next. */
const ENDS = 0x12;
const FONT = 0x3f;
/** What a paragraph is, in the higher half of this byte of its record: none for the body's, the lowest bit for a footer,
 * and which pages show it. */
const KIND_AT = 16;

type Zone = { readonly first: number; readonly end: number };

export async function openFirst(v: DataView, streams: Streams): Promise<Older> {
  const { main } = streams;
  const end = v.getUint32(TEXT_END);
  // The tables stand after the text: where the head says otherwise, where the text ends can't be told, and what is no text
  // would be read as words.
  if (end < SMALL_PAGE || end > SMALL_PAGE * v.getUint16(ENDS)) return stop(malformed(MAIN_STREAM));
  // A text said to reach past the file is one character longer than what there is, which the reader then states.
  const length = Math.min(end, main.size + 1) - SMALL_PAGE;
  const zones: Zone[] = [];
  let first = Math.ceil(end / SMALL_PAGE);
  for (let n = 0; n < 6; n++) {
    const next = v.getUint16(ENDS + 2 * n);
    if (next < first) streams.broken(MAIN_STREAM);
    zones.push({ first, end: Math.max(first, next) });
    first = Math.max(first, next);
  }
  const [ofRuns, ofParagraphs, ofNotes, , ofSections] = zones as [Zone, Zone, Zone, Zone, Zone];
  const limit = Math.min(end, main.size);
  const runs = await pagesOf(streams, ofRuns, limit);
  const paragraphs = await pagesOf(streams, ofParagraphs, limit);

  const notes = notesOf(await recordsOf(streams, ofNotes, 8), streams, length);
  // The notes end the text, whatever says that it is a header among them.
  const after = notes[0]?.from ?? length;
  const heads = await headsOf(paragraphs, streams, after);
  const body = new Body(length, [...heads, ...(notes.length === 0 ? [] : [{ from: after, to: length }])]);
  const headed = heads.reduce((n, { from, to }) => n + to - from, 0);
  const inNotes = [...notes.map(({ from }) => from - after), length - after];

  return {
    template: false,
    macros: false,
    glossary: false,
    codePage: ROMAN,
    encoding: encodingIn(ROMAN, true),
    decode: decoding(MARKS_OF_FIRST, () => ROMAN),
    lengths: { body: body.length, footnotes: length - after, headers: headed },
    pieces: [...body.parts, { from: after, to: length }, ...heads].map(({ from, to }) => ({
      length: to - from,
      at: SMALL_PAGE + from,
      changes: null,
    })),
    runs: runs(({ from, to, value }) => {
      const font = (value[1] ?? 0) & FONT;
      return { from, to, value: list([...ofMarks(from), ...(font === 0 ? [] : [["font", font] as const])]) };
    }),
    paragraphs: paragraphs(({ from, to }) => ({ from, to, value: null })),
    fonts: fontsOf(new Map()).symbols,
    tables: {
      sections: places(sectionsOf(await recordsOf(streams, ofSections, 10), streams, body), 12),
      ...(notes.length === 0
        ? {}
        : {
            footnoteMarks: places([...notes.map(({ mark }) => body.at(mark)), body.length], 2),
            footnoteTexts: places([...inNotes, length - after]),
          }),
    },
    headers: named(heads, body, body.length + length - after),
    picture: async () => "unread",
    properties: null,
    unread: [],
    // canon:8ghvb1 — Undetermined is a first-class answer
    untold: [unread("hidden-words-untold", false, { part: MAIN_STREAM })],
  };
}

type Made = (entry: Entry<Uint8Array>) => Entry<Uint8Array | null>;

/** A table's pages of properties, made what each entry's record says by the function given. */
async function pagesOf(streams: Streams, { first, end }: Zone, limit: number): Promise<(made: Made) => Pages> {
  const { main } = streams;
  const read = async (offset: number, size: number): Promise<Uint8Array> => {
    const bytes = await streams.range(main, offset, Math.max(0, Math.min(size, main.size - offset)));
    await streams.breathe();
    return bytes instanceof Uint8Array ? bytes : new Uint8Array(0);
  };
  // A file whose text is all as Word has it by itself may have no pages.
  const { pages, sound } =
    first === end || limit === SMALL_PAGE
      ? { pages: [], sound: true }
      : await smallPagesOf(read, { first, end, limit, littleEndian: false });
  if (!sound) streams.broken(MAIN_STREAM);
  return (made) => ({
    pages,
    read: async (page) => {
      const bytes = await streams.exactly(page * SMALL_PAGE, SMALL_PAGE);
      if (bytes === null) return null;
      const read = smallEntriesOf(bytes, { littleEndian: false, changes: (record) => record });
      if (!read.sound) streams.broken(MAIN_STREAM);
      return read.entries.map(made);
    },
  });
}

/** The records of a table behind their number, which is written twice; null for a file that has none. */
async function recordsOf(streams: Streams, { first, end }: Zone, size: number): Promise<DataView | null> {
  if (first === end) return null;
  const count = await streams.held(streams.main, first * SMALL_PAGE, 4);
  if (count === null) return null;
  const number = viewOf(count).getUint16(0);
  if (number !== viewOf(count).getUint16(2) || 4 + size * number > (end - first) * SMALL_PAGE) {
    streams.broken(MAIN_STREAM);
    return null;
  }
  const bytes = await streams.held(streams.main, first * SMALL_PAGE + 4, size * number);
  return bytes === null ? null : viewOf(bytes);
}

/** The headers and footers among the paragraphs before a place in the text: those that follow one another and are shown
 * on the same pages are one. */
async function headsOf(paragraphs: (made: Made) => Pages, streams: Streams, before: number): Promise<readonly Head[]> {
  const heads: Head[] = [];
  const { pages, read } = paragraphs((entry) => entry);
  for (const [n, { page }] of pages.entries()) {
    if (n % 256 === 0) await streams.breathe();
    for (const entry of (await read(page)) ?? []) {
      const kind = (entry.value?.[KIND_AT] ?? 0) >>> 4;
      const last = heads.at(-1);
      const from = Math.max(last?.to ?? 0, entry.from - SMALL_PAGE);
      const to = Math.min(before, entry.to - SMALL_PAGE);
      if (kind === 0 || to <= from) continue;
      if (last?.to === from && last.kind === kind) last.to = to;
      else heads.push({ from, to, kind });
    }
  }
  return heads;
}

type Note = { readonly mark: number; readonly from: number };

/** The notes in the order of their texts, each by the place of its mark and that of its text, which ends where the next
 * begins. The table's last may be of neither, and ends the one before it. */
function notesOf(table: DataView | null, streams: Streams, length: number): readonly Note[] {
  const notes: Note[] = [];
  const count = (table?.byteLength ?? 0) / 8;
  for (let n = 0; table !== null && n < count; n++) {
    const [mark, from] = [table.getUint32(8 * n), table.getUint32(8 * n + 4)];
    if (n === count - 1 && (from >= length || mark >= length)) break;
    if (from < (notes.at(-1)?.from ?? 0) || from > length || mark > length) {
      streams.broken(MAIN_STREAM);
      break;
    }
    notes.push({ mark, from });
  }
  return notes;
}

/** Where each section ends in the body, from its beginning on. */
function sectionsOf(table: DataView | null, streams: Streams, body: Body): readonly number[] {
  const ends = [0];
  let last = 0;
  for (let at = 0; table !== null && at < table.byteLength; at += 10) {
    const end = table.getUint32(at);
    if (end < last) {
      streams.broken(MAIN_STREAM, false);
      break;
    }
    last = end;
    const own = body.at(end);
    if (own > (ends.at(-1) ?? 0) && own < body.length) ends.push(own);
  }
  return [...ends, body.length];
}
