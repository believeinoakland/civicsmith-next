// The words of `slice/question-reading`'s codes.

import type * as QuestionReading from "@civicsmith/slice-question-reading";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers. */
type Met = Codes<
  | QuestionReading.LegConditionCode
  | At<QuestionReading.Earning, "state">
  | At<QuestionReading.ConnectedThrough, "by">
  | At<QuestionReading.ConnectedThrough, "why">
  | At<QuestionReading.StrengthShown, "structure">
  | At<QuestionReading.SetShown, "state">
  | At<QuestionReading.LegReadingShown, "state">
  | At<QuestionReading.SupportShown, "state">
  | At<QuestionReading.OriginsShown, "shared.through">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "basis.origin-kind": [
    "capture",
    "document",
    "table",
    "address",
    "person",
    "issuer",
    "calculation",
    "standard",
    "obligation",
    "event",
  ],
} as const satisfies Elsewhere<Met>;

export const questionReading = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    out_of_use: "Its document is being held back.",
    read_again: "Its document has been read again.",
    text_cleared: "Its document's text can't be read any more.",
    account_withdrawn: "The member took back their account.",
    gone: "It is gone.",
    set_aside: "It was set aside or divided.",
    reopened: "It was reopened.",
    concluded_anew: "It was concluded anew.",
    superseded: "It was replaced.",
    edition_withdrawn: "The edition was withdrawn.",
    acceptance_ended: "Your team no longer accepts it.",
    norm_superseded: "The rule was replaced.",
    obligation_revised: "The duty was changed.",
    obligation_withdrawn: "The duty was withdrawn.",
    occurrence_moved: "The day it falls due has moved.",
    stale: "What it is worked out from has changed.",
    underived: "It can't be worked out any more.",
    earned: "Shown by the record",
    none: "Not shown by the record",
    undetermined: "Undetermined",
    mention: "because the document names it",
    connection: "by a connection in the record",
    established: "because the connection is established",
    none_held: "because the record holds no connection",
    outside_the_passage: "because it is named outside the passage cited",
    stated: "A member said how the reasons belong together.",
    not_stated: "Nobody has said yet how the reasons belong together.",
    graded: "Graded",
    unrated: "Unrated",
    counted: "Counts",
    counts: "Something that supports it has a grade that counts.",
    none_counts: "Nothing that supports it has a grade that counts.",
    inert: "Counts for nothing",
    not_told: "not told",
  },
  ELSEWHERE,
);

export const questionReadingQuestionActDid = vocabulary<
  Codes<At<QuestionReading.QuestionAct, "did">>,
  Record<never, never>,
  { inquiry: readonly ["concluded", "surfaced", "divided"] }
>()(
  {
    asked: "Asked",
    expunged: "Words were removed for good.",
    reopened: "Reopened",
    taken_up: "Taken up",
    hunch_cleared: "A hunch was cleared.",
    set_aside: "Set aside",
    reworded: "Reworded",
    subjects_tied: "What it is about was changed.",
    made_team_question: "Opened to the whole team",
    leg_cited: "Something was cited.",
    leg_changed: "Something cited was changed.",
    leg_withdrawn: "Something cited was taken back.",
    leg_restored: "Something taken back was cited again.",
    leg_narrowed: "A narrower passage was cited.",
    newer_copy_adopted: "A newer copy was taken.",
    cited_copy_kept: "The copy cited was kept.",
    statement_applied: "A bias statement was applied.",
    legs_grouped: "The reasons were grouped.",
    version_written: "A version was written.",
    suggestion_taken_up: "A suggestion was taken up.",
    suggestion_set_aside: "A suggestion was set aside.",
    version_moved: "A version moved on.",
    version_hidden: "A version was put out of sight.",
    wait_set: "A wait was set.",
    wait_answered: "A wait was answered.",
    document_set_aside: "A document was set aside.",
    document_restored: "A document was taken up again.",
  },
  { inquiry: ["concluded", "surfaced", "divided"] },
);
