// The words of `slice/determinations`'s codes.

import type * as Determinations from "@civicsmith/slice-determinations";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which field of what was given is at fault, and why an edition or a cure is
 *  not taken; and that what stands behind a figure is out of date. The contract has no type of any. */
type Told =
  | "affected"
  | "cause"
  | "currency"
  | "each"
  | "findings"
  | "from"
  | "how"
  | "least"
  | "most"
  | "norms"
  | "note"
  | "parts"
  | "question"
  | "questions"
  | "reason"
  | "requires"
  | "restsOn"
  | "rows"
  | "shownBy"
  | "stale"
  | "to"
  | "unanswered"
  | "why"
  | "withdrawn"
  | "newer_edition"
  | "not_compliant"
  | "another_office"
  | "not_after"
  | "order_untold";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Determinations.RestsOn, "from">
  | At<Determinations.RestsOnHeld, "from">
  | At<Determinations.FindingAsked, "from">
  | Determinations.NormOutcome
  | At<Determinations.NormShown, "outcome">
  | At<Determinations.RowAsked, "reading">
  | At<Determinations.Row, "reading">
  | Determinations.Unsettled
  | Determinations.Stirred
  | At<Determinations.Standing, "is">
  | At<Determinations.Written, "gone">
  | At<Determinations.AffectedAsked, "is">
  | At<Determinations.MeasureAsked, "in" | "unit">
  | At<Determinations.Measure, "in" | "unit">
  | At<Determinations.Extent, "state">
  | At<Determinations.Follows, "is">
  | At<Determinations.Follows, "answered">
  | Determinations.PutRight
  | Determinations.AllAddressed
>;

export const determinations = vocabulary<Met | Told>()({
  published: "On a finding of a published case",
  held: "On a finding of a case being prepared",
  accepted: "On another team's finding that your team accepted",

  compliant: "The rule was kept",
  noncompliant: "The rule was broken",
  unclear: "Unclear",
  undetermined: "Undetermined",

  aligns: "What was done meets what is required.",
  diverges: "What was done departs from what is required.",
  open: "It isn't settled yet how the two sit.",
  below_benchmark: "What was done falls short of a standard that doesn't bind the office.",

  live: "Stands",
  superseded: "A later determination took its place",
  check_void: "The check of a finding it rests on no longer holds.",
  check_unread: "The check of a finding it rests on can't be read right now.",
  source_moved: "The team that published a finding it rests on withdrew or replaced it since.",
  acceptance_ended: "The acceptance of another team's finding ended, or began anew.",
  acceptance_unread: "The acceptance of another team's finding can't be read right now.",
  edition_withdrawn: "A published edition it rests on was withdrawn or deleted.",
  norm_moved: "A rule it names was found not to apply to the act, or was changed more than once since.",
  finding_reopened: "A question it rests on was reopened, or something under it changed.",
  norm_reads_otherwise: "Whether a rule was in force that day, or binds the office, reads otherwise now.",
  event_moved: "The act was placed at another date, or who took part in it changed.",
  piece_moved: "A passage it cites is no longer in the newest copy of its document.",
  figure_moved: "A figure it rests on has changed.",
  flagged: "Something it cites has changed.",
  expunged: "Removed for good",
  source: "Withheld, since it would tell of a source",

  class: "A group of people",
  fund: "A fund",
  program: "A program",
  service: "A service",
  body: "A public body",
  person: "A person",
  money: "Money",
  time: "Time",
  hours: "Hours",
  days: "Days",
  "business days": "Business days",
  months: "Months",
  years: "Years",
  people: "People",
  benefits: "Benefits",
  services: "Services",
  count: "Something else that is counted",
  computed: "Worked out from the record",
  assessed: "Assessed by a member",

  established: "It came of the act, by the answer to this question.",
  unproven: "Nothing shows yet that it came of the act.",
  not_applicable: "Nothing was lost, so there is no cause to show.",
  withheld: "Withheld from you",
  project: "The project's own answer",
  team: "The team's answer",

  remedied: "Remedied",
  mitigated: "Made less",
  compensated: "Compensated",
  acknowledged: "Acknowledged",
  cannot_be_undone: "It can't be undone",
  addressed: "All of it was put right.",
  not_addressed: "Not all of it was put right.",
  none_recorded: "No harm is recorded, which doesn't say that there was none.",

  affected: "Whom it reached",
  cause: "The cause",
  currency: "The currency",
  each: "What is counted",
  findings: "The findings",
  from: "The first day",
  how: "How you came to it",
  least: "The least",
  most: "The most",
  norms: "The rules",
  note: "A note",
  parts: "The parts of the harm",
  question: "A question",
  questions: "The questions left open",
  reason: "The reason",
  requires: "What the rule requires",
  restsOn: "What the amount rests on",
  rows: "What is compared",
  shownBy: "What shows it",
  stale: "Something this was worked out from has changed since.",
  to: "The last day",
  unanswered: "What the record leaves unanswered",
  why: "Why",
  withdrawn: "The edition was withdrawn.",
  newer_edition: "The case has a newer edition.",
  not_compliant: "It doesn't find that the act kept the same rule.",
  another_office: "It is of an act of another office.",
  not_after: "Its act didn't come after the breach.",
  order_untold: "It can't be told that its act came after the breach.",
});

/** Whether another state of a figure is held, beside the one that a member named. */
export const determinationsOtherStates = vocabulary<Codes<At<Determinations.FigureRead, "from.otherStates">>>()({
  held: "Your team holds another state of this figure too.",
  withheld: "Another state of this figure is withheld from you.",
  none_said: "Nobody has said that another figure is a state of this one.",
});
