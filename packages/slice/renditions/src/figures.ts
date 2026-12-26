// Figures that may be telephone numbers where no reading tells a table's headings: on a page of a PDF, in the words of a
// picture, and in a plain text.
import { type ContactFinder, headingLabel } from "@civicsmith/found-jurisdictions";
import { canonicalExtent, type Extent } from "@civicsmith/found-passages";
import type { HeadingUnread } from "../contract.ts";
import { bare } from "./letters.ts";

/** Digits run together, or parted by blanks alone on one line, that no letter and no sign of an amount, a date or a code
 *  stands against. */
const FIGURE = /(?<![\p{L}\p{N}$€£%#]|\d[.,:/\p{Pd}])\(?\d+\)?(?:[^\S\r\n]{1,3}\d+)*(?![\p{L}\p{N}%]|[.,:/\p{Pd}]\d)/gu;
const YEAR = /^(?:19|20)\d{2}$/;
/** A figure as no shape tells a telephone's, so that a heading over it alone does. */
const PLAIN = "612 345 678";

/** The fewest digits that a heading makes a number of whatever else it means, as "Home" does; and the most of one. */
const [FEWEST, MOST] = [7, 15];

/** The digits of each figure of a text that a heading could name; of figures with blanks alone between, those of all,
 *  since the columns of a row are parted no otherwise. */
const figuresIn = (text: string): readonly string[] =>
  [...text.matchAll(FIGURE)].flatMap(([figure]) => {
    const groups = (figure.match(/\d+/g) ?? []).filter((one) => one.length <= MOST);
    const digits = groups.join("");
    return digits.length >= FEWEST && !groups.every((one) => YEAR.test(one)) ? [digits] : [];
  });

/** Gathers the texts of a document in which no headings are told, and answers where a number may be left. */
export class Unheaded {
  readonly #finder: ContactFinder;
  readonly #places = new Map<string, { readonly at: Extent; readonly figures: Set<string> }>();
  /** Every word of those texts with the one before it, as a heading may be written: "Phone", "Contact number". */
  readonly #headings = new Set<string>();
  constructor(finder: ContactFinder) {
    this.#finder = finder;
  }

  add(at: Extent, text: string): void {
    for (const line of text.split(/[\r\n]+/)) {
      const words = line.match(/\p{L}[\p{L}\p{M}.'’-]*/gu) ?? [];
      for (const [n, word] of words.entries()) this.#headings.add(n === 0 ? word : `${words[n - 1]} ${word}`);
    }
    const figures = figuresIn(text);
    if (figures.length === 0) return;
    const key = canonicalExtent(at);
    const place = this.#places.get(key) ?? { at, figures: new Set() };
    this.#places.set(key, place);
    for (const one of figures) place.figures.add(one);
  }

  /** The places with a figure of which so many digits are none of what was found. */
  without(found: Iterable<string>): readonly HeadingUnread[] {
    if (this.#places.size === 0) return [];
    const known = [...new Set([...found].map(bare))].filter((letters) => /^\d{5}/.test(letters));
    const isKnown = (figure: string): boolean => {
      if (known.some((letters) => letters.includes(figure))) return true;
      return known.reduce((left, letters) => left.replace(letters, ""), figure).length < FEWEST;
    };
    const left = [...this.#places.values()].filter(({ figures }) => ![...figures].every(isKnown));
    return left.length > 0 && this.#isHeaded() ? left.map(({ at }) => ({ at, why: "heading_unread" })) : [];
  }

  #isHeaded(): boolean {
    for (const words of this.#headings) if (this.#finder.in(headingLabel(words) + PLAIN).length > 0) return true;
    return false;
  }
}
