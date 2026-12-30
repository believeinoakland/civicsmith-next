// The words of `substrate/like-cases`' codes: why an act is counted apart from a measure, why something can't be
// measured, and what each measure says, in the words that a member's terms may begin with.

import type * as LikeCases from "@civicsmith/substrate-like-cases";
import { type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers and refusals. */
type Met = Codes<LikeCases.ApartWhy | LikeCases.MeasureRefusedWhy>;

export const likeCases = vocabulary<Met>()({
  value_not_told: "A value that was asked for can't be told",
  not_covered: "The rule was not in force that day",
  source_ended: "The rule ended before the act was due, so nothing was owed any more",
  covered_not_told: "Whether the rule covered them can't be told",
  ending_not_told: "What was decided can't be told or compared",
  decision_reported: "Only somebody else's document tells what was decided",
  pending: "Not due yet",
  discharged: "An exception, or something else, ended the duty",
  undetermined: "How they stand can't be told",
  reason_not_looked_for: "Nobody has looked for the reason yet",
  reason_not_told: "Which reason was given can't be told",
  reason_reported: "Only somebody else's document tells the reason",
  reason_none_stated: "No reason is stated in the documents read",
  day_not_told: "Whether they came before that day can't be told",
  no_like: "No other act is like them",
  not_acts: "It is not a table of what an office did.",
  column_unknown: "Acts can't be sorted by this column of the table.",
  column_twice: "One column is named twice.",
  none_alike: "It isn't said what makes two cases alike.",
  ending_unknown: "No act of this table can end so.",
  none_ended: "It isn't said which endings to count.",
  all_ended: "Every ending is named, so all acts would be counted.",
  day_malformed: "That is not a day of the calendar.",
  waivers_of_duty: "Waivers are counted among uses of a power, and this table is of a duty.",
  tells_its_own: "This measure shows its own groups, and can't be shown by a column.",
  no_part_of_its_own: "Whether an act counts here depends on the others.",
  not_of_people: "This column says nothing of who people are.",
  two_of_people: "Two columns would together tell too much of the people concerned.",
});

/** What each measure is, as a definition that a member may take over into the terms. */
// canon:k1agqy — Every measure over uses of powers states its denominator, its population and its derivation
// canon:5bxtm2 — How often like cases ended alike is counted among the acts that have a like
export const likeCasesDefinition = vocabulary<Codes<LikeCases.MeasureKind>>()({
  outcome_share:
    "How many acts ended in the ways named, out of those whose ending can be told. A decision counts only where the office's own document tells it.",
  consistency:
    "How many acts ended in the commonest way of the cases like them, out of those that have at least one like them. A decision counts only where the office's own document tells it.",
  before_after:
    "How many acts ended in the ways named, out of those since the day whose ending can be told, and beside it the same of those before the day. A decision counts only where the office's own document tells it.",
  reasons_missing:
    "Of how many acts somebody read a document that states no reason, out of these and those of which the office's own document states one.",
  reasons_repeated:
    "How many acts have a reason that another act has word for word, out of those whose reason can be told by the office's own document.",
  waiver_share: "How many acts were waivers, out of all acts that the rule covered.",
});
