// The streams of a Word file as its reader asks for them: a table whole and held to the limit of a small part, the text
// and the pages of properties by range. What a document stands without is stated and gone on without.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { PartRefused, Unread } from "../../contract.ts";
import { type Ole, type OleEntry, pathOf } from "../ole/index.ts";
import { unread } from "../units.ts";
import type { Fib, TableName } from "./fib.ts";
import { MAIN_STREAM } from "./names.ts";
import type { Older, OlderTable } from "./older/form.ts";
import { malformed, stop } from "./stop.ts";

/** A table of places in the text, each with a record of a fixed size, and one place more that ends the last. */
export type Places = {
  readonly count: number;
  /** The place of a record, and at `count` the end of the last. */
  cp(n: number): number;
  /** A record, zeros for one past the last. */
  record(n: number): DataView;
};

const viewOf = (b: Uint8Array): DataView => new DataView(b.buffer, b.byteOffset, b.byteLength);

/** Reads such a table; none where the bytes hold none. */
export function placesOf(b: Uint8Array | null, size: number): Places {
  const v = viewOf(b ?? new Uint8Array(0));
  const count = Math.max(0, Math.floor((v.byteLength - 4) / (4 + size)));
  return {
    count,
    cp: (n) => (4 * n + 4 <= v.byteLength ? v.getUint32(4 * n, true) : 0),
    record: (n) =>
      n < count
        ? new DataView(v.buffer, v.byteOffset + 4 * (count + 1) + n * size, size)
        : new DataView(new ArrayBuffer(size)),
  };
}

/** The tables that words are found, told apart or decoded by: the pieces, the characters' and the paragraphs' properties,
 * the character sets of the fonts, and the drawings with the words in them. By every other the words are placed, dated,
 * styled or named: a story whose own table is damaged is read all the same, as one text. */
const WORDS_REST_ON: ReadonlySet<TableName> = new Set(["pieces", "runPages", "paragraphPages", "fonts", "drawings"]);
/** Whether words may be lost by a table. Before Word 97 a style may name the font whose character set decodes them. */
const losesWords = ({ old }: Fib, name: TableName): boolean => WORDS_REST_ON.has(name) || (old && name === "styles");

/** What tells one statement from another. */
const keyOf = ({ code, part, detail, textLost }: Unread): string => `${code} ${part} ${detail} ${textLost}`;

export class Streams {
  readonly ole: Ole;
  readonly main: OleEntry;
  /** Awaited between slices of long work. */
  readonly breathe: () => Promise<void>;
  /** What a file from before Word 6 gives in place of what the streams would say; null for a later one. */
  older: Older | null = null;
  /** What could not be read of the tables a document stands without, each stated once. */
  readonly unread: Unread[] = [];
  private readonly told = new Set<string>();
  private noted: Unread[] | null = null;

  constructor(ole: Ole, main: OleEntry, breathe: () => Promise<void>) {
    this.ole = ole;
    this.main = main;
    this.breathe = breathe;
  }

  /** The bytes of a stream, or its refusal; a source that did not give them ends the reading. */
  async range(stream: OleEntry, offset: number, length: number): Promise<Uint8Array | PartRefused> {
    const read = await this.ole.read(stream, offset, length);
    if (read instanceof Uint8Array) return read;
    return read.code === "source-unreadable" ? stop(read) : (read as PartRefused);
  }

  /** The bytes of a stream the document cannot be read without. */
  async needed(stream: OleEntry, offset: number, length: number): Promise<Uint8Array> {
    const read = await this.range(stream, offset, length);
    return read instanceof Uint8Array ? read : stop(read);
  }

  /** Bytes of the main stream, all of them, or null where it has not so many or is damaged. */
  async exactly(offset: number, length: number): Promise<Uint8Array | null> {
    const read = await this.range(this.main, offset, length);
    return read instanceof Uint8Array && read.length === length ? read : null;
  }

  /** A whole stream, null for one the file has not, that is over the limit of a small part or that is damaged, the last
   * two stated. */
  async whole(path: string): Promise<Uint8Array | null> {
    const stream = this.ole.find(path);
    if (stream === null || stream.kind !== "stream") return null;
    return this.part(stream, 0, stream.size);
  }

  /** A table of the document by its name, null as a whole stream is. What of it is not read is stated, with whether words
   * may be lost by it. */
  async table(fib: Fib, name: TableName): Promise<Uint8Array | null> {
    if (this.older !== null) return this.older.tables[name as OlderTable] ?? null;
    const { offset, length } = fib.at(name);
    if (length === 0) return null;
    const stream = fib.tables === MAIN_STREAM ? this.main : this.ole.find(fib.tables);
    if (stream === null || stream.kind !== "stream") {
      this.state(
        unread("part-unreadable", losesWords(fib, name), { part: fib.tables, detail: "part-absent", apart: false }),
      );
      return null;
    }
    return this.held(stream, offset, length, losesWords(fib, name));
  }

  /** The bytes of a table by where it is; null for one that runs past its stream or is as `whole` says, which is stated.
   * `textLost` is whether words may be lost by it. */
  async held(stream: OleEntry, offset: number, length: number, textLost = true): Promise<Uint8Array | null> {
    if (offset + length <= stream.size) return this.part(stream, offset, length, textLost);
    this.broken(pathOf(stream), textLost);
    return null;
  }

  /** The stream of tables from the beginning of one, for what stands after it and is in no table's length; as much of
   * it as a small part may be. */
  async tableOnward(fib: Fib, name: TableName): Promise<Uint8Array | null> {
    const { offset, length } = fib.at(name);
    const stream = this.ole.find(fib.tables);
    if (length === 0 || stream === null || offset > stream.size) return null;
    const { standard } = readBounds.office.structural_part_bytes;
    return this.part(stream, offset, Math.min(stream.size - offset, standard), losesWords(fib, name));
  }

  /** States that a part's tables are not what they should be, and whether words may be lost by it: they are, unless who
   * reads the table knows that it holds none and that no word is found or decoded by it. */
  broken(part: string, textLost = true): void {
    this.state(unread("part-malformed", textLost, { part }));
  }

  /** Does what reads a part to be kept, and gives with it what was stated meanwhile, told before or not. */
  async noting<T>(read: () => Promise<T>): Promise<{ readonly value: T; readonly stated: readonly Unread[] }> {
    const outer = this.noted;
    const stated: Unread[] = [];
    this.noted = stated;
    try {
      return { value: await read(), stated };
    } finally {
      this.noted = outer;
    }
  }

  state(one: Unread): void {
    this.noted?.push(one);
    const key = keyOf(one);
    if (this.told.has(key)) return;
    this.told.add(key);
    this.unread.push(one);
  }

  /** Lets statements be made again, by the next reading of what they are of. */
  forget(stated: readonly Unread[]): void {
    for (const one of stated) this.told.delete(keyOf(one));
  }

  /** What of it is not read may be of any text there is, since the words are found and decoded by these tables. */
  private async part(stream: OleEntry, offset: number, length: number, textLost = true): Promise<Uint8Array | null> {
    const part = pathOf(stream);
    if (length > readBounds.office.structural_part_bytes.standard) {
      this.state(unread("part-unreadable", textLost, { part, detail: "over-limit", apart: false }));
      return null;
    }
    const read = await this.range(stream, offset, length);
    if (read instanceof Uint8Array) return read;
    this.state(unread(read.code, textLost, { part, detail: read.detail, apart: false }));
    return null;
  }
}

/** The bytes of the table a document cannot be read without: its pieces. */
export async function neededTable(streams: Streams, fib: Fib, name: TableName): Promise<Uint8Array> {
  const { key, standard } = readBounds.office.structural_part_bytes;
  const { offset, length } = fib.at(name);
  const stream = fib.tables === MAIN_STREAM ? streams.main : streams.ole.find(fib.tables);
  if (stream === null || stream.kind !== "stream")
    return stop({ ok: false, code: "part-unreadable", part: fib.tables, detail: "part-absent" });
  if (length > standard) return stop({ ok: false, code: "over-limit", key, limit: standard, size: length });
  if (length === 0 || offset + length > stream.size) return stop(malformed(fib.tables));
  return streams.needed(stream, offset, length);
}
