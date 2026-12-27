// Where in a whole text what a question asks stands, by whole sentences, and where the days of one do.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { Day, RuleList } from "../contract.ts";
import { ownOf, type Stretch } from "./known.ts";
import { hits } from "./phrases.ts";
import { readerOf } from "./reader.ts";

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
      if (takes.kind === "vote" && takes.share) return [];
      const found = hits(text, { own: own.phrases });
      return reader.sentences(text, own).filter((s) => found.some((h) => h.start < s.end && s.start < h.end));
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

export const daysIn = (text: string, place: Jurisdiction): readonly (Stretch & { readonly day: Day | null })[] =>
  readerOf(place)
    .dates(text)
    .map(({ start, end, value }) => ({ start, end, day: value }));
