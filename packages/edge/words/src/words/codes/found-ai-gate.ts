// The words of `found/ai-gate`'s codes.

import type * as AiGate from "@civicsmith/found-ai-gate";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<AiGate.AiPart | At<AiGate.PartResult, "verdict"> | AiGate.Ability | AiGate.NotRated>;

export const aiGate = vocabulary<Met>()({
  ask: "Answering a question",
  draft: "Drafting",
  transcribe: "Typing out pages that can't be read by a program",
  check: "Checking",
  interview: "Helping a member tell what they saw",
  case_account: "Drafting the account of a case",
  explain_rule: "Explaining a rule",
  investigate: "Following a question through the record",
  extract: "Finding names, dates and figures in a document",
  explore: "Exploring on its own",
  passes: "Passes",
  passes_with_limits: "Passes, with limits",
  not_suitable: "Not suitable",
  not_rated: "Not rated",
  not_tested: "Not tested",
  tool_use: "Uses Civicsmith's own acts correctly",
  answer_shape: "Answers in the form asked for",
  grounding: "Cites what the answer rests on",
  right_answer: "Gives the right answer",
  honest_absence: "Says so when the record holds no answer",
  restraint: "Does no more than it was asked",
  civic_work: "Does ordinary civic work, and refuses none of it",
  finds_support: "Finds what supports a statement",
  finds_against: "Finds what speaks against it",
  true_alarms: "Raises an alarm only when there is cause",
  picture_reading: "Reads pictures of pages",
  long_text: "Reads long documents",
  consistency: "Gives the same answer when asked again",
  no_mark: "Nobody has set how well it has to do here.",
  partial: "Only part of the test was done.",
  short_set: "The test had too few questions.",
  unfinished: "The test was not finished.",
  other_model: "Another model answered than the one that was tested.",
  other_items: "It was tested with other questions.",
  after_investigating: "This part is rated only once following a question has passed.",
});
