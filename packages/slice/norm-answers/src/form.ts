// What a question of a list takes, and what the list and its laws are called: the list's own words, laid out for whoever
// draws the form for laying, since a browser can't read a list. Nothing here is withheld from anybody.
import type { RuleList, RuleQuestion, Settling, Turn } from "@civicsmith/found-rule-questions";
import type * as C from "../contract.ts";

/** Every question that a turn asks. */
function askedIn(turn: Turn): readonly string[] {
  if ("question" in turn) return [turn.question];
  if ("not" in turn) return askedIn(turn.not);
  return ("all" in turn ? turn.all : turn.any).flatMap(askedIn);
}
function lookedFor({ takes }: RuleQuestion): readonly string[] {
  switch (takes.kind) {
    case "figure":
    case "day":
      return takes.called;
    case "done":
      return [...takes.words, ...takes.undoneBy];
    case "vote":
      return [...takes.carried, ...takes.lost];
    case "named":
      return [...takes.yes, ...takes.no];
    case "judgment":
    case "open":
      return [];
  }
}
const named = ({ document, calls, holds, fromBody }: Settling) => ({ document, calls, holds, fromBody });
function recordOf({ takes }: RuleQuestion): C.QuestionForm["record"] {
  const absence = "absence" in takes ? takes.absence : null;
  if (absence === null) return null;
  return {
    calls: absence.calls,
    listed: absence.listed === null ? null : named(absence.listed),
    each: named(absence.each),
    keeper: absence.keeper === null ? null : named(absence.keeper.by),
    terms: absence.terms.map((one) => ({
      term: one.term,
      calls: one.calls,
      needed: "needed" in one && one.needed,
      most: "most" in one ? one.most : null,
      own: "words" in one ? one.words : null,
    })),
  };
}
export function formOf(list: RuleList, question: RuleQuestion): C.QuestionForm {
  const { takes } = question;
  const isIn = (turn: Turn | null): boolean => turn !== null && askedIn(turn).includes(question.question);
  const share = takes.kind === "vote" ? takes.share : null;
  return {
    of: [
      ...(isIn(list.covers) ? (["covers"] as const) : []),
      ...(isIn(list.kept) ? (["kept"] as const) : []),
      ...(list.excepted.some(({ when }) => isIn(when)) ? (["excepted"] as const) : []),
    ],
    takes: takes.kind,
    quotes: question.quotes,
    kinds: question.settledBy.map((kind) => ({ ...named(kind), alone: kind.alone, gives: kind.gives })),
    lookedFor: lookedFor(question),
    day: (takes.kind === "done" || takes.kind === "vote") && takes.test !== null,
    votes: share === null ? null : share.of === "present" ? "counts_and_present" : "counts",
    record: recordOf(question),
    ways: takes.kind === "open" ? takes.ways : [],
  };
}
/** What the list and each law of it are called, and where and when the words of each were read. */
export const listNamed = ({ rule, laws }: RuleList): NonNullable<C.NormRead["list"]> => ({
  title: rule.title,
  citation: rule.citation,
  basis: rule.basis,
  laws: laws.map(({ law, title, citation, basis }) => ({ law, title, citation, basis })),
});
