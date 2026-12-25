// The numbers that stand for a row: one of its key, one of what its fields read, each of 64 bits, so that two rows that
// differ share one no oftener than once in some billions of comparisons; and its place. They are made with a seed drawn
// anew, so that nobody who writes a source can choose two rows that share one.

import type { SourceRow } from "../contract.ts";
import { type Field, spelling } from "./values.ts";

/** A number of 64 bits, as two of 32. */
export type Pair = { readonly high: number; readonly low: number };

/** Stirs one lane until each bit of it hangs on every other. */
function stirred(lane: number): number {
  let one = Math.imul(lane ^ (lane >>> 16), 0x85ebca6b);
  one = Math.imul(one ^ (one >>> 13), 0xc2b2ae35);
  return (one ^ (one >>> 16)) >>> 0;
}

/** The runtime's own source of random numbers, which Workers and Node both have; the foundations compile without the
 *  types of either. */
const runtime = globalThis as unknown as {
  readonly crypto: { getRandomValues(numbers: Uint32Array): Uint32Array };
};

/** What the numbers of one comparison are made with. */
export function newSeed(): Pair {
  const [high = 0, low = 0] = runtime.crypto.getRandomValues(new Uint32Array(2));
  return { high, low };
}

/** The number of a text: HalfSipHash-2-4, which nobody foresees who doesn't know the seed. */
export function numberOf(text: string, seed: Pair): Pair {
  let a = seed.low;
  let b = seed.high;
  let c = seed.low ^ 0x6c796765;
  let d = seed.high ^ 0x74656462;
  b ^= 0xee;
  const round = (): void => {
    a = (a + b) | 0;
    b = ((b << 5) | (b >>> 27)) ^ a;
    a = (a << 16) | (a >>> 16);
    c = (c + d) | 0;
    d = ((d << 8) | (d >>> 24)) ^ c;
    a = (a + d) | 0;
    d = ((d << 7) | (d >>> 25)) ^ a;
    c = (c + b) | 0;
    b = ((b << 13) | (b >>> 19)) ^ c;
    c = (c << 16) | (c >>> 16);
  };
  const take = (word: number): void => {
    d ^= word;
    round();
    round();
    a ^= word;
  };
  const { length } = text;
  for (let at = 0; at + 1 < length; at += 2) take(text.charCodeAt(at) | (text.charCodeAt(at + 1) << 16));
  // The last word says how long the text is, and holds the character that stands over.
  take((length % 2 === 1 ? text.charCodeAt(length - 1) : 0) | ((length & 0xffff) << 16));
  const ended = (): number => {
    for (let one = 0; one < 4; one++) round();
    return (b ^ d) >>> 0;
  };
  c ^= 0xee;
  const high = ended();
  b ^= 0xdd;
  return { high, low: ended() };
}

/** A row's fields, each told from others of its name by how many of them stand before it. */
export function* toldApart(fields: readonly Field[]): Generator<{ readonly name: string; readonly one: Field }, void> {
  const met = new Map<string, number>();
  for (const one of fields) {
    const before = met.get(one.field) ?? 0;
    met.set(one.field, before + 1);
    yield { name: `${before}:${one.field}`, one };
  }
}

/** The number of what a row reads, whatever the order of its fields. A field that holds nothing counts as one the row
 *  doesn't have, since neither reads anything. */
export function wordsOf(row: SourceRow, seed: Pair): Pair {
  let high = 0;
  let low = 0;
  for (const { name, one } of toldApart(row.fields)) {
    if (one.value === null) continue;
    const field = numberOf(`${name.length}:${name}${spelling(one.value)}`, seed);
    high = (high + field.high) >>> 0;
    low = (low + field.low) >>> 0;
  }
  return { high, low };
}

/** The number of two versions' rows as they stand, taken a row at a time: a place is of these two alone. */
export class Standing {
  #high = 1;
  #low = 2;

  take(one: Pair): void {
    this.#high = stirred(Math.imul(this.#high, 31) ^ one.high);
    this.#low = stirred(Math.imul(this.#low, 37) ^ one.low);
  }

  toString(): string {
    return `${this.#high.toString(36)}.${this.#low.toString(36)}`;
  }
}
