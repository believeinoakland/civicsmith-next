// Where in a whole text what a question asks stands, by whole sentences, and where the days of one do.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { Day, RuleList } from "../contract.ts";
import { mayTell, ownOf, type Stretch, telling, tellsCount } from "./known.ts";
import { deedWords } from "./passages.ts";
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

export const daysIn = (text: string, place: Jurisdiction): readonly (Stretch & { readonly day: Day | null })[] =>
  readerOf(place)
    .daysSeen(text)
    .map(({ start, end, value }) => ({ start, end, day: value }));
