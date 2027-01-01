// What the program marks where two sentences differ, whatever an AI says of them: the kinds of words by which a small change tells
// a reader something else. It goes by one place at a time, and marks a kind where the two don't have the same of it in the same
// order.

import type { WordMark } from "../contract.ts";
import { daysIn, MONTH } from "./days.ts";

const UNITS =
  "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(
    " ",
  );
const TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const IN_WORDS = new Map([
  ...UNITS.map((word, n) => [word, n + 1] as const),
  ...TENS.flatMap((ten, n) => [
    [ten, (n + 2) * 10] as const,
    ...UNITS.slice(0, 9).map((word, one) => [`${ten}-${word}`, (n + 2) * 10 + one + 1] as const),
  ]),
]);
const ALONE = "(?<![\\p{L}\\p{N}])";
const ENDS = "(?![\\p{L}\\p{N}])";
const MANY = `(?:percent|million|billion|thousand|hundred)${ENDS}`;
/** A number in figures or words, with its sign, a sign of money on either side and what it counts; or only that, where the number
 *  before it stands in both sentences. The longer words go first, so that "twenty-one" isn't read as "twenty". */
const NUMBER = new RegExp(
  [
    "(?<sign>(?<![^\\s(])[-−–])?(?<before>\\p{Sc})? ?",
    `(?:(?<figure>\\d+(?:,\\d{3})*(?:\\.\\d+)?)|${ALONE}(?<word>${[...IN_WORDS.keys()].reverse().join("|")})${ENDS})`,
    `(?: ?(?<of>%|${MANY}))?(?: ?(?<after>\\p{Sc})(?! ?\\d))?|${ALONE}(?<only>${MANY})`,
  ].join(""),
  "giu",
);
/** Each number by its value, so that "5" and "five" are one, and "5%" and "5 percent". */
const numbersIn = (text: string): readonly string[] =>
  [...text.matchAll(NUMBER)].map(({ groups = {} }) => {
    const { sign, before, figure, word, of, after, only } = groups;
    const value = figure?.replace(/,/g, "") ?? String(IN_WORDS.get(word?.toLowerCase() ?? "") ?? "");
    const plain = value
      .replace(/^0+(?=\d)/, "")
      .replace(/(\.\d*?)0+$/, "$1")
      .replace(/\.$/, "");
    const counted = (of ?? only ?? "").toLowerCase().replace("percent", "%");
    return `${sign === undefined ? "" : "-"}${before ?? after ?? ""}${plain} ${counted}`;
  });
/** The text without its days, whose figures are no numbers besides. */
const withoutDays = (text: string): string =>
  daysIn(text).reduceRight((rest, { from, to }) => `${rest.slice(0, from)} ${rest.slice(to)}`, text);

/** A month or a day of the week by its name, with a capital. */
const NAMED_DAY = new RegExp(`\\b(?:${MONTH}|(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)days?)\\b`, "g");
const wordsIn =
  (pattern: RegExp) =>
  (text: string): readonly string[] =>
    [...text.matchAll(pattern)].map(([word]) => word.toLowerCase());
/** "n't" and "cannot" are "not". "No. 5" is a number's name. */
const NOT =
  /(?<=\p{L})n['’]t(?![\p{L}\p{N}])|(?<![\p{L}\p{N}])(?:not|cannot|no(?!\.? ?\d)|never|none|nobody|nothing|neither|nor|without|unless|except)(?![\p{L}\p{N}])/giu;
/** "May" with a capital is nearly always the month. */
const MAY = /(?<![\p{L}\p{N}])(?:may|MAY|[Ss]hall|SHALL|[Mm]ust|MUST)(?![\p{L}\p{N}])/gu;
const AND = /(?<![\p{L}\p{N}])(?:and|or)(?![\p{L}\p{N}])/giu;
const KINDS: readonly (readonly [WordMark, (text: string) => readonly string[]])[] = [
  ["number", (text) => numbersIn(withoutDays(text))],
  // "By June 5" and "by July 5" are two days, though neither has a year.
  ["day", (text) => [...daysIn(text).map(({ day }) => day), ...wordsIn(NAMED_DAY)(withoutDays(text))]],
  ["not", (text) => wordsIn(NOT)(text).map((word) => (word === "cannot" || /^n.t$/.test(word) ? "not" : word))],
  ["may_or_must", wordsIn(MAY)],
  ["and_or", wordsIn(AND)],
];
/** The marks of one place at which two sentences differ. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export const marksOf = (was: string, now: string): readonly WordMark[] =>
  KINDS.flatMap(([mark, read]) => (read(was).join(" ") === read(now).join(" ") ? [] : [mark]));
