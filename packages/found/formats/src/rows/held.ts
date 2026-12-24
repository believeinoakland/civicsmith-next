// What a reading of a workbook holds, each kind of it counted against a limit before it is all in memory. A few bytes
// of a file may stand for any amount of text, and a Worker that runs out of memory ends with no refusal at all, so
// what is held is counted by the room it takes: a text with a character past U+00FF takes two bytes a character.
//
// A sheet's text is divided into windows by the room it takes, and a reading holds one window of it at a time; a later
// window walks the part again. So a sheet of any length its file holds is read, and only text that stands for more than
// the file holds is refused.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentRefusal, OverLimit, Unread } from "../../contract.ts";
import { owned } from "../docx/kept.ts";
import { Gathered, scanPart } from "../office/parts.ts";
import type { PartReader } from "../office/scan.ts";
import type { OfficeFile, Section } from "../reader.ts";
import { type Element, isVisible, symbolsIn, symbolsUnread, unread } from "../units.ts";
import type { Block } from "./blocks.ts";

/** A copy of a text cut from a longer one, which would else keep the longer one, a whole piece of its part, alive. */
export const kept = owned;

const { decoded_chars: DECODED, piece_chars: IN_HAND } = readBounds.office;
// What a string or a run of text costs beyond its characters.
const STRING_COST = 32;

const WIDE = /[\u0100-\uffff]/;
/** The bytes a text's characters take in memory. */
export const roomOf = (text: string): number => (WIDE.test(text) ? 2 : 1) * text.length;

const over = (
  bound: { readonly key: OverLimit["key"]; readonly standard: number },
  size: number | null,
): OverLimit => ({
  ok: false,
  code: "over-limit",
  key: bound.key,
  limit: bound.standard,
  size,
});

/** What one walk of a part takes from it. `text` counts what its rows give, and refuses it once it is more than
 * `limit.office.decoded_chars` beyond the `markup` the part itself holds: a sheet that states its own text is never
 * refused for its length, and one that repeats a cell, a string or an empty column is. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export class Taken extends Gathered {
  private markup: number;
  private room = 0;
  constructor(markup = 0, share = 1) {
    super(share);
    this.markup = markup;
  }
  override text(chars: number): void {
    const own = Math.min(chars, this.markup);
    this.markup -= own;
    super.text(chars - own);
  }
  override get filled(): number {
    return Math.max(super.filled, (this.room * this.share) / DECODED.standard);
  }
  /** Counts bytes held until the walk's answer is let go. */
  hold(bytes: number): void {
    this.room += bytes;
    if (this.room > DECODED.standard / this.share) this.refusal ??= over(DECODED, this.room);
  }
  /** Counts a thing held until the walk's answer is let go, with the texts it states. */
  keep(...texts: readonly (string | null)[]): void {
    this.object();
    for (const text of texts) if (text !== null) this.hold(roomOf(text) + STRING_COST);
  }
}

/** Text in hand: what a cell, a row, a note or a string has said before it ends. */
export class Hand {
  private readonly taken: Gathered;
  private chars = 0;
  constructor(taken: Gathered) {
    this.taken = taken;
  }
  /** Counts a run of text about to be added. */
  add(chars = 0): void {
    this.chars += chars + STRING_COST;
    if (this.chars > IN_HAND.standard) this.taken.refusal ??= over(IN_HAND, this.chars);
  }
  empty(): void {
    this.chars = 0;
  }
}

// ---- shared strings ----

const CHUNK = 4096;

/** A workbook's shared strings, each cut from a chunk of many, since a string of its own costs more than its text. */
export class StringTable {
  private readonly chunks: { readonly text: string; readonly ends: Uint32Array }[] = [];
  private parts: string[] = [];
  private narrow = 0;
  private readonly taken: Taken;
  constructor(taken: Taken) {
    this.taken = taken;
  }
  add(text: string): void {
    this.taken.hold(text.length + 4);
    this.narrow += text.length;
    this.parts.push(kept(text));
    if (this.parts.length === CHUNK) this.close();
  }
  private close(): void {
    const text = this.parts.join("");
    let end = 0;
    this.chunks.push({ text, ends: Uint32Array.from(this.parts, (part) => (end += part.length)) });
    this.taken.hold(roomOf(text) - this.narrow);
    this.parts = [];
    this.narrow = 0;
  }
  /** Ends the table: no string is added after it. */
  end(): this {
    if (this.parts.length > 0) this.close();
    return this;
  }
  at(index: number): string | undefined {
    const chunk = this.chunks[Math.floor(index / CHUNK)];
    const to = chunk?.ends[index % CHUNK];
    if (chunk === undefined || to === undefined) return undefined;
    return chunk.text.slice(index % CHUNK === 0 ? 0 : chunk.ends[(index % CHUNK) - 1], to);
  }
}

// What tells a string's size beside its length: whether a character of it takes two bytes, and whether it shows any.
const SIZE_FLAGS = 2;
const IS_WIDE = 1;
const IS_BLANK = 2;

/** The shared strings of a workbook that states more of them than are held at once: their sizes, and the texts of those
 * a window's rows use. The rows are walked with a stand-in of its size for each string, which cuts them into the same
 * blocks; the strings the window's blocks use are then read, and the rows walked once more. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export class PagedStrings {
  private sizes = new Uint32Array(CHUNK);
  private count = 0;
  private readonly taken: Taken;
  private held = new Map<number, string>();
  // The strings of the row in hand, of the rows since the last block, and of the window's blocks.
  private row: number[] = [];
  private rows = new Set<number>();
  private asked = new Set<number>();
  // Whether the sheet's first row with words, which every block repeats, is still to come.
  private leading = true;
  constructor(taken: Taken) {
    this.taken = taken;
  }

  /** Takes the size of the next string. */
  add(text: string): void {
    this.taken.hold(this.sizes.BYTES_PER_ELEMENT);
    if (this.count === this.sizes.length) {
      const more = new Uint32Array(2 * this.count);
      more.set(this.sizes);
      this.sizes = more;
    }
    const flags = (WIDE.test(text) ? IS_WIDE : 0) | (isVisible(text) ? 0 : IS_BLANK);
    this.sizes[this.count++] = (text.length << SIZE_FLAGS) | flags;
  }

  at(index: number): string | undefined {
    if (index >= this.count) return undefined;
    this.row.push(index);
    const known = this.held.get(index);
    if (known !== undefined) return known;
    const size = this.sizes[index] ?? 0;
    const as = (size & IS_BLANK) !== 0 ? (size & IS_WIDE ? "\u2003" : " ") : size & IS_WIDE ? "\u0100" : "x";
    return as.repeat(size >> SIZE_FLAGS);
  }

  /** Begins a walk of a sheet: `again` keeps the strings that were read for it. */
  begins(again: boolean): void {
    if (!again) this.held = new Map();
    this.row = [];
    this.rows = new Set();
    this.asked = new Set();
    this.leading = true;
  }
  /** A row ended, after the block it closed was given. */
  rowEnds(): void {
    for (const index of this.row) {
      this.rows.add(index);
      if (this.leading) this.asked.add(index);
    }
    if (this.row.some((index) => (this.sizes[index] ?? 0) >> SIZE_FLAGS > 0)) this.leading = false;
    this.row = [];
  }
  /** A block of the rows ended before this one was given: whether it is one of the window asked for. */
  blockEnds(asked: boolean): void {
    if (asked) for (const index of this.rows) this.asked.add(index);
    this.rows = new Set();
  }

  /** What takes every string again, in their order, and keeps those asked for. */
  filling(): (text: string) => void {
    let index = 0;
    return (text) => {
      if (this.asked.has(index)) this.held.set(index, kept(text));
      index++;
    };
  }
}

// ---- a part beside the rows ----

/** As `scanPart`, for a part the workbook stands without: one that could not be read is stated among `into`, with
 * `false` for an answer. */
export async function scanSide(
  file: OfficeFile,
  part: string,
  reader: PartReader,
  into: Unread[],
  taken: Gathered = new Gathered(),
): Promise<boolean | DocumentRefusal> {
  const scan = await scanPart(file, part, reader, taken);
  if (scan.ok) {
    into.push(...scan.unread);
    return true;
  }
  if (taken.refusal !== null || !refusesPart(scan)) return scan;
  into.push(lostPart(scan, part));
  return false;
}

/** Whether a refusal is of the part alone, and not of a source that did not give its bytes. */
export const refusesPart = (refusal: DocumentRefusal): boolean => refusal.code === "over-limit" || "part" in refusal;

/** A part's refusal as something not read. */
export const lostPart = (refusal: DocumentRefusal, part: string): Unread =>
  "part" in refusal
    ? unread(refusal.code, true, { part: refusal.part, detail: refusal.detail })
    : unread("part-unreadable", true, { part, detail: "over-limit" });

// ---- a sheet's text by windows ----

// The most of a sheet's text held at once, in bytes, but for the block that passes it.
const WINDOW = 2 * IN_HAND.standard;
// A walk whose window is behind it ends as one over a limit does, by this refusal, which no answer gives.
const PASSED: OverLimit = Object.freeze(over(DECODED, null));

/** Whether a walk was ended since its window is behind it, and for no limit. */
export const isPassed = (refusal: DocumentRefusal | null): boolean => refusal === PASSED;

/** The characters of symbol fonts in what a part's elements say. */
export const symbolsOf = (part: string | null, elements: readonly Element[]): readonly Unread[] =>
  symbolsUnread(
    part,
    elements.reduce((n, { text }) => n + symbolsIn(text), 0),
  );

/** What a walk of every block told: `unread` is what of the part as a whole was not read; `lost` says that none of the
 * part was, and the blocks given are let go. */
export type RowsWalked = { readonly unread: readonly Unread[]; readonly lost: boolean };

/** What a walk answers that is to be made again, with less kept beside the rows. */
export const AGAIN = Symbol("again");

/** The sections of a part whose rows `walk` gives as blocks, a section a window of their text. How many there are comes
 * from the most the part could give, since its text is not known until it is walked; those past its end are empty. The
 * first asked of an opened document walks the part to its end, so nothing is given of a part that then proves damaged;
 * the others end where their window does. `strings` is what a part beside it holds of the text its rows give. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export function rowSections(
  part: { readonly name: string | null; readonly markup: number; readonly bytes: number; readonly strings?: number },
  walk: (taken: Taken, take: (block: Block) => void) => Promise<RowsWalked | DocumentRefusal | typeof AGAIN>,
  paged: { readonly strings: PagedStrings; fill(): Promise<DocumentRefusal | null> } | null = null,
): Section[] {
  // The windows that hold text, once the part was walked to its end.
  let windows: number | null = null;
  const stated = part.markup + (part.strings ?? 0);
  const most = Math.floor((2 * (stated + DECODED.standard)) / WINDOW) + 1;
  const shares = Math.min(most, Math.max(1, Math.ceil(part.markup / WINDOW)));
  const share = Math.floor(part.bytes / shares);
  const section = (index: number): Section => ({
    bytes: index === 0 ? part.bytes - share * (shares - 1) : index < shares ? share : 0,
    async read() {
      if (index > 0 && windows !== null && index >= windows) return { ok: true, elements: [], unread: [] };
      const whole = index === 0 || windows === null;
      let taken = new Taken(stated);
      const elements: Element[] = [];
      const notes: Unread[] = [];
      let room = 0;
      const take = (block: Block): void => {
        const window = Math.floor(room / WINDOW);
        paged?.strings.blockEnds(window === index);
        room += roomOf(block.element.text);
        if (window === index) {
          elements.push(block.element);
          for (const u of block.unread) notes.push({ ...u, part: part.name });
        } else if (window > index && !whole) taken.refusal ??= PASSED;
      };
      const again = (): void => {
        elements.length = notes.length = room = 0;
        taken = new Taken(stated);
      };
      paged?.strings.begins(false);
      let walked = await walk(taken, take);
      while (walked === AGAIN) {
        again();
        walked = await walk(taken, take);
      }
      if (paged !== null && (!("ok" in walked) || walked === PASSED)) {
        again();
        const no = await paged.fill();
        if (no !== null) return no;
        paged.strings.begins(true);
        const filled = await walk(taken, take);
        if (filled === AGAIN) throw new Error("a walk asked for a third time");
        walked = filled;
      }
      if ("ok" in walked) {
        if (walked !== PASSED) return walked;
      } else {
        windows = walked.lost ? 0 : Math.floor(room / WINDOW) + 1;
        if (walked.lost) elements.length = notes.length = 0;
        if (index === 0) notes.push(...walked.unread);
      }
      notes.push(...symbolsOf(part.name, elements));
      return { ok: true, elements, unread: notes };
    },
  });
  return Array.from({ length: most }, (_, index) => section(index));
}
