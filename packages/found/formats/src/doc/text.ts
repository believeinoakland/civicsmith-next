// The text of a Word file: its characters by their places in the document, wherever the file keeps them, each with the
// properties of its run, and a paragraph's with the mark that ends it. A file saved in haste keeps its text in pieces
// out of order, each with changes of its own; the pieces are read in the document's order, a window at a time.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { Unread } from "../../contract.ts";
import { codePageDecoder } from "../ole/text.ts";
import { decoder } from "../platform.ts";
import type { Fib, Range } from "./fib.ts";
import { DATA_STREAM, MAIN_STREAM } from "./names.ts";
import { codeOfShort, SPRM, sprmsOf } from "./sprm.ts";
import { malformed, stop } from "./stop.ts";
import { neededTable, placesOf, type Streams } from "./streams.ts";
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
};

/** What is asked of a paragraph's properties. */
export type Marked = {
  style: number;
  outline: number | null;
  /** The list it states itself to be in, by its number from one, 0 for none, and its level there. */
  list: number | null;
  level: number | null;
  /** Whether Word 6 numbers it. */
  numbered: boolean;
  /** How many tables it stands in. */
  depth: number;
  cellEnd: boolean;
  rowEnd: boolean;
  row: RowDefinition | null;
};

/** Characters that follow one another in the document and share a run: `text` has one for each place from `cp`. */
export type Stretch = { readonly cp: number; readonly text: string; readonly run: Run };

/** The value put for the second place of a character that takes two in the file's code page. */
export const NO_CHARACTER = "\uffff";

type Piece = {
  readonly from: number;
  readonly to: number;
  readonly at: number;
  readonly wide: boolean;
  /** Changes this piece alone makes to its runs' and its paragraphs' properties. */
  readonly changes: Uint8Array | null;
  readonly short: { readonly code: number; readonly value: number } | null;
};

const plain = (): Run => ({
  deleted: false,
  inserted: false,
  insertedBy: null,
  insertedAt: null,
  deletedBy: null,
  deletedAt: null,
  hidden: null,
  style: null,
  special: false,
  picture: null,
  object: false,
  data: false,
  symbol: null,
});

const viewOf = (b: Uint8Array): DataView => new DataView(b.buffer, b.byteOffset, b.byteLength);

/** The most characters read at once. */
const WINDOW = 32_768;

const PAGE = 512;
/** The pages of properties kept, for a text that goes back and forth between them. */
const PAGES = 32;

/** One entry of a page of properties: the bytes of text it is of, and its list of changes. */
type Entry<T> = { readonly from: number; readonly to: number; readonly value: T };

/** The pages that hold the properties of runs or of paragraphs, found by where the text they are of stands. */
class PropertyPages<T> {
  private readonly streams: Streams;
  private readonly starts: readonly number[];
  private readonly numbers: readonly number[];
  private readonly parse: (page: Uint8Array) => Promise<readonly Entry<T>[]>;
  private readonly kept = new Map<
    number,
    { readonly entries: readonly Entry<T>[]; readonly stated: readonly Unread[] }
  >();

  constructor(
    streams: Streams,
    pages: readonly { readonly from: number; readonly page: number }[],
    parse: (page: Uint8Array) => Promise<readonly Entry<T>[]>,
  ) {
    this.streams = streams;
    this.starts = pages.map((p) => p.from);
    this.numbers = pages.map((p) => p.page);
    this.parse = parse;
  }

  /** The entry over a byte of the text; one with no value reaches to where the next is known to begin. */
  async at(offset: number): Promise<Entry<T | null>> {
    const n = lastAtOrBefore(this.starts, offset);
    const next = this.starts[n + 1] ?? Number.POSITIVE_INFINITY;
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
    const after = page[low];
    return {
      from: offset,
      to: after !== undefined && after.from > offset ? Math.min(after.from, next) : next,
      value: null,
    };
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
      const read = await streams.range(streams.main, number * PAGE, PAGE);
      if (read instanceof Uint8Array && read.length === PAGE) return this.parse(read);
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
export function lastAtOrBefore(sorted: readonly number[], value: number): number {
  let [low, high] = [0, sorted.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if ((sorted[middle] ?? 0) <= value) low = middle + 1;
    else high = middle;
  }
  return low - 1;
}

export class DocText {
  private readonly streams: Streams;
  private readonly fib: Fib;
  private readonly pieces: readonly Piece[];
  private readonly starts: readonly number[];
  private readonly runs: PropertyPages<Uint8Array | null>;
  private readonly paragraphs: PropertyPages<Marked>;
  private readonly decode: (bytes: Uint8Array, last: boolean) => string;
  /** Whether the text runs past what the file holds of it. */
  cut = false;

  private constructor(
    streams: Streams,
    fib: Fib,
    pieces: readonly Piece[],
    runs: PropertyPages<Uint8Array | null>,
    paragraphs: PropertyPages<Marked>,
  ) {
    this.streams = streams;
    this.fib = fib;
    this.pieces = pieces;
    this.starts = pieces.map((p) => p.from);
    this.runs = runs;
    this.paragraphs = paragraphs;
    this.decode = narrow(fib.codePage);
  }

  static async open(streams: Streams, fib: Fib): Promise<DocText> {
    const { old } = fib;
    const runs = await pagesOf(streams, fib, "runs");
    const paragraphs = await pagesOf(streams, fib, "paragraphs");
    return new DocText(
      streams,
      fib,
      await piecesOf(streams, fib),
      new PropertyPages(streams, runs, async (page) => {
        const count = page[PAGE - 1] ?? 0;
        return entriesOf(page, count, 1, (at) => {
          const from = 2 * (page[at] ?? 0);
          return from === 0 ? null : page.slice(from + 1, from + 1 + (page[from] ?? 0));
        });
      }),
      new PropertyPages(streams, paragraphs, async (page) => {
        const count = page[PAGE - 1] ?? 0;
        const lists = entriesOf(page, count, old ? 7 : 13, (at) => {
          let from = 2 * (page[at] ?? 0);
          if (from === 0) return null;
          // The length counts pairs of bytes, its own byte in the first; a zero says that the true one follows.
          let length = 2 * (page[from] ?? 0) - 1;
          if (length < 0) length = 2 * (page[++from] ?? 0);
          return page.slice(from + 1, from + 1 + length);
        });
        const entries: Entry<Marked>[] = [];
        for (const { from, to, value } of lists)
          entries.push({ from, to, value: await markedOf(streams, value ?? new Uint8Array(0), old) });
        return entries;
      }),
    );
  }

  /** The bytes a range of the text takes in the file. */
  bytes({ from, to }: Range): number {
    let n = 0;
    for (const p of this.pieces) n += Math.max(0, Math.min(to, p.to) - Math.max(from, p.from)) * (p.wide ? 2 : 1);
    return n;
  }

  /** Whether the pieces reach the end of a range. */
  reaches({ from, to }: Range): boolean {
    return from === to || to <= (this.pieces.at(-1)?.to ?? 0);
  }

  /** Gives the characters of a range in order, in stretches, awaiting `breathe` between windows. */
  async read(range: Range, breathe: () => Promise<void>, take: (stretch: Stretch) => Promise<void>): Promise<void> {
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
        const text = !(bytes instanceof Uint8Array)
          ? ""
          : piece.wide
            ? wide(bytes)
            : this.decode(bytes, cp + want === end);
        await this.stretches(piece, cp, offset, unit, text, take);
        await breathe();
        cp += text.length;
        if (text.length === 0 || (bytes instanceof Uint8Array && bytes.length < want * unit)) {
          this.cut = true;
          break;
        }
      }
    }
  }

  /** The properties of the paragraph that the mark at a place ends. */
  async paragraphAt(cp: number): Promise<Marked> {
    const piece = this.pieces[lastAtOrBefore(this.starts, cp)];
    const none = unmarked(0);
    if (piece === undefined) return none;
    const { value } = await this.paragraphs.at(piece.at + (cp - piece.from) * (piece.wide ? 2 : 1));
    if (piece.changes === null && piece.short === null) return value ?? none;
    const marked = { ...(value ?? none) };
    if (piece.changes !== null) await change(this.streams, marked, piece.changes, this.fib.old);
    if (piece.short !== null) await change(this.streams, marked, shortList(piece.short), false);
    return marked;
  }

  private async stretches(
    piece: Piece,
    cp: number,
    offset: number,
    unit: number,
    text: string,
    take: (stretch: Stretch) => Promise<void>,
  ): Promise<void> {
    for (let i = 0; i < text.length; ) {
      const { to, value } = await this.runs.at(offset + i * unit);
      const next = Math.min(text.length, Math.max(i + 1, Math.ceil((to - offset) / unit)));
      const run = plain();
      if (value !== null) applyRun(run, value, this.fib.old);
      if (piece.changes !== null) applyRun(run, piece.changes, this.fib.old);
      if (piece.short !== null) applyRun(run, shortList(piece.short), false);
      await take({ cp: cp + i, text: text.slice(i, next), run });
      i = next;
    }
  }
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

/** Characters kept a byte each, or, in a code page of an East Asian language, some of them two. Every byte is one place:
 * the second of a character's two is given as no character. What `decode` leaves of its bytes begins a character. */
function narrow(codePage: number): (bytes: Uint8Array, last: boolean) => string {
  const text = codePageDecoder(codePage);
  if (![932, 936, 949, 950].includes(codePage)) return (bytes) => text.decode(bytes);
  const leads = (b: number): boolean => b >= 0x81 && b !== 0xff && !(codePage === 932 && b >= 0xa0 && b < 0xe0);
  return (bytes, last) => {
    const parts: string[] = [];
    let from = 0;
    let i = 0;
    for (; i < bytes.length; i++) {
      if (!leads(bytes[i] ?? 0)) continue;
      if (i + 1 >= bytes.length && !last) break;
      if (i > from) parts.push(text.decode(bytes.subarray(from, i)));
      const two = text.decode(bytes.subarray(i, i + 2));
      parts.push(
        i + 1 < bytes.length ? two.charAt(0) + (two.length > 1 ? two.charAt(1) : NO_CHARACTER) : two.charAt(0),
      );
      from = ++i + 1;
    }
    if (i > from) parts.push(text.decode(bytes.subarray(from, i)));
    return parts.join("");
  };
}

const u16 = (b: Uint8Array, at: number): number => (b[at] ?? 0) | ((b[at + 1] ?? 0) << 8);
const u32 = (b: Uint8Array, at: number): number => (u16(b, at) | (u16(b, at + 2) << 16)) >>> 0;

function applyRun(run: Run, list: Uint8Array, old: boolean): void {
  for (const { code, at, size } of sprmsOf(list, old)) {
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
      case SPRM.hidden:
        run.hidden = list[at] ?? 0;
        break;
      case SPRM.characterStyle:
        run.style = u16(list, at);
        break;
      case SPRM.plain:
        run.hidden = null;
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
  numbered: false,
  depth: 0,
  cellEnd: false,
  rowEnd: false,
  row: null,
});

async function markedOf(streams: Streams, list: Uint8Array, old: boolean): Promise<Marked> {
  const marked = unmarked(u16(list, 0));
  await change(streams, marked, list.subarray(2), old);
  return marked;
}

/** The most lists of changes one list may lead to, one after another. */
const HOPS = 4;

async function change(streams: Streams, marked: Marked, list: Uint8Array, old: boolean, hops = 0): Promise<void> {
  for (const sprm of sprmsOf(list, old)) {
    const { code, at, size } = sprm;
    const on = (list[at] ?? 0) !== 0;
    switch (code) {
      case SPRM.style:
        marked.style = u16(list, at);
        break;
      case SPRM.outline:
        marked.outline = (list[at] ?? 9) <= 9 ? (list[at] ?? 9) : null;
        break;
      case SPRM.list:
        marked.list = u16(list, at);
        break;
      case SPRM.listLevel:
        marked.level = list[at] ?? 0;
        break;
      case SPRM.numbered:
        // 11 is a bullet, which says no number.
        marked.numbered = old && on && list[at] !== 11;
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
      case SPRM.longRow: {
        const long = hops < HOPS ? await longList(streams, u32(list, at)) : null;
        if (long === null) streams.broken(DATA_STREAM);
        else await change(streams, marked, long, old, hops + 1);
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
async function longList(streams: Streams, at: number): Promise<Uint8Array | null> {
  const stream = streams.ole.find(DATA_STREAM);
  if (stream === null || at + 2 > stream.size) return null;
  const head = await streams.range(stream, at, 2);
  if (!(head instanceof Uint8Array) || head.length < 2) return null;
  const list = await streams.range(stream, at + 2, u16(head, 0));
  return list instanceof Uint8Array && list.length === u16(head, 0) ? list : null;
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
async function pagesOf(
  streams: Streams,
  fib: Fib,
  of: "runs" | "paragraphs",
): Promise<readonly { readonly from: number; readonly page: number }[]> {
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
      const head = await streams.range(streams.main, page * PAGE, 4);
      if (!(head instanceof Uint8Array) || head.length < 4) break;
      pages.push({ from: u32(head, 0), page });
    }
  }
  for (const [i, { from }] of pages.entries())
    if (from < (pages[i - 1]?.from ?? 0)) {
      streams.broken(fib.tables);
      return pages.slice(0, i);
    }
  return pages;
}

/** The pieces of the text in the document's order. Without them a file has no text that can be told. */
async function piecesOf(streams: Streams, fib: Fib): Promise<readonly Piece[]> {
  const { old, textAt } = fib;
  const length = Math.max(...Object.values(fib.stories).map((s) => s.to));
  if (old && fib.at("pieces").length === 0)
    return [{ from: 0, to: length, at: textAt, wide: false, changes: null, short: null }];
  const b = await neededTable(streams, fib, "pieces");
  const lists: Uint8Array[] = [];
  let at = 0;
  while (b[at] === 1) {
    const size = u16(b, at + 1);
    lists.push(b.subarray(at + 3, at + 3 + size));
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
    const short = codeOfShort((property >>> 1) & 0x7f);
    pieces.push({
      from,
      to,
      at: narrowed ? (where & 0x3fffffff) >>> 1 : where & 0x3fffffff,
      wide: !old && !narrowed,
      changes: (property & 1) !== 0 ? (lists[property >>> 1] ?? null) : null,
      short: (property & 1) === 0 && property !== 0 && short !== null ? { code: short, value: property >>> 8 } : null,
    });
  }
  return pieces;
}

/** The refusal of a text of more characters than are read, or null. */
export function textOver(
  fib: Fib,
): { readonly key: typeof readBounds.office.decoded_chars.key; readonly size: number } | null {
  const { standard, key } = readBounds.office.decoded_chars;
  const size = Math.max(...Object.values(fib.stories).map((s) => s.to));
  return size > standard ? { key, size } : null;
}
