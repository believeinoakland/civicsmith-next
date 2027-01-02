// By what the program proves that sentences which an AI says differ give two things: two amounts of money of one kind, or two days. It
// is proof that the amounts or the days are two, and never that only one can be right, which no code can tell: two lines may be on two
// things of which the words don't tell. So wherever a line has a word, a name, a unit or a number by which the two may be of different
// things, or an amount that may not be read whole, nothing is proved, and it is the AI's word.

import { inLine } from "@civicsmith/found-ai-exchange";
import type { AnswerFromRecord } from "../contract.ts";
import { type Money, markedIn, moneyAt } from "./amounts.ts";
import { daysIn, hasUnreadDay } from "./days.ts";
import { areOfOne } from "./matter-numbers.ts";

type By = AnswerFromRecord["differBy"][number];
/** A sentence in its page's own letters, with the title of each paper that has it, and the lines without which the AI says that it would
 *  be taken for something else, as a heading that says "in thousands". */
export type Titled = { readonly text: string; readonly titles: readonly string[]; readonly needs: readonly string[] };

/** An amount or a day that is only near, of another currency, or in words that aren't read whole, as "half a million dollars" and "$2
 *  hundred thousand". */
const UNSURE =
  /\p{L}\$|\bca\.? ?\$|[€£¥~≈±]|\b(?:about|close to|shy of|rounded|odd|multi|cad|aud|nzd|australian|mexican|approx\w*|around|nearly|almost|roughly|circa|some|several|few|couple|dozens?|half|halves|thirds?|point|hundreds|thousands|millions|billions|trillions?|canadian)\b|\bquarters? (?:of )?(?:an? )?(?:million|billion)|\d (?:hundred\b|(?:thousand|million|billion),? (?:and )?(?:\d|\p{L}+[ -](?:hundred|thousand)\b))/iu;
/** What stands behind an amount that goes on: "$4.5M", "$900-950", "$5 mil", "$4 1/2 million". */
const GOES_ON =
  /^(?:[\p{L}\p{N}+]| (?:and )?\d+\/\d+(?![\d/])|[-–—]\S|\/(?!\p{L})|[.,]\d| ?(?:k|m|mm|b|bn|mil|mill|thou|tn?)\b)/iu;
/** The amounts of a line, `null` where one may be read wrongly. */
function amountsOf(line: string): readonly Money[] | null {
  const all = moneyAt(line);
  return UNSURE.test(line) || all.some(({ isPlain, to }) => !isPlain || GOES_ON.test(line.slice(to))) ? null : all;
}
/** Whether two amounts may be one that is rounded: "$1.2 million" or "$1,200,000" may be $1,198,500. Nobody rounds to a single digit. */
const isNear = (one: Money, other: Money): boolean =>
  Math.abs(one.of - other.of) < Math.max(one.step, other.step) ||
  [2, 3, 4, 5, 6, 7, 8].some(
    (digits) => Number(one.of.toPrecision(digits)) === other.of || Number(other.of.toPrecision(digits)) === one.of,
  );
/** Whether two amounts are two, also where one of them may stand under a heading such as "in thousands" that nobody named: $950 may then
 *  be $950,000. */
export const areTwo = (one: Money, other: Money): boolean => {
  const times = (given: Money, by: number): Money => ({ ...given, of: given.of * by, step: given.step * by });
  if (isNear(one, other)) return false;
  if (one.of === 0 || other.of === 0) return true;
  return ![1_000, 1_000_000].some((by) => isNear(times(one, by), other) || isNear(one, times(other, by)));
};
/** The days of a line, each also as it reads day first where it is written with slashes. */
const daysOf = (line: string) =>
  daysIn(line).map(({ day, from, to }) => {
    const [year, month, date] = day.split("-");
    return { day, turned: line.slice(from, to).includes("/") ? `${year}-${date}-${month}` : day };
  });
type Day = ReturnType<typeof daysOf>[number];
const areTwoDays = (one: Day, other: Day): boolean =>
  one.day !== other.day && one.turned !== other.day && one.day !== other.turned;

/** Words by which an amount or a day may be of another thing than that of a line without them: a bound, a doubt, a stage, a part, a
 *  change, and what was done on a day. Found by how they begin. */
const SIGNS =
  /\?|n['’]t\b|\b(?:not|no|never|if|unless|would|could|may|might|should|will|least|most|up to|over|under|above|below|more|less|exceed|max|min|between|before|after|until|since|through|within|due|deadline|budget|estimat|propos|recommend|request|plan|draft|bid|offer|quot|award|approv|authori|paid|pay|invoic|bill|charg|owe|spen|total|sum|part|share|deposit|retain|balance|remain|rest|increas|decreas|reduc|add|extra|chang|amend|correct|rais|replac|first|second|last|next|follow|current|earlier|later|former|previous|original|interim|preliminar|tentativ|expect|anticipat|schedul|net|gross|new|final|begin|began|start|end|open|clos|complet|finish|sign|execut|expir|fil|receiv|sent|send|mail|deliver|adopt|pass|meet|met|hear|held|vot|effective|issu|fine|fee|tax|grant|loan|interest)\p{L}*|\b(?:by|from|to) (?=<\d{4}-)/giu;
/** What an amount is for each of: a time, or any other unit. */
const TIMES = /\b(hour|day|week|month|quarter|year|annum|annual|dai)(?:s|ly)?\b/giu;
const UNITS =
  /(?:\b(?:per|each|every|by the) |\/ ?|> an? )((?:(?:square|cubic|linear|running|school|full) )?\p{L}+)|(\b(?:bi|semi)-?\p{L}+ly\b|\bapiece\b)/giu;
/** An amount with the time behind it that it is for. */
const IS_FOR_A_TIME =
  /^[^$]*<\$\d+> ?(?:\(<[^<>]*>\) ?)?(?:an? |per |each |every |\/ ?)(hour|day|week|month|quarter|year|annum)\b[^$]*$/iu;
const AS_TIME: { readonly [word: string]: string } = { annum: "year", annual: "year", dai: "day" };
const unitOf = (word: string): string => {
  const one = word.toLowerCase().replace(/s$/, "");
  return AS_TIME[one] ?? one;
};
/** A word with a capital that is no name. */
const NO_NAME =
  /^(?:the|an?|this|that|these|those|it|its|they|their|we|our|you|your|he|she|his|her|in|on|at|for|of|by|to|from|with|all|and|or|if|as|there|dollars?)$/;
/** Two cells of a table's row: what its figures are stands above it, or in the cells beside. */
export const IS_ROW = /\S(?:\t| ?\| ?)\s*\S/u;

const setOf = (all: Iterable<string>): string => [...new Set(all)].sort().join("\n");
/** What a sentence gives, and by what it may be of another thing than another one; `null` where that can't be told. */
export function givenOf({ text, titles, needs }: Titled) {
  const line = inLine(text);
  const marked = markedIn(line);
  const amounts = amountsOf(line);
  if (marked === null || amounts === null || IS_ROW.test(text)) return null;
  // A number that wasn't read.
  if (/\d/.test(marked.replace(/<[^<>]*>/g, ""))) return null;
  const marks = marked.match(/<[^<>]*>/g) ?? [];
  const isMoney = (mark: string): boolean => mark.startsWith("<$");
  const isDay = (mark: string): boolean => /^<\d{4}-/.test(mark);
  const times = [...marked.matchAll(TIMES)].map(([, one = ""]) => unitOf(one));
  const units = [...marked.matchAll(UNITS)].map(([, of, alone]) => unitOf(of ?? alone ?? ""));
  const named = [...marked.matchAll(/(?<!\p{L})\p{Lu}[\p{L}'’-]*/gu)]
    .map(({ 0: one, index }) => ({
      name: one.toLowerCase().replace(/['’]s?$/, ""),
      isFirst: !/\p{L}/u.test(marked.slice(0, index)),
    }))
    .filter(({ name }) => !NO_NAME.test(name));
  return {
    ...{ amounts, days: daysOf(line) },
    money: setOf(marks.filter(isMoney)),
    onDays: setOf(marks.filter(isDay)),
    numbers: setOf(marks.filter((one) => !isMoney(one) && !isDay(one))),
    signs: setOf([...marked.toLowerCase().matchAll(SIGNS)].map(([one]) => one)),
    per: setOf([...times, ...units]),
    isForATime: IS_FOR_A_TIME.test(marked),
    names: named.map(({ name }) => name),
    /** Without the word that the sentence begins with, which has its capital for that. */
    namesWithin: named.flatMap(({ name, isFirst }) => (isFirst ? [] : [name])),
    needs: setOf(needs),
    under: titles.map((title) => ({ line, title })),
  };
}
type Given = NonNullable<ReturnType<typeof givenOf>>;

/** By what two sentences are proved to give two things. All else that the program reads in them is the same: the other numbers, the words
 *  by which they may be of two things, the units, and no name that only the other has on either side. */
function twoBy(one: Given | null, other: Given | null): By {
  if (one === null || other === null || one.signs !== other.signs || one.numbers !== other.numbers) return null;
  if (one.needs !== other.needs) return null;
  const isWithin = (a: Given, b: Given): boolean => a.names.every((name) => b.names.includes(name));
  if (!isWithin(one, other) && !isWithin(other, one)) return null;
  if (!areOfOne([...one.under, ...other.under])) return null;
  if (one.onDays === other.onDays) {
    if (one.amounts.length === 0 || other.amounts.length === 0) return null;
    if (one.per === other.per) {
      // A line that gives two itself may give the other's too.
      const isOne = [one, other].every(({ amounts }) => amounts.every((a) => amounts.every((b) => !areTwo(a, b))));
      return isOne && one.amounts.every((a) => other.amounts.every((b) => areTwo(a, b))) ? "amount" : null;
    }
    // One figure for two times: $900 a month isn't $900 a year. Of two figures nobody reckons here whether they come to the same.
    const isOfTimes = [one, other].every(({ per, isForATime }) => isForATime && !per.includes("\n"));
    return isOfTimes && one.money === other.money && one.amounts.every(({ of }) => of > 0) ? "amount" : null;
  }
  if (one.money !== other.money || one.per !== other.per) return null;
  const isOne = [one, other].every(({ onDays }) => onDays !== "" && !onDays.includes("\n"));
  return isOne && one.days.every((a) => other.days.every((b) => areTwoDays(a, b))) ? "day" : null;
}
/** An amount with another one in brackets behind it, which are both for whatever the one is for. */
const SAID_TWICE = /<\$(\d+)> ?\(<\$(?!\1>)\d+>\)/u;
/** By what one sentence is proved to give two things: two amounts, or two days. Of a table's row, and of amounts in a line that says
 *  what one is for each of, nobody reckons here whether they are for one thing: $75 a month may be $900 a year. */
function twiceBy({ text }: Titled): By {
  const line = inLine(text);
  if (IS_ROW.test(text)) return null;
  const marked = markedIn(line) ?? line;
  const isOfOneUnit = SAID_TWICE.test(marked) || (marked.search(TIMES) === -1 && marked.search(UNITS) === -1);
  const amounts = isOfOneUnit ? (amountsOf(line) ?? []) : [];
  if (amounts.some((a) => amounts.some((b) => areTwo(a, b)))) return "amount";
  const days = daysOf(line);
  return !hasUnreadDay(line) && days.some((a) => days.some((b) => areTwoDays(a, b))) ? "day" : null;
}
/** By what each sentence of a group is proved to give another thing than at least one other of it, or the only one two things itself;
 *  `null` where that isn't proved of each. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export function differBy(group: readonly Titled[]): By {
  const [only, ...others] = group;
  if (only === undefined) return null;
  if (others.length === 0) return twiceBy(only);
  const given = group.map(givenOf);
  const isBy = (by: By): boolean =>
    given.every((one, n) => given.some((other, m) => m !== n && twoBy(one, other) === by));
  return isBy("amount") ? "amount" : isBy("day") ? "day" : null;
}
