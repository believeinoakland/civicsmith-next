// The words of `substrate/ties`'s codes.

import type * as Ties from "@civicsmith/substrate-ties";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Ties.ConnectionKind
  | Ties.Nature
  | At<Ties.AssertedBy, "by">
  | Ties.SystemRuleKey
  | At<Ties.MembershipJudgment, "verdict">
  | At<Ties.Placement, "standing">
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
  hunch: "Hunch",
});
