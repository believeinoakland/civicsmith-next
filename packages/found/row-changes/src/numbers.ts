// The numbers that stand for a row: one of its key, one of what its fields read, each of 64 bits, so that two rows that
// differ share one no oftener than once in some billions of comparisons; and its place.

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

/** The number of a text. */
export function numberOf(text: string): Pair {
  let high = 0x9e3779b9;
  let low = 0x2545f491;
  for (let at = 0; at < text.length; at++) {
    const code = text.charCodeAt(at);
    high = Math.imul(high ^ code, 0x9e3779b1);
    high ^= high >>> 15;
    low = Math.imul(low ^ code, 0x5f356495);
    low ^= low >>> 13;
  }
  return { high: stirred(high ^ text.length ^ low), low: stirred(low ^ Math.imul(high, 0x27d4eb2f)) };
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
export function wordsOf(row: SourceRow): Pair {
  let high = 0;
  let low = 0;
  for (const { name, one } of toldApart(row.fields)) {
    if (one.value === null) continue;
    const field = numberOf(`${name.length}:${name}${spelling(one.value)}`);
    high = (high + field.high) >>> 0;
    low = (low + field.low) >>> 0;
  }
  return { high: stirred(high ^ 0x51ed270b), low: stirred(low ^ 0x3c6ef372) };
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
