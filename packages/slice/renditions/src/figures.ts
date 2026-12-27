// Figures that may be telephone numbers where no reading tells a table's headings: on a page of a PDF, in the words of a
// picture, in a text whose lines aren't parted into cells, and in a paragraph set in columns by its blanks.
import { type ContactFinder, headingLabel, numberSigns } from "@civicsmith/found-jurisdictions";
import { canonicalExtent, type Extent } from "@civicsmith/found-passages";
import type { HeadingUnread } from "../contract.ts";
import { bare } from "./letters.ts";

/** What stands between the groups of one figure: blanks, or one sign with a blank on either side or none. */
const BETWEEN = "(?:[^\\S\\r\\n]{0,2}[./\\p{Pd}][^\\S\\r\\n]?|[^\\S\\r\\n]{1,3})";
/** Digits run together or parted on one line by blanks, points, slashes and dashes, that no word and no sign of an
 *  amount or of a code stands against: an extension may follow, "x12", or one letter, "5550142H". A comma ends one, as it
 *  parts cells. */
const FIGURE = new RegExp(
  `(?<![\\p{L}\\p{N}$€£%#]|\\d[.:/\\p{Pd}])\\(?\\d+\\)?(?:${BETWEEN}\\(?\\d+\\)?)*(?![\\p{N}%]|:\\d|(?!(?:x|ext)\\.?\\d|\\p{L}(?![\\p{L}\\p{N}]))\\p{L})`,
  "giu",
);
/** Its parts that blanks alone part. */
const PART = /\(?\d+\)?(?:[^\S\r\n]*[./\p{Pd}][^\S\r\n]*\(?\d+\)?)*/gu;
/** An amount whose thousands are parted by commas. */
const THOUSANDS = /(?<![\d.,])\d{1,3}(?:,\d{3})+(?:\.\d+)?(?![\d,])/g;
/** What stands in an amount's place, so that no figure goes on through it. */
const AMOUNT = "¤";
const YEAR = /^(?:19|20)\d{2}$/;
/** An amount with its cents. */
const CENTS = /^\d+\.\d{1,2}$/;
/** A figure as no shape tells a telephone's, so that a heading over it alone does. */
const PLAIN = "612 345 678";

/** The fewest digits that a heading makes a number of whatever else it means, as "Home" does; and the most of one. */
const [FEWEST, MOST] = [7, 15];
/** The fewest digits of a part that could be a date. */
const FEWEST_PARTED = 5;
/** The longest figure looked at whole, in characters. */
const LONGEST = 60;
/** The longest value of data that may name another, in characters; and how many such are asked of. */
const [LABEL_CHARS, LABELS] = [30, 5000];
/** The most of a document's headings that a figure is held against. */
const HEADINGS = 8;

const digitsOf = (text: string): readonly string[] => text.match(/\d+/g) ?? [];
/** The digits of a text's cell that is a figure and nothing more, or nothing. */
const digitsAlone = (text: string): string => (/\p{L}/u.test(text) ? "" : digitsOf(text).join(""));

/** A figure of a text: its parts, since the columns of a row are parted by blanks as the groups of a number are. */
type Figure = readonly string[];
const figuresIn = (text: string): readonly Figure[] =>
  [...numberSigns(text).replace(THOUSANDS, AMOUNT).matchAll(FIGURE)].flatMap(([figure]) => {
    const parts = figure.match(PART) ?? [];
    return parts.join("").replace(/\D/g, "").length >= FEWEST ? [parts] : [];
  });

/** How many digits of a run are none of what is settled, the longest taken out first. */
function leftOf(digits: string, lengths: readonly number[], isSettled: (digits: string) => boolean): number {
  let left = digits;
  for (const length of lengths)
    for (let at = 0; at + length <= left.length; )
      if (isSettled(left.slice(at, at + length))) left = left.slice(0, at) + left.slice(at + length);
      else at++;
  return left.length;
}

/** A word of a text as a heading may be written, by whether it stands there as one: followed by no word of a sentence. */
type Words = Map<string, boolean>;

/** Gathers the texts of a document in which no headings are told, and answers where a number may be left. */
export class Unheaded {
  readonly #finder: ContactFinder;
  readonly #places = new Map<
    string,
    { readonly at: Extent; readonly figures: Set<string>; readonly told: Set<string> }
  >();
  /** Every word of those texts, and each with the one before it: "Phone", "Contact number". */
  readonly #words: Words = new Map();
  constructor(finder: ContactFinder) {
    this.#finder = finder;
  }

  #place(at: Extent) {
    const key = canonicalExtent(at);
    const place = this.#places.get(key) ?? { at, figures: new Set<string>(), told: new Set<string>() };
    this.#places.set(key, place);
    return place;
  }

  add(at: Extent, text: string): void {
    for (const line of text.split(/[\r\n]+/)) headingsIn(line, this.#words);
    this.#figures(at, text);
  }
  #figures(at: Extent, text: string): void {
    const figures = figuresIn(text);
    if (figures.length === 0) return;
    const place = this.#place(at);
    for (const one of figures) place.figures.add(one.join("\n"));
  }

  /** A value of JSON or XML, which was searched under its own names: another value beside it may name it still, "Home
   *  phone" in "label" before a number in "value", or one in a list of columns. */
  addValue(at: Extent, value: string): void {
    if (/\p{L}/u.test(value)) {
      if (value.length <= LABEL_CHARS && this.#words.size < LABELS) this.#words.set(value, true);
    } else this.#figures(at, value);
  }

  /** A cell of such a text, which was searched under its headings: a figure alone in it is settled. */
  settle(at: Extent, cell: string): void {
    const digits = digitsAlone(cell);
    if (digits.length >= FEWEST) this.#place(at).told.add(digits);
  }

  /** The places with a figure of which so many digits are none of what was found. */
  without(found: Iterable<string>): readonly HeadingUnread[] {
    const all = [...this.#places.values()].filter(({ figures }) => figures.size > 0);
    if (all.length === 0) return [];
    const headings = this.#headings();
    if (headings.length === 0) return [];
    const known = new Set([...found].flatMap((words) => /^\d{5,}/.exec(bare(words))?.[0] ?? []));
    const lengths = [known, ...all.map(({ told }) => told)].flatMap((some) => [...some].map(({ length }) => length));
    const longest = [...new Set(lengths)].sort((a, b) => b - a);
    return all
      .filter(({ figures, told }) => {
        const isSettled = (digits: string): boolean => known.has(digits) || told.has(digits);
        return [...figures].some((figure) =>
          this.#runs(figure.split("\n"), headings).some((digits) => leftOf(digits, longest, isSettled) >= FEWEST),
        );
      })
      .map(({ at }) => ({ at, why: "heading_unread" }));
  }

  /** The digits of each run of a figure's parts that a heading could name. */
  #runs(figure: Figure, headings: readonly string[]): readonly string[] {
    const runs: string[][] = [[]];
    const whole = figure.join(" ");
    for (const part of figure) {
      const groups = digitsOf(part);
      if (groups.every((one) => one.length <= MOST) && !CENTS.test(part) && this.#mayBe(part, groups, whole, headings))
        runs.at(-1)?.push(...groups);
      else runs.push([]);
    }
    return runs.flatMap((groups) => {
      const digits = groups.join("");
      return digits.length >= FEWEST && !groups.every((one) => YEAR.test(one)) ? [digits] : [];
    });
  }
  /** Whether a part with a sign in it is none of the dates and the like that no heading makes a number of, by itself or
   *  with the rest of its figure. */
  #mayBe(part: string, groups: readonly string[], whole: string, headings: readonly string[]): boolean {
    if (groups.length < 2 || groups.join("").length < FEWEST_PARTED) return true;
    const texts = whole.length > LONGEST ? [part] : [part, whole];
    // A sign may join two numbers, so all that is found together may hold the part.
    return headings.some((heading) =>
      texts.some((text) => {
        const all = heading + text;
        const found = this.#finder.in(all).filter(({ is }) => is === "phone");
        const at = all.lastIndexOf(part);
        const digits = [...part.matchAll(/\d+/g)].map(({ 0: { length }, index }) => [at + index, at + index + length]);
        return digits.every(([begins = 0, ends = 0]) => found.some(({ from, to }) => from <= begins && to >= ends));
      }),
    );
  }

  /** The labels of the words that name a telephone over a figure: one that does so whatever it stands beside, or a few
   *  that do as a heading. */
  #headings(): readonly string[] {
    const isNumber = (text: string): boolean => this.#finder.in(text).some(({ is }) => is === "phone");
    const some: string[] = [];
    for (const [words, isHeading] of this.#words) {
      const label = headingLabel(words);
      if (label === "" || !isNumber(label + PLAIN)) continue;
      if (isNumber(`${PLAIN} ${words}`)) return [label];
      if (isHeading && some.length < HEADINGS) some.push(label);
    }
    return some;
  }
}

/** Gathers the words of a line, each by itself and with the one before it. A letter alone is a person's initial, "M. Lee",
 *  unless it is all of the line or stands beside another such letter: "Name T M". */
function headingsIn(line: string, words: Words): void {
  const all = [...line.matchAll(/\p{L}[\p{L}\p{M}.'’-]*/gu)].map(({ 0: word, index }) => ({
    word,
    to: index + word.length,
  }));
  const isLetter = (word: string | undefined): boolean => word !== undefined && /^\p{L}\p{M}*\.?$/u.test(word);
  const isColumn = (n: number): boolean => isLetter(all[n]?.word) && all[n]?.word.endsWith(".") === false;
  for (const [n, { word, to }] of all.entries()) {
    if (isLetter(word) && all.length > 1 && !(isColumn(n) && (isColumn(n - 1) || isColumn(n + 1)))) continue;
    // A word in small letters right after it goes on with a sentence, or with another thing's name: "Home rule".
    const isHeading = !/^[^\S\r\n]\p{Ll}/u.test(line.slice(to, to + 2));
    const before = all[n - 1]?.word;
    for (const one of before === undefined || isLetter(word) ? [word] : [word, `${before} ${word}`])
      if (isHeading || !words.has(one)) words.set(one, isHeading);
  }
}
