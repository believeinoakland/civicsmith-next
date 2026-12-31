// The words of `found/civil-time`'s codes.

import type * as CivilTime from "@civicsmith/found-civil-time";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | CivilTime.Precision
  | CivilTime.Weekday
  | At<CivilTime.DueAnswer, "basisKind">
  | At<CivilTime.Refusal, "refused">
  | At<CivilTime.RuleTrace, "receipt.rule">
  | At<CivilTime.Skipped, "why">
  | CivilTime.NoteCode
  | At<CivilTime.CalendarRead, "status">
  | At<CivilTime.CalendarEntryRead, "status">
  | At<CivilTime.CalendarEntryRead, "governs">
  | CivilTime.FactStatus
  | CivilTime.ReasonCode
  | At<CivilTime.RuleHead, "direction">
  | At<CivilTime.RuleHead, "zoneFrom">
  | At<CivilTime.Observed, "label">
  | CivilTime.EdtfFeature
  | At<CivilTime.StatedTrace, "basisKind">
  | At<CivilTime.DependencyTrace, "basisKind">
  | CivilTime.BasisKind
  | CivilTime.StatedBy
  | At<CivilTime.Validity, "valid.precision">
  | At<CivilTime.Lead, "count">
  | At<CivilTime.OwnDays, "count">
  | At<CivilTime.Instance, "precision">
>;

export const civilTime = vocabulary<Met>()({
  sun: "Sunday",
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  rule: "Set by a rule",
  commitment: "Set by a commitment",
  window: "Set by a period of time",
  dependency: "Set by something that has to come first",
  law: "A law or an order says when this is due.",
  report: "A report recommends when this is due. It is no deadline the law sets.",
  contract: "A contract says when this is due. It is no deadline the law sets.",
  body: "The body itself said when this is due. It is no deadline the law sets.",
  team: "Your team set this day itself. It is no deadline the law sets.",
  date_invalid: "the date can't be read",
  zone_invalid: "the time zone is unknown",
  edtf_unsupported: "the date is written in a form Civicsmith can't count with",
  calendar: "calendar days",
  business: "business days",
  confirmed: "Confirmed",
  unconfirmed: "Not confirmed yet",
  corrected: "Corrected",
  disputed: "Disputed",
  absent: "Not held",
  day: "to the day",
  minute: "to the minute",
  second: "to the second",
  edtf: "as the source writes it",
  next_business_day: "Counted from the next business day",
  weekend: "a weekend",
  closure: "a day the office is closed",
  tolled: "a day on which the time stands still",
  anchor_spans_days: "What it is counted from may lie on several days.",
  close_of_business_no_opening: "The office is closed that day, so it is due on the day.",
  close_of_business_no_hours: "The office's hours are not known, so it is due on the day.",
  close_of_business_withheld:
    "The places your team works in disagree on when this office closes, so it is due on the day.",
  close_of_business_at: "It is due when the office closes, at {time}.",
  month_day_missing: "That month has no day {day}, so both readings are kept.",
  tolled_days_added: "Days on which the time stood still were added: {count}",
  anchor_twice: "The clocks went back, so the time it is counted from came twice. Both are kept.",
  extension_start_open: "The rule does not say from which day the extra days are counted, so both readings are kept.",
  last_day_closed:
    "The last day, {from}, is one on which the office is closed. It isn't known whether the text lets it move to the next open day, {to}, so both are kept.",
  last_day_unknown:
    "The last day is {from}. The office's closed days aren't known, nor whether the text lets a closed last day move. If the office is closed then and the day moves, it is due on the next open day, {to} or later.",
  rule_amended_open:
    "The rule changed while the time was running, and it is not settled which text governs. Both readings are kept.",
  receipt_rule_open:
    "Some offices may count what comes to them on {from} as received later, on {to}. It isn't known whether this one does. Both readings are kept.",
  receipt_rule_own:
    "The office counts what comes to it on {from} as received later, on {to}. That is its own rule, and the law doesn't say so. Both readings are kept.",
  business_days_open:
    "The law counts business days and doesn't say whose, so holidays that may count as business days leave it open: from {from} to {to}.",
  office_closures_open:
    "A last day on which the office is closed moves to its next open day, and this office's closed days aren't known. It may be due from {from} to {to}, or later if the office is closed for longer.",
  office_lines_open:
    "It isn't known for certain which body, if any, this office was part of then, so it isn't known whose closed days count. Counted each way, it may be due from {from} to {to}. A document that says until when it was part of that body can settle it, once that is recorded.",
  office_lines_unknown:
    "It isn't known for certain which body, if any, this office was part of then. It may be one whose closed days aren't known, so no day is known by which it was surely due. A document that says until when it was part of that body can settle it, once that is recorded.",
  start_may_be_later:
    "The law lets the time start later than the day of receipt, by {to} at the latest, if {when}. Both readings are kept.",
  calendar_unconfirmed: "It was counted by a calendar for {year} that nobody has confirmed yet.",
  calendar_corrected: "It was counted by the calendar for {year} as your team corrected it.",
  correction_governs: "It was counted by your team's correction of the calendar for {year}.",
  wall_time_shifted: "The clocks went forward on {day}, so the next time after the gap was taken.",
  excluded: "{day} is left out.",
  stopped_at_instances: "The list stops after {instances}.",
  stopped_at_months: "The list stops after {months} months.",
  read: "Read",
  none_read: "No calendar was needed.",
  not_read: "Not read",
  correction: "Your team's correction",
  start_open: "because {value} has no beginning",
  start_unknown: "because it isn't known when {value} begins",
  end_open: "because {value} has no end",
  end_unknown: "because it isn't known when {value} ends",
  same_value: "because both are {value}, and nothing more exact is known",
  overlap: "because {value} and {value_2} overlap",
  start_unstated: "because it isn't said when it began",
  end_unstated: "because it isn't said when it ended",
  zone_unstated: "because it isn't said in which time zone",
  overlaps_start: "because {value} lies around the time when it began",
  overlaps_end: "because {value} lies around the time when it ended",
  event_unresolved: "because it isn't known when an event it depends on took place",
  wall_time_skipped: "because the clocks went forward and {value} never came",
  wall_time_twice: "because the clocks went back and {value} came twice",
  window_open_end: "because the time looked at has no end",
  date_open_end: "because the date has no end",
  spans_two_fiscal_years: "because {value} lies in two fiscal years",
  spans_periods: "because {value} may lie in more than one of these periods",
  period_imprecise: "because it isn't known exactly when {value} begins and ends",
  fiscal_year_form: "because it isn't said when this body's fiscal year begins or how it is named",
  weekend_withheld: "because the places your team works in disagree on which days are the weekend",
  weekend_absent: "because it isn't known which days are the weekend",
  weekend_counting_withheld: "because the places your team works in disagree on which days are the weekend",
  weekend_counting_absent: "because it isn't known which days are the weekend",
  week_start_withheld: "because the places your team works in disagree on which day a week begins",
  week_start_absent: "because it isn't known on which day a week begins there",
  computation_withheld: "because the places your team works in disagree on how the days are counted",
  computation_absent: "because it isn't known how the days are counted",
  fiscal_year_withheld: "because the places your team works in disagree on this body's fiscal year",
  fiscal_year_absent: "because this body's fiscal year isn't known",
  closure_list_withheld: "because the places your team works in disagree on which days count as closed",
  closure_list_absent: "because the list of closed days isn't known",
  list_year_withheld: "because the places your team works in disagree on the closed days of {year}",
  office_year_withheld: "because the places your team works in disagree on the office's closed days of {year}",
  uncovered_list: "because the closed days of {year} aren't known",
  uncovered_list_office: "because the closed days of {year} aren't known for this office",
  uncovered_office: "because the office's closed days of {year} aren't known",
  uncovered_office_office: "because the closed days of {year} aren't known for this office",
  list_disputed: "because a member disputes the closed days of {year}",
  office_disputed: "because a member disputes the office's closed days of {year}",
  list_cannot_read: "because the closed days of {year} can't be read just now",
  office_cannot_read: "because the office's closed days of {year} can't be read just now",
  list_cannot_read_why: "because the closed days of {year} can't be read just now",
  office_cannot_read_why: "because the office's closed days of {year} can't be read just now",
  rule_units: "because the rule counts in something else than hours, days, months or years",
  rule_amount: "because the rule does not say how many days",
  rule_direction: "because the rule does not say whether to count forward or back",
  rule_count_unstated: "because the rule does not say whether to count every day or business days",
  rule_count: "because the rule does not say whether to count every day or business days",
  rule_count_with_units: "because the rule counts business days and other units at once",
  rule_roll: "because the rule does not say what happens when the last day is a closed one",
  rule_closures: "because the rule does not say which closed days count",
  rule_due_at: "because the rule does not say at what time of day it is due",
  rule_applies_on: "because the rule does not say on which weekdays it applies",
  rule_extension_days: "because the rule does not say how many days it is extended by",
  rule_extension_count: "because the rule does not say how the extra days are counted",
  rule_start_delay: "because it isn't clear how much later the rule lets the time start",
  rule_amended: "because the rule's later text does not say from when it holds",
  receipt_withheld: "because the places your team works in disagree on when this office counts something as received",
  practice_unstated: "because it isn't known what this office usually does",
  practice_withheld: "because the places your team works in disagree on what this office usually does",
  rule_receipt: "because it isn't known from when this office counts something as received",
  rule_computation: "because the days are counted there in a way Civicsmith can't work out",
  unmeasured: "because nobody has measured how long this usually takes",
  anchor_open_end: "because what it is counted from, {value}, has no end",
  anchor_postponed: "because the event it is counted from was put off",
  office_bodies_alike:
    "because this office is part of several bodies, and it isn't settled whose closed days count: {offices}",
  office_lines_unread:
    "because Civicsmith couldn't read of which bodies this office is part, and so whose closed days count",
  anchor_hours_precision: "because the rule counts hours and no time of day is known",
  not_applicable_day: "because the rule holds only for other days of the week",
  not_applicable_span: "because the rule holds only for some days of the week, and the day isn't certain",
  due_open_end: "because its due date, {value}, has no end",
  possibly_overdue_day: "because it is due on {value} or {value_2}, and {day} lies between",
  possibly_overdue_instant: "because it is due at {value} or {value_2}",
  span_open_end: "because {value} has no end",
  span_needs_jurisdiction: "because it isn't known by whose calendar the business days are counted",
  forward: "forward",
  backward: "back",
  jurisdiction: "the time zone of the place",
  anchor: "the time zone of what it is counted from",
  observed_practice: "What the office usually does, not what a rule says",
  set: "a set of dates",
  exponential_year: "a year written with an exponent",
  significant_digits: "a year known only in part",
  component_qualifier: "a mark of doubt on one part of the date",
  sub_year_grouping: "a part of a year, such as a season",
  unspecified_digits: "digits left open",
  instant: "to the instant",
  rrule_unsupported: "it repeats in a way Civicsmith can't count",
  range_inverted: "it ends before it begins",
  bound_both: "one end is given twice",
});

/** What a period is a period of. A vocabulary of its own, since `day` there is how exactly a date is known. */
export const civilTimePeriodUnit = vocabulary<Codes<CivilTime.CivilPeriodUnit>>()({
  day: "Day",
  week: "Week",
  month: "Month",
  quarter: "Quarter",
  year: "Year",
  fiscal_year: "Fiscal year",
  named: "From one day to another",
});
