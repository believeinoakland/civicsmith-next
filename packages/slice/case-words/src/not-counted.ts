// Which of four sentences a case says of something laid that gave no reading, by the program's code of why. It is total: a
// new code doesn't compile until it has its sentence.

import type { NotReadCode } from "@civicsmith/found-rule-questions";
import type { NotCounted } from "../contract.ts";

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export const notCountedAs: Readonly<Record<NotReadCode, NotCounted>> = {
  nothing_laid: "says_nothing",
  says_nothing: "says_nothing",
  // One sentence for the three: which of them it is would tell of whoever handed the paper to the team.
  not_from_body: "not_from_body",
  handing_unsaid: "not_from_body",
  handing_unagreed: "not_from_body",
  day_missing: "days",
  day_unsettled: "days",
  other_day: "days",
  only_by_then: "days",
  record_incomplete: "days",
  no_copy: "unsettled",
  text_unchecked: "unsettled",
  read_in_part: "unsettled",
  sum_unanswered: "unsettled",
  // It may well hold words that would answer: it isn't the kind of document that the question goes by.
  not_that_document: "unsettled",
  kind_not_shown: "unsettled",
  says_several: "unsettled",
  says_both: "unsettled",
  words_unknown: "unsettled",
  unit_differs: "unsettled",
  figure_unsettled: "unsettled",
  held_unread: "unsettled",
  evidence_removed: "unsettled",
  same_day: "unsettled",
  against_unknown: "unsettled",
  act_undated: "unsettled",
  calendar_unsettled: "unsettled",
  better_wanted: "unsettled",
  last_untold: "unsettled",
  term_missing: "unsettled",
  named_unread: "unsettled",
  shown_both_ways: "unsettled",
  law_untold: "unsettled",
  judgment: "unsettled",
  left_open: "unsettled",
  rule_untold: "unsettled",
};
