// The words of `slice/answer-check`'s codes.

import type * as AnswerCheck from "@civicsmith/slice-answer-check";
import { type At, type Codes, vocabulary } from "../../bind.ts";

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

/** How far the papers' own sentences answer, by the pages that were read and never by the whole record. */
export const answerCheckAnswerSearchedAnswers = vocabulary<Codes<At<AnswerCheck.AnswerSearched, "answers">>>()({
  all: "The AI found a sentence for each part. It may have missed one.",
  some: "The AI found no whole answer to a part of what you asked, by the pages that were read.",
  none: "The AI found no sentence that answers this in the pages that were read.",
});
/** By what another sentence is proved to give another thing. That the two are of one thing is only the AI's word, so it isn't said. */
export const answerCheckAnswerSearchedDifferBy = vocabulary<Codes<At<AnswerCheck.AnswerSearched, "differBy">>>()({
  amount: "Sentence {number} gives another amount.",
  day: "Sentence {number} gives another day.",
});
/** What such a sentence is, where it may be taken for more. */
export const answerCheckAnswerSearchedNotesWhy = vocabulary<Codes<At<AnswerCheck.AnswerSearched, "notes.why">>>()({
  asks: "This is a question in the paper.",
  table_row: "This is a row of a table. Look at it on its page.",
  around: "What stands around this in the paper may change what it says. Read it there.",
  // Behind it stands what comes next.
  with_next: "What comes next in the paper may change what this says:",
  next_shown: "What comes next in the paper may change what this says. It stands here too, as sentence {number}.",
});
/** What else stands under the number of a contract or case that an answer stands under. It never says that a price rose, that two
 *  days clash, or that one of them is wrong. */
export const answerCheckAnswerSearchedAlsoOf = vocabulary<Codes<At<AnswerCheck.AnswerSearched, "also.of">>>()({
  amount: "In the pages read, {number} also stands beside other amounts. They may be for something else.",
  day: "In the pages read, {number} also stands beside other days. They may be of something else.",
});
