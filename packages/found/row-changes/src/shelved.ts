// The numbers of every row of two versions, given back with the rows of one key together, whatever their number: they lie
// in bins by their key, and what passes a bin's room is sorted and put on the caller's shelf. What is read back from there
// is merged a few parts at a time, so that no more than those is ever held, though every row had one key.

import type { RowShelf } from "../contract.ts";
import type { Pair } from "./numbers.ts";

/** What stands for a row: its key's number, or its words' where it has no key; its words' number; its place in its
 *  version, from 0; and which version that is, and whether it has a key. */
export type Mark = {
  readonly key: Pair;
  readonly words: Pair;
  readonly place: number;
  readonly isLater: boolean;
  readonly hasKey: boolean;
};

const BINS = 64;
const NUMBERS = 6;
const LATER = 1;
const KEYED = 2;
/** The rows a bin has room for, which make one part of the shelf: 240 KB. */
const ROOM = 10_000;
const FIRST_ROOM = 64;
/** How many sorted runs are merged at once, with one part of each held. */
const MERGED = 16;

/** Rows in their order: parts of the shelf, or what is held still. */
type Run = readonly number[] | Uint32Array;
type Bin = { held: Uint32Array; rows: number; runs: Run[] };

export class Shelved {
  readonly #shelf: RowShelf;
  readonly #bins: readonly Bin[] = Array.from({ length: BINS }, () => ({
    held: new Uint32Array(0),
    rows: 0,
    runs: [],
  }));
  #parts = 0;

  constructor(shelf: RowShelf) {
    this.#shelf = shelf;
  }

  /** Takes one row in; a promise where a full bin is first to be put away. */
  add({ key, words, place, isLater, hasKey }: Mark): Promise<void> | null {
    const bin = this.#bins[key.high % BINS] as Bin;
    const at = bin.rows * NUMBERS;
    if (at === bin.held.length) {
      const grown = new Uint32Array(Math.min(ROOM, Math.max(FIRST_ROOM, bin.rows * 2)) * NUMBERS);
      grown.set(bin.held);
      bin.held = grown;
    }
    bin.held.set([key.high, key.low, words.high, words.low, place, (isLater ? LATER : 0) | (hasKey ? KEYED : 0)], at);
    bin.rows++;
    return bin.rows === ROOM ? this.#putAway(bin) : null;
  }

  async #putAway(bin: Bin): Promise<void> {
    const rows = sorted(bin.held);
    bin.rows = 0;
    bin.runs.push([await this.#put(rows)]);
  }

  async #put(rows: Uint32Array): Promise<number> {
    const part = this.#parts++;
    await this.#shelf.put(part, new Uint8Array(rows.buffer, rows.byteOffset, rows.byteLength));
    return part;
  }

  /** Every row, those of one key one after another, and of one key those of the same words. */
  async *marks(): AsyncGenerator<Iterable<Mark>, void> {
    for (const bin of this.#bins) {
      if (bin.rows > 0) bin.runs.push(sorted(bin.held.subarray(0, bin.rows * NUMBERS)));
      bin.held = new Uint32Array(0);
      while (bin.runs.length > MERGED) {
        const longer: Run[] = [];
        for (let at = 0; at < bin.runs.length; at += MERGED)
          longer.push(await this.#asOne(bin.runs.slice(at, at + MERGED)));
        bin.runs = longer;
      }
      for await (const rows of this.#merged(bin.runs)) yield marksOf(rows);
      bin.runs = [];
    }
  }

  /** Merges runs into one on the shelf. */
  async #asOne(runs: readonly Run[]): Promise<Run> {
    const [first] = runs;
    if (first !== undefined && runs.length === 1) return first;
    const parts: number[] = [];
    // The merging gives the same room each time, and the shelf may keep what it is given.
    for await (const rows of this.#merged(runs)) parts.push(await this.#put(rows.slice()));
    return parts;
  }

  /** Merges runs, and gives their rows a part at a time, each good until the next is asked for. */
  async *#merged(runs: readonly Run[]): AsyncGenerator<Uint32Array, void> {
    const [first] = runs;
    if (runs.length === 1 && first instanceof Uint32Array) {
      yield first;
      return;
    }
    const heads: { rows: Uint32Array; at: number; readonly run: Run; next: number }[] = [];
    for (const run of runs)
      heads.push(
        run instanceof Uint32Array
          ? { rows: run, at: 0, run, next: 0 }
          : { rows: await this.#taken(run[0] as number), at: 0, run, next: 1 },
      );
    const out = new Uint32Array(ROOM * NUMBERS);
    let filled = 0;
    while (heads.length > 0) {
      let least = heads[0] as (typeof heads)[number];
      for (const head of heads) if (compared(head.rows, head.at, least.rows, least.at) < 0) least = head;
      for (let number = 0; number < NUMBERS; number++) out[filled++] = least.rows[least.at++] as number;
      if (filled === out.length) {
        yield out;
        filled = 0;
      }
      if (least.at < least.rows.length) continue;
      const part = least.run instanceof Uint32Array ? undefined : least.run[least.next++];
      if (part === undefined) heads.splice(heads.indexOf(least), 1);
      else {
        least.rows = await this.#taken(part);
        least.at = 0;
      }
    }
    if (filled > 0) yield out.subarray(0, filled);
  }

  async #taken(part: number): Promise<Uint32Array> {
    const bytes = await this.#shelf.take(part);
    const { BYTES_PER_ELEMENT } = Uint32Array;
    // Each part is full, but for the last of a run that what was held still went into.
    if (
      bytes.length === 0 ||
      bytes.length > ROOM * NUMBERS * BYTES_PER_ELEMENT ||
      bytes.length % (NUMBERS * BYTES_PER_ELEMENT)
    )
      throw new Error("the shelf gave back another part than was put there");
    return new Uint32Array(bytes.slice().buffer);
  }
}

/** Compares two rows by key; by whether they have one, so that none without falls among those of a key; and by words. */
function compared(rows: Uint32Array, at: number, others: Uint32Array, other: number): number {
  for (const number of [0, 1, 5, 2, 3]) {
    const mask = number === 5 ? KEYED : 0xffffffff;
    const apart = (((rows[at + number] as number) & mask) >>> 0) - (((others[other + number] as number) & mask) >>> 0);
    if (apart !== 0) return apart;
  }
  return 0;
}

/** The rows in their order, in room of their own. */
function sorted(rows: Uint32Array): Uint32Array {
  const order = Uint32Array.from({ length: rows.length / NUMBERS }, (_, row) => row * NUMBERS);
  order.sort((a, b) => compared(rows, a, rows, b));
  const all = new Uint32Array(rows.length);
  for (const [at, row] of order.entries()) all.set(rows.subarray(row, row + NUMBERS), at * NUMBERS);
  return all;
}

function* marksOf(rows: Uint32Array): Generator<Mark, void> {
  for (let at = 0; at < rows.length; at += NUMBERS) {
    const [keyHigh = 0, keyLow = 0, high = 0, low = 0, place = 0, is = 0] = rows.subarray(at, at + NUMBERS);
    yield {
      key: { high: keyHigh, low: keyLow },
      words: { high, low },
      place,
      isLater: (is & LATER) !== 0,
      hasKey: (is & KEYED) !== 0,
    };
  }
}
