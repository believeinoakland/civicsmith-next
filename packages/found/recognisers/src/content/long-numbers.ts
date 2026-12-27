// Numbers as long as a telephone's in a line that is kept, where nothing says what they are. Dashes, dots and the comma
// after a number are read as `numberSigns` writes them, and every pattern here is of that.
import { numberSigns } from "@civicsmith/found-jurisdictions";

/** An e-mail address, whose name may begin with figures. */
const ADDRESS = /[\p{L}\d][\p{L}\d._%+'-]*@(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}/gu;
const LINK = /\b(?:https?:\/\/|www\.)\S+/giu;
/** What is written with as many digits and is no telephone's: a date, after another too; years; hours; a postal code
 *  with four digits more; and an amount. */
const DATE =
  /(?<![\p{L}\d]|\d[.,/])(?:\d{1,2}([./-])\d{1,2}\1(?:19|20)\d\d|(?:19|20)\d\d([./-])[01]?\d\2[0-3]?\d)(?![\p{L}\d]|[./]\d)/gu;
const ANOTHER_KIND = new RegExp(
  `(?<![\\p{L}\\d]|\\d[.,/-])(?:${[
    /[0-3]?\d(?<sign>[./-])[0-3]?\d\k<sign>\d\d/,
    /(?:19|20)\d\d(?:\s?[/-]\s?(?:19|20)?\d\d)+/,
    /\d{1,2}[:.]\d\d\s?-\s?\d{1,2}[:.]\d\d/,
    /\d{1,2}:\d\d(?::\d\d)?/,
    /[0-2]\d[0-5][05]\s?-\s?[0-2]\d[0-5][05]/,
    /\d{5}-\d{4}/,
    /\d{1,3}(?:,\d{3})+(?:\.\d+)?/,
    /\d+\.\d\d?/,
  ]
    .map(({ source }) => source)
    .join("|")})(?![\\p{L}\\d]|[.,/-]\\d)|\\p{Sc}\\s?\\d[\\d,.]*`,
  "gu",
);
/** Days and years that blanks part. */
const DAYS = /^(?=.*\b(?:19|20)\d\d\b)(?:\d{1,2}|(?:19|20)\d\d)(?:[^\p{L}\d]+(?:\d{1,2}|(?:19|20)\d\d))*$/u;

const hidden = (words: string, ...what: readonly RegExp[]): string =>
  what.reduce((left, one) => left.replace(one, (found) => "~".repeat(found.length)), words);
/** A text with its e-mail addresses and links written over, each character after them standing where it did. */
export const withoutAddresses = (words: string): string => hidden(words, ADDRESS, LINK);

/** What joins the digits of one number: a sign, blanks about it or not; or blanks alone. */
const SIGN = /^[^\S\t\n]{0,2}[)./·-]{1,2}[^\S\t\n]{0,2}$/u;
const BLANKS = /^[^\S\t\n]{1,3}$/u;
/** What makes digits a piece of a word or of an identifier. */
const FOLLOWS = /(?:[\p{L}_]|[\p{L}\d]-)$/u;
const GOES_ON = /^(?!(?:x|ext)\b|x\d)[\p{L}_@]/iu;

interface Stretch {
  readonly from: number;
  readonly to: number;
}
/** Digits that signs join, each group's count and value. */
type Joined = Stretch & { readonly groups: readonly string[] };
const LONG = 7;
const count = (groups: readonly string[]): number => groups.reduce((all, { length }) => all + length, 0);

/** The numbers of seven digits or more in a text: run together; joined by signs; or in groups that blanks part, as
 *  telephones are written, and not where they are a list of short numbers, such as rooms that follow one another, or a
 *  postal code beside another figure. No number goes on over a tab or a line's end. */
export function longNumbers(words: string): readonly Stretch[] {
  const text = hidden(numberSigns(withoutAddresses(words)), DATE, ANOTHER_KIND);
  const found: Stretch[] = [];
  let near: Joined[] = [];
  const close = () => {
    found.push(...partedByBlanks(near, text));
    near = [];
  };
  for (const joined of joinedIn(text)) {
    const before = near.at(-1);
    if (before !== undefined && !BLANKS.test(text.slice(before.to, joined.from))) close();
    if (FOLLOWS.test(text.slice(Math.max(0, joined.from - 2), joined.from))) continue;
    if (GOES_ON.test(text.slice(joined.to, joined.to + 4))) continue;
    if (count(joined.groups) < LONG) {
      near.push(joined);
      continue;
    }
    close();
    if (!DAYS.test(text.slice(joined.from, joined.to))) found.push(joined);
  }
  close();
  return found.map(({ from, to }) => ({ from: from - signsBefore(text, from), to }));
}
const signsBefore = (text: string, from: number): number =>
  /\+?\(?$/.exec(text.slice(Math.max(0, from - 2), from))?.[0].length ?? 0;

function* joinedIn(text: string): Iterable<Joined> {
  let last: { from: number; to: number; groups: string[] } | null = null;
  for (const { 0: digits, index } of text.matchAll(/\d+/g)) {
    if (last !== null && SIGN.test(text.slice(last.to, index))) {
      last.groups.push(digits);
      last.to = index + digits.length;
      continue;
    }
    if (last !== null) yield last;
    last = { from: index, to: index + digits.length, groups: [digits] };
  }
  if (last !== null) yield last;
}

/** Whether a stretch is one postal code. */
const isPostal = (one: Joined | undefined): boolean => one?.groups.length === 1 && one.groups[0]?.length === 5;
/** How many digits each has. */
const shapeOf = (near: readonly Joined[]): string => near.flatMap(({ groups }) => groups.map((g) => g.length)).join();
function partedByBlanks(near: readonly Joined[], text: string): readonly Stretch[] {
  const groups = near.flatMap((one) => one.groups);
  const [first, last] = [near[0], near.at(-1)];
  if (first === undefined || last === undefined || count(groups) < LONG) return [];
  // "98765 43210" and "71234 567 890" are written so too.
  const shape = shapeOf(near);
  if (isPostal(first) && shape !== "5,5" && shape !== "5,3,3") return partedByBlanks(near.slice(1), text);
  if (isPostal(last) && shape !== "5,5") return partedByBlanks(near.slice(0, -1), text);
  const isList =
    groups.slice(1).some(({ length }) => length === 1) ||
    groups.every(
      (one, n) => n === 0 || (one.length === groups[0]?.length && follows(Number(groups[n - 1]), Number(one))),
    );
  if (isList || DAYS.test(text.slice(first.from, last.to))) return [];
  return [{ from: first.from, to: last.to }];
}
/** Whether a number is the next, or near it, of a list that goes up. */
const follows = (before: number, after: number): boolean => after > before && after - before <= 20;
