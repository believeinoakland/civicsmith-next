// Where in a whole text what a question asks stands, and where the days of one do.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { Day, RuleList } from "../contract.ts";
import { doubtsOf, saidHits } from "./doubts.ts";
import { deedWords } from "./passages.ts";
import { readerOf } from "./reader.ts";

type Place = { readonly start: number; readonly end: number };
const only = ({ start, end }: Place): Place => ({ start, end });

export function standsIn(list: RuleList, question: string, text: string, place: Jurisdiction): readonly Place[] {
  const takes = list.questions.find((q) => q.question === question)?.takes;
  switch (takes?.kind) {
    case "figure":
      return readerOf(place).figures(text, takes.called).map(only);
    case "day":
      return readerOf(place).days(text, takes.called).map(only);
    case "named":
      return saidHits(text, { yes: takes.yes, no: takes.no }, doubtsOf(place)).map(only);
    case "done":
    case "vote":
      return takes.kind === "vote" && takes.share ? [] : saidHits(text, deedWords(takes), doubtsOf(place)).map(only);
    default:
      return [];
  }
}

export const daysIn = (text: string, place: Jurisdiction): readonly (Place & { readonly day: Day | null })[] =>
  readerOf(place)
    .days(text, [])
    .map(({ start, end, value }) => ({ start, end, day: value }));
