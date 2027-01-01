// Where each line of a page's text stands on the page, from what the engine says of the stretches it gives the text in.
// The measure is `found/formats-pdf`'s (`LinesPlaced`), so that a line has the same place by either reader, give or take
// a hair.

import type { PageText } from "../contract.ts";

/** A line's rectangle: left, bottom, right and top, in the page's own space. */
type Place = NonNullable<NonNullable<PageText["lines"]>[number]>;

/** The most lines of a page whose places are given: many times what an ordinary page has. */
const LINES_MAX = 2000;
const UNDER_EM = 0.25;
const ABOVE_EM = 0.75;
/** What a place is written to, in points. */
const TO = 1000;

const written = (value: number): number => Math.round(value * TO) / TO + 0;
const isBlank = (text: string): boolean => !/\S/u.test(text);

/** The places of a page's lines, gathered while its text is. */
export class LinePlaces {
  readonly #places: (Place | null)[] = [];
  #box: readonly [number, number, number, number] | null = null;
  #isKnown = true;

  /** A stretch of the line that is open: its text, where its first letter begins, by the matrix that takes an em to the
   *  page, and how far it reaches from there. Of letters set downward nothing here tells where they stand. */
  stretch(text: string, transform: readonly number[], width: number, isVertical: boolean): void {
    if (isBlank(text)) return;
    const [a = 0, b = 0, c = 0, d = 0, e = Number.NaN, f = Number.NaN] = transform;
    const along = width / Math.hypot(a, b);
    let [left, bottom, right, top] = this.#box ?? [Infinity, Infinity, -Infinity, -Infinity];
    for (const x of [0, along])
      for (const y of [-UNDER_EM, ABOVE_EM]) {
        const [px, py] = [x * a + y * c + e, x * b + y * d + f];
        [left, bottom, right, top] = [Math.min(left, px), Math.min(bottom, py), Math.max(right, px), Math.max(top, py)];
      }
    const box = [left, bottom, right, top] as const;
    if (isVertical || !box.every(Number.isFinite)) this.#isKnown = false;
    else this.#box = box;
  }

  ended(): void {
    if (this.#places.length === LINES_MAX) this.#isKnown = false;
    if (this.#isKnown) this.#places.push(this.#box === null ? null : (this.#box.map(written) as unknown as Place));
    this.#box = null;
  }

  /** The place of each line of the page's text, `null` for a blank one; or `null`, where that of any other isn't known. */
  of(text: string): PageText["lines"] | null {
    this.ended();
    const lines = text.split("\n");
    if (!this.#isKnown || lines.length !== this.#places.length) return null;
    const places = lines.map((line, at) => (isBlank(line) ? null : (this.#places[at] ?? null)));
    return lines.every((line, at) => isBlank(line) || places[at] !== null) ? places : null;
  }
}
