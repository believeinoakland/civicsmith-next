// The words of `slice/bias`'s codes.

import type * as Bias from "@civicsmith/slice-bias";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Bias.SetFindingCode
  | Bias.SetNoticeCode
  | Bias.SetState
  | Bias.RevisionState
  | Bias.StatementKind
  | Bias.InferenceEffect
  | At<Bias.SetEntry, "entry">
  | At<Bias.SetEntry, "uptake">
  | Bias.LensLevel
  | At<Bias.OverrideListed, "does">
  | At<Bias.OverrideListed, "outcome">
  | Bias.DebtStands
  | At<Bias.Settlement, "settled">
  | At<Bias.Observation, "bears">
  | At<Bias.PolicySentence, "reads">
  | At<Bias.PolicySentence, "kind">
  | At<Bias.StatementsProposed, "statements.kind">
>;

export const bias = vocabulary<Met>()({
  content_malformed: "The statement can't be read.",
  content_over: "The bias statement is too long.",
  statements_missing: "It holds no statement.",
  statement_id_refused: "A statement has no name, or one used twice.",
  kind_unknown: "A statement is of an unknown kind.",
  effect_refused: "A statement can't have that effect.",
  subject_malformed: "It isn't said clearly what a statement is about.",
  justification_missing: "A statement gives no reason.",
  statement_empty: "A statement says nothing.",
  override_refused: "It can't replace that statement of the team's.",
  lock_refused: "Only the team's bias statement can fix a statement for every project.",
  pattern_uncited: "A pattern is claimed and nothing is cited for it.",
  citation_unknown: "Something cited is not there, or you can't see it.",
  citation_not_in_use: "Something cited is being held back.",
  citation_outside: "A passage cited lies outside its document.",
  citation_unreadable: "Something cited can't be read just now.",
  citation_limited: "Something cited is limited to certain projects.",
  verdict_stated: "A statement says that somebody is guilty or wrong. A bias statement never does.",
  threshold_stated: "A statement sets a bar. Bars are set in the project.",
  bar_carried: "A bar is set here. Bars are set in the project.",
  measure_refused: "A pattern is measured by something that can't measure it.",
  limits_unstated: "It isn't said what the measure can't show.",
  subject_shared: "Another statement is about the same thing.",
  loosens: "This makes it easier to believe something, not harder.",
  override_idle: "It replaces a statement that is not in force, so it does nothing.",
  override_locked: "The team has fixed the statement it would replace.",
  subject_new: "Nothing in the record is about this yet.",
  draft: "Draft",
  proposed: "Proposed",
  adopted: "Adopted",
  retired: "Retired",
  superseded: "Replaced",
  scrutiny: "Asks more of a source",
  inference: "Allows or blocks a conclusion",
  pattern: "States a pattern",
  licenses: "Allows the conclusion",
  blocks: "Blocks the conclusion",
  revised: "Revised",
  taken_up: "Taken up from the assistant's proposal",
  moved: "Moved on",
  adoption_withdrawn: "No longer adopted",
  edited: "with changes by a member",
  own_words: "in a member's own words",
  team: "The team",
  project: "A project",
  nullifies: "Sets it aside",
  replaces: "Replaces it",
  applied: "Applied",
  idle: "Without effect",
  violation: "Not allowed",
  none: "Nothing to look at again",
  open: "To be looked at again",
  settled: "Settled",
  not_compared: "Not compared yet",
  undetermined: "Undetermined",
  unfinished: "Not finished yet, so not compared",
  lens_returned: "The bias statement is back as it was.",
  rerun: "The work was done again.",
  resolved: "A member settled it.",
  out: "Bears it out",
  against: "Speaks against it",
  statement: "A statement",
  bar: "A bar",
  left_over: "Neither",
});

export const biasPolicySentenceWhy = vocabulary<Codes<At<Bias.PolicySentence, "why">>>()({
  verdict: "because it says that somebody is guilty or wrong",
  pattern: "because it claims a pattern with nothing to show it",
  neither: "because it is neither a statement nor a bar",
});

export const biasAdoptionPins = vocabulary<Codes<At<Bias.Adoption, "pins">>>()({
  proposed: "A version still proposed",
  in_force: "The version in force",
});
