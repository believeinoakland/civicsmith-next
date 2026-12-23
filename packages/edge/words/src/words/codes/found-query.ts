// The words of `found/query`'s codes.

import type * as Query from "@civicsmith/found-query";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Query.FieldHolds
  | At<Query.QueryWarning, "code">
  | Query.QueryFault
  | Query.QueryFieldFault
  | At<Query.QuerySort, "by">
>;

export const query = vocabulary<Met>()({
  text: "Text",
  date: "Date",
  number: "Number",
  grade: "Grade",
  id: "Reference",
  closed: "One of a list",
  near_distance_bounded: "The distance between the words was shortened to the most that can be searched.",
  value_unlisted: "That value is not on the list, so nothing can be found by it.",
  part_unknown: "That part of a document is not known here.",
  word_ambiguous: "That word can mean two things here.",
  word_missing: "A word is missing.",
  operator_unused: "AND, OR or NOT stands where it joins nothing.",
  parenthesis_unclosed: "A parenthesis is not closed.",
  parenthesis_unopened: "A parenthesis closes that was never opened.",
  nesting_deep: "There are too many parentheses inside each other.",
  near_unclosed: "The words to be found near each other are not closed off.",
  near_too_few: "Finding words near each other takes at least two.",
  near_distance_malformed: "The distance between the words is not a number.",
  field_unknown: "There is no field of that name.",
  has_unknown: 'Nothing can be looked for by "has" with that word.',
  sort_unknown: "The results can't be put in order by that.",
  sort_unsortable: "That field can't be used to put results in order.",
  sort_direction_unread: "The order must be up or down.",
  value_missing: "The field has no value to look for.",
  value_unreadable: "That value does not fit the field.",
  comparison_unsupported: "That field can't be compared as larger or smaller.",
  range_inverted: "The range ends before it begins.",
  relevance: "Best match first",
  field: "By a field",
});
