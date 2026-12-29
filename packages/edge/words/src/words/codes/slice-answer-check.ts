// The words of `slice/answer-check`'s codes.

import type * as AnswerCheck from "@civicsmith/slice-answer-check";
import { type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<AnswerCheck.SentenceWithheld | AnswerCheck.ContactGiven | AnswerCheck.SuggestedWhy>;

export const answerCheck = vocabulary<Met>()({
  quote_not_read: "because it quotes words that the assistant did not read there",
  figure_not_read: "because it states a figure that nothing it read gives",
  rule_not_read: "because it states a rule that neither the record nor a profile gave it",
  absence_not_looked: "because it says that something is missing, and no search shows that",
  cause_not_sourced: "because it states a cause that no source or concluded finding states",
  verdict_given: "because it gives a verdict, a likelihood or a rating, or says whether a rule was followed",
  significance_stated:
    "because it calls something significant, or speaks for a whole group of people or things with no recorded random draw",
  act_claimed: "because it says that something was done, which only Civicsmith itself tells you",
  address_apart: "because it holds a web address outside a quote",
  language_unlisted: "because Civicsmith can't check this language, so only what is quoted from a document is shown",
  rests_on_nothing: "because it rests on nothing that the assistant read",
  left_project: "because you have left the project that this was about",
  no_longer_seen: "because you may no longer see something that this rests on",
  contact_given: "because it holds what reads as a phone number or a street address",
  composed: "The assistant worked this address out, and found it nowhere.",
  in_confidence: "Only a confidential document shows this address, so whether to visit it is for you to decide.",
  varied_spent:
    "The assistant made this address from one it found, and has already tried as many of those as it may in one piece of work.",
});
