// The words of `slice/case-evidence`'s codes.

import type * as CaseEvidence from "@civicsmith/slice-case-evidence";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which part of what was sent is at fault. The contract has no type of
 *  them. */
type Told = "not_personal" | "marked" | "reason" | "words";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | CaseEvidence.Lacking
  | CaseEvidence.LeavesOut
  | At<CaseEvidence.DetailStands, "as">
  | CaseEvidence.CreditedFor
  | CaseEvidence.MyContribution
  | At<CaseEvidence.ExpungedPlace, "at">
  | At<CaseEvidence.MaterialHere, "is">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "case-facts": ["document", "member_document", "observation", "photo"],
} as const satisfies Elsewhere<Met>;

export const caseEvidence = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    timestamp: "A timestamp by an outside service",
    archive_save: "A copy held by a public archive",
    archived_copy: "The address of its copy in a public archive",
    signed_accounts: "The members' signed accounts of how it was captured",
    covered: "It is covered in the case.",
    not_personal: "It is no person's, so it stays.",
    marked: "The areas you marked",
    reason: "Why",
    words: "The words",
    publishing: "Preparing and publishing the case",
    everything_else: "Everything else you did that the case shows",
    credit: "How a member is named",
    how_they_know: "How a source came to learn it",
    unseen: "Something here is outside what you can see.",
    gone: "It was removed for good.",
    unread: "Part of it can't be read just now, so none of it is shown.",
  },
  ELSEWHERE,
);

/** What a member said of a document as they looked through it. */
export const caseEvidenceLists = vocabulary<Codes<At<CaseEvidence.ListsSaid, "is">>>()({
  none: "It was said to list no private persons by race, sex, age or the like.",
  covered:
    "It was said to list private persons by race, sex, age or the like, and that what tells who they are is covered.",
});
