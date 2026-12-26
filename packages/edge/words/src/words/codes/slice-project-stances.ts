// The words of `slice/project-stances`' codes.

import type { OfficeAnswerPart } from "@civicsmith/slice-basis";
import type * as Stances from "@civicsmith/slice-project-stances";
import { type AnswerOf, type At, type Codes, type Elsewhere, type Unworded, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which text it is about. The contract has no type of it. */
type Told = "falsifier" | "comment" | "note" | "reason" | OfficeAnswerPart;
/** The codes a person meets in this package's answers. */
type Met = Codes<
  | Stances.StanceState
  | Stances.WordsGone
  | At<Stances.LookAgain, "causes.is">
  | At<Stances.LookAgain, "unread">
  | At<Stances.ThinkingOpened, "withheld">
  | Extract<NonNullable<Stances.StanceListed["conclusion"]>["againstOffice"], string>
  | At<AnswerOf<typeof Stances.projectBar>, "teamDefault">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  inquiry: ["open", "concluded", "deferred", "dismissed"],
  "basis.office-kept": ["not_asked"],
  "basis.office-answer-part": ["office", "duty", "did", "cause", "effect", "action"],
} as const satisfies Elsewhere<Met | Told>;
/** What moved beneath is said by its own cause (`reevaluation`). */
export const projectStancesUnmet = { finding: "shape" } as const satisfies Unworded<Met>;

export const projectStances = vocabulary<Met | Told, typeof projectStancesUnmet, typeof ELSEWHERE>()(
  {
    left: "No longer drawn on",
    expunged: "Removed for good",
    withdrawn: "Taken back by whoever gave it",
    source: "Withheld, since it would tell of a source",
    withheld: "Withheld, since it names something you may not see",
    limited_material: "Withheld, since it is limited to some projects",
    version_not_accepted: "The version the project stands on is accepted no longer.",
    version_expunged: "The version the project stands on was removed for good.",
    question_divided: "The question was divided into others.",
    question_set_aside: "The team set the question aside.",
    flagged: "Something about the question has changed.",
    question: "What moved under the question couldn't be read.",
    version: "What moved under the version couldn't be read.",
    undetermined: "Undetermined",
    falsifier: "What would overturn it",
    comment: "The comment",
    note: "What you found",
    reason: "The reason",
  },
  ELSEWHERE,
);

/** What each act on a project's stance did, as its record says it. */
export const projectStancesStanceEntryDid = vocabulary<Codes<At<Stances.StanceEntry, "did">>>()({
  drawn_on: "Drawn on",
  set: "Set aside, taken up again or left",
  stood_on: "The version stood on was chosen.",
  concluded: "Concluded",
  looked_again: "Looked at again, and it stands.",
  withdrawn: "The conclusion was taken back.",
  applied: "A bias statement was applied or taken off.",
});
