// The numbers and names by which papers are known, the figures of a text, and how things are listed in a line.

import { inLine, standsIn } from "@civicsmith/found-ai-exchange";
import { daysIn } from "./days.ts";

/** Some things in words: "P1", "P4 and P1", "P1, P3 and P4". */
export const joined = (some: readonly string[]): string =>
  some.length < 2 ? some.join("") : `${some.slice(0, -1).join(", ")} and ${some.at(-1)}`;
/** Numbers of one letter in their order, three or more that follow one another as a run: "P1 to P4 and P6". */
export function listed(letter: string, numbers: readonly number[]): string {
  const runs: [number, number][] = [];
  for (const one of numbers) {
    const last = runs.at(-1);
    if (last !== undefined && last[1] === one - 1) last[1] = one;
    else runs.push([one, one]);
  }
  return joined(
    runs.flatMap(([from, to]) =>
      to - from > 1 ? [`${letter}${from} to ${letter}${to}`] : [...new Set([from, to])].map((one) => `${letter}${one}`),
    ),
  );
}

/** The numbers by which papers are known, as AG-4708 or No. 28949, each as it is written. The program tells them in a line of
 *  its own, so that no word that a document joins to one is taken with it: "AG-4708-holds-nothing" is AG-4708. */
export const idsIn = (text: string): readonly string[] => [
  ...new Set(
    [
      ...inLine(text).matchAll(
        /\b(?:[A-Z]{1,5}-?\d{3,}(?:-(?:\d{1,8}[A-Za-z]{0,2}|[A-Za-z]{1,2}\d{0,8})\b){0,3})\b|(?<=\bNos?\. )\d{3,}\b/g,
      ),
    ].map(([id]) => id),
  ),
];
/** The names in a sentence: two or more words with a capital, one after another. */
export const namesIn = (text: string): readonly string[] => [
  ...new Set(
    [
      // No word of a name has more than sixty letters, so that a text of one sign is gone through once.
      ...inLine(text).matchAll(/\p{Lu}[\p{L}'’-]{1,60}(?: (?:(?:of|the|and|for|&) )*\p{Lu}[\p{L}'’-]{1,60})+/gu),
    ]
      .map(([name]) => name.replace(/^(?:The|A|An) /, ""))
      .filter((name) => name.includes(" ")),
  ),
];
/** Which of these numbers and names stand in a text, each whole: AG-443 doesn't stand in AG-4431. */
export function namedIn(text: string, numbers: readonly string[], names: readonly string[]): readonly string[] {
  const words = new Set([...(inLine(text).match(/\w+(?:-\w+)*/g) ?? []), ...idsIn(text)]);
  return [...names.filter((one) => standsIn(text, one)), ...numbers.filter((one) => words.has(one))];
}

const isDigit = (code: number): boolean => /\p{Nd}/u.test(String.fromCodePoint(code));
/** A text on one line, with the digits of every script as 0 to 9. In each script they stand one after another, from zero. */
const inDigits = (text: string): string =>
  inLine(text).replace(/(?!\d)\p{Nd}/gu, (sign) => {
    const code = sign.codePointAt(0) ?? 0;
    let from = code;
    while (isDigit(from - 1)) from--;
    return String((code - from) % 10);
  });
const FIGURE = /\d[\d,]*(?:\.\d+)?/g;
const valueOf = (figure: string): string => figure.replace(/,/g, "").replace(/\.0+$/, "");
/** The figures and days in a text that none of the sources has. A day may be written another way than the source writes it. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export function figuresNotIn(text: string, sources: readonly string[]): readonly string[] {
  const all = sources.map(inDigits).join("\n");
  const own = inDigits(text);
  const known = {
    days: new Set(daysIn(all).map(({ day }) => day)),
    figures: new Set([...all.matchAll(FIGURE)].map(([one]) => valueOf(one))),
  };
  const days = daysIn(own);
  // The text without its days, whose figures are judged with them.
  const rest = [...days.map(({ from }, n) => own.slice(days[n - 1]?.to ?? 0, from)), own.slice(days.at(-1)?.to ?? 0)];
  return [
    ...days.filter(({ day }) => !known.days.has(day)).map(({ from, to }) => own.slice(from, to)),
    ...[...rest.join(" ").matchAll(FIGURE)]
      .map(([one]) => one.replace(/,$/, ""))
      .filter((one) => !known.figures.has(valueOf(one))),
  ];
}
