// Word 1, 3, 4 and 5 for the Macintosh, whose numbers have the high byte first and whose text is in the Macintosh's own
// characters. Word 6 for the Macintosh writes a compound file, as Windows' does. Word 1 is read by `macintosh-first.ts`;
// this reads the others, which keep their tables much as Word 6 does. Where the descriptions of them (libmwaw's, antiword's)
// say nothing or not the same, what is taken is said there: most of it is what Word 1 and 2 for Windows, which share
// their tables and numbers, are known to do.

import type { DocumentProperties } from "../../../contract.ts";
import { codePageDecoder } from "../../ole/text.ts";
import { unread } from "../../units.ts";
import { encodingIn } from "../charset.ts";
import { MAIN_STREAM } from "../names.ts";
import { list, type OldChange } from "../sprm.ts";
import { locked, malformed, stop } from "../stop.ts";
import type { Streams } from "../streams.ts";
import { type Entry, type Family, type HeaderKinds, type Older, type Pages, places } from "./form.ts";
import {
  changesIn,
  changesOf,
  changesOfRun,
  KINDS,
  ofMarks,
  restyles,
  styleSheet,
  u16,
  viewOf,
} from "./macintosh-changes.ts";
import { openFirst } from "./macintosh-first.ts";
import { decoding, fontsOf, MARKS, namesOfFonts, ROMAN } from "./macintosh-text.ts";

/** The least a file of theirs is long: what stands before the text of the first, and the head of the others. */
const LEAST = 0x80;

/** Whether a file begins as one of Word's for the Macintosh. The two numbers after the letters say which; one that is
 * not known is a Word's too where it is small, and has then a zero no text has. */
export function beginsAsMacintosh(head: Uint8Array): boolean {
  return head.length >= LEAST && head[0] === 0xfe && [0x32, 0x34, 0x37].includes(head[1] ?? 0) && head[2] === 0;
}

const VERSIONS: ReadonlyMap<number, 1 | 3 | 4 | 5> = new Map([
  [0xfe320000, 1],
  [0xfe340000, 3],
  [0xfe37001c, 4],
  [0xfe370023, 5],
]);

export const macintosh: Family = {
  begins: beginsAsMacintosh,
  async open(head, streams) {
    const version = VERSIONS.get(viewOf(head).getUint32(0));
    if (version === undefined) return null;
    const whole = new Uint8Array(HEAD);
    whole.set(head.subarray(0, HEAD));
    return version === 1 ? openFirst(viewOf(whole), streams) : openLater(viewOf(whole), streams, version);
  },
};

const HEAD = 0x100;

/** Where the head of Word 3 and that of 4 and 5 say things. */
const OF_3 = { textEnd: 0x0e, lengths: 0x7c, tables: 0x1e, pieces: 14 } as const;
const OF_LATER = { textAt: 0x14, textEnd: 0x18, lengths: 0x24, tables: 0x40, pieces: 18 } as const;
const TEXT_OF_3 = 0x100;
/** Two bytes of flags. That a file is locked, and that it is a template, no description says: these are Windows Word's
 * bits, whose bytes have them the other way round, as is told of the others. In Word 3 neither is known. */
const FLAGS = 0x0a;
const TEMPLATE = 0x8000;
const FAST_SAVED = 0x2000;
const LOCKED = 0x0080;

/** The tables by their numbers in the head's list of them, those from `objects` on in Word 5 alone. */
const TABLES = {
  styles: 1,
  noteMarks: 2,
  noteTexts: 3,
  sections: 4,
  glossary: 6,
  headers: 8,
  runs: 9,
  paragraphs: 10,
  settings: 15,
  fontNames: 21,
  objects: 22,
  summary: 24,
  headerObjects: 29,
} as const;
const FIRST_OF_5 = 20;
/** Two numbers stand in the list before those of Word 5. */
const BEFORE_5 = 4;
const TABLE = 6;
const OBJECT = 14;
/** The style sheet may be longer than the list of tables says: one description takes up to a hundred bytes more for its
 * records, and then two for each style. */
const STYLES_OVER = 100 + 2 * 0x101;

async function openLater(v: DataView, streams: Streams, version: 3 | 4 | 5): Promise<Older> {
  const { main } = streams;
  const small = version === 3;
  const of = small ? OF_3 : OF_LATER;
  const flags = small ? 0 : v.getUint16(FLAGS);
  if ((flags & LOCKED) !== 0) return stop(locked);
  const lost = (textLost = true): void => streams.broken(MAIN_STREAM, textLost);
  const where = (n: number): { readonly offset: number; readonly length: number } => {
    const at = of.tables + TABLE * n + (n >= FIRST_OF_5 ? BEFORE_5 : 0);
    return { offset: v.getUint32(at), length: v.getUint16(at + 4) };
  };
  const table = async (n: number, textLost = true): Promise<Uint8Array | null> => {
    const { offset, length } = where(n);
    return length === 0 || (n >= FIRST_OF_5 && version !== 5) ? null : streams.held(main, offset, length, textLost);
  };

  const [body, footnotes, headers] = [0, 4, 8].map((at) => v.getUint32(of.lengths + at)) as [number, number, number];
  const textAt = small ? TEXT_OF_3 : v.getUint32(OF_LATER.textAt);
  const text = { at: textAt, length: v.getUint32(of.textEnd) - textAt, told: body + footnotes + headers };
  const { pieces, restyled } = await piecesOf(await table(of.pieces), where(of.pieces).length > 0, lost);
  // Without its pieces the text of a file saved in haste stands in no order that can be told.
  if (pieces === null && ((flags & FAST_SAVED) !== 0 || text.length < 0)) return stop(malformed(MAIN_STREAM));
  // Text said to stand in the head is none.
  const least = of.tables + TABLE * FIRST_OF_5;
  if ((pieces ?? [{ ...text, changes: null }]).some(({ at, length }) => length > 0 && at < least))
    return stop(malformed(MAIN_STREAM));
  // A mark that ends the text may be counted in none of its parts.
  if ((pieces?.reduce((n, { length }) => n + length, 0) ?? text.length) > text.told + 1) lost();

  const sheet = where(TABLES.styles);
  const styles =
    sheet.length === 0 || sheet.offset >= main.size
      ? null
      : await streams.held(main, sheet.offset, Math.min(sheet.length + STYLES_OVER, main.size - sheet.offset));
  const made = styles === null ? null : styleSheet(styles, small ? 3 : 7, lost);
  if (sheet.length > 0 && made === null) lost();

  const sections = await table(TABLES.sections, false);
  const ends = sections === null ? [0, body] : cpsOf(sections, 6);
  const settings = small ? v.getUint8(0xbd) : ((await table(TABLES.settings, false))?.[17] ?? 0);
  const headerCps = headers === 0 ? null : await table(TABLES.headers);
  const texts = headerCps === null ? [] : textsOf(headerCps, headers, lost);
  const [noteMarks, noteTexts] = [await table(TABLES.noteMarks, false), await table(TABLES.noteTexts)];
  const fonts = fontsOf(namesOfFonts(await table(TABLES.fontNames), lost));
  // Comments are objects among others, whose records tell which they are and are not opened. The other list has names,
  // which one description takes for comments' and whose place in the list is that of the names of a glossary's texts.
  const objects = [await table(TABLES.objects), await table(TABLES.headerObjects)];
  const unopened = objects.some((b) => b !== null && cpsOf(b, OBJECT).length > 1) || where(TABLES.glossary).length > 2;

  return {
    template: (flags & TEMPLATE) !== 0,
    macros: false,
    glossary: unopened,
    codePage: ROMAN,
    encoding: encodingIn(ROMAN, true),
    decode: decoding(MARKS, fonts.pageOf),
    lengths: { body, footnotes, headers },
    pieces: pieces ?? [{ length: Math.min(text.length, text.told), at: textAt, changes: null }],
    runs: await pagesOf(streams, await table(TABLES.runs), { small, unit: 1 }, (record, from) => [
      ...ofMarks(from),
      ...changesOfRun(record),
    ]),
    // The length of a paragraph's record counts pairs of bytes in Word 4 and 5.
    paragraphs: await pagesOf(streams, await table(TABLES.paragraphs), { small, unit: small ? 1 : 2 }, (record) => [
      ["style", record[0] ?? 0],
      ...changesOf(record.subarray(small ? 3 : 7), lost),
    ]),
    fonts: fonts.symbols,
    tables: {
      ...(made === null ? {} : { styles: made }),
      sections: places(ends, 12),
      ...(noteMarks === null ? {} : { footnoteMarks: places(cpsOf(noteMarks, 2), 2) }),
      ...(noteTexts === null ? {} : { footnoteTexts: places(textsOf(noteTexts, footnotes, lost)) }),
      ...(headerCps === null ? {} : { headerTexts: places(texts) }),
    },
    headers: headers === 0 ? [] : await kindsOf(streams, sections, settings, texts.length - 2, small),
    picture: async () => "unread",
    properties: propertiesOf(await table(TABLES.summary, false), () => lost(false)),
    unread: [],
    // canon:8ghvb1 — Undetermined is a first-class answer
    untold: restyled ? [unread("styles-untold", false, { part: MAIN_STREAM })] : [],
  };
}

/** The places of a table, each of whose records is of so many bytes: one more than there are of them. */
function cpsOf(b: Uint8Array, size: number): number[] {
  const v = viewOf(b);
  const count = Math.floor((b.length - 4) / (4 + size)) + 1;
  return Array.from({ length: Math.max(0, count) }, (_, n) => v.getUint32(4 * n));
}

/** The places of a story's texts, the last of which is of the mark that ends the story. Words the table leaves after its
 * texts are one more, and stated. */
function textsOf(b: Uint8Array, length: number, lost: (textLost: boolean) => void): readonly number[] {
  const cps = cpsOf(b, 0);
  if ((cps.at(-2) ?? length) >= length - 1) return cps;
  lost(false);
  return [...cps.slice(0, -1), length, length];
}

/** The pieces of the text, null for a file that has none, and whether one changes styles in a way that is not read; a
 * file whose table of them is damaged has no text that can be told. */
async function piecesOf(
  b: Uint8Array | null,
  stated: boolean,
  lost: () => void,
): Promise<{ readonly pieces: Older["pieces"] | null; readonly restyled: boolean }> {
  if (!stated) return { pieces: null, restyled: false };
  if (b === null) return stop(malformed(MAIN_STREAM));
  const lists: { readonly made: Uint8Array; readonly from: Uint8Array }[] = [];
  let at = 0;
  for (; b[at] === 1; at += 3 + u16(b, at + 1)) {
    const from = b.subarray(at + 3, at + 3 + u16(b, at + 1));
    lists.push({ made: list(changesOf(from, lost)), from });
  }
  const size = u16(b, at + 1);
  if (b[at] !== 2 || at + 3 + size > b.length) return stop(malformed(MAIN_STREAM));
  const cps = cpsOf(b.subarray(at + 3, at + 3 + size), 8);
  if (cps.length < 2 || cps[0] !== 0) return stop(malformed(MAIN_STREAM));
  const v = viewOf(b);
  let restyled = false;
  const pieces = cps.slice(1).map((to, n) => {
    const length = to - (cps[n] ?? 0);
    if (length < 0) return stop(malformed(MAIN_STREAM));
    const record = at + 3 + 4 * cps.length + 8 * n;
    // The number of a list, or a change that is written here: its code, and a value of one byte.
    const change = u16(b, record + 6);
    if (change >= 0x8000 && lists[change & 0x7fff] === undefined) lost();
    const short = b.subarray(record + 6, record + 8);
    const one = change >= 0x8000 ? lists[change & 0x7fff] : undefined;
    const changes = change >= 0x8000 ? (one?.made ?? null) : change === 0 ? null : list(changesOf(short, lost));
    if (length > 0 && change !== 0) restyled ||= restyles(change >= 0x8000 ? (one?.from ?? new Uint8Array(0)) : short);
    return { length, at: v.getUint32(record + 2), changes };
  });
  return { pieces, restyled };
}

/** The pages of properties, by the table that says where the text of each begins, made Word 6's lists by `changes`, which is
 * given an entry's record and where it begins. Word 3's are `small`; `unit` is what a record's length counts.
 * A page that ends before the next one of the table begins is followed by the page after it in the file; one that begins
 * elsewhere than the table says is followed by none, so that no chain of pages is walked twice. */
async function pagesOf(
  streams: Streams,
  table: Uint8Array | null,
  { small, unit }: { readonly small: boolean; readonly unit: number },
  changes: (record: Uint8Array, from: number) => readonly OldChange[],
): Promise<Pages> {
  const size = small ? 0x80 : 0x200;
  const paged = (page: number): Promise<Uint8Array | null> => streams.exactly(page * size, size);
  const pages: { from: number; page: number }[] = [];
  const starts = table === null ? [] : cpsOf(table, 2);
  // Every text has them, and what one without them hides cannot be told.
  if (starts.length < 2) streams.broken(MAIN_STREAM);
  for (let n = 0; n < starts.length - 1; n++) {
    const [first = 0, next = 0] = [starts[n], starts[n + 1]];
    let page = u16(table as Uint8Array, 4 * starts.length + 2 * n);
    pages.push({ from: first, page });
    if (next < first) break;
    const begun = await paged(page);
    if (!beginsAt(begun, first)) streams.broken(MAIN_STREAM);
    for (let end = beginsAt(begun, first) ? endOf(begun) : null; end !== null && end < next; ) {
      const after = await paged(++page);
      const to = beginsAt(after, end) ? endOf(after) : null;
      if (to === null || to <= end) {
        streams.broken(MAIN_STREAM);
        break;
      }
      pages.push({ from: end, page });
      if (pages.length % 256 === 0) await streams.breathe();
      end = to;
    }
    if (n % 256 === 0) await streams.breathe();
  }
  return {
    pages,
    read: async (number) => {
      const page = await paged(number);
      const count = page?.at(-1) ?? 0;
      if (page === null || endOf(page) === null) return null;
      const v = viewOf(page);
      const entries: Entry<Uint8Array | null>[] = [];
      for (let n = 0; n < count; n++) {
        const [from, to] = [v.getUint32(4 * n), v.getUint32(4 * n + 4)];
        if (to < from) {
          streams.broken(MAIN_STREAM);
          break;
        }
        const at = (page[4 * (count + 1) + n] ?? 0) * (small ? 1 : 2);
        const length = (page[at] ?? 0) * unit;
        const whole = at + 1 + length < size;
        if (at !== 0 && !whole) streams.broken(MAIN_STREAM);
        const record = at === 0 || !whole ? page.subarray(0, 0) : page.subarray(at + 1, at + 1 + length);
        entries.push({ from, to, value: list(changes(record, from)) });
      }
      return entries;
    },
  };
}

/** Whether a page is of the text from a place on. */
const beginsAt = (page: Uint8Array | null, place: number): boolean =>
  page !== null && viewOf(page).getUint32(0) === place;

/** Where the text of a page of properties ends, null for one that is damaged. */
function endOf(page: Uint8Array | null): number | null {
  const count = page?.at(-1) ?? 0;
  if (page === null || count === 0 || 5 * count + 4 >= page.length) return null;
  return viewOf(page).getUint32(4 * count);
}

const HEADER_AND_FOOTER = 0b1010;

/** Which headers and footers the texts are. No description says in full: each section tells a set of bits, which are
 * taken for Word 6's where they come to as many as there are texts; else two for each section are its header and its
 * footer, as one description has them; and what is neither is given unnamed. */
async function kindsOf(
  streams: Streams,
  sections: Uint8Array | null,
  settings: number,
  count: number,
  small: boolean,
): Promise<HeaderKinds> {
  const number = sections === null ? 1 : Math.max(0, cpsOf(sections, 6).length - 1);
  const kinds = new Uint8Array(number);
  const code = small ? KINDS.of3 : KINDS.later;
  for (let n = 0; sections !== null && n < number; n++) {
    if (n % 256 === 0) await streams.breathe();
    const at = viewOf(sections).getUint32(4 * (number + 1) + 6 * n + 2);
    if (at === 0xffffffff) continue;
    const length = (await streams.exactly(at, 1))?.[0];
    const changes = length === undefined ? null : await streams.exactly(at + 1, length);
    if (changes === null) streams.broken(MAIN_STREAM, false);
    else
      for (const [of, value] of changesIn(changes, () => {}, small)) if (of === code) kinds[n] = (value[0] ?? 0) & 0x3f;
  }
  const bits = (flags: number): number => [0, 1, 2, 3, 4, 5].filter((i) => (flags >>> i) & 1).length;
  if (kinds.reduce((n, flags) => n + bits(flags), bits(settings)) === count)
    return { separators: settings, ofSection: async (n) => kinds[n] ?? 0 };
  const pairs = count === 2 * number;
  return { separators: 0, ofSection: async () => (pairs ? HEADER_AND_FOOTER : 0) };
}

/** What Word 5 says of a file: its title, subject, author, version, keywords and who last saved it, each behind its
 * length. */
function propertiesOf(b: Uint8Array | null, lost: () => void): DocumentProperties | null {
  if (b === null) return null;
  const decoder = codePageDecoder(ROMAN);
  const texts: (string | null)[] = [];
  for (let at = 2; at < b.length && texts.length < 6; ) {
    const length = b[at] === 0xff ? 0 : (b[at] ?? 0);
    if (at + 1 + length > b.length) {
      lost();
      break;
    }
    texts.push(decoder.decode(b.subarray(at + 1, at + 1 + length)) || null);
    at += 1 + length;
  }
  const [title = null, , creator = null, , , lastModifiedBy = null] = texts;
  return { title, creator, lastModifiedBy, created: null, modified: null, revision: null };
}
