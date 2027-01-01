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
  content_over: "Something in the set is too long.",
  statements_missing: "It holds no statement.",
  statement_id_refused: "A statement has no name, or one used twice.",
  kind_unknown: "A statement is of an unknown kind.",
  effect_refused: "A statement can't have that effect.",
  subject_malformed: "A statement doesn't say who or what it is about.",
  justification_missing: "A statement gives no reason.",
  statement_empty: "A statement says nothing.",
  override_refused: "It can't replace that statement of the team's.",
  lock_refused: "Only a statement of a set made for the team can be locked.",
  pattern_uncited: "A pattern is claimed and nothing is cited for it.",
  citation_unknown: "Something cited is not there, or you can't see it.",
  citation_not_in_use: "Something cited is being held back.",
  citation_outside: "A passage cited lies outside its document.",
  citation_unreadable: "Something cited can't be read just now.",
  citation_limited: "Something cited is limited to certain projects.",
  verdict_stated: "A statement says that a source is false or never to be believed. Say how you read it.",
  words_accuse:
    "A statement calls somebody a liar, guilty or the like, or says whether somebody followed a rule. Say what the record shows instead. You can still declare that you ask more of what comes from them, or what you don't conclude from it.",
  threshold_stated: "A statement says how strong support must be. That is a bar, which a project sets itself.",
  bar_carried: "A bar is set here. Bars are set in the project.",
  measure_refused: "A pattern is measured by something that can't measure it.",
  limits_unstated: "The set doesn't say what it does not enforce.",
  subject_shared: "One of the team's statements is about the same subject.",
  loosens: "It allows what a statement of the team's blocks. Where the two meet, the block holds.",
  override_idle: "The team's statement it names is not in force, so it replaces nothing.",
  override_locked: "The team locked the statement it would replace, so that one stands.",
  subject_new: "The record doesn't hold yet what it is about.",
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
  lens_returned: "The lens is back as it was.",
  rerun: "The work was done again.",
  resolved: "A member settled it.",
  out: "Bears it out",
  against: "Speaks against it",
  statement: "A statement",
  bar: "A bar",
  left_over: "Neither",
});

export const biasPolicySentenceWhy = vocabulary<Codes<At<Bias.PolicySentence, "why">>>()({
  verdict: "because it says that a source is false",
  pattern: "because it claims a pattern with nothing to show it",
  neither: "because none of the words was found that Civicsmith looks for to tell how a source is read",
});

export const biasAdoptionPins = vocabulary<Codes<At<Bias.Adoption, "pins">>>()({
  proposed: "A version still proposed",
  in_force: "The version in force",
});
