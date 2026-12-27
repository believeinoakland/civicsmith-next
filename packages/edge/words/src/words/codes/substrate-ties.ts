// The words of `substrate/ties`'s codes.

import type * as Ties from "@civicsmith/substrate-ties";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which text it is about. The contract has no type of them. */
type Told = "basis" | "reason" | "theme_name" | "theme_note" | "theme_test";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | Ties.ConnectionKind
  | Ties.Nature
  | At<Ties.AssertedBy, "by">
  | Ties.SystemRuleKey
  | At<Ties.MembershipJudgment, "verdict">
  | At<Ties.Placement, "standing">
  | Ties.TakenOut["ended"]
>;

export const ties = vocabulary<Met>()({
  mentioned_together: "Mentioned together",
  source_link: "The source links them",
  shared_identifier: "Share an identifier",
  asserted_referential: "About each other",
  asserted_temporal: "One happened with or after the other",
  step_source: "Stated in a source",
  file_member: "Came in the same file",
  theme_member: "In the same theme",
  theme_hunch: "May belong to the same theme",
  referential: "About each other",
  temporal: "In time",
  source: "The source says so",
  system: "Civicsmith found it by a rule",
  member: "A member says so",
  pair: "Two documents name the same person, body or thing",
  file_containment: "One file holds the other",
  confirmed: "Confirmed",
  rejected: "Rejected",
  withdrawn: "Taken out",
  hunch: "Hunch",
  basis: "Why they are connected",
  reason: "Your reason",
  theme_name: "Name of the theme",
  theme_test: "What belongs in the theme",
  theme_note: "Why it belongs there",
});
