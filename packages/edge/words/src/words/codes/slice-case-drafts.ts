// The words of `slice/case-drafts`'s codes.

import type * as CaseDrafts from "@civicsmith/slice-case-drafts";
import type * as ReviewCopies from "@civicsmith/slice-review-copies";
import { type At, type Codes, type Elsewhere, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<CaseDrafts.DraftCite, "to">
  | CaseDrafts.DraftStatedAs
  | At<CaseDrafts.DraftStands, "as">
  | At<CaseDrafts.LastChange, "what">
  | At<ReviewCopies.ReviewCopy, "is">
  | At<ReviewCopies.ReviewCopy, "edition">
  | At<ReviewCopies.ReviewCopy, "unshown">
  | ReviewCopies.MissingCheck
  | At<ReviewCopies.Drawn, "why">
  | ReviewCopies.Leaves
  | At<ReviewCopies.ReviewCopyFile, "leftOut">
  | ReviewCopies.ReviewCopyFormat
  | At<ReviewCopies.GrantEnded, "how">
  | At<ReviewCopies.CopyForReader, "leftOut">
  | ReviewCopies.MayBePublished
  | At<CaseDrafts.Drafting, "is">
  | CaseDrafts.AccountFraming
  | At<CaseDrafts.DraftingAsked, "is">
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  review_copy: "shape",
  "civicsmith-review-copy/1": "format",
} as const satisfies Unworded<Met>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "case-document": ["fact", "question", "opinion", "own_reason"],
  "case-judging": [
    "counsel_matter",
    "no_relied_on_finding",
    "finding_below_bar",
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
    "determination_unsupported",
    "determination_overstated",
    "outcome_unsupported",
    "hour_told",
    "calculation_undisclosed",
    "searched_inconsistent",
    "lens_inconsistent",
    "machine_drafts_inconsistent",
    "reference_unlisted",
    "metadata_missing",
    "previous_edition_missing",
    "statement_missing",
    "tie_unattested",
    "sentence_framed",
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
    "statement_repeated",
    "copy_outdated",
    "home_details_unchecked",
    "home_detail_told",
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
    "outcome_misstated",
    "lens_misstated",
    "searched_misstated",
    "machine_drafts_misstated",
    "framing_carried",
  ],
} as const satisfies Elsewhere<Met>;

export const caseDrafts = vocabulary<Met, typeof UNMET, typeof ELSEWHERE>()(
  {
    finding: "A finding",
    leg: "Something a finding rests on",
    material: "A document or other material",
    calculation: "A calculation",
    timeline: "The timeline",
    action: "An action",
    determination: "A determination",
    outcome: "An outcome",
    level: "A level of searching",
    look: "A search",
    exclusion: "Something left out",
    lens: "The declared bias",
    contradiction: "A contradiction",
    previous_edition: "The previous edition",
    commentary: "Commentary",
    narrative: "Narrative",
    new_case: "A new case",
    next_edition: "The next edition",
    published: "Published",
    words: "Its words changed.",
    evidence: "Its evidence changed.",
    comment: "Somebody commented.",
    acknowledgment: "Somebody wrote that they read what it leaves out.",
    case: "Its case changed.",
    first: "First edition",
    disclosures: "What the team has to disclose is not shown.",
    people: "Who is named, and why, is not shown.",
    not_factual: "A sentence is stated as commentary or narrative, which a published case doesn't hold.",
    not_drawn: "This could not be put together.",
    no_longer_shown: "This can't be shown any more.",
    too_large: "This is too large to show here.",
    what_leaves_cannot_be_revoked:
      "What you send can't be called back. You can end the invitation, and nobody can unread what they read.",
    readers_and_what_was_said: "Who else reads this draft, and what was said about it, is left out.",
    revoked: "A member ended it.",
    draft_moved: "The draft changed.",
    draft_aside: "The draft was set aside.",
    last_day_passed: "Its last day passed.",
    edition_published: "The case was published.",
    comments_by_others: "What others said about this draft is left out.",
    may_be_published_by_name:
      "What you send may be published with the case, under the name on your invitation, if an owner of the project chooses to.",
    account: "The account",
    what_changed: "What has changed",
    flags: "Sentences to look at again",
    in_time: "In the order things happened",
    by_question: "Question by question",
    by_rule: "Rule by rule",
  },
  ELSEWHERE,
);

export const caseDraftsReadingSentIs = vocabulary<Codes<At<ReviewCopies.ReadingSent, "is">>>()({
  comment: "A comment",
  acknowledgment: "Word that they read what the draft leaves out",
});

export const caseDraftsExpungedPlaceAt = vocabulary<Codes<At<ReviewCopies.ExpungedPlace, "at">>>()({
  part: "A part of the draft",
  comment: "A comment",
  recipient: "Who it was sent to",
  proposal: "A suggestion",
  kept_version: "Earlier words kept for a litigation hold",
  acknowledgment: "Word that somebody read what the draft leaves out",
});

export const caseDraftsEvidencePart = vocabulary<
  Codes<ReviewCopies.EvidencePart>,
  Record<never, never>,
  { "case-drafts": readonly ["timeline", "lens"] }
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
  { "case-drafts": ["timeline", "lens"] },
);

export const caseDraftsMissingShownJudged = vocabulary<Codes<At<ReviewCopies.MissingShown, "judged">>>()({
  whole: "All of it was checked.",
  undetermined: "Not all of it could be checked.",
});

export const caseDraftsUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
