// What else the pages have under the number of a contract or case that an answer's sentences stand under: another amount, where the
// question asks for one, or another day. Nobody asks an AI for it, and nothing is searched. That a line has the number and another
// amount is all that it says: the amount may be for something else, and neither is called wrong.

import { inLine } from "@civicsmith/found-ai-exchange";
import type { AnswerSentence, PaperSentence, RecordPaper } from "../contract.ts";
import { moneyIn } from "./amounts.ts";
import { daysIn } from "./days.ts";
import { compared, numbersOfMatters, standsAlone } from "./matter-numbers.ts";
import { sentencesIn } from "./sentences.ts";

/** Whether a question asks for an amount. */
export const ABOUT_MONEY =
  /\$|\b(?:how much(?! (?:time|later|earlier|longer|sooner)\b)|costs?|pric(?:es?|ed)|pa(?:y|ys|id|yments?)|amounts?|worth|sums?|totals?|fees?|budget(?:s|ed)?)\b/i;
/** Wider than what has days counted: whoever asks "when" is helped by another day too. */
const ABOUT_TIME =
  /\b(?:when|how long|(?:in|on|what) time|late|later|early|earlier|delay(?:s|ed)?|overdue|due|deadlines?|dates?|days?|weeks?|months?|years?|before|after|until|since)\b/i;
type Kind = {
  readonly of: "amount" | "day";
  readonly asks: RegExp;
  readonly valuesIn: (line: string) => Iterable<number | string>;
};
const KINDS: readonly Kind[] = [
  { of: "amount", asks: ABOUT_MONEY, valuesIn: moneyIn },
  { of: "day", asks: ABOUT_TIME, valuesIn: (line) => daysIn(line).map(({ day }) => day) },
];

/** By the number of each contract or case under which a sentence of the answer gives an amount or a day, the other lines of the pages
 *  that have that number themselves, and none beside it, and an amount or a day that nothing shown has. Each text comes once, with
 *  every place where it stands. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export function alsoBeside(
  question: string,
  { named, shown }: { readonly named: readonly PaperSentence[]; readonly shown: readonly string[] },
  papers: readonly RecordPaper[],
) {
  const titles = new Map(papers.map(({ id, title }) => [id, title]));
  const under = named.map(({ paper, text }) => {
    const line = inLine(text);
    const own = numbersOfMatters(line);
    return { line, numbers: own.length > 0 ? own : numbersOfMatters(titles.get(paper) ?? "") };
  });
  const lines = new Map<string, AnswerSentence>();
  for (const { id, pages } of under.some(({ numbers }) => numbers.length > 0) ? papers : [])
    for (const { address, text } of pages)
      for (const { from, to, line } of sentencesIn(text)) {
        const one = { paper: id, address, text: text.slice(from, to) };
        const first = lines.get(line);
        const last = first?.copies.at(-1) ?? first;
        if (first === undefined) lines.set(line, { ...one, copies: [] });
        // The pages go by in order, so that one that has the line twice had it last.
        else if (last?.paper !== id || last.address !== address)
          lines.set(line, { ...first, copies: [...first.copies, one] });
      }

  return KINDS.filter(({ asks }) => asks.test(question)).flatMap(({ of, valuesIn }) => {
    const known = new Set(shown.flatMap((text) => [...valuesIn(inLine(text))]));
    const numbers = new Map(
      under.flatMap(({ line, numbers: all }) =>
        [...valuesIn(line)].length === 0 ? [] : all.map((number) => [compared(number), number] as const),
      ),
    );
    return [...numbers].flatMap(([plain, number]) => {
      const sentences = [...lines].filter(
        ([line]) => [...valuesIn(line)].some((value) => !known.has(value)) && standsAlone(line, plain),
      );
      for (const [line] of sentences) lines.delete(line);
      return sentences.length === 0 ? [] : [{ number, of, sentences: sentences.map(([, one]) => one) }];
    });
  });
}
