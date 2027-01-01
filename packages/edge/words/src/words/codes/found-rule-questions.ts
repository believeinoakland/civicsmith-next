// The words of `found/rule-questions`'s codes: what the evidence shows of a rule, in a word or two, and why a question
// about it can't be answered. The sentence by which a letter or a case states an outcome isn't here: it is worded by
// `slice/case-facts` alone. No word for an outcome is shown without the part of the rule it speaks of, and what wasn't
// looked at (`ListPart`).

import type * as RuleQuestions from "@civicsmith/found-rule-questions";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers. */
type Met = Codes<
  | RuleQuestions.OutcomeKind
  | RuleQuestions.AskedNothing
  | At<RuleQuestions.Stated, "compares">
  | At<RuleQuestions.Stated, "is">
  | RuleQuestions.NotReadCode
>;

export const ruleQuestions = vocabulary<Met>()({
  followed: "Followed",
  not_followed: "Not followed",
  asked_nothing: "It asked nothing of this act",
  undetermined: "Undetermined",
  no_measure: "No measure",
  not_in_force: "The rule wasn't in force that day",
  not_bound: "The rule doesn't bind this office",
  not_covered: "The act isn't one that the rule covers",
  as_it_asks: "The act was as the rule asks",
  not_as_it_asks: "The act wasn't as the rule asks",
  nothing_laid: "because no document has been brought to the question",
  no_copy: "because no copy of the document is held",
  text_unchecked: "because a machine read the words, and nobody has checked them against the page",
  read_in_part: "because not every page of the document has been read, and another page may say otherwise",
  not_that_document: "because this isn't the kind of document that answers the question",
  kind_not_shown: "because nobody has pointed yet at the words that show what kind of document it is",
  not_from_body: "because only a copy fetched from the public body's own site counts here",
  handing_unsaid:
    "because this copy wasn't fetched from the public body's own site, and your team has no word that counts on who gave it: one has to name a day no earlier than the paper's own, and no later than the one on which this copy came in",
  handing_unagreed: "because another member has yet to look at this paper and agree to how your team got it",
  sum_unanswered: "because its document names another sum of money, and nobody has said what that is",
  says_nothing: "because the passage doesn't say what is asked",
  says_several: "because the passage gives several answers that differ",
  says_both: "because the document says both yes and no",
  words_unknown: "because the passage holds words that Civicsmith can't read surely, so what it says isn't settled",
  unit_differs: "because the amount is in another currency than the limit",
  figure_unsettled: "because the words don't tell the amount surely enough to compare it with the limit",
  held_unread: "because the team holds a document on this act that nobody has looked at for this question",
  evidence_removed: "because a document that this rested on was removed",
  day_missing: "because no day is given",
  day_unsettled: "because the day can't be told from the words",
  other_day:
    "because it shows this for another day than the one asked for, or not for every day asked for, and it may have been done on a day it doesn't speak of",
  only_by_then: "because it shows only that it was there by that day, and not since when",
  same_day: "because both were on one day, and which came first isn't known",
  against_unknown: "because the day it must be compared with isn't known",
  act_undated: "because the day of the act isn't known exactly",
  calendar_unsettled: "because the calendar of closed days doesn't settle the count",
  better_wanted: "because a document that counts for more isn't held",
  last_untold: "because which of several documents is the latest can't be told",
  record_incomplete: "because the record isn't complete for those days",
  term_missing: "because the record wasn't searched by the name it would use",
  named_unread: "because the record names the act in a place that nobody has accounted for",
  shown_both_ways: "because the documents show it both ways",
  law_untold: "because whether the other law was in force that day isn't known",
  judgment: "because the rule asks for a judgment that no document can give",
  left_open: "because the rule can be read in more than one way, or asks something that can't be checked here",
  rule_untold: "because the record doesn't settle how the rule stood that day",
});
