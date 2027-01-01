// What of one rule of a determination is shown, and in which order: by the same functions its things are asked for and
// then drawn.

import type { Answer } from "./ops.ts";
import { firstOf, type Whole } from "./parts.ts";
import { type Named, type Piece, partKey, plain } from "./things.ts";

type Judged = Answer<"readDetermination">["determination"];
export type Rule = Judged["norms"][number];
export type Question = Rule["answers"][number];
export type Laid = Question["laid"][number];
type Look = Extract<NonNullable<Laid["asLaid"]>, { readonly lays: "look" }>;
type Passage = Exclude<NonNullable<Laid["asLaid"]>, Look>;

const some = <T>(one: T | null): readonly T[] => (one === null ? [] : [one]);

/** A rule by its id and the part that is meant, by which it is told from the others here. */
export const ruleKey = ({ norm, portion }: Pick<Rule, "norm" | "portion">): string =>
  partKey({ norm: String(norm), portion: portion === null ? null : String(portion) });

/** Whether what the evidence shows of a rule is withheld from the reader. Then nothing of how it reads, or once read, is
 *  told anywhere on the page: only that something is withheld, once. */
// canon:m3nb22 — A count is a disclosure
export const isWithheld = ({ shows }: Pick<Rule, "shows">): boolean => "none" in shows && shows.none === "withheld";
/** Whether something recorded of a rule, such as harm or a cure, may be spoken of here: not where that rule's answers are
 *  withheld, since that anything is recorded tells how it read; but for what `isOfLost` names. */
// canon:m3nb22 — A count is a disclosure
export const isTold = (
  { norms }: Pick<Judged, "norms">,
  { norm, portion, ...told }: { readonly norm: Rule["norm"] | null; readonly portion: Rule["portion"] } & Why,
): boolean =>
  norms.some(
    (one) => norm !== null && ruleKey(one) === ruleKey({ norm, portion }) && (!isWithheld(one) || isOfLost(told)),
  );
type Why = { readonly because?: string | null; readonly stirred?: readonly string[] };
const LOST: ReadonlySet<string> = new Set(["event_withdrawn", "act_gone"]);
/** Whether `slice/breach-effects` says of a cure or a part of harm that the event was withdrawn for this reader, or that
 *  every paper went by which they knew it, who had been told of it before. Of a rule withheld for any other cause it says so
 *  of nothing. */
export const isOfLost = ({ because, stirred }: Why): boolean =>
  (because != null && LOST.has(because)) || stirred?.some((one) => LOST.has(one)) === true;
type Part = Extract<Rule["shows"], { readonly by: unknown }>["part"];
/** The part of a rule that an outcome speaks of, none for all of it. */
export const partOf = ({ shows }: Pick<Rule, "shows">): Part => ("by" in shows ? shows.part : null);
const isShownOtherwise = (outcome: Rule["reads"]): boolean => outcome === "followed" || outcome === "asked_nothing";
/** Whether what an outcome says of one part of a rule says it of another too: it is the same, or the first is all of it. */
const covers = (later: Part, of: Part): boolean => later === null || later.key === (of?.key ?? null);
/** Each part on which a rule wasn't followed and hasn't been shown since to have been, or to have asked nothing: an
 *  outcome of another part says nothing of it. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export const partsNotFollowed = (rule: Pick<Rule, "had" | "reads" | "shows">): readonly Part[] =>
  [...rule.had.toReversed(), { outcome: rule.reads, part: partOf(rule) }].reduce<readonly Part[]>(
    (all, { outcome, part }) =>
      isShownOtherwise(outcome)
        ? all.filter((one) => !covers(part, one))
        : outcome === "not_followed"
          ? [...all, part]
          : all,
    [],
  );
/** Whether a later act that followed a rule on this part of it followed it on every part that wasn't. */
export const followsAll = (rule: Rule, part: Part): boolean => partsNotFollowed(rule).every((one) => covers(part, one));
/** What was worked out of a rule, `null` where no outcome is stated of it to the reader. */
export const workedOut = ({ shows }: Rule) => ("none" in shows ? null : shows);
/** How a question reads, `null` where that is withheld, as it is of each question of a rule that is. */
export const readsOf = (rule: Rule, { reads }: Question): Question["reads"] => (isWithheld(rule) ? null : reads);

/** The key of one of a question's lists, for asking to see it whole. */
export const listKey = (
  rule: Rule,
  { question }: Question,
  of: "laid" | "unread" | "found" | "sums" | "left",
): string => `${ruleKey(rule)} ${question} ${of}`;
export const papersKey = ({ laid }: Laid): string => `papers ${laid}`;
export const hadKey = (rule: Rule): string => `${ruleKey(rule)} had`;

/** What was laid before a question, what it reads by first. */
export function laidIn(rule: Rule, question: Question): readonly Laid[] {
  const by = new Set(
    (readsOf(rule, question)?.shown ?? []).flatMap(({ by: one }) =>
      "laid" in one ? one.laid : ["looked" in one ? one.looked : one.keeper],
    ),
  );
  const isRead = ({ laid }: Laid): boolean => by.has(String(laid));
  return [...question.laid.filter(isRead), ...question.laid.filter((one) => !isRead(one))];
}

/** A passage as it was laid, or a look through a record; each `null` for the other, and where it can't be told. */
export const passageLaid = ({ asLaid }: Laid): Passage | null =>
  asLaid !== null && asLaid.lays !== "look" ? asLaid : null;
export const lookLaid = ({ asLaid }: Laid): Look | null => (asLaid !== null && asLaid.lays === "look" ? asLaid : null);

/** Whether something laid was removed for good, when nothing is told of it but that. */
export const isGone = ({ is }: Laid): boolean => is === "removed";

/** What one thing laid names. */
function namedByLaid(laid: Laid, whole: Whole): Named {
  if (isGone(laid)) return {};
  const [passage, look] = [passageLaid(laid), lookLaid(laid)];
  if (passage !== null) {
    const { of, shows, day, votes } = passage;
    const counts = votes === null ? [] : [votes.inFavor, votes.against, ...some(votes.present)];
    return {
      documents: [String(of.document)],
      pieces: [shows, ...some(day), ...counts, ...of.marks, ...some(of.dated)].map(plain),
    };
  }
  if (look !== null) {
    const papers = [...look.listed, ...firstOf(look.held, papersKey(laid), whole).map(({ of }) => of)];
    // Those by which each paper is what it is are drawn in a form alone, which asks for the whole search.
    const marked = whole.includes(papersKey(laid)) ? papers : [];
    return {
      documents: papers.map(({ document }) => String(document)),
      pieces: [
        ...look.terms.map(({ piece }) => piece),
        ...marked.flatMap(({ marks, dated }) => [...marks, ...some(dated)]),
      ].map(plain),
    };
  }
  return {
    documents: firstOf(laid.documents, papersKey(laid), whole).flatMap(({ document }) => some(document).map(String)),
    pieces: laid.pieces.map(plain),
  };
}
function namedByQuestion(rule: Rule, question: Question, whole: Whole): readonly Named[] {
  const { unread, sums, leftOut } = question;
  const left = firstOf(leftOut, listKey(rule, question, "left"), whole);
  return [
    ...firstOf(laidIn(rule, question), listKey(rule, question, "laid"), whole).map((one) => namedByLaid(one, whole)),
    ...left.map(({ what }) =>
      "laid" in what ? namedByLaid(what.laid, whole) : { documents: [String(what.document)] },
    ),
    {
      documents: [
        ...firstOf(unread, listKey(rule, question, "unread"), whole),
        ...firstOf(sums, listKey(rule, question, "sums"), whole).map(({ document }) => document),
      ].map(String),
      pieces: left.flatMap(({ shownBy }) => shownBy.map(plain)),
    },
  ];
}
/** What one rule names of what the evidence shows: every document and passage that is drawn, and no other. */
export function namedByRule(rule: Rule, whole: Whole): Named {
  const { norm, portion, answers, asked, had } = rule;
  const all = answers.flatMap((one) => namedByQuestion(rule, one, whole));
  const pieces: readonly Piece[] = all.flatMap((one) => one.pieces ?? []);
  return {
    words: [{ norm: String(norm), portion: portion === null ? null : String(portion) }],
    documents: [
      ...all.flatMap((one) => one.documents ?? []),
      ...firstOf(isWithheld(rule) ? [] : had, hadKey(rule), whole).flatMap(({ by }) =>
        by.flatMap(({ documents }) => documents.map(String)),
      ),
    ],
    pieces,
    questions: isWithheld(rule) ? [] : asked.map(({ question }) => String(question)),
    lines: (workedOut(rule)?.stillPartOf ?? []).map(String),
  };
}
