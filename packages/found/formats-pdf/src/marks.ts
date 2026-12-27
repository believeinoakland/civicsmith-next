// The marks of a file in a PDF: the names without which no dictionary names one and no stream calls itself one. They
// are looked for in the bytes themselves, beside the reading of objects, so that a mark in what the reader skipped, cut
// or read another way than the format says is still seen. What was seen and never kept as part of an object is said to
// be a place that could not be looked through; what it is isn't guessed.

import { readName } from "./values.ts";

const MARKS: ReadonlySet<string> = new Set(["EF", "EmbeddedFile", "Filespec"]);

/** The marks in one run of bytes, the file's or an object stream's, in order: where each begins, and whether an object
 *  that was read has it. */
export class Marks {
  private readonly at: readonly number[];
  private readonly known: Uint8Array;
  constructor(at: readonly number[]) {
    this.at = at;
    this.known = new Uint8Array(at.length);
  }

  // The first mark at or after `place`.
  private from(place: number): number {
    let [lo, hi] = [0, this.at.length];
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (this.at[m]! < place) lo = m + 1;
      else hi = m;
    }
    return lo;
  }

  /** Whether one stands from `start` up to `end`. */
  isIn(start: number, end: number): boolean {
    const i = this.from(start);
    return i < this.at.length && this.at[i]! < end;
  }

  /** Says that those in each of `spans` are accounted for, or are not: pairs of where one begins and ends, in order. */
  know(spans: readonly number[], isKnown = true): void {
    if (spans.length === 0) return;
    let i = this.from(spans[0]!);
    for (let k = 0; k < spans.length && i < this.at.length; k += 2) {
      while (i < this.at.length && this.at[i]! < spans[k]!) i++;
      for (; i < this.at.length && this.at[i]! < spans[k + 1]!; i++) this.known[i] = isKnown ? 1 : 0;
    }
  }

  /** Where each stands that isn't accounted for. */
  unknown(): number[] {
    return this.at.filter((_, i) => this.known[i] === 0);
  }
}

/** The marks in `b`, however a `#xx` spells them, or null for none; `most` is how many are told apart, and one more is
 *  found where there are more. */
export function marksIn(b: Uint8Array, most: number): number[] | null {
  const at = (i: number): number => b[i]!;
  let found: number[] | null = null;
  for (let i = b.indexOf(0x2f); i !== -1; i = b.indexOf(0x2f, i + 1)) {
    const c = b[i + 1];
    // `E`, `F` or an escape: no other name can be one.
    if (c !== 0x45 && c !== 0x46 && c !== 0x23) continue;
    if (!MARKS.has(readName(at, b.length, i).v)) continue;
    found ??= [];
    found.push(i);
    if (found.length > most) break;
  }
  return found;
}
