// What a case takes from the draft's own words, with each cite turned from the record's id into its place in the case;
// and who wrote and read what was left out.
import type { CaseDocument, Cite, Sentence, StatementKind } from "@civicsmith/slice-case-document";
import type { DraftSentence } from "@civicsmith/slice-case-drafts";
import { statementFacts } from "@civicsmith/slice-review-copies";
import type { Making } from "./making.ts";

export const STATEMENTS = [
  "says",
  "why_this_subject",
  "scope",
  "left_out",
  "acknowledgment",
  "what_changed",
] as const satisfies readonly StatementKind[];

export const sentencesOf = (making: Making, part: StatementKind | "account"): readonly DraftSentence[] => {
  const { parts } = making.asked.draft;
  return part === "left_out" ? (parts.left_out.words?.sentences ?? []) : (parts[part].words ?? []);
};
/** Each cite of the draft's sentences at its place in the case, `null` for one that resolves to nothing. */
export function citesOf(
  making: Making,
): Readonly<Record<StatementKind | "account", readonly (readonly (Cite | null)[])[]>> {
  const of = (part: StatementKind | "account") =>
    sentencesOf(making, part).map(({ cites }) => cites.map((cite) => ("to" in cite ? making.cite(cite) : null)));
  return {
    account: of("account"),
    says: of("says"),
    why_this_subject: of("why_this_subject"),
    scope: of("scope"),
    left_out: of("left_out"),
    acknowledgment: of("acknowledgment"),
    what_changed: of("what_changed"),
  };
}
/** The sentences of a part as the case states them. Commentary, narrative and framing under a declared bias have no
 *  form in a case, and are wanted out. A cite that resolves to nothing is left out: the checks then judge the sentence
 *  by what is left. */
// canon:j08amc — A draft may carry a non-factual passage only labeled, and a published case only its author's opinion, marked as one
// canon:vkwbhb — Framing under a bias statement stays in drafts and working products
export function sentencesStated(making: Making, part: StatementKind | "account"): readonly Sentence[] {
  return sentencesOf(making, part).flatMap(({ text, cites, as, framedBy }): Sentence[] => {
    if (as === "commentary" || as === "narrative" || framedBy !== null) {
      making.want({ want: "factual_only" });
      return [];
    }
    return [{ text, as, cites: cites.flatMap((cite) => ("to" in cite ? (making.cite(cite) ?? []) : [])) }];
  });
}
/** What the draft leaves out, put where its sentences may cite each. */
export function exclusionsStated(making: Making): CaseDocument["exclusions"] {
  return (making.asked.draft.parts.left_out.words?.exclusions ?? []).map(({ key, what, why }, item) => {
    making.places.set(JSON.stringify(["exclusion", key]), { to: "exclusion", item });
    return { what, why };
  });
}
/** Who wrote the statement of what was left out, and who else read it before the case was signed. */
export function readersStated(making: Making): Pick<CaseDocument, "statementWriter" | "acknowledgments"> {
  const { draft, as } = making.asked;
  const facts = statementFacts(making.state.given.copies, {
    project: making.project,
    statement: draft.parts.left_out.words ?? { sentences: [], exclusions: [] },
    named: as === null ? null : { draft: draft.draft, as },
    publisher: making.ctx.caller,
  });
  const by = (who: (typeof facts.read)[number]["by"]) => {
    if ("member" in who) return making.creditOf(who.member);
    making.rests.grants.push(who.grant);
    return { recipient: who.recipient };
  };
  return {
    statementWriter:
      "undetermined" in facts.writer ? facts.writer : { by: making.creditOf(facts.writer.by), from: facts.writer.from },
    acknowledgments: {
      read: facts.read.map((one) => ({ by: by(one.by), at: making.moment(one.at) })),
      leftOut: facts.leftOut,
      draft:
        facts.draft === null ? null : { tiedBy: making.creditOf(facts.draft.by), at: making.moment(facts.draft.at) },
    },
  };
}
/** The reviewers' comments the publisher chose to include, but one whose words, or whose
 *  reader's name, were expunged: it is nobody's any more. */
export function commentsStated(making: Making): CaseDocument["comments"] {
  return making.asked.draft.comments.flatMap(({ comment, text, by, at }) => {
    const who = "member" in by ? making.creditOf(by.member) : { recipient: by.recipient };
    if (text === null || ("recipient" in who && who.recipient === null)) return [];
    making.rests.comments.push(comment);
    if ("grant" in by) making.rests.grants.push(by.grant);
    return [{ by: who as CaseDocument["comments"][number]["by"], at: making.moment(at), text }];
  });
}
