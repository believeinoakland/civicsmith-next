// The numbers of every row of two versions, in as many bins as keep the rows of one key together and each bin small
// enough to be held. What passes a bin's room is put on the caller's shelf.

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

type Bin = { held: Uint32Array; rows: number; readonly parts: number[] };

export class Shelved {
  readonly #shelf: RowShelf;
  readonly #bins: readonly Bin[] = Array.from({ length: BINS }, () => ({
    held: new Uint32Array(0),
    rows: 0,
    parts: [],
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
    const part = this.#parts++;
    bin.parts.push(part);
    // A copy, since the shelf may keep what it is given and the bin's room is used again.
    const numbers = new Uint8Array(bin.held.slice(0, bin.rows * NUMBERS).buffer);
    bin.rows = 0;
    await this.#shelf.put(part, numbers);
  }

  /** The rows of each bin in turn, those of one key beside each other, and of one key those of the same words. */
  async *binsOf(): AsyncGenerator<Sorted, void> {
    for (const bin of this.#bins) {
      const all = new Uint32Array((bin.parts.length * ROOM + bin.rows) * NUMBERS);
      let at = 0;
      for (const part of bin.parts) {
        const bytes = await this.#shelf.take(part);
        if (bytes.length !== ROOM * NUMBERS * Uint32Array.BYTES_PER_ELEMENT)
          throw new Error("the shelf gave back another part than was put there");
        new Uint8Array(all.buffer, at * Uint32Array.BYTES_PER_ELEMENT, bytes.length).set(bytes);
        at += ROOM * NUMBERS;
      }
      all.set(bin.held.subarray(0, bin.rows * NUMBERS), at);
      bin.held = new Uint32Array(0);
      if (all.length > 0) yield new Sorted(all);
    }
  }
}

/** The rows of one bin, sorted. */
export class Sorted {
  readonly #all: Uint32Array;
  readonly #order: Uint32Array;

  constructor(all: Uint32Array) {
    this.#all = all;
    this.#order = Uint32Array.from({ length: all.length / NUMBERS }, (_, row) => row);
    this.#order.sort((a, b) => {
      // Whether a row has a key stands before its words, so that none without one falls among those of a key.
      for (const number of [0, 1, 5, 2, 3]) {
        const mask = number === 5 ? KEYED : 0xffffffff;
        const apart = ((all[a * NUMBERS + number] ?? 0) & mask) >>> 0;
        const other = ((all[b * NUMBERS + number] ?? 0) & mask) >>> 0;
        if (apart !== other) return apart - other;
      }
      return a - b;
    });
  }

  get rows(): number {
    return this.#order.length;
  }

  #number(at: number, number: number): number {
    return this.#all[(this.#order[at] ?? 0) * NUMBERS + number] ?? 0;
  }

  place(at: number): number {
    return this.#number(at, 4);
  }

  isLater(at: number): boolean {
    return (this.#number(at, 5) & LATER) !== 0;
  }

  hasKey(at: number): boolean {
    return (this.#number(at, 5) & KEYED) !== 0;
  }

  isSameKey(a: number, b: number): boolean {
    return this.#same(a, b, 0) && this.#same(a, b, 1) && this.hasKey(a) === this.hasKey(b);
  }

  isSameWords(a: number, b: number): boolean {
    return this.#same(a, b, 2) && this.#same(a, b, 3);
  }

  #same(a: number, b: number, number: number): boolean {
    return this.#number(a, number) === this.#number(b, number);
  }
}
