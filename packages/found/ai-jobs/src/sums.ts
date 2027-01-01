// Numbers of one kind that stand side by side in a sentence, added up by the program, since an AI is told to do no sums.

import { addDecimals, type Decimal, decimalText, parseDecimal } from "@civicsmith/found-calc";
import type { Document } from "../contract.ts";
import { MONTH } from "./days.ts";
import type { Sentence } from "./sentences.ts";

const TIMES = `(?:(?:19|20)\\d\\d|${MONTH}|(?:mon|tues|wednes|thurs|fri|satur|sun)days?|(?:spring|summer|autumn|fall|winter|morning|afternoon|evening|night|noon|day|week|month|quarter|year|season|term|time)s?)`;
const OF_A_TIME = new RegExp(
  `^ (?:(?:the|this|that|last|next|early|late|first|second)(?: (?:first|second|early|late|same))? )?${TIMES}\\b`,
  "i",
);
/** After the number, its unit (left out where it is that of the one before) and a small word that says where it belongs. */
const PART =
  /(?<![\w$.,/−–-])(\$)?(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?: ((?!in\b|at\b|from\b|for\b|to\b|on\b|and\b|or\b)[a-z]+(?:-[a-z]+)?(?: (?!in\b|at\b|from\b|for\b|to\b|on\b|and\b|or\b)[a-z]+)?))? (in|at|from|for|to|on)\b(?! (?:\$?\d|each\b|every\b|one\b|any\b))(?!(?<!\bfrom) an?\b)/g;
/** What is measured, and not counted, is seldom the same thing twice: hours a day, feet, shares. */
const MEASURED =
  /\b(?:percent|points?|cents?|dollars?|degrees?|times|(?:second|minute|hour|day|night|week|month|year)s?|(?:mile|yard|inche|acre|gallon|pound|ton|liter|meter)s?|inch|foot|feet)\b/;
type Together = { readonly parts: readonly string[]; readonly unit: string };
/** The numbers of a sentence that count things of one kind, side by side, as in "96 pupils in the one school and 104 in the
 *  other", or `null`: only where the unit is written once or the same each time, the same small word follows each number, and
 *  nothing says that they are of two times, are limits, prices, denied or a comparison, or that one is a part of another. Whether
 *  something was counted twice, no form tells. */
export function togetherIn(text: string): Together | null {
  const found = [...text.matchAll(PART)].map(
    ({ index, 0: all, 1: sign = "", 2: whole = "", 3: rest = "", 4: unit = "", 5: word = "" }) => ({
      ...{ from: index, to: index + all.length, number: whole + rest, unit: sign === "" ? unit : "$", word },
    }),
  );
  const [first] = found;
  if (first === undefined || first.unit === "" || found.length < 2 || MEASURED.test(first.unit)) return null;
  // A price stands "for" something, and prices of two things make no sum that is meant.
  if (first.unit === "$" ? !["from", "to"].includes(first.word) : first.word === "to") return null;
  if (found.some(({ unit, word }) => word !== first.word || (unit !== "" && unit !== first.unit))) return null;
  if (first.unit === "$" && found.some(({ unit }) => unit === "")) return null;
  const isListed = found.slice(1).every(({ from }, n) => {
    const between = text.slice(found[n]?.to, from);
    return /(?:,|;|\band)(?: (?:and|\([a-z\d]\)))* $/.test(between) && !/\d/.test(between);
  });
  const isOther =
    /(?:\b(?:between|from|than|least|most|to|about|some|nearly|almost|over|under|within|of|or|not|no|without)|n['’]t)\s*$/i.test(
      text.slice(0, first.from),
    ) ||
    /\b(?:or|not|than|against|instead|includ\w+|among|of (?:whom|which|these|them|those))\b/i.test(
      text.slice(first.from),
    ) ||
    found.some(({ to }) => OF_A_TIME.test(text.slice(to)));
  return isListed && !isOther ? { parts: found.map(({ number }) => number), unit: first.unit } : null;
}

const UNSEEN = /\p{DI}|(?!\s)[\p{Cc}\p{Cf}]/u;
/** A sum with the number of its sentence, and where that stands in its document. */
export type Sum = Together & {
  readonly at: string;
  readonly from: number;
  readonly to: number;
  readonly sum: string;
};
const decimalOf = (number: string): Decimal | null => parseDecimal(number.replace(/,/g, ""));
const inThousands = (number: string): string => number.replace(/\B(?=(\d{3})+(?!\d))(?<!\.\d*)/g, ",");
/** The numbers that a sentence of a document sets side by side, added up. None where the document gives the sum itself, where
 *  one of the numbers is the sum of the others, where the sentence was cut, so that a number may be missing, or where it has
 *  signs that nobody sees, which may stand within a number. The sentences are those of the whole document, also where an AI is
 *  shown a piece of it. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export function sumsIn({ text }: Document, sentences: readonly Sentence[]): readonly Sum[] {
  const written = new Set(
    sentences.flatMap(({ line }) =>
      (line.match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map((one) => Number(one.replace(/,/g, ""))),
    ),
  );
  return sentences.flatMap(({ at, line, from, to, isCut }) => {
    const found = isCut || UNSEEN.test(text.slice(from, to)) ? null : togetherIn(line);
    const numbers = (found?.parts ?? []).flatMap((part) => decimalOf(part) ?? []);
    const [first, ...others] = numbers;
    if (found === null || first === undefined || numbers.length < found.parts.length) return [];
    const sum = decimalText(others.reduce(addDecimals, first));
    if (written.has(Number(sum)) || numbers.some((one) => 2 * Number(decimalText(one)) === Number(sum))) return [];
    return [{ ...found, at, from, to, sum: inThousands(sum) }];
  });
}
/** A sum as an AI is told it, under its document. */
export const sumLine = ({ at, parts, sum, unit }: Sum): string => {
  const [money, of] = unit === "$" ? ["$", ""] : ["", ` ${unit}`];
  const added = parts.map((part) => money + part).join(" + ");
  return `Added up by the program, from ${at}: ${added} = ${money}${sum}${of}. Whether some are counted twice, the program can't tell.`;
};
