// What a reading of a workbook holds, each kind of it counted against a limit before it is all in memory. A few bytes
// of a file may stand for any amount of text, and a Worker that runs out of memory ends with no refusal at all, so
// what is held is counted by the room it takes: a text with a character past U+00FF takes two bytes a character.
//
// A sheet's text is divided into windows by the room it takes, and a reading holds one window of it at a time; a later
// window walks the part again. So a sheet of any length its file holds is read, and only text that stands for more than
// the file holds is refused.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentRefusal, OverLimit, Unread } from "../../contract.ts";
import { Gathered, scanPart } from "../office/parts.ts";
import type { PartReader } from "../office/scan.ts";
import type { OfficeFile, Section } from "../reader.ts";
import { type Element, unread } from "../units.ts";
import type { Block } from "./blocks.ts";

const { decoded_chars: DECODED, piece_chars: IN_HAND } = readBounds.office;
// What a string or a run of text costs beyond its characters.
const STRING_COST = 32;

const WIDE = /[\u0100-\uffff]/;
/** The bytes a text's characters take in memory. */
export const roomOf = (text: string): number => (WIDE.test(text) ? 2 : 1) * text.length;

/** A copy of a text cut from a longer one, which would else keep the longer one, a whole piece of its part, alive. */
export const kept = (text: string): string => (text.length < 13 ? text : ` ${text}`.slice(1));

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
  constructor(markup = 0) {
    super();
    this.markup = markup;
  }
  override text(chars: number): void {
    const own = Math.min(chars, this.markup);
    this.markup -= own;
    super.text(chars - own);
  }
  /** Counts bytes held until the walk's answer is let go. */
  hold(bytes: number): void {
    this.room += bytes;
    if (this.room > DECODED.standard) this.refusal ??= over(DECODED, this.room);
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

// ---- a part cut short ----

/** Tells whether the root element of a part was closed. */
class Rooted implements PartReader {
  private readonly reader: PartReader;
  private root: string | null = null;
  private depth = 0;
  closed = false;
  constructor(reader: PartReader) {
    this.reader = reader;
  }
  open(...told: Parameters<PartReader["open"]>): void {
    const [name, , empty] = told;
    this.root ??= name;
    if (name === this.root) {
      if (!empty) this.depth++;
      else if (this.depth === 0) this.closed = true;
    }
    this.reader.open(...told);
  }
  close(name: string): void {
    if (name === this.root && --this.depth === 0) this.closed = true;
    this.reader.close(name);
  }
  text(text: string): void {
    this.reader.text(text);
  }
}

/** As `scanPart`, a part that ends with its root element open being stated as cut short: the scanner states an
 * unfinished tag, and a cut between two tags leaves none. */
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
export async function scanWhole(
  file: OfficeFile,
  part: string,
  reader: PartReader,
  taken: Gathered = new Gathered(),
): ReturnType<typeof scanPart> {
  const rooted = new Rooted(reader);
  const scan = await scanPart(file, part, rooted, taken);
  if (!scan.ok || rooted.closed || scan.unread.some((u) => u.code === "markup-unterminated")) return scan;
  return { ok: true, unread: [...scan.unread, unread("markup-unterminated", { part })] };
}

/** As `scanWhole`, for a part the workbook stands without: one that could not be read is stated among `into`, with
 * `false` for an answer. */
export async function scanSide(
  file: OfficeFile,
  part: string,
  reader: PartReader,
  into: Unread[],
  taken: Gathered = new Gathered(),
): Promise<boolean | DocumentRefusal> {
  const scan = await scanWhole(file, part, reader, taken);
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
    ? unread(refusal.code, { part: refusal.part, detail: refusal.detail })
    : unread("part-unreadable", { part, detail: "over-limit" });

// ---- a sheet's text by windows ----

// The most of a sheet's text held at once, in bytes, but for the block that passes it.
const WINDOW = 2 * IN_HAND.standard;
// A walk whose window is behind it ends as one over a limit does, by this refusal, which no answer gives.
const PASSED: OverLimit = Object.freeze(over(DECODED, null));

/** What a walk of every block told: `unread` is what of the part as a whole was not read; `lost` says that none of the
 * part was, and the blocks given are let go. */
export type RowsWalked = { readonly unread: readonly Unread[]; readonly lost: boolean };

/** The sections of a part whose rows `walk` gives as blocks, a section a window of their text. How many there are comes
 * from the most the part could give, since its text is not known until it is walked; those past its end are empty. The
 * first asked of an opened document walks the part to its end, so nothing is given of a part that then proves damaged;
 * the others end where their window does. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export function rowSections(
  part: { readonly name: string | null; readonly markup: number; readonly bytes: number },
  walk: (taken: Taken, take: (block: Block) => void) => Promise<RowsWalked | DocumentRefusal>,
): Section[] {
  // The windows that hold text, once the part was walked to its end.
  let windows: number | null = null;
  const most = Math.floor((2 * (part.markup + DECODED.standard)) / WINDOW) + 1;
  const shares = Math.min(most, Math.max(1, Math.ceil(part.markup / WINDOW)));
  const share = Math.floor(part.bytes / shares);
  const section = (index: number): Section => ({
    bytes: index === 0 ? part.bytes - share * (shares - 1) : index < shares ? share : 0,
    async read() {
      if (index > 0 && windows !== null && index >= windows) return { ok: true, elements: [], unread: [] };
      const whole = index === 0 || windows === null;
      const taken = new Taken(part.markup);
      const elements: Element[] = [];
      const notes: Unread[] = [];
      let room = 0;
      const walked = await walk(taken, (block) => {
        const window = Math.floor(room / WINDOW);
        room += roomOf(block.element.text);
        if (window === index) {
          elements.push(block.element);
          for (const u of block.unread) notes.push({ ...u, part: part.name });
        } else if (window > index && !whole) taken.refusal ??= PASSED;
      });
      if ("ok" in walked) {
        if (walked !== PASSED) return walked;
      } else {
        windows = walked.lost ? 0 : Math.floor(room / WINDOW) + 1;
        if (walked.lost) elements.length = notes.length = 0;
        if (index === 0) notes.push(...walked.unread);
      }
      return { ok: true, elements, unread: notes };
    },
  });
  return Array.from({ length: most }, (_, index) => section(index));
}
