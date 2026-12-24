// Word for Windows 1 and 2. Their head, tables of places, pieces and pages of properties are laid as Word 6 lays them;
// what differs is the codes of the changes, a run's properties, which are fields and no list, the style sheet and the
// list of fonts. Both keep a byte for each character. Where the descriptions of Word 1 differ, the one that is of Word 1
// alone is followed: past the places the two versions share it says where the rest are, and agrees with itself.

import type { DocumentProperties, UnreadCode } from "../../../contract.ts";
import { unread } from "../../units.ts";
import { encodingIn, encodingRead, NO_CHARACTER, narrow, pageOfCharset, pageOfHead, SYMBOLS } from "../charset.ts";
import { textsOf, timeOf } from "../lists.ts";
import { MAIN_STREAM } from "../names.ts";
import { list, type OldChange } from "../sprm.ts";
import { locked, malformed, stop } from "../stop.ts";
import { placesOf, type Streams } from "../streams.ts";
import {
  COMMENT_BYTES,
  comment,
  type Entry,
  type Family,
  type HeaderKinds,
  type Older,
  type OlderTable,
  type Pages,
  places,
  type RunTold,
  type StyleMade,
  styles,
} from "./form.ts";

const u16 = (b: Uint8Array, at: number): number => (b[at] ?? 0) | ((b[at + 1] ?? 0) << 8);
const u32 = (b: Uint8Array, at: number): number => (u16(b, at) | (u16(b, at + 2) << 16)) >>> 0;
const NOTHING = new Uint8Array(0);

/** The mark a version's files begin with, its number, and where its head says what the two say in different places. */
type Version = {
  readonly mark: number;
  readonly number: number;
  readonly settings: number;
  readonly associations: number;
  readonly pieces: number;
  /** Where its settings have the times it was made and last saved, and how often it was saved, where that is known. */
  readonly created: number;
  readonly saves: number | null;
  /** Where the last that is read of its head ends, and the bytes of the mark that ends a paragraph. */
  readonly end: number;
  readonly ending: number;
};
const ONE: Version = {
  mark: 0x9b,
  number: 33,
  settings: 0x106,
  associations: 0x10c,
  pieces: 0x112,
  created: 34,
  saves: 46,
  end: 0x118,
  ending: 2,
};
const TWO: Version = {
  mark: 0xdb,
  number: 45,
  settings: 0x112,
  associations: 0x118,
  pieces: 0x11e,
  created: 20,
  saves: null,
  end: 0x146,
  ending: 1,
};
/** The number of Word 6, below which every number is of a Word before it. */
const LATER = 101;

/** Whether a file begins as one of either's, of whatever number: two bytes, and a number no text has in that place. */
export function beginsAsWindows(head: Uint8Array): boolean {
  const version = u16(head, 2);
  return head[1] === 0xa5 && (head[0] === 0x9b || head[0] === 0xdb) && version > 0 && version < LATER;
}

// The places in the head that both versions share.
const HEAD = {
  language: 0x06,
  glossary: 0x08,
  flags: 0x0a,
  charset: 0x14,
  textFrom: 0x18,
  textTo: 0x1c,
  lengths: 0x34,
  styles: 0x5e,
  footnoteMarks: 0x64,
  footnoteTexts: 0x6a,
  commentMarks: 0x70,
  commentTexts: 0x76,
  sections: 0x7c,
  headerTexts: 0x9a,
  runPages: 0xa0,
  paragraphPages: 0xa6,
  fonts: 0xb2,
  bookmarkNames: 0xd6,
  bookmarkStarts: 0xdc,
  macroPlaces: 0xee,
  macroNames: 0xf4,
  // Word 2's alone: who commented, and the first page of properties of runs, of paragraphs, and the count of each.
  commentAuthors: 0x130,
  firstPages: 0x13e,
  pageCounts: 0x142,
} as const;
/** The tables that are in Word 6's own form. */
const SHARED = [
  "footnoteMarks",
  "footnoteTexts",
  "commentTexts",
  "headerTexts",
  "bookmarkNames",
  "bookmarkStarts",
] as const satisfies readonly OlderTable[];
const TEMPLATE = 0x0001;
const PIECED = 0x0004;
// The description of Word 1 has nothing here and another asks it of both: a file that says so is taken at its word.
const ENCRYPTED = 0x0100;

export const windows: Family = { begins: beginsAsWindows, open };

async function open(head: Uint8Array, streams: Streams): Promise<Older | null> {
  const version = [ONE, TWO].find(({ mark, number }) => mark === head[0] && number === u16(head, 2));
  if (version === undefined) return null;
  const flags = u16(head, HEAD.flags);
  if ((flags & ENCRYPTED) !== 0) return stop(locked);
  const table = async (at: number, textLost = true): Promise<Uint8Array | null> => {
    const length = u16(head, at + 4);
    return length === 0 ? null : streams.held(streams.main, u32(head, at), length, textLost);
  };

  const [body = 0, footnotes = 0, headers = 0, macros = 0, comments = 0] = [0, 1, 2, 3, 4].map((n) =>
    u32(head, HEAD.lengths + 4 * n),
  );
  const length = body + footnotes + headers + macros + comments;
  const { pieces, untold } =
    (flags & PIECED) !== 0
      ? piecesOf(await table(version.pieces), version, length, () => streams.broken(MAIN_STREAM))
      : { pieces: wholeText(u32(head, HEAD.textFrom), u32(head, HEAD.textTo)), untold: [] };
  const shown = pieces.filter((piece) => piece.length > 0);
  // Text said to stand in the head is none.
  if (length === 0 || !shown.some(({ at }) => at < streams.main.size) || shown.some(({ at }) => at < version.end))
    return stop(malformed(MAIN_STREAM));
  // A mark that ends the text may be counted in none of its parts; other words of no part are stated.
  if (shown.reduce((n, piece) => n + piece.length, 0) > length + version.ending) streams.broken(MAIN_STREAM);
  const end = pieces.reduce((last, piece) => Math.max(last, piece.at + piece.length), 0);

  const { codePage, encoding } = pageOf(head, version);
  const fonts = fontsOf(await table(HEAD.fonts), version);
  const tables: { [T in OlderTable]?: Uint8Array } = {};
  const keep = async (name: OlderTable, at: number): Promise<void> => {
    const b = await table(at);
    if (b !== null) tables[name] = b;
  };
  for (const name of SHARED) await keep(name, HEAD[name]);
  await keep("associations", version.associations);
  if (version === TWO) {
    await keep("commentMarks", HEAD.commentMarks);
    await keep("commentAuthors", HEAD.commentAuthors);
  } else {
    const marks = marksOfOne(await table(HEAD.commentMarks), tables.commentTexts);
    if (marks !== null) tables.commentMarks = marks;
  }
  const sheet = await table(HEAD.styles);
  tables.styles = styles(stylesOf(sheet ?? NOTHING, version, () => sheet !== null && streams.broken(MAIN_STREAM)));
  const sections = placesOf(await table(HEAD.sections, false), SECTION_BYTES);
  if (sections.count > 0)
    tables.sections = places(
      Array.from({ length: sections.count + 1 }, (_, n) => sections.cp(n)),
      12,
    );
  const settings = (await table(version.settings, false)) ?? NOTHING;

  return {
    template: (flags & TEMPLATE) !== 0,
    // A list of places with one place alone, or of names with its length alone, is empty.
    macros: macros > 0 || u16(head, HEAD.macroPlaces + 4) > 4 || u16(head, HEAD.macroNames + 4) > 2,
    glossary: u16(head, HEAD.glossary) > 0,
    codePage,
    encoding,
    decode: decoding(codePage, fonts),
    lengths: { body, footnotes, headers, macros, comments },
    pieces,
    runs: await pagesOf(streams, head, version, "runs", end),
    paragraphs: await pagesOf(streams, head, version, "paragraphs", end),
    fonts,
    tables,
    headers: headersOf(streams, settings[1] ?? 0, version, (n) => sections.record(n).getUint32(2, true)),
    // Their pictures' head is shorter than Word 6's and begins as it does.
    picture: null,
    properties: propertiesOf(tables.associations ?? null, settings, codePage, version),
    unread: [],
    untold: untold.map((code) => unread(code, false, { part: MAIN_STREAM })),
  };
}

// ---- the text ----

type Pieces = Older["pieces"];

/** The text of a file saved whole; what stands past where the head says it ends is none of it. */
const wholeText = (from: number, to: number): Pieces => [{ length: Math.max(0, to - from), at: from, changes: null }];

/** The pieces of a file saved in haste: lists of changes, then the pieces' table behind its length, which has two bytes
 * where Word 6's has four. No description says that Word 1 writes them so too: its own are read only where the table
 * fills what is stated of it and its pieces reach the end of the text. Told with them is what their changes leave
 * untold. */
function piecesOf(
  b: Uint8Array | null,
  version: Version,
  length: number,
  lost: () => void,
): { readonly pieces: Pieces; readonly untold: readonly UnreadCode[] } {
  if (b === null) return stop(malformed(MAIN_STREAM));
  const lists: { readonly made: Uint8Array; readonly from: Uint8Array }[] = [];
  let at = 0;
  while (b[at] === 1) {
    const size = u16(b, at + 1);
    const from = b.subarray(at + 3, at + 3 + size);
    lists.push({ made: list(changed(from, version)), from });
    at += 3 + size;
  }
  const size = u16(b, at + 1);
  const from = at + 3;
  const table = placesOf(b.subarray(from, from + size), 8);
  const sound =
    b[at] === 2 && table.count > 0 && from + size <= b.length && 4 + 12 * table.count === size && table.cp(0) === 0;
  if (!sound || (version === ONE && (from + size !== b.length || table.cp(table.count) < length)))
    return stop(malformed(MAIN_STREAM));
  const untold = new Set<UnreadCode>();
  const pieces = Array.from({ length: table.count }, (_, n) => {
    const [first, end] = [table.cp(n), table.cp(n + 1)];
    if (end < first) return stop(malformed(MAIN_STREAM));
    const record = table.record(n);
    const property = record.getUint16(6, true);
    // A piece names one of the lists, or holds one change of a byte itself.
    const own = (property & 1) !== 0 ? lists[property >>> 1] : undefined;
    if ((property & 1) !== 0 && own === undefined) lost();
    const code = (property >>> 1) & 0x7f;
    const short = (property & 1) === 0 && code !== 0 ? Uint8Array.of(code, property >>> 8) : NOTHING;
    if (end > first)
      for (const { code } of changesIn(own?.from ?? short, version)) {
        const what = UNTOLD.get(code);
        if (what !== undefined) untold.add(what);
      }
    const one = changed(short, version);
    return {
      length: end - first,
      at: record.getUint32(2, true),
      changes: own?.made ?? (one.length > 0 ? list(one) : null),
    };
  });
  return { pieces, untold: [...untold] };
}

// Word 1 names the country by its telephone's number where a Windows language's would be greater; those written in
// windows-1252 are not here.
const OF_COUNTRY: ReadonlyMap<number, number> = new Map([
  [7, 1251],
  [30, 1253],
  [36, 1250],
  [42, 1250],
  [48, 1250],
  [90, 1254],
]);
const COUNTRIES = 999;

function pageOf(head: Uint8Array, version: Version): Pick<Older, "codePage" | "encoding"> {
  const language = u16(head, HEAD.language);
  if (version === TWO) {
    const charset = u16(head, HEAD.charset);
    const codePage = pageOfHead(charset, language);
    return { codePage, encoding: encodingRead(charset, codePage) };
  }
  const codePage = language < COUNTRIES ? (OF_COUNTRY.get(language) ?? 1252) : pageOfHead(0, language);
  return { codePage, encoding: encodingIn(codePage, true) };
}

/** A paragraph ends at its CR; the LF Word 1 puts after each is a place of the document that shows nothing. */
function decoding(codePage: number, fonts: ReadonlyMap<number, number>): NonNullable<Older["decode"]> {
  const ways = new Map<number, ReturnType<typeof narrow>>();
  return (bytes: Uint8Array, { font }: RunTold, last: boolean): string => {
    const page = pageOfCharset(fonts.get(font ?? -1) ?? 0) ?? codePage;
    let way = ways.get(page);
    if (way === undefined) {
      way = narrow(page);
      ways.set(page, way);
    }
    return way(bytes, last).replaceAll("\n", NO_CHARACTER);
  };
}

// Word 1 states no character set of a font. Its first three are in no list, the second of them Symbol; of the listed,
// these are of symbols.
const UNLISTED = 3;
const SYMBOL = 1;
const OF_SYMBOLS: ReadonlySet<string> = new Set(["symbol", "symbol set", "wingdings", "itc zapf dingbats"]);

/** The character sets of the fonts that name one: each stands behind its length, with two bytes before its name, the
 * second in Word 2 its character set, and in Word 1 the first alone. */
function fontsOf(b: Uint8Array | null, version: Version): ReadonlyMap<number, number> {
  const fonts = new Map<number, number>(version === ONE ? [[SYMBOL, SYMBOLS]] : []);
  if (b === null) return fonts;
  const end = Math.min(b.length, u16(b, 0));
  for (let at = 2, n = version === ONE ? UNLISTED : 0; at < end; at += 1 + (b[at] ?? 0), n++) {
    const font = b.subarray(at + 1, Math.min(end, at + 1 + (b[at] ?? 0)));
    if (version === TWO) {
      const charset = font[1] ?? 0;
      if (charset === SYMBOLS || pageOfCharset(charset) !== null) fonts.set(n, charset);
    } else {
      const name = String.fromCharCode(...font.subarray(1)).split("\0")[0] ?? "";
      if (OF_SYMBOLS.has(name.toLowerCase())) fonts.set(n, SYMBOLS);
    }
  }
  return fonts;
}

// ---- the changes of properties ----

/** The bytes of the values of codes, by how many they are; a code in none of these ends its list. */
const VALUES: ReadonlyMap<number, number> = new Map(
  (
    [
      [0, "0 52 58"],
      [
        1,
        "2 4-14 24 25 29 37 44 50 51 53-55 60-67 69 73-77 80 81 84-87 94 112 114 117 118 121 122 125-128 133 134 137 138 149",
      ],
      [
        2,
        "16-22 26-28 30-36 38-43 45-49 68 71 72 82 83 96-99 115 116 119 120 123 124 129-132 135 136 139-148 153 159 161 162",
      ],
      [3, "70"],
      [4, "158 160 164"],
      [5, "157 163"],
    ] as const
  ).flatMap(([size, codes]) =>
    codes.split(" ").flatMap((span): [number, number][] => {
      const [from = 0, to = from] = span.split("-").map(Number);
      return Array.from({ length: to - from + 1 }, (_, i) => [from + i, size]);
    }),
  ),
);
/** Those whose value stands behind a byte of its length, and in Word 1 the kind of a paragraph's number too. */
const MEASURED: ReadonlySet<number> = new Set([3, 15, 23, 57, 78, 95, 155]);
const NUMBER_KIND = 12;
const POSITION = 76;
const TAB_STOPS = 23;
const ROWS: ReadonlySet<number> = new Set([152, 154]);
const HEADER_KINDS = 128;
const CELL_BYTES = 10;

/** The changes in a list, each by its code and its value. One that runs past its list ends it. */
function* changesIn(
  b: Uint8Array,
  version: Version,
): Generator<{ readonly code: number; readonly value: Uint8Array }, void> {
  for (let p = 0; p < b.length; ) {
    const code = b[p++] ?? 0;
    let size = VALUES.get(code);
    if (version === ONE && code === POSITION) size = 2;
    if (MEASURED.has(code) || (version === ONE && code === NUMBER_KIND)) {
      size = b[p++] ?? 0;
      if (code === TAB_STOPS && size === 255) {
        const removed = 4 * (b[p] ?? 0);
        size = 2 + removed + 3 * (b[p + 1 + removed] ?? 0);
      }
    } else if (ROWS.has(code)) {
      const stated = u16(b, p);
      p += 2;
      // The length counts one byte more than follows it; by one description Word 1's does not, which its cells tell.
      const cells = b[p] ?? 0;
      size = 1 + 2 * (cells + 1) + CELL_BYTES * cells === stated ? stated : Math.max(0, stated - 1);
    }
    if (size === undefined || p + size > b.length) return;
    yield { code, value: b.subarray(p, p + size) };
    p += size;
  }
}

// The codes that say what the reader asks, by the name Word 6's have.
const NAMES: ReadonlyMap<number, OldChange[0]> = new Map([
  [2, "style"],
  [13, "numbered"],
  [24, "inTable"],
  [25, "rowEnd"],
  [53, "deleted"],
  [54, "inserted"],
  [57, "unformatted"],
  [58, "plain"],
  [62, "struck"],
  [67, "hidden"],
  [68, "font"],
  [152, "row"],
  [154, "row"],
  [161, "mergeAcross"],
]);

/** The changes of a piece whose values are in a form no description gives, by what cannot be told for them: a table that
 * makes styles others, a heading made deeper, and formatting given back to the style, hiding among it. */
// canon:8ghvb1 — Undetermined is a first-class answer
const UNTOLD: ReadonlyMap<number, UnreadCode> = new Map([
  [3, "styles-untold"],
  [4, "styles-untold"],
  [78, "hidden-words-untold"],
]);

/** What of a list the reader asks. A style is named by its code, which is its place in the sheet made for it. */
function changed(b: Uint8Array, version: Version): OldChange[] {
  const all: OldChange[] = [];
  for (const { code, value } of changesIn(b, version)) {
    const name = NAMES.get(code);
    // Word 2 has a change for a deletion, and what it strikes out is none.
    if (name !== undefined && !(name === "struck" && version === TWO)) all.push([name, value]);
  }
  return all;
}

/** A run's properties: a record of fixed fields, cut after the last that is not zero. Bits that turn about what the
 * style says are Word 6's value for that. A bit in Word 1 says that words are struck out; whether that was a deletion
 * no description tells. Whose change it was and when, neither's record or list of changes has a place for. */
function ofRun(b: Uint8Array, version: Version): OldChange[] {
  const all: OldChange[] = [];
  const [first, second, given] = [b[0] ?? 0, b[1] ?? 0, b[2] ?? 0];
  if ((first & 0x80) !== 0) all.push(["hidden", 0x81]);
  if ((second & 0x01) !== 0) all.push(["inserted", 1]);
  const special = (second & 0x02) !== 0;
  if (version === ONE) {
    if ((first & 0x04) !== 0) all.push(["struck", 1]);
    if ((second & 0x08) !== 0) all.push(["font", u16(b, 2)]);
    // The highest byte of a picture's place is not of it.
    if (special) all.push(["pictureAt", u32(b, 8) & 0xffffff]);
    return all;
  }
  // By one description the bit after this one tells a deletion; the other calls that an outline, and is followed.
  if ((first & 0x04) !== 0) all.push(["deleted", 1]);
  if ((given & 0x02) !== 0) all.push(["font", u16(b, 4)]);
  // One description has a picture's place at 14 and one, with what is written from the right before it, at 20.
  if (special) all.push(["pictureAt", u32(b, b.length > 18 ? 20 : 14)]);
  if ((second & 0x08) !== 0) all.push(["object", 1]);
  return all;
}

// ---- the pages of properties ----

const PAGE = 512;
const COUNT_AT = PAGE - 1;

async function pagesOf(
  streams: Streams,
  head: Uint8Array,
  version: Version,
  of: "runs" | "paragraphs",
  end: number,
): Promise<Pages> {
  const second = of === "paragraphs" ? 1 : 0;
  const at = [HEAD.runPages, HEAD.paragraphPages][second] ?? 0;
  const length = u16(head, at + 4);
  const table = placesOf(length === 0 ? null : await streams.held(streams.main, u32(head, at), length), 2);
  const pages = Array.from({ length: table.count }, (_, n) => ({
    from: table.cp(n),
    page: table.record(n).getUint16(0, true),
  }));
  const first = version === TWO ? u16(head, HEAD.firstPages + 2 * second) : 0;
  const count = u16(head, HEAD.pageCounts + 2 * second);
  // As Word 6, Word 2 may leave its table short of the pages it wrote, which then follow one another.
  if (first > 0 && count > pages.length) {
    pages.length = 0;
    for (let page = first; page < first + count; page++) {
      const begin = await streams.exactly(page * PAGE, 4);
      if (begin === null) break;
      pages.push({ from: u32(begin, 0), page });
      if (pages.length % 256 === 0) await streams.breathe();
    }
  }
  const read = async (page: number): Promise<readonly Entry<Uint8Array | null>[] | null> => {
    const bytes = await streams.exactly(page * PAGE, PAGE);
    return bytes === null
      ? null
      : entriesOf(bytes, version, of === "runs" ? runValue : paragraphValue, () => streams.broken(MAIN_STREAM));
  };
  const last = pages.at(-1);
  // Text that no page is of has properties, hidden words among them, that cannot be told.
  if (((last === undefined ? null : await read(last.page))?.at(-1)?.to ?? 0) < end) streams.broken(MAIN_STREAM);
  return { pages, read };
}

/** The list an entry's record gives, from where it stands in its page, or null for one that leaves the page. */
type Value = (page: Uint8Array, at: number, version: Version) => OldChange[] | null;

const runValue: Value = (page, at, version) => {
  const end = at + 1 + (page[at] ?? 0);
  return end > COUNT_AT ? null : ofRun(page.subarray(at + 1, end), version);
};

const LIST_AT = 8;
/** A count of pairs of bytes, the style, six bytes of the lines' heights and the changes. Whether the last byte belongs to
 * them is told either way; it is taken, and is no change where it is one too many. */
const paragraphValue: Value = (page, at, version) => {
  if (at + 1 >= COUNT_AT) return null;
  const end = Math.min(COUNT_AT, at + 1 + 2 * (page[at] ?? 0));
  return [["style", page[at + 1] ?? 0], ...changed(page.subarray(at + LIST_AT, Math.max(at + LIST_AT, end)), version)];
};

/** A page's entries: the places in the file each begins at, one more that ends the last, then a byte for each that says
 * where its record stands, counted in pairs, 0 for none. The first that goes back ends them. */
function entriesOf(
  page: Uint8Array,
  version: Version,
  value: Value,
  broken: () => void,
): readonly Entry<Uint8Array | null>[] | null {
  const count = page[COUNT_AT] ?? 0;
  const records = 4 * (count + 1);
  if (count === 0 || records + count > COUNT_AT) return null;
  const entries: Entry<Uint8Array | null>[] = [];
  for (let n = 0; n < count; n++) {
    const [from, to] = [u32(page, 4 * n), u32(page, 4 * n + 4)];
    if (to < from) {
      broken();
      break;
    }
    const at = 2 * (page[records + n] ?? 0);
    const says = at === 0 ? [] : value(page, at, version);
    if (says === null) broken();
    entries.push({ from, to, value: says === null || says.length === 0 ? null : list(says) });
  }
  return entries;
}

// ---- the styles ----

// The codes of Word's own styles: the one with no base, on which others are based, and its headings, whose first level
// has the highest.
const BASE_OF_ALL = 222;
const HEADINGS = { ninth: 246, first: 254 };
const CODES = 256;

/** The styles by their codes, which are their places in the sheet made here. The headings are there whatever the file's
 * own sheet has, since their codes alone say what they are. */
function stylesOf(b: Uint8Array, version: Version, broken: () => void): readonly (StyleMade | null)[] {
  const own = u16(b, 0);
  let at = 2;
  // A group of records states its own bytes, itself among them. A length of 255 is that of a style no one defined.
  const group = (): (Uint8Array | null)[] => {
    const end = at + u16(b, at);
    const all: (Uint8Array | null)[] = [];
    let p = at + 2;
    while (p < Math.min(end, b.length) && all.length < CODES) {
      const length = b[p++] ?? 0;
      all.push(length === 0xff ? null : b.subarray(p, p + length));
      if (length !== 0xff) p += length;
    }
    if (p !== end) broken();
    at = Math.max(at, end);
    return all;
  };
  const [names, runs, paragraphs] = [group(), group(), group()];
  const relations = at + 2;
  if (relations + 2 * u16(b, at) > b.length) broken();
  const made: (StyleMade | null)[] = new Array(CODES).fill(null);
  const heading = (code: number): number | null =>
    code >= HEADINGS.ninth && code <= HEADINGS.first ? HEADINGS.first + 1 - code : null;
  for (let code: number = HEADINGS.ninth; code <= HEADINGS.first; code++)
    made[code] = { name: NOTHING, builtIn: heading(code), basedOn: null, paragraph: NOTHING, run: NOTHING };
  for (const [n, name] of names.entries()) {
    if (name === null) continue;
    // Word's own come first, and their codes count up to the last there is; those after them count on from 0.
    const code = (n - own) & 0xff;
    const base = n < u16(b, at) ? b[relations + 2 * n + 1] : undefined;
    made[code] = {
      name,
      builtIn: heading(code),
      basedOn: base === undefined || base === code || base === BASE_OF_ALL ? null : base,
      paragraph: list(changed((paragraphs[n] ?? NOTHING).subarray(LIST_AT - 1), version)),
      run: list(ofRun(runs[n] ?? NOTHING, version)),
    };
  }
  return made;
}

// ---- beside the body ----

const SECTION_BYTES = 6;
const NO_CHANGES = 0xffffffff;

/** Which headers and footers there are: Word 6's bits, those of the lines before notes in the settings, and a section's
 * in its changes, whose length is one byte where Word 6's is two. */
const headersOf = (
  streams: Streams,
  separators: number,
  version: Version,
  changesAt: (section: number) => number,
): HeaderKinds => ({
  separators,
  async ofSection(section) {
    const at = changesAt(section);
    if (at === NO_CHANGES) return 0;
    const length = (await streams.exactly(at, 1))?.[0];
    const b = length === undefined ? null : await streams.exactly(at + 1, length);
    if (b === null) {
      streams.broken(MAIN_STREAM, false);
      return 0;
    }
    let kinds = 0;
    for (const { code, value } of changesIn(b, version)) if (code === HEADER_KINDS) kinds = value[0] ?? 0;
    return kinds;
  },
});

/** The places of Word 1's comments. What it keeps with each, their initials perhaps, no description tells: the bytes of a
 * record follow from how many texts there are, and nothing is said of them. */
function marksOfOne(b: Uint8Array | null, texts: Uint8Array | undefined): Uint8Array | null {
  // The texts' places are one more than theirs, whose last is the end.
  const count = Math.floor((texts?.length ?? 0) / 4) - 2;
  if (b === null || count < 1 || 4 * (count + 1) > b.length) return null;
  const none = comment(NOTHING);
  return places(
    Array.from({ length: count + 1 }, (_, n) => u32(b, 4 * n)),
    COMMENT_BYTES,
    new Array(count).fill(none),
  );
}

// The places of these in the list of what goes with the file, by the order of their texts.
const TITLE = 2;
const AUTHOR = 6;
const LAST_AUTHOR = 7;

function propertiesOf(
  associations: Uint8Array | null,
  settings: Uint8Array,
  codePage: number,
  { created, saves }: Version,
): DocumentProperties {
  const texts = textsOf(associations, { old: true, tablesPage: codePage });
  const time = (at: number): string | null => (at + 4 <= settings.length ? timeOf(u32(settings, at)) : null);
  return {
    creator: texts[AUTHOR] || null,
    lastModifiedBy: texts[LAST_AUTHOR] || null,
    created: time(created),
    modified: time(created + 4),
    title: texts[TITLE] || null,
    revision: saves !== null && saves + 2 <= settings.length ? String(u16(settings, saves)) : null,
  };
}
