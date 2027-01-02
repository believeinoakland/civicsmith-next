// Whether one line gives a thing in two ways that can't both be right: two different amounts, in figures or in words, or two
// different days.

import { daysIn, hasUnreadDay } from "./days.ts";

const ONES =
  "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
    " ",
  );
const TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const LARGE = new Map([
  ["hundred", 100],
  ["thousand", 1_000],
  ["million", 1_000_000],
  ["billion", 1_000_000_000],
]);
const IN_WORDS = new Map([
  ...ONES.map((word, n) => [word, n + 1] as const),
  ...TENS.map((word, n) => [word, (n + 2) * 10] as const),
]);
const SCALE = [...LARGE.keys()].join("|");
const WORD = `\\b(?:${[...IN_WORDS.keys(), ...LARGE.keys()].join("|")})\\b`;
/** A number in words: "one hundred ninety-eight thousand, five hundred". An "and" joins it only behind "hundred" and the like. Each
 *  two words are joined in one way alone, so that a long run of them is gone through without trying every way anew. */
const WORDS = `${WORD}(?:(?:[ -]|(?<=\\b(?:${SCALE}))(?:, (?:and )?| and ))${WORD})*`;
const FIGURE = "\\d[\\d,]*(?:\\.\\d+)?";
/** An amount of money as it says itself: behind a sign, or before "dollars". */
const SAID_AS_MONEY = [
  new RegExp(`\\$ ?(?<figure>${FIGURE})(?: (?<scale>${SCALE})\\b)?`, "gi"),
  new RegExp(`(?<![\\d.,$/])(?<figure>${FIGURE})(?: (?<scale>${SCALE}))? dollars\\b`, "gi"),
  new RegExp(
    `(?<words>${WORDS})(?: and (?<part>\\d{1,2}|no)/100)? dollars\\b(?: and (?<cents>${FIGURE}|${WORDS}) cents?\\b)?`,
    "gi",
  ),
];
/** The same, or a figure in thousands with nothing behind it that it may count, which may be another thing than money. */
const MONEY = [
  ...SAID_AS_MONEY,
  /(?<![\p{L}\p{N}$.,/-])(?<figure>\d{1,3}(?:,\d{3})+(?:\.\d+)?)(?![\p{L}\p{N}%/-]|[.,]\d| ?[%(]| \p{Ll})/gu,
];
const PERCENT = [new RegExp(`(?<![\\d.,])(?:(?<figure>${FIGURE})|(?<words>${WORDS})) ?(?:%|per ?cent\\b)`, "gi")];
/** A time in words with its figures behind it: "thirty (45) days". */
const TWICE = new RegExp(
  `(?<words>${WORDS}) \\((?<figure>${FIGURE})\\) (?:\\w+ )?(?:day|week|month|year|hour)s?\\b`,
  "gi",
);

function valueOf(words: string): number {
  if (/^\d/.test(words)) return Number(words.replace(/,/g, ""));
  let [all, part] = [0, 0];
  for (const word of words.toLowerCase().match(/[a-z]+/g) ?? []) {
    const large = LARGE.get(word);
    if (large === 100) part = (part || 1) * 100;
    else if (large !== undefined) [all, part] = [all + (part || 1) * large, 0];
    else part += IN_WORDS.get(word) ?? 0;
  }
  return all + part;
}
type Found = { readonly [name: string]: string | undefined };
/** What a pattern found of an amount, in hundredths, so that no fraction makes two of one amount. */
function hundredthsOf({ figure, words, scale, part = "0", cents = "0" }: Found): number {
  const whole = valueOf(figure ?? words ?? "0") * (scale === undefined ? 1 : valueOf(scale));
  return Math.round(whole * 100) + (part === "no" ? 0 : Number(part)) + valueOf(cents);
}
/** The different amounts that some patterns find in a line. */
const amountsBy = (patterns: readonly RegExp[], line: string): ReadonlySet<number> =>
  new Set(patterns.flatMap((pattern) => [...line.matchAll(pattern)].map(({ groups = {} }) => hundredthsOf(groups))));

/** An amount of money where it stands in a line: its value, and the last step that it is given to, both in hundredths, so that "$1.2
 *  million" goes by hundreds of thousands; and whether its figures are written as an amount's are. */
export type Money = { readonly of: number; readonly step: number; readonly to: number; readonly isPlain: boolean };
/** The amounts that a line says are money, each once where it stands: "$5 million dollars" is one. */
export function moneyAt(line: string): readonly Money[] {
  const all: (Money & { readonly from: number })[] = [];
  for (const pattern of SAID_AS_MONEY)
    for (const { 0: found, index: from, groups = {} } of line.matchAll(pattern)) {
      const to = from + found.length;
      if (all.some((one) => one.from < to && from < one.to)) continue;
      const { figure, words = "", scale, part, cents } = groups as Found;
      const decimals = figure?.split(".")[1]?.length ?? 0;
      // "Nine hundred" is as exact as $900; "two million" may be near.
      const last = LARGE.get(/(?:thousand|million|billion)$/i.exec(words)?.[0].toLowerCase() ?? "") ?? 1;
      const step = part !== undefined || cents !== undefined ? 1 : (scale === undefined ? last : valueOf(scale)) * 100;
      const isGrouped = figure === undefined || /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?,?$/.test(figure);
      all.push({
        ...{ of: hundredthsOf(groups), step: Math.max(1, Math.round(step / 10 ** decimals)), from, to },
        isPlain: isGrouped && (scale !== undefined || decimals === 0 || decimals === 2),
      });
    }
  return all;
}

/** The different amounts that a line says are money, each by its value in hundredths, however it is written. */
export const moneyIn = (line: string): ReadonlySet<number> => amountsBy(SAID_AS_MONEY, line);

/** Whether a line has two different amounts of one kind, or two different days. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export const hasTwo = (line: string): boolean =>
  new Set(daysIn(line).map(({ day }) => day)).size > 1 ||
  [MONEY, PERCENT].some((patterns) => amountsBy(patterns, line).size > 1) ||
  [...line.matchAll(TWICE)].some(({ groups: { words = "", figure = "" } = {} }) => valueOf(words) !== valueOf(figure));

/** A mark that stands for a day or an amount already, or a number. */
const MARKED = new RegExp(`<[^<>]*>|(?<figure>${FIGURE})|(?<words>${WORDS})`, "gi");
/** A line with each day, amount and number that it gives as a mark of its value, and all else as it stands; `null` where it gives none,
 *  or has a day that isn't read. A day's mark is `<2051-05-03>`, an amount's in hundredths `<$90000>`, a share's `<%500>`. */
export function markedIn(line: string): string | null {
  if (hasUnreadDay(line) || /[<>]/.test(line)) return null;
  const dated = daysIn(line).reduceRight(
    (left, { day, from, to }) => `${left.slice(0, from)}<${day}>${left.slice(to)}`,
    line,
  );
  const marks = (patterns: readonly RegExp[], unit: string, text: string): string =>
    patterns.reduce((left, one) => left.replace(one, (...found) => `<${unit}${hundredthsOf(found.at(-1))}>`), text);
  const counted = marks(PERCENT, "%", marks(SAID_AS_MONEY, "$", dated)).replace(MARKED, (own: string, ...found) => {
    const { figure, words } = found.at(-1) as Found;
    if (figure === undefined && words === undefined) return own;
    // A comma between two numbers of a list makes no one number of them.
    return figure?.includes(",") && !/^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(figure) ? own : `<${valueOf(words ?? own)}>`;
  });
  return /<[^<>]*>/.test(counted) ? counted : null;
}
/** The same in one way of writing. */
function givenIn(line: string): string | null {
  // One number in words, and in figures behind them.
  const once = markedIn(line)?.replace(/(<[^<>]*>) ?\(\1\)/g, "$1") ?? null;
  if (once === null) return null;
  return once
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.,;:]$/, "")
    .toLowerCase();
}
/** Whether two lines are proved to give the same: they have the same days and numbers in the same places, however these are written,
 *  and the same words around them. Any other word may be what they differ by, as another unit, another person or "not". */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export const isSameInFigures = (one: string, other: string): boolean =>
  givenIn(one) !== null && givenIn(one) === givenIn(other);
