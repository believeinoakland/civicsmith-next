// The words of `slice/norm-answers`'s codes: what was laid before a rule's questions, what was left out and why, and why
// Civicsmith states no outcome. The outcomes themselves, and why a question isn't answered, are `found/rule-questions`'.

import type * as NormAnswers from "@civicsmith/slice-norm-answers";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which field of what was given is at fault, or who read the words it gives. The
 *  contract has no type of it. */
type Told = "machine" | "ask" | "lays" | "by" | "shownBy" | "what" | "is" | "sums" | "from" | "on";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | NormAnswers.NotStated
  | NormAnswers.LeftOutWhy
  | NormAnswers.FoundThere
  | At<NormAnswers.LaidShown, "is" | "lays">
  | At<NormAnswers.OutcomeHad, "moved">
  | At<NormAnswers.AnswerWritten, "gone">
>;

export const normAnswers = vocabulary<Met | Told>()({
  no_list: "No list of questions is published for this rule yet, so its words stand beside the facts",
  other_wording: "The rule's words held here aren't those that its list of questions is for",
  other_body: "The list for these words is for another place, or the record doesn't say that this office belongs to it",
  other_citation: "The citation held here isn't the one that the list of questions is for",
  words_unread: "The rule's own words aren't held here, or can't be read now",
  overridden: "Another rule overrode this one that day, and the list of questions doesn't name it",
  withheld: "Something it rests on is withheld from you",

  another_act: "It is about another act",
  other_kind: "It isn't the kind of document that the question asks for",
  says_nothing: "It says nothing of what is asked",

  holds_words_of_kind: "The document holds the words that show it is of that kind",
  every_paper_is_of_its_kind: "Every paper of the search holds the words of its kind",
  says_what_is_asked: "What is asked stands in the document",
  search_found_it: "A paper of the search names what was looked for",
  shows_the_act: "The document is one of those that show the act",

  machine: "a machine, and nobody has checked it against the page",

  stands: "It counts",
  not_now: "It doesn't count now: its document is held out of use, or can't be used in this project",
  gave_way: "Something laid later took its place",
  removed: "Removed for good",
  passage: "A passage",
  look: "A search of a record",
  keeper: "What the keeper of the record wrote",

  answer: "What the documents say changed",
  norm: "The rule, whom it binds, or the day of the act changed",
  list: "The list of questions changed",

  expunged: "Removed for good",
  source: "Withheld, since it would tell of a source",

  ask: "The question",
  lays: "What you bring to the question",
  by: "The questions asked",
  shownBy: "What shows it",
  what: "What was left out",
  is: "What the sum is",
  sums: "The sums of money",
  from: "From whom",
  on: "The day",
});
