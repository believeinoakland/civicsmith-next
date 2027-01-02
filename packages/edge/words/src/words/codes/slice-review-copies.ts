// The words of `slice/review-copies`'s codes.

import type * as ReviewCopies from "@civicsmith/slice-review-copies";
import { type At, type Codes, type Elsewhere, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own beside `Drawn`'s `why`: a part of the evidence that could not be put
 *  together. The contract has no type of it. */
type Told = "bar" | "stakes";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | At<ReviewCopies.ReviewCopy, "is">
  | At<ReviewCopies.ReviewCopy, "edition">
  | At<ReviewCopies.ReviewCopy, "unshown">
  | ReviewCopies.MissingCheck
  | At<ReviewCopies.Drawn, "why">
  | At<ReviewCopies.WordsCovered, "why">
  | ReviewCopies.Leaves
  | At<ReviewCopies.ReviewCopyFile, "leftOut">
  | ReviewCopies.ReviewCopyFormat
  | At<ReviewCopies.GrantEnded, "how">
  | At<ReviewCopies.CopyForReader, "leftOut">
  | ReviewCopies.MayBePublished
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  review_copy: "shape",
  "civicsmith-review-copy/2": "format",
} as const satisfies Unworded<Met>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "review-copies.evidence-part": ["bar", "stakes"],
  "case-judging": [
    "counsel_matter",
    "no_relied_on_finding",
    "finding_below_bar",
    "finding_unsupported",
    "strength_differs",
    "chain_incomplete",
    "evidence_unreached",
    "grounds_malformed",
    "finding_text_differs",
    "hunch_uncleared",
    "anonymous_uncorroborated",
    "independence_overstated",
    "material_unlisted",
    "passage_misstated",
    "material_not_presentable",
    "original_carried",
    "original_fingerprint_told",
    "cover_unexplained",
    "private_list_told",
    "extract_differs",
    "standard_text_carried",
    "standard_passage_unrelied",
    "benchmark_called_violation",
    "office_finding_unsupported",
    "calculation_incomplete",
    "custody_incomplete",
    "withheld_source_unexplained",
    "self_attested_undisclosed",
    "capture_grade_differs",
    "acceptance_incomplete",
    "left_out_inconsistent",
    "determination_unsupported",
    "determination_overstated",
    "outcome_unsupported",
    "hour_told",
    "calculation_not_borne_out",
    "searched_inconsistent",
    "lens_inconsistent",
    "machine_drafts_inconsistent",
    "reference_unlisted",
    "person_fact_not_quoted",
    "metadata_missing",
    "previous_edition_missing",
    "statement_missing",
    "tie_unattested",
    "sentence_framed",
    "rule_words_differ",
    "answer_words_differ",
    "list_not_ours",
    "words_accuse",
    "claim_not_shown",
    "words_not_shown",
    "sentence_unsupported",
    "sentence_fact_not_cited",
    "sentence_contradicted",
    "finding_moved",
    "contradiction_undisclosed",
    "material_not_in_use",
    "source_not_consented",
    "withheld_source_misstated",
    "self_attested_misstated",
    "withdrawal_waiting",
    "person_without_basis",
    "acceptance_lapsed",
    "statement_unconfirmed",
    "copy_outdated",
    "home_details_unchecked",
    "home_detail_told",
    "person_fact_unsaid",
    "unpublished_reference",
    "independence_misstated",
    "edition_misstated",
    "tie_undisclosed",
    "standard_misstated",
    "stake_misstated",
    "extract_misstated",
    "calculation_misstated",
    "actions_misstated",
    "determination_misstated",
    "left_out_misstated",
    "conclusion_contradicted",
    "outcome_misstated",
    "lens_misstated",
    "marking_unconfirmed",
    "searched_misstated",
    "machine_drafts_misstated",
    "framing_carried",
  ],
} as const satisfies Elsewhere<Met>;

export const reviewCopies = vocabulary<Met, typeof UNMET, typeof ELSEWHERE>()(
  {
    first: "First edition",
    disclosures: "What the team has to disclose is not shown.",
    people: "Who is named, and why, is not shown.",
    rules: "What the team says of a rule's open words is not shown.",
    not_factual: "A sentence is stated as commentary or narrative, which a published case doesn't hold.",
    not_publishable: "The published record would refuse it as it stands.",
    not_drawn: "This could not be put together.",
    no_longer_shown: "This can't be shown any more.",
    too_large: "This is too large to show here.",
    contact: "because a phone number, a street address or an email address stands there",
    name_inside: "because it gives, or may give, the name of somebody whom the case tells of by title",
    not_shown: "because it cites something that can't be shown now",
    what_leaves_cannot_be_revoked:
      "What you send can't be called back. You can end the invitation, and nobody can unread what they read.",
    readers_and_what_was_said: "Who else reads this draft, and what was said about it, is left out.",
    revoked: "A member ended it.",
    draft_moved: "The draft was moved to another case.",
    draft_aside: "The draft was set aside.",
    last_day_passed: "Its last day passed.",
    edition_published: "The case was published.",
    copy_put_back: "The team's records were put back from a copy, which holds no links.",
    comments_by_others: "What others said about this draft is left out.",
    may_be_published_by_name:
      "What you send may be published with the case, under the name on your invitation, if an owner of the project chooses to.",
  },
  ELSEWHERE,
);

export const reviewCopiesReadingSentIs = vocabulary<Codes<At<ReviewCopies.ReadingSent, "is">>>()({
  comment: "A comment",
  acknowledgment: "Word that they read what the draft leaves out",
});

export const reviewCopiesExpungedPlaceAt = vocabulary<Codes<At<ReviewCopies.ExpungedPlace, "at">>>()({
  part: "A part of the draft",
  comment: "A comment",
  recipient: "Who it was sent to",
  proposal: "A suggestion",
  proposals_of_gone: "The suggestions that nobody can be shown any more",
  kept_version: "Earlier words kept for a litigation hold",
  acknowledgment: "Word that somebody read what the draft leaves out",
});

export const reviewCopiesEvidencePart = vocabulary<
  Codes<ReviewCopies.EvidencePart>,
  Record<never, never>,
  { "case-document": readonly ["timeline", "lens"] }
>()(
  {
    method: "How it was made",
    findings: "Findings",
    chain: "What the findings rest on",
    team: "Who made it",
    bar: "The project's bar",
    risk: "How much harm it could do if it is wrong",
    stakes: "What the team has at stake",
    previous: "The previous edition",
    materials: "Documents and other materials",
    calculations: "Calculations",
    searched: "What was searched",
    actions: "Actions",
    determinations: "Determinations",
    outcomes: "Outcomes",
    contradictions: "Contradictions",
    people: "People named",
  },
  { "case-document": ["timeline", "lens"] },
);

export const reviewCopiesMissingShownJudged = vocabulary<Codes<At<ReviewCopies.MissingShown, "judged">>>()({
  whole: "All of it was checked.",
  undetermined: "Not all of it could be checked.",
});

export const reviewCopiesUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
