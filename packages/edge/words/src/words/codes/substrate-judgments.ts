// The words of `substrate/judgments`'s codes.

import type * as Judgments from "@civicsmith/substrate-judgments";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which text or which decision it is about, and what is wrong with the part
 *  named. The contract has no type of them. */
type Told =
  | "cited_text"
  | "description"
  | "earlier_decision"
  | "later_decision"
  | "link_source"
  | "number"
  | "path_given"
  | "path_missing"
  | "reason";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | At<Judgments.StandingReason, "state">
  | At<Judgments.StandingReason, "why">
  | Judgments.JudgmentForm
  | Judgments.LinkKind
  | Judgments.JudgmentsDetailCode
>;

export const judgments = vocabulary<Met>()({
  not_standing: "No longer stands",
  standing: "Stands",
  undetermined: "Undetermined",
  ended: "because it has ended",
  stayed: "because it is put on hold",
  modified: "because a later decision changed it",
  affirmed: "because a later decision upheld it",
  history_unread: "because not all later decisions could be read",
  modified_in_part: "because a later decision changed a part of it, or may have",
  start_unstated: "because it isn't said when it took effect",
  stay_end_unstated: "because it isn't said when the hold on it ends",
  rehearing_pending: "because a new hearing was asked for",
  decision: "Decision",
  order: "Order",
  ruling: "Ruling",
  interprets: "Says what it means",
  applies: "Applies it",
  holds_invalid: "Finds it invalid",
  requires: "Requires it to be followed",
  detail_malformed: "What is said about the decision is incomplete.",
  form_unknown: "It isn't said whether this is a decision, an order or a ruling.",
  proceeding_unstated: "An agency's decision has to name the proceeding it was made in.",
  proceeding_unknown: "The proceeding named has not been entered yet.",
  issuer_not_forum: "The one who issued this is not the court or board of the proceeding named.",
  passage_not_in_text: "A passage named is not in the text of the decision.",
  reporter_malformed: "A citation to a printed reporter can't be read, or is given twice.",
  approves_refused: "Only an order can approve an agreement, and the agreement has to be a contract.",
  until_malformed: "When the hold ends can't be read, or was given for something that is no hold.",
  requires_not_order: "Only an order can require something.",
  force_not_judgments: "A decision's words require, recommend or allow, and nothing else.",
  detail_not_taken: "Nothing more can be said here.",
  cited_text: "The text to check for citations",
  description: "A neutral label",
  earlier_decision: "The earlier decision",
  later_decision: "The later decision",
  link_source: "What the link starts from",
  number: "Its number, as the court writes it",
  reason: "Your reason",
  path_given: "a part of the earlier decision is named, and only a change to a decision names one",
  path_missing: "the part of the earlier decision that was changed is not named",
});

export const judgmentsTreatment = vocabulary<Codes<Judgments.Treatment>>()({
  modified: "Changed",
  set_aside: "Set aside",
  stayed: "Put on hold",
  affirmed: "Upheld",
  reversed: "Reversed",
  vacated: "Set aside as if never made",
  depublished: "May no longer be cited",
  overruled: "Overruled",
  rehearing_granted: "To be heard again",
  annulled: "Annulled",
});
