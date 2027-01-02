// What the program reckons of an answer's sentences once it is settled which they are and how they stand to each other: by what those
// differ that an AI says differ, whether two amounts stand for one thing asked, under which numbers of contracts or cases they stand
// apart, and how many days lie between two. It goes by nothing but what is handed in, and by no AI's word of its own. Nothing of it
// says that one of two is wrong.

import { inLine } from "@civicsmith/found-ai-exchange";
import type { AnswerFromRecord } from "../contract.ts";
import { ABOUT_MONEY } from "./also-beside.ts";
import { moneyAt } from "./amounts.ts";
import { daysIn, hasUnreadDay } from "./days.ts";
import { areTwo, differBy, givenOf, IS_ROW } from "./differ-by.ts";
import { areOfOne, compared, formOf, mattersIn, numbersOfMatters } from "./matter-numbers.ts";

/** A sentence in its page's own letters, with the title of each paper that has it. */
type Stated = { readonly text: string; readonly titles: readonly string[] };
type Answer = Pick<AnswerFromRecord, "parts" | "with" | "differ"> & {
  readonly question: string;
  /** The question before it, which it may lean on. */
  readonly former: string | null;
  /** Without those that were named at first alone. */
  readonly sentences: readonly Stated[];
};
type Reckoned = Pick<AnswerFromRecord, "differBy" | "twoAmounts" | "heads" | "counted">;

const eachOnce = <One>(all: readonly One[]): readonly One[] => [...new Set(all)];
const answeringIn = ({ parts }: Pick<Answer, "parts">): readonly number[] =>
  eachOnce(parts.flatMap(({ lines }) => lines));

// ---- two headings ----

/** Words that tie two numbers to one thing, where they stand beside both. */
const TIES = /\b(?:amend|renew|replac|supersed|exten|former|renumber|successor)/i;
/** The number of a contract that two amendments of it have before their own: "1204" of "1204-1". A year alone is none. */
function stemOf(number: string): string | null {
  const stem = /^(.+)[-./][^-./]*$/.exec(number)?.[1] ?? null;
  if (stem === null || (stem.match(/\d/g) ?? []).length < 3 || /^(?:19|20|21)\d\d$/.test(stem)) return null;
  return stem;
}
/** A number without what one contract is written with in one paper and without in another: noughts before a figure, and the first two
 *  figures of a year, as "2051-014" and "51-14". */
const shortOf = (number: string): string =>
  number.replace(/(?<!\p{N})(?:19|20|21)(?=\p{N}{2}[-./])/u, "").replace(/(?<!\p{N})0+(?=\p{N})/gu, "");
/** Whether a number known from elsewhere stands in a text, in the form of `compared`, whatever stands before it: "formerly 1117". */
const isIn = (text: string, number: string): boolean =>
  new RegExp(`(?<![\\p{L}\\p{N}])${number.replaceAll(".", "\\.")}(?![\\p{L}\\p{N}])`, "u").test(compared(text));
/** Whether all these numbers are of one kind, as of contracts: of one that is only called "No." nobody knows what it is the number of. */
function areOfOneKind(numbers: readonly string[], texts: readonly string[]): boolean {
  const all = texts.flatMap(mattersIn);
  const kindsOf = (number: string): ReadonlySet<string> =>
    new Set(all.flatMap((one) => (one.kind !== null && compared(one.number) === number ? [one.kind] : [])));
  const [first = new Set<string>(), ...others] = numbers.map(kindsOf);
  return [...first].some((kind) => others.every((kinds) => kinds.has(kind)));
}
/** Under which two or three numbers the sentences that answer stand, each by its own words, or else by its papers' titles. None where a
 *  question names one, or where anything ties two of them together: then one contract would read as two. */
function headsOf({ question, former, sentences, parts, with: needed, differ }: Answer): AnswerFromRecord["heads"] {
  if ([question, former ?? ""].some((text) => numbersOfMatters(text).length > 0)) return [];
  const under = sentences.map(({ text, titles }) => {
    const own = numbersOfMatters(text);
    const all = own.length > 0 ? own : titles.flatMap(numbersOfMatters);
    return new Map(all.map((number) => [compared(number), number] as const).reverse());
  });
  const numberOf = (at: number): string | null => {
    const [first = null, ...more] = [...(under[at]?.keys() ?? [])];
    return more.length === 0 ? first : null;
  };
  const numbersIn = (places: readonly number[]): readonly string[] =>
    eachOnce(places.flatMap((at) => numberOf(at) ?? []));
  const answering = answeringIn({ parts });
  const numbers = numbersIn(answering);
  if (numbers.length < 2 || numbers.length > 3 || new Set(numbers.map(formOf)).size > 1) return [];
  if (!parts.some(({ lines }) => numbersIn(lines).length > 1)) return [];
  const beside = [...needed.map(({ lines, needs }) => [...lines, ...needs]), ...differ];
  if (beside.some((places) => numbersIn(places).length > 1)) return [];
  const stems = numbers.flatMap((number) => stemOf(number) ?? []);
  if (new Set(stems).size < stems.length || new Set(numbers.map(shortOf)).size < numbers.length) return [];
  const told = sentences.flatMap(({ text, titles }) => [inLine(text), ...titles.map(inLine)]);
  if (!areOfOneKind(numbers, told)) return [];
  // A paper on the one may say of itself that it replaces the other: then only its title has its own number.
  const isTied = sentences
    .flatMap(({ text, titles }) => titles.map((title) => `${inLine(title)} ${inLine(text)}`))
    .some((text) => TIES.test(text) && numbers.filter((number) => isIn(text, number)).length > 1);
  if (isTied) return [];
  return numbers.map((number) => {
    const lines = answering.filter((at) => numberOf(at) === number);
    return { number: under[lines[0] ?? 0]?.get(number) ?? number, lines };
  });
}

// ---- two amounts ----

/** A bare year, as in "FY2051": an amount for one year and one for another are none for one thing. */
const yearsIn = (numbers: string): string => (numbers.match(/^<(?:19|20|21)\d\d>$/gm) ?? []).join("\n");
/** The two amounts that some sentences give between them, each by those that give it; `null` where they don't give exactly two, one
 *  each, or where anything that the program reads may make them of two things. */
function twoOf(
  places: readonly number[],
  { sentences, differ }: Answer,
): AnswerFromRecord["twoAmounts"][number] | null {
  const all = places.flatMap((at) => (sentences[at] === undefined ? [] : [{ at, ...sentences[at] }]));
  if (all.some(({ text }) => IS_ROW.test(text))) return null;
  const priced = all.filter(({ text }) => /[$€£¥]|dollars/i.test(text) || moneyAt(inLine(text)).length > 0);
  const given = priced.flatMap(({ at, ...one }) => {
    const read = givenOf({ ...one, needs: [] });
    const [amount, ...more] = read?.amounts ?? [];
    return read === null || amount === undefined || more.length > 0 ? [] : [{ at, ...read, amount }];
  });
  // One that may be read wrongly silences them all.
  if (given.length < priced.length) return null;
  const [first, ...others] = given;
  const other = others.find(({ amount }) => amount.of !== first?.amount.of);
  if (first === undefined || other === undefined || !areTwo(first.amount, other.amount)) return null;
  if (given.some(({ amount: { of } }) => of !== first.amount.of && of !== other.amount.of)) return null;
  type Given = (typeof given)[number];
  // What a sentence begins with has a capital for that alone.
  const isWithin = (one: Given, another: Given): boolean =>
    one.namesWithin.every((name) => another.names.includes(name));
  const mayBeOfTwo = (one: Given, another: Given): boolean => {
    const years = [one, another].map(({ numbers }) => yearsIn(numbers));
    return (
      one.per !== another.per ||
      (!isWithin(one, another) && !isWithin(another, one)) ||
      (years.every((year) => year !== "") && years[0] !== years[1]) ||
      differ.some((set) => set.includes(one.at) && set.includes(another.at))
    );
  };
  if (given.some((one, n) => given.slice(n + 1).some((another) => mayBeOfTwo(one, another)))) return null;
  if (!areOfOne(given.flatMap(({ under }) => under))) return null;
  const withAmount = (of: number): readonly number[] =>
    given.flatMap(({ at, amount }) => (amount.of === of ? [at] : []));
  return [withAmount(first.amount.of), withAmount(other.amount.of)];
}
/** Each pair of amounts that stands for one thing asked, where that is about money, and under one heading. */
function twoAmountsOf(answer: Answer, heads: AnswerFromRecord["heads"]): AnswerFromRecord["twoAmounts"] {
  const pairs = answer.parts.flatMap(({ asked, lines }) => {
    if (!ABOUT_MONEY.test(asked ?? answer.question)) return [];
    const isUnder = heads.map((head) => (at: number) => head.lines.includes(at));
    const groups = [...isUnder, (at: number) => !isUnder.some((isOne) => isOne(at))].map((isOne) =>
      lines.filter(isOne),
    );
    return groups.flatMap((places) => {
      const two = twoOf(places, answer);
      return two === null ? [] : [two];
    });
  });
  return pairs.filter((one, n) => pairs.findIndex((other) => JSON.stringify(other) === JSON.stringify(one)) === n);
}

// ---- days ----

/** The days between two days, where the sentences have exactly these two, and none of them stands under the number of a contract or
 *  case that another lacks. A day that only a replaced sentence gives is none to count from. */
function countedOf({ sentences, parts, with: needed }: Answer): AnswerFromRecord["counted"] {
  const daysOf = (at: number): readonly string[] => daysIn(inLine(sentences[at]?.text ?? "")).map(({ day }) => day);
  const [from, to, ...others] = eachOnce([...sentences.keys()].flatMap(daysOf)).toSorted();
  if (from === undefined || to === undefined || others.length > 0) return null;
  if (sentences.some(({ text }) => hasUnreadDay(inLine(text)))) return null;
  const answered = new Set(answeringIn({ parts }).flatMap(daysOf));
  if (needed.some(({ replaced }) => replaced.flatMap(daysOf).some((day) => !answered.has(day)))) return null;
  // Each copy stands under its own paper's title, which may have the number of another contract.
  if (!areOfOne(sentences.flatMap(({ text, titles }) => titles.map((title) => ({ line: inLine(text), title })))))
    return null;
  const at = (day: string): readonly number[] => [...sentences.keys()].filter((place) => daysOf(place).includes(day));
  return { from, to, days: (Date.parse(to) - Date.parse(from)) / 86_400_000, at: [at(from), at(to)] };
}

/** All of it. `mayCount`: the question asks for a count of days, and nothing is left in doubt by which they would be counted. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export function reckoned(answer: Answer, mayCount: boolean): Reckoned {
  const { sentences, with: needed, differ } = answer;
  const titled = (at: number) => {
    const needs = needed.filter(({ lines }) => lines.includes(at)).flatMap((one) => one.needs);
    const one = sentences[at];
    return one === undefined ? [] : [{ ...one, needs: needs.map((need) => inLine(sentences[need]?.text ?? "")) }];
  };
  const heads = headsOf(answer);
  return {
    differBy: differ.map((places) => differBy(places.flatMap(titled))),
    twoAmounts: twoAmountsOf(answer, heads),
    heads,
    counted: mayCount ? countedOf(answer) : null,
  };
}
