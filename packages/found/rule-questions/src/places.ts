// Where in a whole text what a question asks stands, by whole sentences, and where the days of one do.
import type { Figure } from "@civicsmith/found-calc";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { Day, RuleList } from "../contract.ts";
import { mayTell, ownOf, type Stretch, telling, tellsCount } from "./known.ts";
import { deedWords } from "./passages.ts";
import { hits } from "./phrases.ts";
import { figureKey, readerOf } from "./reader.ts";

const only = ({ start, end }: Stretch): Stretch => ({ start, end });

export function standsIn(list: RuleList, question: string, text: string, place: Jurisdiction): readonly Stretch[] {
  const q = list.questions.find((x) => x.question === question);
  if (!q) return [];
  const { takes } = q;
  const [own, reader] = [ownOf(q), readerOf(place)];
  const once = (all: readonly Stretch[]) => [...new Map(all.map((s) => [s.start, only(s)])).values()];
  switch (takes.kind) {
    case "figure":
      return once(reader.figures(text, own));
    case "day":
      return once(reader.days(text, own));
    case "named":
    case "done":
    case "vote": {
      const vote = takes.kind === "vote";
      const at = (s: Stretch) => (h: Stretch) => h.start < s.end && s.start < h.end;
      const found: readonly Stretch[] = hits(text, { own: own.phrases });
      const told = takes.kind === "named" ? [] : telling(text, deedWords(takes)).covers;
      return reader.sentences(text, own).filter((s) => {
        if (found.some(at(s)) || told.some(at(s))) return true;
        if (takes.kind === "named") return false;
        const words = text.slice(s.start, s.end);
        const may = mayTell(words, vote);
        return may.did || may.undid || (vote && tellsCount(words));
      });
    }
    default:
      return [];
  }
}

export function wholeSentences(
  list: RuleList,
  question: string,
  text: string,
  of: Stretch,
  place: Jurisdiction,
): Stretch {
  const q = list.questions.find((x) => x.question === question);
  const all = q ? readerOf(place).sentences(text, ownOf(q)) : [];
  const within = all.filter((s) => s.start < of.end && of.start < s.end);
  return {
    start: Math.min(of.start, ...within.map((s) => s.start)),
    end: Math.max(of.end, ...within.map((s) => s.end)),
  };
}

/** Money written in a way that no amount is read from: a sign of a currency before a number, or a number, in digits or
 *  words, before the name of one; but for words that the figure follows in brackets ("forty dollars ($40)"). */
const COUNTED = String.raw`(?:\p{N}|(?<!\p{L})(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|(?:thir|four|fif|six|seven|eigh|nine)teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion))`;
const MONEY = new RegExp(
  String.raw`\p{Sc}\s*\p{N}[\p{N}.,]*|${COUNTED}[\s-]+(?:u\.?s\.?\s+|canadian\s+)?(?:dollars|euros|pounds\s+sterling)(?!\p{L})(?!\s*\(\s*(?:[A-Z]{2,3})?\s*\p{Sc})`,
  "giu",
);
export function sumsIn(text: string, place: Jurisdiction): readonly (Stretch & { readonly figure: Figure | null })[] {
  const read = readerOf(place).amounts(text);
  const unread = [...text.matchAll(MONEY)]
    .map((m) => ({ start: m.index, end: m.index + m[0].length }))
    .filter((m) => !read.some((r) => r.start < m.end && m.start < r.end));
  return [
    ...read.map(({ start, end, value }) => ({ start, end, figure: value })),
    ...unread.map((one) => ({ ...one, figure: null })),
  ].sort((a, b) => a.start - b.start);
}
export const sameSum = (one: Figure, other: Figure): boolean => figureKey(one) === figureKey(other);

export const daysIn = (text: string, place: Jurisdiction): readonly (Stretch & { readonly day: Day | null })[] =>
  readerOf(place)
    .daysSeen(text)
    .map(({ start, end, value }) => ({ start, end, day: value }));

export function mayBeDay(words: string, day: Day, place: Jurisdiction): boolean {
  const [year, , date] = day.split("-").map(Number);
  for (const whole of [words, `${words} ${year}`, `${words}, ${year}`, `${date} ${words}`]) {
    const [read, ...more] = daysIn(whole, place);
    if (read === undefined || read.day === null || more.length > 0) continue;
    if (read.start === 0 && read.end === whole.length) return read.day === day;
  }
  const numbers = (words.match(/\d+/g) ?? []).map(Number);
  const [years, others] = [numbers.filter((one) => one > 999), numbers.filter((one) => one <= 999)];
  return (
    (years.length === 0 || years.includes(year as number)) && (others.length === 0 || others.includes(date as number))
  );
}
