// Where each line of a page's text stands on the page, reckoned as its letters are shown: from a quarter of an em under
// the baseline to three quarters above it, from the first letter to the last, never from a letter's outline.

import type { Rect } from "../contract.ts";

/** The most lines of a page whose places are kept: many times what an ordinary page has. */
const LINES_MAX = 2000;
const UNDER_EM = 0.25;
const ABOVE_EM = 0.75;
/** What a place is written to, in points. */
const TO = 1000;

const written = (value: number): number => Math.round(value * TO) / TO + 0;
const hasLetter = (text: string): boolean => /\S/u.test(text);

/** The places of a page's lines, gathered while its text is. A line ends where the text breaks it. */
export class LinePlaces {
  readonly #places: (Rect | null)[] = [];
  #box: [number, number, number, number] | null = null;
  #hasText = false;
  #isKnown = true;

  /** A letter of the line that is open was shown. One whose text breaks a line itself leaves no telling which is which. */
  shown(text: string): void {
    if (text === "") return;
    this.#hasText = true;
    if (text.includes("\n")) this.#isKnown = false;
  }
  /** Some letters were shown, and nothing says where. */
  unplaced(): void {
    this.#isKnown = false;
  }
  /** Letters stand from one point of the baseline to another, by the matrix that takes a point of the text to the page. */
  // canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
  placed(at: readonly number[], along: number, em: number): void {
    const [a, b, c, d, e, f] = at as [number, number, number, number, number, number];
    let [left, bottom, right, top] = this.#box ?? [Infinity, Infinity, -Infinity, -Infinity];
    for (const x of [0, along])
      for (const y of [-UNDER_EM * em, ABOVE_EM * em]) {
        const [px, py] = [x * a + y * c + e, x * b + y * d + f];
        left = Math.min(left, px);
        bottom = Math.min(bottom, py);
        right = Math.max(right, px);
        top = Math.max(top, py);
      }
    if ([left, bottom, right, top].every(Number.isFinite)) this.#box = [left, bottom, right, top];
    else this.#isKnown = false;
  }
  /** The text breaks the line here. One without a character is none. */
  ended(): void {
    if (this.#hasText) {
      if (this.#places.length === LINES_MAX) this.#isKnown = false;
      if (this.#isKnown) this.#places.push(this.#box === null ? null : (this.#box.map(written) as unknown as Rect));
    }
    this.#box = null;
    this.#hasText = false;
  }
  /** The place of each line of the page's text, as its line ends part it, `null` for a blank one; or `null`, where that
   *  of any line with a letter isn't known. */
  of(text: string): readonly (Rect | null)[] | null {
    this.ended();
    if (!this.#isKnown || text === "") return null;
    const lines = text.split("\n");
    const places = this.#places;
    return lines.length === places.length && lines.every((line, at) => hasLetter(line) === (places[at] !== null))
      ? places
      : null;
  }
}
