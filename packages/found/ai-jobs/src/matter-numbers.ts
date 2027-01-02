// The numbers that contracts and cases go by, where a text says by a word that one is such a number.

import { inLine } from "@civicsmith/found-ai-exchange";

const MATTER = "(?:contract|agreement|case|matter|resolution|ordinance|permit|order|docket|claim)s?";
/** What may follow the first figure, up to the last, and then a letter or two, so that "1234-A" and "1234-B" stay two. It is bounded,
 *  so that a text of one run of signs is gone through once. */
const REST = "\\d(?:[\\p{L}\\p{N}./:–-]{0,40}\\p{N})?(?:[-–]?\\p{L}{1,2})?(?![\\p{L}\\p{N}])";
/** Behind such a word, with "No." or the like between them or alone, letters and figures or figures alone; and before such a word
 *  letters with figures. */
const GOES_BY = new RegExp(
  `\\b(?:(?<word>${MATTER})(?:[,:]?\\s+|(?=#))(?:(?:(?:no|nos|number)\\b\\.?|#):?\\s*)?|(?:nos?\\.|number\\b\\.?):?\\s*)(?<behind>\\p{L}{0,6}[-–]?${REST})|\\b(?<before>\\p{L}{1,6}[-–]?${REST})(?=\\s+(?<next>${MATTER})\\b)`,
  "giu",
);
/** A day, a time, a telephone's number and the name of an illness. */
const NONE =
  /^(?:\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}|\d{4}-\d{2}-\d{2}|\d{1,2}:\d{2}|(?:1-)?\d{3}[.-]\d{3}[.-]\d{4}|covid[-–]?\d+)$/i;
/** What says which contract or case is meant, and isn't its number: a year, as in "the FY2051 contract", or a road. */
const YEAR_OR_ROAD = /^(?:(?:fy|cy)[-–]?\d{2,4}|(?:i|us|sr|hwy)[-–]?\d{1,3})$/i;
/** A figure so short that it may count something is no such number either. */
const isNumber = (one: string): boolean =>
  (one.match(/\p{N}/gu) ?? []).length >= (/^\p{L}/u.test(one) ? 2 : 3) && !NONE.test(one);

/** Each such number where it stands, with what it is the number of by the word beside it, "contract" for an agreement too; `null` where
 *  only "No." or the like says that it is a number. */
export const mattersIn = (text: string): readonly { readonly number: string; readonly kind: string | null }[] =>
  [...inLine(text).matchAll(GOES_BY)].flatMap(({ groups = {} }) => {
    const { word, behind, before = "", next }: { readonly [name: string]: string | undefined } = groups;
    const number = behind ?? (YEAR_OR_ROAD.test(before) ? "" : before);
    const kind = (word ?? next)?.toLowerCase().replace(/s$/, "") ?? null;
    return isNumber(number) ? [{ number, kind: kind === "agreement" ? "contract" : kind }] : [];
  });
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export const numbersOfMatters = (text: string): readonly string[] => [
  ...new Set(mattersIn(text).map(({ number }) => number)),
];

/** Such a number in the one form in which two are compared. */
export const compared = (number: string): string => number.toUpperCase().replaceAll("–", "-");

const LETTERED = new RegExp(`\\b\\p{L}{1,6}[-–]?${REST}`, "giu");
/** A number without its figures, by which two are told to be of one series. */
export const formOf = (number: string): string => number.replace(/\p{N}+/gu, "9");
/** Whether a text has a number that is known from elsewhere, in the form of `compared`, and no other contract's or case's beside it.
 *  One with letters is found without a word such as "contract" too, and so is another with the same letters. */
export function standsAlone(text: string, number: string): boolean {
  const bare = [...inLine(text).matchAll(LETTERED)].map(([one]) => compared(one));
  const all = new Set([
    ...numbersOfMatters(text).map(compared),
    ...bare.filter((one) => formOf(one) === formOf(number)),
  ]);
  return all.size === 1 && all.has(number);
}

/** Whether none of these lines stands under the number of a contract or case that another lacks, by its own words or its paper's title. */
export function areOfOne(lines: readonly { readonly line: string; readonly title: string }[]): boolean {
  const plain = (texts: readonly string[]): readonly string[] => texts.flatMap(numbersOfMatters).map(compared);
  const numbers = lines.map(({ line, title }) => ({ own: plain([line]), under: plain([line, title]) }));
  return numbers.every((one) =>
    numbers.every(
      (other) =>
        one.own.every((number) => other.under.includes(number)) &&
        (one.under.length === 0 ||
          other.under.length === 0 ||
          one.under.some((number) => other.under.includes(number))),
    ),
  );
}
