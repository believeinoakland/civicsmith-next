// The words of `slice/determinations`'s codes.

import type * as Determinations from "@civicsmith/slice-determinations";
import { type At, type Codes, vocabulary } from "../../bind.ts";
import { ACT_GONE, EVENT_WITHDRAWN } from "../twice-screens.ts";

/** What a refusal tells as a fact of its own: which field of what was given is at fault, and why an edition is
 *  not taken; and that what stands behind a figure is out of date. The contract has no type of any. */
type Told =
  | "cause"
  | "findings"
  | "norms"
  | "note"
  | "not_live"
  | "not_stated"
  | "withheld"
  | "not_publishable"
  | "question"
  | "questions"
  | "reason"
  | "requires"
  | "rows"
  | "shownBy"
  | "stale"
  | "unanswered"
  | "why"
  | "withdrawn"
  | "newer_edition";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Determinations.RestsOn, "from">
  | At<Determinations.RestsOnHeld, "from">
  | At<Determinations.FindingAsked, "from">
  | Determinations.NormOutcome
  | At<Determinations.NormShown, "outcome">
  | At<Determinations.RowCompared, "reading">
  | "below_benchmark"
  | Determinations.Unsettled
  | Determinations.Stirred
  | At<Determinations.Standing, "is">
  | At<Determinations.Written, "gone">
>;

export const determinations = vocabulary<Met | Told>()({
  published: "On a finding of a published case",
  held: "On a finding of a case being prepared",
  accepted: "On another team's finding that your team accepted",

  compliant: "The rule was followed",
  noncompliant: "The rule was not followed",
  unclear: "Undetermined",
  undetermined: "Undetermined",

  aligns: "What was done meets what is required.",
  diverges: "What was done departs from what is required.",
  open: "It isn't settled yet how the two sit.",
  below_benchmark:
    "What was done differs from a rule that the office is recorded as outside of, or that a member declared a benchmark for it.",

  live: "Stands",
  superseded: "A later determination took its place",
  check_void: "The check of a finding it rests on no longer holds.",
  check_unread: "The check of a finding it rests on can't be read right now.",
  source_moved: "The team that published a finding it rests on withdrew or replaced it since.",
  acceptance_ended: "The acceptance of another team's finding ended, or began anew.",
  acceptance_unread: "The acceptance of another team's finding can't be read right now.",
  edition_withdrawn: "Every published edition that states the finding it rests on was withdrawn.",
  newer_edition_same:
    "The case has a newer edition, which states the finding as before. The outcome moves there once a member looks again.",
  newer_edition_otherwise:
    "The case has a newer edition, which states the finding otherwise. The outcome goes by that one once a member looks again.",
  newer_edition_without:
    "The case has a newer edition, which leaves the finding out. The outcome stays with an edition that states it.",
  finding_reopened: "A question it rests on was reopened, or something under it changed.",
  norm_reads_otherwise: "Something about whether a rule it names applies changed.",
  event_moved:
    "The act was placed at another date, or who took part in it was corrected, or something recorded of it, or of an event linked to it, was withdrawn as a mistake or brought back.",
  piece_moved: "A passage it cites is no longer in the newest copy of its document.",
  figure_moved: "A figure it rests on has changed.",
  flagged: "Something it cites has changed.",
  outcome_moved: "What the evidence shows of a rule changed.",
  list_corrected: "A release corrected the list of questions of a rule.",
  held_unread: "Your team holds a document on this act that nobody has looked at for a question.",
  expunged: "Removed for good",
  source: "Withheld, since it would tell of a source",

  cause: "The cause",
  findings: "The findings",
  norms: "The rules",
  note: "A note",
  question: "A question",
  questions: "The questions left open",
  reason: "The reason",
  requires: "What the rule requires",
  rows: "What is compared",
  shownBy: "What shows it",
  stale: "Something this was worked out from has changed since.",
  unanswered: "What the record leaves unanswered",
  why: "Why",
  withdrawn: "The edition was withdrawn.",
  newer_edition: "The case has a newer edition.",

  not_live: "The determination doesn't stand now.",
  not_stated: "Civicsmith states no outcome of this rule.",
  withheld: "Something it rests on is withheld from you.",
  not_publishable: "It rests on something that can't be published here.",
});

/** Whether another state of a figure is held, beside the one that a member named. */
export const determinationsOtherStates = vocabulary<Codes<At<Determinations.FigureRead, "from.otherStates">>>()({
  held: "Your team holds another state of this figure too.",
  withheld: "Another state of this figure is withheld from you.",
  none_said: "Nobody has said that another figure is a state of this one.",
});

/** Why what cured a breach shows it no more. */
export const determinationsCureBecause = vocabulary<Codes<At<Determinations.CureShown, "because">>>()({
  breach_reads_otherwise: "It isn't stated now that the rule wasn't followed by this act.",
  act_reads_otherwise:
    "It isn't stated now that the later act followed the rule on every part of it that wasn't followed here.",
  document_gone: "The passage that shows the act undone can't be read now.",
  not_the_office:
    "Nothing recorded shows now that the document is the office's own, by words of it that name the office or whoever held it then.",
  order_untold: "The dates don't show any more that this came after the act.",
  event_withdrawn: EVENT_WITHDRAWN,
  act_gone: ACT_GONE,
});
