// The words of `slice/breach-effects`'s codes.

import type * as BreachEffects from "@civicsmith/slice-breach-effects";
import type * as Determinations from "@civicsmith/slice-determinations";
import { type At, type Codes, vocabulary } from "../../bind.ts";
import { ACT_GONE, EVENT_WITHDRAWN } from "../twice-screens.ts";

/** What a refusal tells as a fact of its own: which field of what was given is at fault, and why a cure is not taken; and
 *  that what stands behind a figure is out of date. The contract has no type of any. */
type Told =
  | "affected"
  | "currency"
  | "each"
  | "from"
  | "how"
  | "least"
  | "most"
  | "parts"
  | "reason"
  | "restsOn"
  | "shownBy"
  | "stale"
  | "to"
  | "why"
  | "not_compliant"
  | "another_office"
  | "not_after"
  | "order_untold"
  | "not_the_office"
  | "passage_unread";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<BreachEffects.AffectedAsked, "is">
  | At<BreachEffects.MeasureAsked, "in" | "unit">
  | At<BreachEffects.Measure, "in" | "unit">
  | At<BreachEffects.Extent, "state">
  | At<BreachEffects.Follows, "is">
  | At<BreachEffects.Follows, "answered">
  | BreachEffects.PutRight
  | BreachEffects.AllAddressed
  | BreachEffects.ConsequenceShown["stirred"][number]
  | At<Determinations.Written, "gone">
>;

export const breachEffects = vocabulary<Met | Told>()({
  undetermined: "Undetermined",

  finding_reopened: "A question it rests on was reopened, or something under it changed.",
  piece_moved: "A passage it cites is no longer in the newest copy of its document.",
  figure_moved: "A figure it rests on has changed.",
  flagged: "Something it cites has changed.",
  event_withdrawn: EVENT_WITHDRAWN,
  act_gone: ACT_GONE,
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
  currency: "The currency",
  each: "What is counted",
  from: "The first day",
  how: "How you came to it",
  least: "The least",
  most: "The most",
  parts: "The parts of the harm",
  reason: "The reason",
  restsOn: "What the amount rests on",
  shownBy: "What shows it",
  stale: "Something this was worked out from has changed since.",
  to: "The last day",
  why: "Why",
  not_compliant:
    "The evidence doesn't show that the later act followed the same rule on every part of it that wasn't followed here.",
  another_office: "It is of an act of another office.",
  not_after: "It didn't come after this act.",
  order_untold: "It can't be told that it came after this act.",
  not_the_office:
    "Nothing recorded shows that the document is the office's own. Record with its event that the office wrote, sent or signed it, by words of the document that name the office or whoever held it then.",
  passage_unread: "The passage can't be read in this document as it stands now.",
});
