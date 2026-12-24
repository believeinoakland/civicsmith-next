// The text of a Word file: its characters by their places in the document, wherever the file keeps them, each with the
// properties of its run, and a paragraph's with the mark that ends it. A file saved in haste keeps its text in pieces
// out of order, each with changes of its own; the pieces are read in the document's order, a window at a time.

import type { ListKind, Unread } from "../../contract.ts";
import { type Decoder, decoder } from "../platform.ts";
import { unread } from "../units.ts";
import { extended, isEastAsian, narrow, pageOfCharset, SYMBOLS } from "./charset.ts";
import type { Fib, Range } from "./fib.ts";
import { chosenEntry } from "./form.ts";
import { DATA_STREAM, MAIN_STREAM } from "./names.ts";
import type { Entry, Older } from "./older/form.ts";
import { codeOfShort, isNumber, listOfChange, mappedStyle, SPRM, type Sprm, sprmsOf } from "./sprm.ts";
import { malformed, stop } from "./stop.ts";
import { neededTable, placesOf, type Streams } from "./streams.ts";
import type { DocStyles } from "./styles.ts";
import { mergeIn, type RowDefinition, rowOf } from "./tables.ts";

/** What is asked of a run's properties. */
export type Run = {
  deleted: boolean;
  inserted: boolean;
  /** Whose change it is, by a number in the file's list of authors, and when, in the file's form. */
  insertedBy: number | null;
  insertedAt: number | null;
  deletedBy: number | null;
  deletedAt: number | null;
  struck: boolean;
  /** 0 or 1, or 0x80 for what its style says and 0x81 for the opposite. */
  hidden: number | null;
  style: number | null;
  /** Its characters are marks that stand for something, and no text. */
  special: boolean;
  /** Where its picture is in the data stream, or, for what another program made, the number of its storage. */
  picture: number | null;
  object: boolean;
  data: boolean;
  /** The character a symbol's font code names. */
  symbol: number | null;
  /** In a Word 6 file, its font and that of its East Asian characters, by their places in the file's list, and its own
   * character set. */
  font: number | null;
  eastFont: number | null;
  charset: number | null;
  /** Its characters are those of a font of symbols, and no text. */
  symbols: boolean;
};

/** What is asked of a paragraph's properties. */
export type Marked = {
  style: number;
  outline: number | null;
  /** The list it states itself to be in, by its number from one, 0 for none, and its level there. */
  list: number | null;
  level: number | null;
  /** Whether Word 6 numbers it, null where it says nothing itself. */
  numbered: boolean | null;
  /** How many tables it stands in. */
  depth: number;
  cellEnd: boolean;
  rowEnd: boolean;
  row: RowDefinition | null;
};

/** Characters that follow one another in the document and share a run: `text` has one for each place from `cp`. */
export type Stretch = { readonly cp: number; readonly text: string; readonly run: Run };

type Piece = {
  readonly from: number;
  readonly to: number;
  readonly at: number;
  readonly wide: boolean;
  /** Changes this piece alone makes to its runs' and its paragraphs' properties, and those that settle a run's. */
  readonly changes: Uint8Array | null;
  readonly ofRuns: readonly Sprm[];
  readonly short: { readonly code: number; readonly value: number } | null;
};

const plain = (): Run => ({
  deleted: false,
  inserted: false,
  insertedBy: null,
  insertedAt: null,
  deletedBy: null,
  deletedAt: null,
  struck: false,
  hidden: null,
  style: null,
  special: false,
  picture: null,
  object: false,
  data: false,
  symbol: null,
  font: null,
  eastFont: null,
  charset: null,
  symbols: false,
});

const viewOf = (b: Uint8Array): DataView => new DataView(b.buffer, b.byteOffset, b.byteLength);

/** The most characters read at once. */
const WINDOW = 32_768;

const PAGE = 512;
/** The pages of properties kept, for a text that goes back and forth between them. */
const PAGES = 32;

/** The pages that hold the properties of runs or of paragraphs, found by where the text they are of stands. */
class PropertyPages<T> {
  private readonly streams: Streams;
  private readonly starts: readonly number[];
  private readonly numbers: readonly number[];
  private readonly read: (page: number) => Promise<readonly Entry<T>[] | null>;
  private readonly older: boolean;
  private readonly kept = new Map<
    number,
    { readonly entries: readonly Entry<T>[]; readonly stated: readonly Unread[] }
  >();

  constructor(
    streams: Streams,
    pages: readonly { readonly from: number; readonly page: number }[],
    read: (page: number) => Promise<readonly Entry<T>[] | null>,
  ) {
    this.streams = streams;
    this.starts = pages.map((p) => p.from);
    this.numbers = pages.map((p) => p.page);
    this.read = read;
    this.older = streams.older !== null;
  }

  /** The entry over a byte of the text; one with no value reaches to where the next is known to begin. A file from before
   * Word 6 that has pages has one of all its text, and what a byte that none is of hides cannot be told. */
  async at(offset: number): Promise<Entry<T | null>> {
    const n = lastAtOrBefore(this.starts, offset);
    const next = this.starts[n + 1] ?? Number.POSITIVE_INFINITY;
    if (n < 0 && this.starts.length > 0) this.uncovered();
    if (n < 0) return { from: 0, to: this.starts[0] ?? Number.POSITIVE_INFINITY, value: null };
    const page = await this.page(this.numbers[n] ?? 0);
    let [low, high] = [0, page.length - 1];
    while (low <= high) {
      const middle = (low + high) >> 1;
      const entry = page[middle];
      if (entry === undefined) break;
      if (offset < entry.from) high = middle - 1;
      else if (offset >= entry.to) low = middle + 1;
      else return entry;
    }
    this.uncovered();
    const after = page[low];
    return {
      from: offset,
      to: after !== undefined && after.from > offset ? Math.min(after.from, next) : next,
      value: null,
    };
  }

  // canon:8ghvb1 — Undetermined is a first-class answer
  private uncovered(): void {
    if (this.older) this.streams.broken(MAIN_STREAM);
  }

  private async page(number: number): Promise<readonly Entry<T>[]> {
    const { streams } = this;
    const known = this.kept.get(number);
    if (known !== undefined) {
      // What a page is damaged for is said by every reading that meets it.
      for (const one of known.stated) streams.state(one);
      return known.entries;
    }
    const { value: entries, stated } = await streams.noting(async (): Promise<readonly Entry<T>[]> => {
      const read = await this.read(number);
      if (read !== null) return read;
      streams.broken(MAIN_STREAM);
      return [];
    });
    if (this.kept.size === PAGES)
      for (const oldest of this.kept.keys()) {
        this.kept.delete(oldest);
        break;
      }
    this.kept.set(number, { entries, stated });
    return entries;
  }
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

export class DocText {
  readonly streams: Streams;
  private readonly fib: Fib;
  private readonly pieces: readonly Piece[];
  private readonly starts: readonly number[];
  private readonly runs: PropertyPages<Uint8Array | null>;
  private readonly paragraphs: PropertyPages<Marked>;
  readonly styles: DocStyles;
  /** The character set of each font a Word 6 file lists, by the font's number. */
  private readonly charsets: ReadonlyMap<number, number>;
  /** The first East Asian code page those fonts name, null for none. */
  private readonly eastern: number | null;
  private readonly decoders = new Map<string, OfRun>();
  /** Whether the text runs past what the file holds of it. */
  private cut = false;
  /** The characters read, and those of them put for bytes that are none in their code page. */
  private characters = 0;
  private replaced = 0;

  private constructor(
    streams: Streams,
    fib: Fib,
    pieces: readonly Piece[],
    runs: PropertyPages<Uint8Array | null>,
    paragraphs: PropertyPages<Marked>,
    styles: DocStyles,
    charsets: ReadonlyMap<number, number>,
  ) {
    this.streams = streams;
    this.fib = fib;
    this.pieces = pieces;
    this.starts = pieces.map((p) => p.from);
    this.runs = runs;
    this.paragraphs = paragraphs;
    this.styles = styles;
    this.charsets = charsets;
    this.eastern = [...charsets.values()].map(pageOfCharset).find((page) => page !== null && isEastAsian(page)) ?? null;
  }

  static async open(streams: Streams, fib: Fib, styles: DocStyles): Promise<DocText> {
    const { old } = fib;
    const { older } = streams;
    const by = { streams, styles };
    const runs = await pagesOf(streams, fib, "runs");
    const paragraphs = await pagesOf(streams, fib, "paragraphs");
    if (older !== null)
      return new DocText(
        streams,
        fib,
        piecesOfOlder(older.pieces),
        new PropertyPages(streams, runs, (number) => older.runs.read(number)),
        new PropertyPages(streams, paragraphs, async (number) => {
          const page = await older.paragraphs.read(number);
          return page === null ? null : markedIn(page, (value, room) => markedOf(by, 0, value, old, room));
        }),
        styles,
        older.fonts,
      );
    const page = (number: number): Promise<Uint8Array | null> => streams.exactly(number * PAGE, PAGE);
    return new DocText(
      streams,
      fib,
      await piecesOf(streams, fib),
      new PropertyPages(streams, runs, async (number) => {
        const bytes = await page(number);
        if (bytes === null) return null;
        const count = bytes[PAGE - 1] ?? 0;
        return entriesOf(bytes, count, 1, (at) => {
          const from = 2 * (bytes[at] ?? 0);
          return from === 0 ? null : bytes.slice(from + 1, from + 1 + (bytes[from] ?? 0));
        });
      }),
      new PropertyPages(streams, paragraphs, async (number) => {
        const bytes = await page(number);
        if (bytes === null) return null;
        const count = bytes[PAGE - 1] ?? 0;
        const lists = entriesOf(bytes, count, old ? 7 : 13, (at) => {
          let from = 2 * (bytes[at] ?? 0);
          if (from === 0) return null;
          // The length counts pairs of bytes, its own byte in the first; a zero says that the true one follows.
          let length = 2 * (bytes[from] ?? 0) - 1;
          if (length < 0) length = 2 * (bytes[++from] ?? 0);
          return bytes.slice(from + 1, from + 1 + length);
        });
        return markedIn(lists, (value, room) => markedOf(by, u16(value, 0), value.subarray(2), old, room));
      }),
      styles,
      old ? charsetsOf(await streams.table(fib, "fonts")) : new Map(),
    );
  }

  /** The bytes a range of the text takes in the file. */
  bytes({ from, to }: Range): number {
    let n = 0;
    for (let k = Math.max(0, lastAtOrBefore(this.starts, from)); k < this.pieces.length; k++) {
      const p = this.pieces[k];
      if (p === undefined || p.from >= to) break;
      n += Math.max(0, Math.min(to, p.to) - Math.max(from, p.from)) * (p.wide ? 2 : 1);
    }
    return n;
  }

  /** Whether the pieces reach the end of a range. */
  reaches({ from, to }: Range): boolean {
    return from === to || to <= (this.pieces.at(-1)?.to ?? 0);
  }

  /** Gives the characters of a range in order, in stretches, awaiting `breathe` between windows; then states what of
   * them could not be read. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  async read(
    range: Range,
    breathe: () => Promise<void>,
    take: (stretch: Stretch) => Promise<void>,
  ): Promise<readonly Unread[]> {
    this.cut = false;
    this.characters = this.replaced = 0;
    if (!this.reaches(range)) this.cut = true;
    for (let k = Math.max(0, lastAtOrBefore(this.starts, range.from)); k < this.pieces.length; k++) {
      const piece = this.pieces[k];
      if (piece === undefined || piece.from >= range.to) break;
      const end = Math.min(piece.to, range.to);
      for (let cp = Math.max(piece.from, range.from); cp < end; ) {
        const unit = piece.wide ? 2 : 1;
        const offset = piece.at + (cp - piece.from) * unit;
        const want = Math.min(WINDOW, end - cp);
        const bytes = await this.streams.range(this.streams.main, offset, want * unit);
        const given = bytes instanceof Uint8Array ? bytes : new Uint8Array(0);
        const text = this.fib.old ? null : piece.wide ? wide(given) : cp1252.decode(given);
        const taken = await this.stretches(piece, cp, offset, given, text, cp + want === end, take);
        await breathe();
        cp += taken;
        if (taken === 0 || given.length < want * unit) {
          this.cut = true;
          break;
        }
      }
    }
    const notes: Unread[] = [];
    if (this.replaced > this.characters * PARTLY)
      notes.push(unread("part-partly-decoded", true, { part: MAIN_STREAM, count: this.replaced }));
    if (this.cut) notes.push(unread("markup-unterminated", true, { part: MAIN_STREAM }));
    return notes;
  }

  /** States that a part of the file is not what its format allows, and that no words are lost by it but what else may be. */
  brokenBeside(part: string, misses: readonly ListKind[]): void {
    this.streams.broken(part, false, misses);
  }

  /** What the drop-down list of a form shows, by where the data stream keeps it; empty for one that could not be told,
   * which is stated. */
  async chosen(at: number | null): Promise<string> {
    if (this.fib.old) {
      this.streams.state(unread("part-not-opened", true, { part: MAIN_STREAM, apart: false }));
      return "";
    }
    const data = this.streams.ole.find(DATA_STREAM);
    const read = async (offset: number, length: number): Promise<Uint8Array | null> => {
      const bytes = data === null ? null : await this.streams.range(data, offset, length);
      return bytes instanceof Uint8Array ? bytes : null;
    };
    const entry = at === null ? null : await chosenEntry(read, at);
    if (entry === null) this.streams.broken(DATA_STREAM);
    return entry ?? "";
  }

  /** The properties of the paragraph that the mark at a place ends. */
  async paragraphAt(cp: number): Promise<Marked> {
    const piece = this.pieces[lastAtOrBefore(this.starts, cp)];
    const none = unmarked(0);
    if (piece === undefined) return none;
    const { value } = await this.paragraphs.at(piece.at + (cp - piece.from) * (piece.wide ? 2 : 1));
    if (piece.changes === null && piece.short === null) return value ?? none;
    const marked = { ...(value ?? none) };
    const room = { bytes: PAGE_LISTS };
    if (piece.changes !== null) await change(this, marked, piece.changes, this.fib.old, room);
    if (piece.short !== null) await change(this, marked, shortList(piece.short), false, room);
    return marked;
  }

  /** Gives the characters of a window by their runs, and answers how many it gave. `text` is the window's, null where
   * each run has a code page of its own; `last` says that no more of the piece follows. */
  private async stretches(
    piece: Piece,
    cp: number,
    offset: number,
    bytes: Uint8Array,
    text: string | null,
    last: boolean,
    take: (stretch: Stretch) => Promise<void>,
  ): Promise<number> {
    const unit = piece.wide ? 2 : 1;
    const count = text?.length ?? Math.floor(bytes.length / unit);
    let i = 0;
    while (i < count) {
      const { to, value } = await this.runs.at(offset + i * unit);
      let next = Math.min(count, Math.max(i + 1, Math.ceil((to - offset) / unit)));
      const run = plain();
      const { old } = this.fib;
      if (value !== null) applyRun(run, value, sprmsOf(value, old), old);
      if (piece.changes !== null) applyRun(run, piece.changes, piece.ofRuns, old);
      if (piece.short !== null) {
        const list = shortList(piece.short);
        applyRun(run, list, sprmsOf(list, false), false);
      }
      let words: string;
      if (text !== null) words = text.slice(i, next);
      else {
        let style: number | null = null;
        // A paragraph's style may name the font of its runs, so a run is then read a paragraph at a time.
        if (this.charsets.size > 0 || this.streams.older?.decode) {
          const from = offset + i * unit;
          next = Math.min(next, Math.max(i + 1, Math.ceil(((await this.paragraphs.at(from)).to - offset) / unit)));
          style = (await this.paragraphAt(cp + i)).style;
        }
        words = this.decoded(run, style, bytes.subarray(i * unit, next * unit), last || next < count);
        this.characters += words.length;
        for (let k = words.indexOf("\ufffd"); k >= 0; k = words.indexOf("\ufffd", k + 1)) this.replaced++;
      }
      await take({ cp: cp + i, text: words, run });
      i += words.length;
      // The first half of a character whose other half is in the next window is read again with it.
      if (words.length < next - (i - words.length)) break;
    }
    return i;
  }

  /** The text of a run in a Word 6 file, in the code page of its own character set, its font's or those of its styles,
   * else in the document's. */
  // canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
  private decoded(run: Run, paragraph: number | null, bytes: Uint8Array, last: boolean): string {
    const key = `${run.special} ${run.charset} ${run.font} ${run.eastFont} ${run.style} ${paragraph}`;
    let way = this.decoders.get(key);
    if (way === undefined) {
      way = this.wayOf(run, paragraph);
      if (this.decoders.size === DECODERS) this.decoders.clear();
      this.decoders.set(key, way);
    }
    run.symbols = way.symbols;
    return way.decode(bytes, last);
  }

  private wayOf(run: Run, paragraph: number | null): OfRun {
    const { charsets, fib, styles } = this;
    const { older } = this.streams;
    // A font that an older Word's file says nothing of is of no character set of its own.
    const unlisted = older === null ? null : ANSI;
    const of = (font: number | null): number | null => (font === null ? null : (charsets.get(font) ?? unlisted));
    const stated = [
      run.charset,
      of(run.font),
      ...[run.style, paragraph].flatMap((style) => {
        const own = styles.fontOf(style);
        return [own.charset, of(own.font)];
      }),
      of(styles.font),
    ].filter((one) => one !== null);
    const symbols = stated[0] === SYMBOLS;
    if (older?.decode) {
      const { decode } = older;
      const { special } = run;
      const fonts = [run.font, styles.fontOf(run.style).font, styles.fontOf(paragraph).font, styles.font];
      const font = fonts.find((one) => one !== null) ?? null;
      return { symbols, decode: (bytes, last) => decode(bytes, { special, font }, last) };
    }
    const pages = stated.map(pageOfCharset).filter((one) => one !== null);
    const one = pages[0] ?? fib.codePage;
    const east = pageOfCharset(of(run.eastFont) ?? 0);
    const two = [east, one, fib.codePage, ...pages].find((page) => page !== null && isEastAsian(page)) ?? this.eastern;
    return { symbols, decode: fib.extended ? extended({ one, two }) : narrow(one) };
  }
}

/** How the text of a run is read, and whether it is of symbols alone. */
type OfRun = { readonly symbols: boolean; readonly decode: (bytes: Uint8Array, last: boolean) => string };

/** The character set that says no more of a font than the document does. */
const ANSI = 0;
/** The ways of reading a run that are kept. */
const DECODERS = 256;
/** The share of a text's characters that are none in their code page, above which it is said to be read in part. */
const PARTLY = 0.005;

const cp1252 = decoder("windows-1252") as Decoder;

/** The character set of each font in a Word 6 file's list. */
function charsetsOf(b: Uint8Array | null): ReadonlyMap<number, number> {
  const sets: number[] = [];
  // The list states its own bytes first; each font states its bytes less one, and its character set in the fifth.
  if (b !== null) for (let at = 2; at + 4 < b.length; at += (b[at] ?? 0) + 1) sets.push(b[at + 4] ?? 0);
  // Where none says more than the head does, none need be asked.
  return new Map(sets.some((set) => set === SYMBOLS || pageOfCharset(set) !== null) ? sets.entries() : []);
}

/** A piece's one change, written as a list of Word 97's. */
const shortList = ({ code, value }: { readonly code: number; readonly value: number }): Uint8Array =>
  Uint8Array.of(code & 0xff, code >>> 8, value, 0);

const utf16 = decoder("utf-16le");

/** Characters kept two bytes each. Half of one is kept as it stands, so that each has its own place. */
function wide(bytes: Uint8Array): string {
  const even = bytes.subarray(0, bytes.length & ~1);
  const read = utf16?.decode(even) ?? "";
  if (!read.includes("\ufffd")) return read;
  const v = viewOf(even);
  const codes = Array.from({ length: even.length / 2 }, (_, i) => v.getUint16(2 * i, true));
  let out = "";
  for (let i = 0; i < codes.length; i += 4096) out += String.fromCharCode(...codes.slice(i, i + 4096));
  return out;
}

const u16 = (b: Uint8Array, at: number): number => (b[at] ?? 0) | ((b[at + 1] ?? 0) << 8);
const u32 = (b: Uint8Array, at: number): number => (u16(b, at) | (u16(b, at + 2) << 16)) >>> 0;

/** The changes that ask what those before them made of a run. */
const ASKING: ReadonlySet<number> = new Set([SPRM.mappedCharacterStyle, SPRM.likeStyle, SPRM.likeStyleOnce]);
/** The most of them a list may have. Word saves in haste no more than 15 times on end, and a list of more is damaged. */
const MOST_ASKING = 64;

/** The changes of a piece's list that settle a run's properties: the last of each kind, in their order, before each
 * that asks what they made. Such a list may be long, and is asked for every run. `broken` is told of one that is not
 * what its form allows, its paragraphs' changes among them. */
function settling(list: Uint8Array, old: boolean, broken: () => void): readonly Sprm[] {
  const all: Sprm[] = [];
  const last = new Map<number, Sprm>();
  let asking = 0;
  for (const sprm of sprmsOf(list, old)) {
    const { code } = sprm;
    if ((code === SPRM.mappedStyle || code === SPRM.mappedCharacterStyle) && mappedStyle(list, sprm, 0) === null)
      broken();
    if (ASKING.has(code)) {
      if (++asking > MOST_ASKING) continue;
      all.push(...last.values(), sprm);
      last.clear();
    } else {
      last.delete(code);
      last.set(code, sprm);
    }
  }
  if (asking > MOST_ASKING) broken();
  return [...all, ...last.values()];
}

/** The style of a run that names none. */
const NO_STYLE = 10;

/** Gives back to its paragraph's style what of a run is as a list of changes says, or, where that says nothing, as text
 * is by itself; a run with a style of its own keeps all it has. */
function likeStyle(run: Run, list: Uint8Array, old: boolean): void {
  if ((run.style ?? NO_STYLE) !== NO_STYLE) return;
  const asked = plain();
  applyRun(asked, list, sprmsOf(list, old), old);
  const hides = (asked.hidden ?? 0) & 1;
  // One that is the opposite of its style either is as the list says, and its style is then the opposite of that, or is
  // the opposite of it itself.
  if (run.hidden === 0x81) run.hidden = 1 - hides;
  else if (run.hidden === hides) run.hidden = null;
  if (run.font === (asked.font ?? 0)) run.font = null;
}

function applyRun(run: Run, list: Uint8Array, changes: Iterable<Sprm>, old: boolean): void {
  for (const sprm of changes) {
    const { code, at, size } = sprm;
    const on = (list[at] ?? 0) !== 0;
    switch (code) {
      case SPRM.deleted:
        run.deleted = on;
        break;
      case SPRM.inserted:
        run.inserted = on;
        break;
      case SPRM.insertedBy:
        run.insertedBy = u16(list, at);
        break;
      case SPRM.insertedAt:
        run.insertedAt = u32(list, at);
        break;
      case SPRM.deletedBy:
        run.deletedBy = u16(list, at);
        break;
      case SPRM.deletedAt:
        run.deletedAt = u32(list, at);
        break;
      case SPRM.struck:
        run.struck = on;
        break;
      case SPRM.hidden:
        run.hidden = list[at] ?? 0;
        break;
      case SPRM.characterStyle:
        run.style = u16(list, at);
        break;
      case SPRM.mappedCharacterStyle:
        run.style = mappedStyle(list, sprm, run.style ?? NO_STYLE) ?? run.style;
        break;
      case SPRM.unformatted:
        run.hidden = 0;
        run.struck = false;
        break;
      case SPRM.likeStyle:
      case SPRM.likeStyleOnce:
        likeStyle(run, list.subarray(at, at + size), old);
        break;
      case SPRM.plain:
        run.hidden = run.font = run.eastFont = run.charset = null;
        run.struck = false;
        break;
      case SPRM.font:
        run.font = u16(list, at);
        break;
      case SPRM.eastFont:
        run.eastFont = size < 2 ? null : u16(list, at);
        break;
      case SPRM.charset:
        run.charset = on ? (list[at + 1] ?? 0) : null;
        break;
      case SPRM.special:
        run.special = on;
        break;
      case SPRM.data:
        run.data = on;
        break;
      case SPRM.object:
      case SPRM.embedded:
        run.object = on;
        break;
      case SPRM.pictureAt:
        if (size < 4) break;
        run.picture = u32(list, at);
        run.special = true;
        break;
      case SPRM.symbol:
        // Word 6 names a symbol by its font's own number; later ones write it where fonts of symbols keep theirs.
        run.symbol = size === 3 ? 0xf000 | (list[at + 2] ?? 0) : u16(list, at + 2);
        run.special = true;
        break;
      default:
    }
  }
}

const unmarked = (style: number): Marked => ({
  style,
  outline: null,
  list: null,
  level: null,
  numbered: null,
  depth: 0,
  cellEnd: false,
  rowEnd: false,
  row: null,
});

/** The bytes of lists kept outside their page that may still be read for what is in hand. */
type Room = { bytes: number };

/** What a list of a paragraph's changes is read by. */
type By = { readonly streams: Streams; readonly styles: DocStyles };

async function markedOf(by: By, style: number, list: Uint8Array, old: boolean, room: Room): Promise<Marked> {
  const marked = unmarked(style);
  await change(by, marked, list, old, room);
  return marked;
}

/** The paragraphs' properties that a page's lists give. */
async function markedIn(
  lists: readonly Entry<Uint8Array | null>[],
  read: (list: Uint8Array, room: Room) => Promise<Marked>,
): Promise<readonly Entry<Marked>[]> {
  const entries: Entry<Marked>[] = [];
  const room = { bytes: PAGE_LISTS };
  for (const { from, to, value } of lists)
    entries.push({ from, to, value: await read(value ?? new Uint8Array(0), room) });
  return entries;
}

/** The most lists of changes one list may lead to in all, and the most bytes of one. */
const LISTS = 4;
const LIST_BYTES = 0x3fa2;
/** The most bytes of such lists the paragraphs of one page may lead to; the longest rows a page can hold need less. */
const PAGE_LISTS = 256 * 1024;

/** Gives a paragraph another style. What it said itself of its level and its list goes with the one it had. */
function restyle(marked: Marked, style: number): void {
  marked.style = style;
  marked.outline = marked.list = marked.level = marked.numbered = null;
}

/** Word's own headings, by their places among the styles. */
const HEADINGS = { first: 1, last: 9 } as const;
const BODY_TEXT = 9;
const within = (n: number, least: number, most: number): number => Math.min(most, Math.max(least, n));

/** Makes a heading of Word's own the one so many levels deeper, and another paragraph's outline level so much greater;
 * one that is body text stays so. */
function deepen(marked: Marked, by: number, styles: DocStyles): void {
  const { style } = marked;
  if (style >= HEADINGS.first && style <= HEADINGS.last) {
    marked.style = within(style + by, HEADINGS.first, HEADINGS.last);
    marked.outline = null;
    return;
  }
  const level = styles.heading(style, marked.outline)?.level ?? null;
  if (level !== null) marked.outline = within(level - 1 + by, 0, BODY_TEXT);
}

async function change(
  by: By,
  marked: Marked,
  list: Uint8Array,
  old: boolean,
  room: Room,
  left = { lists: LISTS },
): Promise<void> {
  const { streams, styles } = by;
  for (const sprm of sprmsOf(list, old)) {
    const { code, at, size } = sprm;
    const on = (list[at] ?? 0) !== 0;
    switch (code) {
      case SPRM.style:
        restyle(marked, u16(list, at));
        break;
      case SPRM.mappedStyle: {
        const style = mappedStyle(list, sprm, marked.style);
        if (style !== null && style !== marked.style) restyle(marked, style);
        break;
      }
      case SPRM.deeperHeading:
        deepen(marked, ((list[at] ?? 0) << 24) >> 24, styles);
        break;
      case SPRM.outline:
        marked.outline = (list[at] ?? 9) <= 9 ? (list[at] ?? 9) : null;
        break;
      case SPRM.list:
        marked.list = listOfChange(u16(list, at));
        break;
      case SPRM.listLevel:
        marked.level = list[at] ?? 0;
        break;
      case SPRM.numbered:
        if (old) marked.numbered = isNumber(list[at] ?? 0);
        break;
      case SPRM.inTable:
        marked.depth = on ? Math.max(1, marked.depth) : 0;
        break;
      case SPRM.depth:
        marked.depth = depthOf(u32(list, at) | 0);
        break;
      case SPRM.deeper:
        marked.depth = depthOf(marked.depth + (u32(list, at) | 0));
        break;
      case SPRM.innerCellEnd:
        marked.cellEnd = on;
        break;
      case SPRM.rowEnd:
      case SPRM.innerRowEnd:
        marked.rowEnd = on;
        break;
      case SPRM.row:
        marked.row = rowOf(list, { ...sprm, size }, old);
        break;
      case SPRM.mergeAcross:
      case SPRM.mergeDown:
        if (marked.row !== null) mergeIn(marked.row, list, sprm);
        break;
      case SPRM.longParagraph:
      case SPRM.longParagraphOnce:
      case SPRM.longRow: {
        const long = left.lists-- > 0 ? await longList(streams, u32(list, at), room) : null;
        if (long === null) streams.broken(DATA_STREAM);
        else await change(by, marked, long, old, room, left);
        break;
      }
      default:
    }
  }
}

// Word nests tables no deeper than this; one that says more is damaged, and stands in as many as may be.
const DEEPEST = 64;
const depthOf = (stated: number): number => Math.min(DEEPEST, Math.max(0, stated));

/** A list of changes too long for its page, which the data stream holds behind its length. */
async function longList(streams: Streams, at: number, room: Room): Promise<Uint8Array | null> {
  const stream = streams.ole.find(DATA_STREAM);
  if (stream === null || at + 2 > stream.size) return null;
  const head = await streams.range(stream, at, 2);
  if (!(head instanceof Uint8Array) || head.length < 2) return null;
  const length = u16(head, 0);
  if (length > LIST_BYTES || length > room.bytes) return null;
  room.bytes -= length;
  const list = await streams.range(stream, at + 2, length);
  await streams.breathe();
  return list instanceof Uint8Array && list.length === length ? list : null;
}

/** The entries of a page of properties: the places in the file each begins at, then for each a few bytes, the first of
 * which says where its list stands. */
function entriesOf(
  page: Uint8Array,
  count: number,
  size: number,
  list: (at: number) => Uint8Array | null,
): readonly Entry<Uint8Array | null>[] {
  if (4 * (count + 1) + count * size > PAGE - 1) return [];
  return Array.from({ length: count }, (_, i) => ({
    from: u32(page, 4 * i),
    to: u32(page, 4 * i + 4),
    value: list(4 * (count + 1) + i * size),
  }));
}

/** Where each page of properties is, and the first byte of the text it is of. */
async function pagesOf(streams: Streams, fib: Fib, of: "runs" | "paragraphs"): Promise<readonly PageAt[]> {
  if (streams.older !== null) return ascending(streams, fib, streams.older[of].pages);
  const table = await streams.table(fib, of === "runs" ? "runPages" : "paragraphPages");
  const places = placesOf(table, fib.old ? 2 : 4);
  const pages: { from: number; page: number }[] = [];
  for (let i = 0; i < places.count; i++) {
    const v = places.record(i);
    pages.push({ from: places.cp(i), page: fib.old ? v.getUint16(0, true) : v.getUint32(0, true) & 0x3fffff });
  }
  const stated = fib.pages?.[of];
  // Word 6 may leave its table short of the pages it wrote, which then follow one another.
  if (stated !== undefined && stated.first > 0 && stated.count > pages.length) {
    pages.length = 0;
    for (let page = stated.first; page < stated.first + stated.count; page++) {
      const head = await streams.exactly(page * PAGE, 4);
      if (head === null) break;
      pages.push({ from: u32(head, 0), page });
    }
  }
  return ascending(streams, fib, pages);
}

type PageAt = { readonly from: number; readonly page: number };

/** The pages up to the first that goes back, which is stated. */
function ascending(streams: Streams, fib: Fib, pages: readonly PageAt[]): readonly PageAt[] {
  for (const [i, { from }] of pages.entries())
    if (from < (pages[i - 1]?.from ?? 0)) {
      streams.broken(fib.tables);
      return pages.slice(0, i);
    }
  return pages;
}

/** The pieces of the text of a file from before Word 6, which its own reader found. */
function piecesOfOlder(pieces: Older["pieces"]): readonly Piece[] {
  let from = 0;
  return pieces.flatMap(({ length, at, changes }): Piece[] => {
    if (length <= 0) return [];
    const to = from + length;
    const ofRuns = changes === null ? [] : settling(changes, true, () => {});
    const piece = { from, to, at, wide: false, changes, ofRuns, short: null };
    from = to;
    return [piece];
  });
}

/** The pieces of the text in the document's order. Without them a file has no text that can be told. */
async function piecesOf(streams: Streams, fib: Fib): Promise<readonly Piece[]> {
  const { old, textAt } = fib;
  const length = Math.max(...Object.values(fib.stories).map((s) => s.to));
  if (old && fib.at("pieces").length === 0)
    return [{ from: 0, to: length, at: textAt, wide: fib.extended, changes: null, ofRuns: [], short: null }];
  const b = await neededTable(streams, fib, "pieces");
  const lists: { readonly changes: Uint8Array; readonly ofRuns: readonly Sprm[] }[] = [];
  let at = 0;
  while (b[at] === 1) {
    const size = u16(b, at + 1);
    const changes = b.subarray(at + 3, at + 3 + size);
    lists.push({ changes, ofRuns: settling(changes, old, () => streams.broken(fib.tables)) });
    at += 3 + size;
  }
  const size = u32(b, at + 1);
  if (b[at] !== 2 || at + 5 + size > b.length) return stop(malformed(fib.tables));
  const table = placesOf(b.subarray(at + 5, at + 5 + size), 8);
  if (table.count === 0) return stop(malformed(fib.tables));
  const pieces: Piece[] = [];
  for (let i = 0; i < table.count; i++) {
    const [from, to] = [table.cp(i), table.cp(i + 1)];
    if (to < from || from !== (pieces.at(-1)?.to ?? 0)) return stop(malformed(fib.tables));
    const v = table.record(i);
    const where = v.getUint32(2, true);
    const narrowed = !old && (where & 0x40000000) !== 0;
    const property = v.getUint16(6, true);
    const short = codeOfShort((property >>> 1) & 0x7f, old);
    const named = (property & 1) !== 0 ? lists[property >>> 1] : undefined;
    if ((property & 1) !== 0 && named === undefined) streams.broken(fib.tables);
    pieces.push({
      from,
      to,
      at: narrowed ? (where & 0x3fffffff) >>> 1 : where & 0x3fffffff,
      wide: old ? fib.extended : !narrowed,
      changes: named?.changes ?? null,
      ofRuns: named?.ofRuns ?? [],
      short: (property & 1) === 0 && property !== 0 && short !== null ? { code: short, value: property >>> 8 } : null,
    });
  }
  return pieces;
}
