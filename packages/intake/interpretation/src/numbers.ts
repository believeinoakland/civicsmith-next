// The numbers of a text as somebody writes a telephone's: digits run together, or in groups that blanks and signs part.
// Whose they are, or that they are a telephone's at all, their digits don't say. The signs between them, and the comma
// that parts one from the next cell, are read as `numberSigns` writes them, and every pattern here is of that.
import { numberSigns } from "@civicsmith/found-jurisdictions";

/** Where a number stands in a text, and its digits alone. */
export type NumberIn = { readonly digits: string; readonly from: number; readonly to: number };

/** The fewest digits of a telephone number that a word beside it tells, and the most of any; and those of one that only
 *  a heading tells of which it isn't known that it is over that number. */
export const FEWEST = 5;
const MOST = 15;
const LONG = 7;

/** What parts the groups of one number. */
const JOINED = /^[\s().·/-]{1,3}$/u;
/** What stands right before or after digits that are part of a sum, a word, an address, an identifier or a file's name. */
const FOLLOWS = /(?:[\p{L}\p{Sc}_]|\d[.,]|(?:\p{L}|(?<!\d{6})\d)-)$/u;
const GOES_ON =
  /^(?!(?:x|ext\.?\s?)\d{1,6}(?![\p{L}\d]))(?:[.,]\d|[\p{L}@_]|-(?!\d{7})[\p{L}\d]|\.\p{Ll}{1,5}(?![\p{L}\d]))/u;
/** A slash parts two numbers of a list, or the parts of an identifier; a short number is taken for the latter. */
const AFTER_SLASH = /[\p{L}\d]\/$/u;
const BEFORE_SLASH = /^\/[\p{L}\d]/u;
/** Longer than anything that the marks above look at. */
const AROUND = 8;

export const digitsOf = (words: string): string => words.replace(/\D/g, "");

/** Every number that begins at each group of digits of a text, the longest first; none that is a piece of something
 *  longer that isn't parted by blanks. */
export function* numbersIn(written: string): Iterable<readonly NumberIn[]> {
  const words = numberSigns(written);
  const groups = [...words.matchAll(/\d+/g)].map(({ 0: digits, index }) => ({
    digits,
    from: index,
    to: index + digits.length,
  }));
  for (const [n, { from }] of groups.entries()) {
    const before = words.slice(Math.max(0, from - AROUND), from);
    if (FOLLOWS.test(before)) continue;
    const begun: NumberIn[] = [];
    let digits = "";
    let end = from;
    for (let m = n; m < groups.length; m += 1) {
      const group = groups[m] as NumberIn;
      if (m > n && !JOINED.test(words.slice(end, group.from))) break;
      digits += group.digits;
      end = group.to;
      if (digits.length > MOST) break;
      if (digits.length < FEWEST) continue;
      const after = words.slice(end, end + AROUND);
      if (GOES_ON.test(after)) continue;
      if (digits.length < LONG && (AFTER_SLASH.test(before) || BEFORE_SLASH.test(after))) continue;
      begun.unshift({ digits, from, to: end });
    }
    if (begun.length > 0) yield begun;
  }
}

/** What is written as a number of another kind is: a date, years, hours, a postal code with four digits more, a docket's
 *  number, a parcel's, and a figure with cents. */
const OF_ANOTHER_KIND = new RegExp(
  `(?<![\\p{L}\\d]|\\d[.,/-])(?:${[
    /\d{1,2}(?<a>[./-])\d{1,2}\k<a>(?:19|20)?\d\d/,
    /(?:19|20)\d\d(?<b>[./-])\d{1,2}\k<b>\d{1,2}/,
    /(?:19|20)\d\d(?:\s?[/-]\s?(?:19|20)?\d\d)+/,
    /\d{1,2}:\d\d(?::\d\d)?/,
    /[0-2]\d[0-5][05]\s?-\s?[0-2]\d[0-5][05]/,
    /\d{5}-\d{4}/,
    /\d\d-\d{4,6}/,
    /\d{3}-\d{4}-\d{2,3}(?:-\d\d)?/,
    /\d+\.\d\d?/,
  ]
    .map(({ source }) => source)
    .join("|")})(?![\\p{L}\\d]|[.,/-]\\d)`,
  "gu",
);
/** The numbers of a text long enough to be a telephone's by themselves, but those written as another kind is: all that
 *  begin at one place, the longest first, their digits as they are written. */
export function* longNumbersIn(words: string): Iterable<readonly NumberIn[]> {
  if (!/(?:\d\D*){7}/u.test(words)) return;
  const rest = numberSigns(words).replace(OF_ANOTHER_KIND, (other) => "~".repeat(other.length));
  for (const begun of numbersIn(rest)) {
    const long = begun.filter(({ digits }) => digits.length >= LONG);
    if (long.length > 0) yield long.map((one) => ({ ...one, digits: rest.slice(one.from, one.to) }));
  }
}
