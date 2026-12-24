// The words of `slice/determinations`'s codes.

import type * as Determinations from "@civicsmith/slice-determinations";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Determinations.RestsOn, "from">
  | At<Determinations.FindingAsked, "from">
  | Determinations.NormOutcome
  | At<Determinations.Row, "reading">
  | At<Determinations.NormShown, "outcome">
  | Determinations.Unsettled
  | Determinations.Stirred
  | At<Determinations.Standing, "is">
  | At<Determinations.BreachStands, "is">
  | At<Determinations.Affected, "is">
  | At<Determinations.Measure, "in">
  | At<Determinations.Measure, "unit">
  | At<Determinations.Extent, "state">
  | At<Determinations.Follows, "is">
  | Determinations.PutRight
  | Determinations.AllAddressed
  | Determinations.NotACureWhy
>;

export const determinations = vocabulary<Met>()({
  published: "On a finding of a published case",
  held: "On a finding of a case being prepared",
  accepted: "On another team's finding that your team accepted",
  compliant: "The rule was kept",
  noncompliant: "The rule was not kept",
  unclear: "Unclear",
  undetermined: "Undetermined",
  aligns: "What was done fits what is required",
  diverges: "What was done differs from what is required",
  open: "The record doesn't show it",
  below_benchmark: "Below the benchmark",
  check_void: "because the case it rests on changed after its checks",
  check_unread: "because it can't be told whether the case's checks still hold",
  source_moved: "because the other team withdrew, deleted or replaced its edition",
  acceptance_ended: "because your team no longer accepts the finding",
  edition_withdrawn: "because the edition was withdrawn",
  edition_deleted: "because the edition was deleted",
  finding_reopened: "A question it leans on was reopened.",
  newer_edition: "The case has a newer edition.",
  norm_reads_otherwise: "Whether a rule was in force that day, or binds the office, reads differently now.",
  event_moved: "The act was given another date, or other people.",
  piece_moved: "A passage no longer stands as it did in the document.",
  figure_moved: "Something a figure was made from has changed.",
  flagged: "Something it cites was marked to be looked at again.",
  live: "It stands",
  superseded: "A later determination took its place",
  no_breach: "It finds no rule broken",
  class: "A group of people",
  fund: "A fund",
  program: "A program",
  service: "A service",
  body: "A body",
  person: "A person",
  money: "Money",
  time: "Time",
  people: "People",
  benefits: "Benefits",
  services: "Services",
  count: "Something else counted",
  hours: "hours",
  days: "days",
  "business days": "business days",
  months: "months",
  years: "years",
  computed: "Computed from the record",
  assessed: "Assessed by a member",
  established: "Shown to have come of the act",
  unproven: "Not shown to have come of the act",
  not_applicable: "Not applicable: there was no harm",
  remedied: "Remedied",
  mitigated: "Mitigated",
  compensated: "Compensated",
  acknowledged: "Acknowledged",
  cannot_be_undone: "Can't be undone",
  addressed: "All of it was put right",
  not_addressed: "Not all of it was put right",
  none_recorded: "No harm is recorded",
  not_compliant: "It doesn't find that the act kept that rule.",
  another_office: "The act was another office's.",
  not_later: "It can't be shown that the act came after the breach.",
});

/** Which bound of what one record holds was passed, or how an edition stands that nothing is begun on, as a refusal's
 *  items name them. */
export const determinationsRefused = vocabulary<
  Codes<Determinations.TooManyOf | Determinations.EditionNotStandingWhy>
>()({
  findings: "The findings",
  norms: "The rules",
  rows: "The rows",
  questions: "The questions",
  evidence: "What shows it",
  figures: "The figures",
  withdrawn: "It was withdrawn.",
  deleted: "It was deleted.",
  superseded: "A newer edition replaced it.",
});
