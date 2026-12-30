// The contract of `found/civil-time`: local days, date-times with their precision and zone, bands, three-valued
// comparison, time rules counted on a jurisdiction's calendar, due dates with their basis kind, bounded recurrences,
// periods of whole days, fiscal periods and validity. Every local fact comes from the jurisdiction it is given; "now" is always the caller's.

import type { Conflict, JsonValue, View } from "@civicsmith/found-jurisdictions";
import { parseEdtf as parseEdtfImpl } from "./src/edtf.ts";
import {
  civilPeriod as civilPeriodImpl,
  comparePeriods as comparePeriodsImpl,
  namedPeriod as namedPeriodImpl,
} from "./src/periods.ts";
import { expandRecurrence as expandRecurrenceImpl, fiscalPeriod as fiscalPeriodImpl } from "./src/recurrence.ts";
import {
  due as dueImpl,
  evaluateRule as evaluateRuleImpl,
  overdueOn as overdueOnImpl,
  setBy as setByImpl,
  span as spanImpl,
} from "./src/rules.ts";
import {
  bounds as boundsImpl,
  compare as compareImpl,
  dayRange as dayRangeImpl,
  isCalendarDate as isCalendarDateImpl,
  joinLocal as joinLocalImpl,
  localClock as localClockImpl,
  localDay as localDayImpl,
  validAt as validAtImpl,
} from "./src/values.ts";
import { runtimeVersions as runtimeVersionsImpl } from "./src/zone.ts";

// ---- Values ----

/** How finely a world date-time is held: a whole local day, a minute, a second, or an EDTF band. */
export type Precision = "day" | "minute" | "second" | "edtf";

/**
 * A world date-time: its value written at its precision (`YYYY-MM-DD`, `YYYY-MM-DDTHH:MM`, `YYYY-MM-DDTHH:MM:SS`, or
 * an EDTF level 1 string), and the IANA zone it is read in.
 */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
export interface DateTime {
  readonly value: string;
  readonly precision: Precision;
  readonly zone: string;
}

/** A date-time, or an instant written `YYYY-MM-DDTHH:MM:SSZ` (read as that second, in UTC). */
export type When = DateTime | string;

/** A day of the week. */
export type Weekday = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

/** The active profiles read as one: a combination's view and the facts it withheld. */
export interface Jurisdiction {
  readonly view: View;
  readonly conflicts: readonly Conflict[];
}

/** The office whose calendar and hours govern: a counterparty by its role, or a venue by its action kind. */
export type Office = string | { readonly venue: string };

/** The levels an office may be at, as a profile says them of its offices and of whose body a fact is for. */
export const officeLevels = Object.freeze(["federal", "state", "county", "city", "district"] as const);

/** The level an office is at. */
export type OfficeLevel = (typeof officeLevels)[number];

/** The level of the office a rule is counted for, or that it isn't known. */
export type LevelGiven = OfficeLevel | "unknown";

/** The runtime's time-zone data and ICU versions, `unknown` where it does not state them. */
export interface Runtime {
  readonly tz: string;
  readonly icu: string;
}

// ---- Refusals and undetermined answers ----

/** Why an input is refused. */
export type RefusalCode =
  /** A date, time, instant, band, rule or span that is not of its form or names no real day or time. */
  | "date_invalid"
  /** A zone that is not an IANA name the runtime knows. */
  | "zone_invalid"
  /** An EDTF string using a level 2 feature, named in `feature`. */
  | "edtf_unsupported"
  /** A recurrence part outside the subset expanded, named in `part`. */
  | "rrule_unsupported"
  /** A day range whose first day is after its last. */
  | "range_inverted"
  /** A validity bound giving both a value and an event. */
  | "bound_both";

/** The level 2 EDTF features, each refused by name. */
export type EdtfFeature =
  /** A set, `[...]` or `{...}`. */
  | "set"
  /** An exponential year, `E`. */
  | "exponential_year"
  /** Significant digits, `S`. */
  | "significant_digits"
  /** A qualifier on a single component. */
  | "component_qualifier"
  /** A sub-year grouping, 25 to 41. */
  | "sub_year_grouping"
  /** Unspecified digits where level 1 does not allow them. */
  | "unspecified_digits";

/** An input refused: its code, the offending text, and for EDTF and recurrences the feature or part named. */
export interface Refusal<C extends RefusalCode = RefusalCode> {
  readonly refused: C;
  readonly value?: string;
  readonly feature?: EdtfFeature;
  readonly part?: string;
}

/** Which kind of no an undetermined answer is. */
export type UndeterminedCode =
  /** The values held do not settle the answer. */
  | "not_settled"
  /** A fact the answer needs is withheld: the active profiles disagree on it. */
  | "fact_withheld"
  /** A fact the answer needs is not held. */
  | "fact_absent"
  /** A fact the answer needs is held in a form it cannot be counted on. */
  | "fact_invalid"
  /** A calendar entry the count needs is disputed on this copy. */
  | "fact_disputed"
  /** The count reaches a year the calendar does not cover. */
  | "calendar_uncovered"
  /** The rule is not of a form that is counted; `field` names the field. */
  | "rule_invalid"
  /** The rule's basis is unmeasured, so it is not a basis. */
  | "unmeasured"
  /** The anchor gives no day or time to count from. */
  | "anchor_undetermined"
  /** The rule applies only to events on other weekdays. */
  | "rule_not_applicable"
  /** The due date is undetermined. */
  | "due_undetermined"
  /** The due date is uncertain and the moment lies between its candidates. */
  | "possibly_overdue"
  /** A date-time has an open or unknown end. */
  | "open_end";

/** Why an answer is undetermined: a code a reader binds to words, and the values it fills them with. */
export type ReasonCode =
  /** A value has an open start (`value`). */
  | "start_open"
  /** A value has an unknown start (`value`). */
  | "start_unknown"
  /** A value has an open end (`value`). */
  | "end_open"
  /** A value has an unknown end (`value`). */
  | "end_unknown"
  /** Two equal values at the precision held (`value`, `precision`). */
  | "same_value"
  /** Two values overlap at the precisions held (`value`, `precision`, `zone`, `value_2`, `precision_2`, `zone_2`). */
  | "overlap"
  /** A validity states no start. */
  | "start_unstated"
  /** A validity states no end. */
  | "end_unstated"
  /** A validity states no zone and no jurisdiction gives one. */
  | "zone_unstated"
  /** A value overlaps a validity's start (`value`, `bound`). */
  | "overlaps_start"
  /** A value overlaps a validity's end (`value`, `bound`). */
  | "overlaps_end"
  /** A bounding event is not resolved (`event`, and `edge` where given). */
  | "event_unresolved"
  /** A wall time does not occur: the clocks skip it (`value`, `zone`). */
  | "wall_time_skipped"
  /** A wall time occurs twice: the clocks go back (`value`, `zone`). */
  | "wall_time_twice"
  /** A recurrence's window has an open or unknown end. */
  | "window_open_end"
  /** A date has an open or unknown end. */
  | "date_open_end"
  /** A date spans two fiscal years (`value`, `label`, `label_2`). */
  | "spans_two_fiscal_years"
  /** A date may lie in more than one period of the unit (`value`, `unit`, and the first days of the first and the last
   *  of them, `start` and `start_2`). */
  | "spans_periods"
  /** When a period begins or ends isn't known exactly, only between which days or in which day (`value`). */
  | "period_imprecise"
  /** A body's fiscal year gives no start day (MM-DD) or `named_by` (`body`). */
  | "fiscal_year_form"
  /** The weekend is withheld (`at`). */
  | "weekend_withheld"
  /** The weekend is not held. */
  | "weekend_absent"
  /** The weekend a business count or a roll needs is withheld (`at`). */
  | "weekend_counting_withheld"
  /** The weekend a business count or a roll needs is not held. */
  | "weekend_counting_absent"
  /** On which day a week begins is withheld (`at`). */
  | "week_start_withheld"
  /** On which day a week begins is not held. */
  | "week_start_absent"
  /** The computation a rule names is withheld (`computation`, `at`). */
  | "computation_withheld"
  /** The computation a rule names is not held (`computation`). */
  | "computation_absent"
  /** A body's fiscal year is withheld (`body`, `at`). */
  | "fiscal_year_withheld"
  /** A body's fiscal year is not held (`body`). */
  | "fiscal_year_absent"
  /** The closure list a rule names is withheld (`list`, `at`). */
  | "closure_list_withheld"
  /** The closure list a rule names is not held (`list`). */
  | "closure_list_absent"
  /** A closure list's year is withheld (`list`, `year`). */
  | "list_year_withheld"
  /** The office calendar's year is withheld (`year`). */
  | "office_year_withheld"
  /** A closure list does not cover a year for every office (`list`, `year`). */
  | "uncovered_list"
  /** A closure list does not cover a year for the office (`list`, `year`, `office`). */
  | "uncovered_list_office"
  /** The office calendar does not cover a year for every office (`year`). */
  | "uncovered_office"
  /** The office calendar does not cover a year for the office (`year`, `office`). */
  | "uncovered_office_office"
  /** A closure list's year is disputed on this copy (`list`, `year`, `offices`). */
  | "list_disputed"
  /** The office calendar's year is disputed on this copy (`year`, `offices`). */
  | "office_disputed"
  /** A closure list's year cannot be read on this copy (`list`, `year`, `offices`). */
  | "list_cannot_read"
  /** The office calendar's year cannot be read on this copy (`year`, `offices`). */
  | "office_cannot_read"
  /** A closure list's year cannot be read on this copy, with the reader's code (`list`, `year`, `offices`, `why`). */
  | "list_cannot_read_why"
  /** The office calendar's year cannot be read on this copy, with the reader's code (`year`, `offices`, `why`). */
  | "office_cannot_read_why"
  /** A rule's units are not one of the units (`units`, `allowed`). */
  | "rule_units"
  /** A rule's amount is not a positive whole number. */
  | "rule_amount"
  /** A rule's direction is neither forward nor backward (`direction`). */
  | "rule_direction"
  /** A day rule states no count. */
  | "rule_count_unstated"
  /** A rule's count is neither calendar nor business (`count`). */
  | "rule_count"
  /** A rule gives a count with units other than days (`units`). */
  | "rule_count_with_units"
  /** A rule's roll is not true or false. */
  | "rule_roll"
  /** A rule's closures is not a list's name. */
  | "rule_closures"
  /** A rule's due time is neither close of business nor `HH:MM`. */
  | "rule_due_at"
  /** A rule's weekdays are not a list of day names. */
  | "rule_applies_on"
  /** A rule's extension has no positive whole number of days. */
  | "rule_extension_days"
  /** A rule's extension count is neither calendar nor business (`count`). */
  | "rule_extension_count"
  /** A rule's start delay has no positive whole number of days counted as calendar or business, or the rule counts
   *  hours. */
  | "rule_start_delay"
  /** A rule's later text is not an object with the day it holds from. */
  | "rule_amended"
  /** The profiles disagree on the kind's venue, on its cutoff or receipt rule, or on the zone of the venue or the office,
   *  so when the office counts something as received is withheld (`at`). */
  | "receipt_withheld"
  /** Whether a rule's practice calendar is the usual practice of the office asked isn't known: the office's level isn't,
   *  or the rule doesn't say whose practice it is. */
  | "practice_unstated"
  /** The profiles disagree on the practice held beside a rule, so it is withheld (`at`). */
  | "practice_withheld"
  /** A venue's receipt rule is not one that is counted (`rule`). */
  | "rule_receipt"
  /** A rule's computation is not one that is counted (`rule`). */
  | "rule_computation"
  /** A rule's basis is unmeasured. */
  | "unmeasured"
  /** The anchor has an open or unknown end (`value`). */
  | "anchor_open_end"
  /** The anchor is an event put off, so it did not happen on the day held for it. Answered by who holds the event;
   *  this package counts from dates and knows no event's status. */
  | "anchor_postponed"
  /** The office is part of several bodies equally near (`offices`, those whose closed days might count), so whose count
   *  isn't settled. Answered by who holds what an office is part of, as the next is, and the notes `office_lines_open` and
   *  `office_lines_unknown`; this package counts for the one office it is given. */
  | "office_bodies_alike"
  /** What the office is part of couldn't be read whole, so whose closed days count isn't known. */
  | "office_lines_unread"
  /** An hours rule's anchor holds no time (`value`, `precision`). */
  | "anchor_hours_precision"
  /** The rule applies only to events on other weekdays (`days`, `weekday`). */
  | "not_applicable_day"
  /** The rule applies only to events on given weekdays, and the anchor is not one day (`days`). */
  | "not_applicable_span"
  /** The due date has an open end (`value`). */
  | "due_open_end"
  /** A day lies between an uncertain due date's candidates (`value`, `value_2`, `day`, `zone`). */
  | "possibly_overdue_day"
  /** An instant lies between an uncertain due date's candidates (`value`, `value_2`, `instant`). */
  | "possibly_overdue_instant"
  /** A span's end is open or unknown (`value`). */
  | "span_open_end"
  /** A span in business days has no jurisdiction. */
  | "span_needs_jurisdiction";

/** A reason: its code and the values it is filled with, each a value, never a sentence. */
export interface Reason {
  readonly code: ReasonCode;
  readonly fills: Readonly<Record<string, string>>;
}

/**
 * An answer that is undetermined: which kind of no, why, any further reasons, and for some answers the candidates
 * (`candidates`) or the rule's field at fault (`field`).
 */
// canon:8ghvb1 — Undetermined is a first-class answer
export interface Undetermined<C extends UndeterminedCode = UndeterminedCode> {
  readonly undetermined: true;
  readonly code: C;
  readonly why: Reason;
  readonly also?: readonly Reason[];
  readonly field?: string;
}

// ---- Traces ----

/** What a trace says beside the answer: a code and its fills, as a reason is. */
export type NoteCode =
  /** The anchor spans several local days at its precision (`from`, `to`). */
  | "anchor_spans_days"
  /** The due day has no opening in the office's hours, so it is due on the day (`weekday`). */
  | "close_of_business_no_opening"
  /** The jurisdiction holds no hours for the office, so it is due on the day. */
  | "close_of_business_no_hours"
  /** The profiles disagree on the office's hours or its zone (`at`), so when it closes is withheld, and it is due on the
   *  day. */
  | "close_of_business_withheld"
  /** Due at the office's close of business (`time`). */
  | "close_of_business_at"
  /** The target month has no such day, so both readings are kept (`day`). */
  | "month_day_missing"
  /** Tolled days added to a month or year period (`count`). */
  | "tolled_days_added"
  /** The anchor's wall time occurs twice, so both are counted from (`value`, `zone`). */
  | "anchor_twice"
  /** Whether the extension counts from the last day before or after its roll is open, so both readings are kept. */
  | "extension_start_open"
  /** The last of one's own days (`OwnDays`) is a closed one, and whether the text lets it move to the next open one isn't
   *  known, so both days are kept (`from`, `to`). */
  | "last_day_closed"
  /** The last of one's own days is `from`, and the closed days aren't known: were it one, and did the text let it move, it
   *  would be due on the next open day, `to` or any later one. */
  | "last_day_unknown"
  /** The rule's text changes while the time runs (`from`), and which text governs is open, so both readings are kept. */
  | "rule_amended_open"
  /** The venue's cutoff or receipt rule moves the day of receipt (`from`, `to`), and whether it holds for the office
   *  isn't known, since the office's level isn't or the venue doesn't say whom it is for, so both readings are kept. */
  | "receipt_rule_open"
  /** The office's own cutoff or receipt rule moves the day of receipt (`from`, `to`), and the law the time is counted by
   *  doesn't say that it may, so both readings are kept. */
  | "receipt_rule_own"
  /** The law counts business days and doesn't say whose, and the rule's list and the office's own closed days give
   *  different days, so both are kept (`from`, `to`: the earliest day and the latest). Where the office's own closed days
   *  aren't known, the earliest leaves out weekends alone, and the latest passes over the rule's list alone: a day on
   *  which only that office is closed may make it later. */
  | "business_days_open"
  /** The law moves the last day past a day on which the office itself is closed all day, and that office's closed days
   *  aren't known, so both days are kept: the last day by the rule's own list, and the next open one (`from`, `to`: the
   *  earliest day and the latest). An office closed for more than that one day has a later one still. */
  | "office_closures_open"
  /** It isn't known for certain of which body the office was part, so whose closed days count isn't either, and counted for
   *  each that may be it gives several days (`from`, `to`: the earliest day and the latest). */
  | "office_lines_open"
  /** The same, where for one that may be the closed days aren't known: it may be due as counted for the others, or on
   *  another day, so the last has no end. */
  | "office_lines_unknown"
  /** The rule's time may start later than the receipt it is counted from, by a day at the latest (`to`), where a
   *  condition holds (`when`), so it is counted from both. */
  | "start_may_be_later"
  /** Counted on a calendar entry not yet confirmed (`year`, `list`, `basis`). */
  | "calendar_unconfirmed"
  /** Counted on a calendar entry corrected on this copy (`year`, `list`, `by`, `at`). */
  | "calendar_corrected"
  /** Counted on a correction that governs while the entry's status reads otherwise (`year`, `list`, `status`). */
  | "correction_governs"
  /** A recurrence's wall time does not occur that day, so the time after the gap is taken (`day`, `zone`). */
  | "wall_time_shifted"
  /** A recurrence's instance excluded by EXDATE (`day`). */
  | "excluded"
  /** A recurrence stopped at its limit of instances (`instances`). */
  | "stopped_at_instances"
  /** A recurrence stopped at its limit of months after `from` (`months`). */
  | "stopped_at_months";

/** A note of a trace. */
export interface Note {
  readonly code: NoteCode;
  readonly fills: Readonly<Record<string, string>>;
}

/** A day passed over by a count, and why: a weekend day, a closure on a list, or a tolled span. */
export type Skipped =
  | { readonly day: string; readonly why: "weekend"; readonly weekday: Weekday }
  | { readonly day: string; readonly why: "closure"; readonly name: string | null; readonly list: string | null }
  | { readonly day: string; readonly why: "tolled"; readonly from: string; readonly to: string };

/** A closed last day rolled to the next (or previous) open one, with each day passed. */
export interface Roll {
  readonly from: string;
  readonly to: string;
  readonly passed: readonly Skipped[];
}

/** A calendar entry's status on this copy, as the caller's reader answers it. */
export type FactStatus = "confirmed" | "unconfirmed" | "corrected" | "disputed" | "absent";

/**
 * What the caller's reader says of one holiday entry: its status; for `absent`, the reader's code for why; for a
 * correction, who and when, and its days (`value`: the days, or the entry with its days). `corrected` true says the
 * governing value is a correction whatever the status reads now.
 */
export interface CalendarFact {
  readonly status: FactStatus;
  readonly why?: string;
  readonly corrected?: boolean;
  readonly value?: JsonValue;
  readonly by?: string;
  readonly at?: string;
}

/** The caller's reader of a holiday entry's status on this copy; null reads as absent. */
export type FactOf = (entry: JsonValue) => CalendarFact | null;

/** One calendar entry the count read, and what the reader said of it. */
export interface CalendarEntryRead {
  readonly year: number;
  readonly list: string | null;
  readonly offices: readonly JsonValue[] | null;
  readonly basis: JsonValue;
  readonly status: FactStatus | "not_read";
  readonly why?: string;
  readonly correctedBy?: string | null;
  readonly correctedAt?: string | null;
  readonly governs?: "correction";
}

/** The calendar a count read: its list and office, each entry read, whether a reader was given, and its notes. */
export interface CalendarRead {
  readonly list: string | null;
  readonly office: Office | null;
  readonly entries: readonly CalendarEntryRead[];
  readonly status: "read" | "none_read" | "not_read";
  readonly notes: readonly Note[];
}

/** A tolled span: inclusive local days. */
export interface TolledSpan {
  readonly from: string;
  readonly to: string;
}

/** What every rule's trace begins with: the rule as given and read, the anchor, the zone and where it came from. */
export interface RuleHead {
  readonly rule: JsonValue;
  readonly appliesTo: JsonValue;
  readonly citation: JsonValue;
  readonly status: JsonValue;
  readonly basis: JsonValue;
  readonly starts: JsonValue;
  readonly units: string;
  readonly amount: number;
  readonly count: string | null;
  readonly direction: "forward" | "backward";
  readonly computation: JsonValue;
  readonly anchor: When;
  readonly zone: string;
  readonly zoneFrom: "jurisdiction" | "anchor";
  readonly office: Office | null;
  /** The office's level it was counted for. */
  readonly level: LevelGiven;
  readonly tolled: readonly TolledSpan[];
  readonly runtime: Runtime;
}

/** The extension as counted: its days and count, when it applies, its citation, and what its count passed over. */
export interface ExtensionTrace {
  readonly days: number;
  readonly count: string;
  readonly when: JsonValue;
  readonly citation: JsonValue;
  readonly skipped: readonly Skipped[];
  readonly roll: readonly Roll[];
  readonly notes: readonly Note[];
}

/**
 * A rule's full trace: the head, the closure list, every day passed over and rolled, each told once, the notes and the
 * calendar. `anchorDay` is the day counted from, or the first and the last where more than one may be it. `cutoff` and
 * `receipt` say how the venue moved the day of receipt; beside the note `receipt_rule_open` or `receipt_rule_own` they
 * are one of the two readings, the later, and the note's `from` is the earlier. `calendar` tells of every entry read, those of the list that
 * the venue's receipt rule names too where the day of receipt was looked up in it. `startDelay` is the profile's
 * `start_delay`: from the day received (`from`) to the last day the time may start (`to`). `officeZone` is there where
 * the day of receipt, and the venue's cutoff, were read by a clock of the venue's or the office's own, in another zone
 * than `zone`. `officeClosures` is there where the last day also moves past the days on which the office itself is
 * closed: by which list, and by what law (the profile's `office_closures`).
 */
export interface RuleTrace extends RuleHead {
  readonly closures: string | null;
  readonly skipped: readonly Skipped[];
  readonly roll: readonly Roll[];
  readonly notes: readonly Note[];
  readonly anchorDay?: string | readonly [string, string];
  readonly calendar?: CalendarRead;
  readonly cutoff?: { readonly time: string; readonly citation: JsonValue; readonly from: string; readonly to: string };
  readonly receipt?: {
    readonly rule: "next_business_day";
    readonly citation: JsonValue;
    readonly from: string;
    readonly to: string;
  };
  readonly startDelay?: {
    readonly days: number;
    readonly count: "calendar" | "business";
    readonly when: JsonValue;
    readonly citation: JsonValue;
    readonly from: string;
    readonly to: string;
  };
  readonly officeZone?: string;
  readonly officeClosures?: { readonly closures: string; readonly citation: JsonValue };
  readonly extension?: ExtensionTrace | Undetermined;
  /** Where a rule's text changes while the time runs, the trace of the count by its later text. */
  readonly amended?: RuleTrace;
}

/** A due date: one date-time, or an uncertain one between its earliest and latest candidates. */
export type Due = DateTime | { readonly candidates: readonly DateTime[] };

/**
 * A practice calendar answered beside a rule, never as it: its list, basis and status, and its own due, or why it is
 * undetermined, or the refusal its count met. A rule's own practice is counted for an office of a level it is for (its
 * `bodies`, or the rule's own where they are one level), and where the level isn't known, if it is for every body that the
 * kind's records laws bind. For an office of another level it is left out; where whether it is the office's isn't known,
 * it is undetermined (`practice_unstated`), and so is each one held where the profiles disagree (`practice_withheld`).
 * One that the caller names is always counted. A practice is counted from the day on which the office itself counts a
 * request as received, by its venue's cutoff and receipt rule.
 */
export type Observed =
  | {
      readonly label: "observed_practice";
      readonly closures: string;
      readonly basis: JsonValue;
      readonly status: JsonValue;
      readonly due: Due;
      readonly trace: RuleTrace;
    }
  | ({ readonly label: "observed_practice"; readonly closures: string } & (Undetermined | Refusal));

/** A rule counted: its due, its trace, any extension's due, and any practice calendars answered beside it. */
export interface RuleAnswer {
  readonly due: Due;
  readonly trace: RuleTrace;
  readonly extension?: { readonly due: Due; readonly when: JsonValue; readonly citation: JsonValue };
  readonly observed?: readonly Observed[];
}

/** A rule's count undetermined, with the head of its trace where the rule could be read. */
export type RuleUndetermined = Undetermined & { readonly trace?: RuleHead };

/**
 * A time rule: a jurisdiction's `deadlines` entry, or one of the same shape. Where its law's text changes on a known day,
 * `amended` holds that day (`from`, `YYYY-MM-DD`) and the fields that then read otherwise. A time that starts on that day
 * or later is counted by the later text, and one that has ended by then by the earlier. For one still running that day
 * the source leaves open which text governs, so both are counted, and the due date lies between them.
 */
// canon:9d0fng — Where a source leaves an extension's start open, both readings are counted and the due date is uncertain
// canon:xxheea — A time rule is profile data with a citation, a status and a confirmation horizon, taken from a primary source
export type TimeRule = { readonly [field: string]: JsonValue | undefined };

/**
 * What `evaluateRule` counts: a rule from an anchor on a jurisdiction, for an office, with tolled spans.
 *
 * `level` is the level of the office that the rule's kind of action went to, or `unknown`, which is always said and
 * never left out. The kind's venue may move the day of receipt, by its cutoff and its receipt rule, only for an office
 * of a level that the venue is for (its `bodies`), and on the closure list that its receipt rule names; for any other,
 * the count is from the day given, and where it doesn't say whom it is for, from both. That the rule itself binds an office of that
 * level (the rule's own `bodies`) is the caller's to see to before asking. A rule of no kind of action, as a stage's or
 * a practice's, reads no venue: `unknown` is right.
 */
export interface RuleQuery {
  readonly rule: TimeRule;
  readonly anchor: When | Undetermined;
  readonly jurisdiction: Jurisdiction;
  readonly level: LevelGiven;
  readonly office?: Office | null;
  readonly tolled?: readonly TolledSpan[];
  readonly factOf?: FactOf | null;
  readonly practice?: string | null;
}

/** A due date's basis kind. */
export type BasisKind = "rule" | "commitment" | "dependency" | "window";

/** Whose a stated date is, one that no jurisdiction's rule was counted for: a law's or an order's (`law`); a report's,
 *  which recommends it (`report`); a contract's, which binds its parties to it (`contract`); the body's own (`body`); or
 *  the team's own (`team`). All but the team may state how many days after another it is (`OwnDays`) in its place. */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
export type StatedBy = "law" | "report" | "contract" | "body" | "team";

/**
 * What sets a due date, told of every answer about one, a refused, an undetermined and a canceled one too: its basis
 * kind; whether law sets it, which only a rule does; and, where the date is stated, whose it is. A date
 * a law or an order states is of the kind `rule`; one a report recommends or a contract states is told as the report's
 * or the contract's, under `commitment`, and no law sets it. So with a date that comes so many days after another, as one
 * of these says itself (`OwnDays`): an answer with a due date tells the two apart by its trace, any other doesn't, so what
 * is said of `statedBy` must be true of both. `statedBy` is absent from what a jurisdiction's rule or a lead counts.
 */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:fgdedr — Only a rule may be called a deadline the law sets
export type DueSetBy =
  | { readonly basisKind: "rule"; readonly lawSet: true }
  | { readonly basisKind: "rule"; readonly lawSet: true; readonly statedBy: "law" }
  | { readonly basisKind: "commitment"; readonly lawSet: false; readonly statedBy: "body" | "report" | "contract" }
  | { readonly basisKind: "window"; readonly lawSet: false; readonly statedBy: "team" }
  | { readonly basisKind: "dependency"; readonly lawSet: false };

/** A dependency's lead: a number of calendar days, or an amount counted as a rule counts. */
export type Lead =
  | number
  | {
      readonly amount: number;
      readonly count?: "calendar" | "business";
      readonly units?: string;
      readonly roll?: boolean;
      readonly closures?: string;
    };

/** How many days after another a law, an order, a report, a contract or the body itself says that something is due, in its
 *  own text: a whole number from 1 to 3,650, every day counted (`calendar`) or those alone that the office is open
 *  (`business`). None after it is that day itself, which is a stated date. */
// canon:f1g411 — Every due date carries its basis kind from the start
export type OwnDays = { readonly days: number; readonly count: "calendar" | "business" };

/** What one's own number of days is counted from and on: the date, the jurisdiction, and the office whose closed days
 *  count, `null` for none. */
export type OwnDaysFrom = {
  readonly after: OwnDays;
  readonly from: When;
  readonly citation: JsonValue;
  readonly jurisdiction: Jurisdiction;
  readonly office: Office | null;
  readonly factOf?: FactOf | null;
};

/**
 * What `due` derives: a rule's count; a date that a law or an order states itself, that a report recommends or that a
 * contract states, each with its citation; the body's stated date with its citation; the team's own date; or a lead
 * before the event it must precede, with why; or so many days after a date, as one of these four itself says, the day
 * counted from never being one of them. Nothing here knows whether the text lets a last day that is closed move.
 * So where, every day counted, it is a closed one, the due date is uncertain between that day and the next open one
 * (`last_day_closed`); and where the closed days aren't known, between that day and a later one that has no end, an open
 * interval of EDTF (`last_day_unknown`), so that nothing is told as overdue by it. Business days whose closed days aren't
 * known are undetermined, as a rule's are.
 * That the citation is of a law, an order, a report or a contract is the caller's to know.
 */
// canon:f1g411 — Every due date carries its basis kind from the start
export type DueQuery =
  | ({ readonly basis: "rule" } & RuleQuery)
  | { readonly basis: "rule"; readonly statedBy: "law"; readonly date: When; readonly citation: JsonValue }
  | { readonly basis: "commitment"; readonly date: When; readonly citation: JsonValue }
  | {
      readonly basis: "commitment";
      readonly statedBy: "report" | "contract";
      readonly date: When;
      readonly citation: JsonValue;
    }
  | ({ readonly basis: "rule"; readonly statedBy: "law" } & OwnDaysFrom)
  | ({ readonly basis: "commitment"; readonly statedBy?: "report" | "contract" } & OwnDaysFrom)
  | { readonly basis: "window"; readonly date: When }
  | {
      readonly basis: "dependency";
      readonly precedes: When;
      readonly lead: Lead;
      readonly why: JsonValue;
      readonly jurisdiction?: Jurisdiction;
      readonly office?: Office | null;
      readonly factOf?: FactOf | null;
      readonly tolled?: readonly TolledSpan[];
    };

/** How a stated date was taken: its basis kind, whose it is, the date, its citation (none for the team's own), and the
 *  runtime's versions. Nothing was counted for it, so it names no rule, no day passed over and no calendar. */
export interface StatedTrace {
  readonly basisKind: "rule" | "commitment" | "window";
  readonly statedBy: StatedBy;
  readonly date: When;
  readonly citation?: JsonValue;
  readonly runtime: Runtime;
}

/** How a dependency was derived: the lead counted back as a rule, the event it precedes, and why. */
export interface DependencyTrace extends RuleTrace {
  readonly basisKind: "dependency";
  readonly precedes: When;
  readonly why: JsonValue;
}

/** How one's own number of days was counted (`OwnDays`): as a rule's, with whose it is; its `rule` is `null`, its
 *  `citation` the passage that says how many, and its `roll` empty, since a note (`last_day_closed`, `last_day_unknown`)
 *  tells of a last day that may move. */
export interface OwnDaysTrace extends RuleTrace {
  readonly basisKind: "rule" | "commitment";
  readonly statedBy: "law" | "report" | "contract" | "body";
}

/** A due date with what sets it (`DueSetBy`). One of the kind `rule` was counted by a jurisdiction's rule where it has no
 *  `statedBy`, and else by what a law or an order states: the day, or how many days, as its trace tells apart. */
export type DueAnswer =
  | (RuleAnswer & { readonly basisKind: "rule"; readonly lawSet: true })
  | ({ readonly due: Due; readonly trace: StatedTrace | OwnDaysTrace } & Extract<
      DueSetBy,
      { readonly statedBy: StatedBy }
    >)
  | { readonly due: Due; readonly basisKind: "dependency"; readonly lawSet: false; readonly trace: DependencyTrace }
  | ((Undetermined | Refusal<"date_invalid" | "zone_invalid" | "edtf_unsupported">) & DueSetBy);

/** Whose reading of an uncertain due date governs: the team's (`group`) takes the earliest, the body's the latest. */
export type Side = "group" | "body";

/** A unit a span is measured in. */
export type SpanUnit = "days" | "business days" | "hours" | "months" | "years";

/** The least and greatest span every reading of the two values allows, with its trace. */
export interface SpanAnswer {
  readonly min: number;
  readonly max: number;
  readonly trace: {
    readonly unit: SpanUnit;
    readonly a: When;
    readonly b: When;
    readonly runtime: Runtime;
    readonly skipped: readonly Skipped[];
    readonly calendar?: CalendarRead;
  };
}

/** A validity: from and to, each a value, an event with its resolved `at`, or null; its precision and zone. */
export interface Validity {
  readonly valid: {
    readonly from: ValidityBound;
    readonly to: ValidityBound;
    readonly precision?: Precision | "instant";
    readonly zone?: string;
  };
  readonly basis?: JsonValue;
}

/** A validity's bound: a value at the validity's precision, a value or event spelled out, or none stated. */
export type ValidityBound =
  | string
  | null
  | {
      readonly value?: string | null;
      readonly precision?: Precision;
      readonly zone?: string;
      readonly event?: string | null;
      readonly edge?: string;
      readonly at?: When | null;
    };

/** A recurrence's instance: its local value, its precision and zone, and its instant. */
export interface Instance {
  readonly value: string;
  readonly precision: "day" | "minute";
  readonly zone: string;
  readonly instant: string;
}

/** A fiscal period: its label and its first and last days. */
export interface FiscalPeriod {
  readonly label: string;
  readonly start: string;
  readonly end: string;
}

/** How a fiscal period was found: the fiscal-year fact read (its body, start, naming, status and basis), the level of the
 *  body where it was found by that, and the runtime. `body` is the body or the `*` that the fact names, and for the year
 *  of a whole level, which names none, the body asked; so the same year is found by asking for `body` again, with the
 *  same `level` where the caller gave one. */
export interface FiscalTrace {
  readonly body: string;
  readonly level?: OfficeLevel;
  readonly start: string;
  readonly namedBy: "start" | "end";
  readonly status: JsonValue;
  readonly basis: JsonValue;
  readonly runtime: Runtime;
}

/**
 * What a period is a period of: a day, a week, a calendar month, a calendar quarter, a calendar year, a body's fiscal
 * year, or none of these, only the two days it is named by.
 */
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
export type CivilPeriodUnit = "day" | "week" | "month" | "quarter" | "year" | "fiscal_year" | "named";

/** A period of whole local days: its unit, and its first and last day, both within it. A fiscal period is one of the
 *  unit `fiscal_year` by its own `start` and `end`. */
export interface CivilPeriod {
  readonly unit: CivilPeriodUnit;
  readonly start: string;
  readonly end: string;
}

/**
 * What `civilPeriod` is asked: a date, or a calendar day written bare (`YYYY-MM-DD`), and the unit. A week needs the
 * jurisdiction, whose fact says on which day it begins.
 */
export type CivilPeriodQuery =
  | { readonly date: When; readonly unit: "week"; readonly jurisdiction: Jurisdiction }
  | {
      readonly date: When;
      readonly unit: "day" | "month" | "quarter" | "year";
      readonly jurisdiction?: Jurisdiction;
    };

/** How a period was found: for a week, the fact read of the day it begins on; and the runtime. */
export interface CivilPeriodTrace {
  readonly weekStart?: {
    readonly day: Weekday;
    readonly citation: JsonValue;
    readonly status: JsonValue;
    readonly basis: JsonValue;
  };
  readonly runtime: Runtime;
}

/**
 * A period as it is held or as a source states it: a date-time, whose bounds it fills (a day, a month or a year, an
 * interval or another band); a calendar day written bare (`YYYY-MM-DD`); or its first and last day, as a `CivilPeriod`
 * and a `FiscalPeriod` have them.
 */
export type PeriodGiven = When | { readonly start: string; readonly end: string };

/** How one period stands to another. Each is `yes` or `no` only where every reading of the two agrees, and else
 *  undetermined, naming each period whose beginning or end isn't known exactly. */
export interface PeriodsCompared {
  /** The first lies whole within the second; so it does where they are the same. */
  readonly within: "yes" | "no" | Undetermined<"not_settled">;
  /** Both begin and end together. */
  readonly same: "yes" | "no" | Undetermined<"not_settled">;
  /** They have time in common and are not the same: one that lies within the other, longer one is such. */
  readonly overlapping: "yes" | "no" | Undetermined<"not_settled">;
}

/** How a recurrence was expanded: its rule, start, zone and dates, the limits applied, notes, and the runtime. */
export interface RecurrenceTrace {
  readonly rrule: string;
  readonly dtstart: When;
  readonly zone: string;
  readonly from: When;
  readonly to: When;
  readonly limits: { readonly months: number; readonly instances: number };
  readonly notes: readonly Note[];
  readonly runtime: Runtime;
}

/** An EDTF string read as a band: its earliest and latest days (null at an open or unknown end) and qualifiers. */
export interface Band {
  readonly earliest: string | null;
  readonly latest: string | null;
  readonly qualifiers: {
    readonly uncertain: boolean;
    readonly approximate: boolean;
    readonly unspecified: boolean;
    readonly season: boolean;
    readonly interval: boolean;
    readonly start: "known" | "open" | "unknown";
    readonly end: "known" | "open" | "unknown";
  };
}

// ---- Items ----

/**
 * The runtime's time-zone data and ICU versions, `unknown` where it does not state them: the versions every trace
 * carries, offered so that a caller storing a value operation's answer records them beside it.
 */
// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
export const runtimeVersions: () => Runtime = runtimeVersionsImpl;

/**
 * The local day (`YYYY-MM-DD`) on which an instant falls in a zone, answered bare. A caller that stores it records
 * `runtimeVersions()` beside it.
 */
// canon:5b1j8k — The local day is taken from an instant and a zone
// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
export const localDay: (instant: string, zone: string) => string | Refusal<"date_invalid" | "zone_invalid"> =
  localDayImpl;

/**
 * The wall clock an instant shows in a zone, hour 0 to 23 and minute 0 to 59, answered bare. A caller that stores it
 * records `runtimeVersions()` beside it.
 */
// canon:5b1j8k — The local day is taken from an instant and a zone
// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
export const localClock: (
  instant: string,
  zone: string,
) => { readonly hour: number; readonly minute: number } | Refusal<"date_invalid" | "zone_invalid"> = localClockImpl;

/**
 * The instants a date-time covers: from its first instant to the first instant after it (null at an open or unknown
 * end). A day covers its whole local day, never its midnight. Answered bare; a caller that stores it records
 * `runtimeVersions()` beside it.
 */
// canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
export const bounds: (
  dt: When,
) =>
  | { readonly earliest: string | null; readonly latest: string | null }
  | Refusal<"date_invalid" | "zone_invalid" | "edtf_unsupported"> = boundsImpl;

/** An EDTF level 1 string (level 0 included) read as a band of days; every level 2 feature refused by name. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export const parseEdtf: (s: string) => Band | Refusal<"date_invalid" | "edtf_unsupported"> = parseEdtfImpl;

/**
 * Whether one date-time is wholly before or after another; undetermined where their spans overlap or are open.
 * Answered bare; a caller that stores it records `runtimeVersions()` beside it.
 */
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
export const compare: (
  a: When,
  b: When,
) => "before" | "after" | Undetermined<"not_settled"> | Refusal<"date_invalid" | "zone_invalid" | "edtf_unsupported"> =
  compareImpl;

/** Whether a string is `YYYY-MM-DD` naming a real day of the proleptic Gregorian calendar. */
// canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
export const isCalendarDate: (s: unknown) => boolean = isCalendarDateImpl;

/**
 * Inclusive local days as instants: the first instant of the first day to the first instant after the last, with the
 * instant the query is answered as of (the caller's, written `YYYY-MM-DDTHH:MM:SSZ`). Answered bare; a caller that
 * stores it records `runtimeVersions()` beside it.
 */
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
export const dayRange: (
  fromDay: string,
  toDay: string,
  zone: string,
  asOf: string,
) =>
  | { readonly start: string; readonly end: string; readonly asOf: string }
  | Refusal<"date_invalid" | "zone_invalid" | "range_inverted"> = dayRangeImpl;

/**
 * A zone-less date (`YYYY-MM-DD`, or with `T00:00:00`) and a clock time written `h:mm AM` or `h:mm PM` joined into a
 * minute in the zone; undetermined where the clocks skip the time or meet it twice (with both instants). Answered
 * bare; a caller that stores it records `runtimeVersions()` beside it.
 */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
export const joinLocal: (
  date: string,
  time: string,
  zone: string,
) =>
  | DateTime
  | (Undetermined<"not_settled"> & { readonly candidates?: readonly string[] })
  | Refusal<"date_invalid" | "zone_invalid"> = joinLocalImpl;

/**
 * Whether a validity covers a date-time: `in` wholly within both bounds, `out` wholly outside one, otherwise
 * undetermined. A bound not stated is never "always"; the zone defaults to the jurisdiction's. Answered bare; a caller
 * that stores it records `runtimeVersions()` beside it.
 */
// canon:88e4xr — The engine takes a view of the jurisdiction and answers in local days, periods and validity
// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
export const validAt: (
  validity: Validity,
  date: When,
  options?: { readonly jurisdiction?: Jurisdiction },
) =>
  | "in"
  | "out"
  | Undetermined<"not_settled">
  | Refusal<"date_invalid" | "zone_invalid" | "edtf_unsupported" | "bound_both"> = validAtImpl;

/**
 * A time rule counted the law's way from its anchor on the jurisdiction's calendar: its due date with a full trace,
 * any extension, and any practice calendar answered beside it; undetermined with why wherever a fact it needs is
 * missing, withheld, disputed or uncounted.
 *
 * The due date is uncertain, between its earliest and its latest day, where the venue's cutoff or receipt rule would move
 * it and may not hold for the office, or is the office's own and not the law's (its `set_by`); where the law lets the
 * time start later than the receipt it is counted from (the rule's `start_delay`); and where it counts business days
 * without saying whose (the rule's `business_days`). The trace says which, and why.
 *
 * The day of receipt and a venue's cutoff are read by the clock of the venue where it holds for the office, else of the
 * office, where the profiles give it a zone of its own, and else by the jurisdiction's; so is an office's close of
 * business, which is then answered in its own zone. Where the rule says that the days on which the office itself is
 * closed all day are holidays for its last day (`office_closures`), and by which list for an office of that `level`, the
 * last day moves past those too. Where the level isn't known, or no list is held for it or for that year, the office may
 * be closed on the last day that the rule's own list gives, so the due date is uncertain between that day and the next
 * open one (the note `office_closures_open`). An anchor of whole days, by `day` or `edtf`, is the days it names, whatever
 * the clock of the office.
 */
// canon:88e4xr — The engine takes a view of the jurisdiction and answers in local days, periods and validity
// canon:z3v9ry — Rules count the law's way
// canon:9d0fng — Where a source leaves an extension's start open, both readings are counted and the due date is uncertain
// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
export const evaluateRule: (
  query: RuleQuery,
) => RuleAnswer | RuleUndetermined | Refusal<"date_invalid" | "zone_invalid" | "edtf_unsupported"> = evaluateRuleImpl;

/**
 * What sets a due date, by its basis kind and, for a day that a law or an order states, a report recommends or a
 * contract states, whose it is: `lawSet` is worked out here alone, and whoever answers of a due date without `due`, as
 * that nothing is owed, says so by this.
 */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:fgdedr — Only a rule may be called a deadline the law sets
export const setBy: (
  asked:
    | { readonly basis: "rule"; readonly statedBy?: "law" }
    | { readonly basis: "commitment"; readonly statedBy?: "report" | "contract" }
    | { readonly basis: "window" | "dependency" },
) => DueSetBy = setByImpl;

/** A due date with what sets it: a rule's count or the day a law or an order states (law sets either), any other stated
 *  date, or a lead before the event it precedes. */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
export const due: (query: DueQuery) => DueAnswer = dueImpl;

/**
 * Whether a due date has passed at the caller's instant, on that instant's local day in the due's zone. For an
 * uncertain due, the team's side reads the earliest candidate and the body's only the latest; between them it is
 * possibly overdue. Where the latest has no end, it is undetermined once the earliest has passed, and not overdue before
 * that. Answered bare, since the due it reads already carries its trace; a caller that stores it records
 * `runtimeVersions()` beside it.
 */
// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
export const overdueOn: (query: {
  readonly due: Due | { readonly due: Due } | Undetermined;
  readonly at: string;
  readonly side: Side;
}) => "overdue" | "not_overdue" | Undetermined | Refusal<"date_invalid" | "zone_invalid" | "edtf_unsupported"> =
  overdueOnImpl;

/**
 * The span from one date-time to another in a unit, on local days, as the least and greatest every reading allows;
 * business days are counted on the jurisdiction's calendar.
 */
// canon:88e4xr — The engine takes a view of the jurisdiction and answers in local days, periods and validity
// canon:z3v9ry — Rules count the law's way
// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
export const span: (
  a: When,
  b: When,
  options: {
    readonly unit: SpanUnit;
    readonly jurisdiction?: Jurisdiction | null;
    readonly office?: Office | null;
    readonly closures?: string | null;
    readonly factOf?: FactOf | null;
  },
) => SpanAnswer | Undetermined | Refusal<"date_invalid" | "zone_invalid" | "edtf_unsupported"> = spanImpl;

/**
 * A recurrence (RFC 5545's FREQ of WEEKLY, MONTHLY or YEARLY, INTERVAL, BYDAY, BYMONTHDAY, BYSETPOS, EXDATE and UNTIL)
 * expanded in a zone between two dates, keeping wall time across daylight-saving changes, with `truncated` where a
 * limit stopped it.
 */
// canon:e8d7zz — A recurrence is expanded within bounds: at most 24 months or 500 instances
// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
export const expandRecurrence: (query: {
  readonly rrule: string;
  readonly dtstart: When;
  readonly zone: string;
  readonly from: When;
  readonly to: When;
}) =>
  | { readonly instances: readonly Instance[]; readonly truncated: boolean; readonly trace: RecurrenceTrace }
  | Undetermined<"not_settled">
  | Refusal<"date_invalid" | "zone_invalid" | "edtf_unsupported" | "rrule_unsupported"> = expandRecurrenceImpl;

/**
 * The fiscal period holding a date under the body's fiscal year in the jurisdiction; undetermined, with both candidates
 * and how they were found, where the date spans two.
 *
 * A body goes by the year that a profile gives it by name, and else by the one given for the bodies of its level. The
 * level is `level`, where the caller knows it, and else what the profiles say of the body's name (`bodyLevel` of
 * `found/jurisdictions`). Where neither tells, or no year is held for that level, it is undetermined (`fact_absent`),
 * unless bodies of every level have one year; and where the profiles disagree on it, `fact_withheld`. The body `*` asks
 * for the year taken where nobody is named, whoever's figures are placed in it. A `*` entry that names no levels, which
 * no profile holds, is a caller's own statement of the one year to go by, and is every body's.
 */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:8x80j0 — Fiscal period
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
export const fiscalPeriod: (query: {
  readonly date: When;
  readonly body: string;
  readonly level?: LevelGiven;
  readonly jurisdiction: Jurisdiction;
}) =>
  | (FiscalPeriod & { readonly trace: FiscalTrace })
  | (Undetermined & { readonly candidates?: readonly FiscalPeriod[]; readonly trace?: FiscalTrace })
  | Refusal<"date_invalid" | "zone_invalid" | "edtf_unsupported"> = fiscalPeriodImpl;

/**
 * The units that have an order, from fine to coarse. The order is this list's alone: that one unit is coarser than
 * another doesn't say that its periods hold the other's whole, as a month doesn't hold every week it touches. A period
 * named by its two days stands outside it.
 */
export const civilPeriodUnits: readonly Exclude<CivilPeriodUnit, "named">[] = Object.freeze([
  "day",
  "week",
  "month",
  "quarter",
  "year",
  "fiscal_year",
] as const);

/**
 * The day, week, month, quarter or year that holds a date, by its first and last local day in the date's own zone. A
 * date that may lie in more than one is undetermined, with the first and the last of them (`candidates`) and how they
 * were found; one with an open or unknown end is undetermined, and so is a week where the jurisdiction withholds or
 * lacks the day it begins on. A fiscal year is `fiscalPeriod`'s.
 */
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
export const civilPeriod: (
  query: CivilPeriodQuery,
) =>
  | (CivilPeriod & { readonly trace: CivilPeriodTrace })
  | (Undetermined & { readonly candidates?: readonly CivilPeriod[]; readonly trace?: CivilPeriodTrace })
  | Refusal<"date_invalid" | "zone_invalid" | "edtf_unsupported"> = civilPeriodImpl;

/** The period named by its first and last day (`YYYY-MM-DD`), such as an election cycle; one day may be both. */
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
export const namedPeriod: (start: string, end: string) => CivilPeriod | Refusal<"date_invalid" | "range_inverted"> =
  namedPeriodImpl;

/**
 * Whether the first period lies whole within the second, whether they are the same, and whether they overlap without
 * being the same. A period with no zone is read in the other's, since it is of whole local days; two with none are set
 * side by side by their days. A date marked uncertain or approximate, one with digits left open, and a season lie
 * somewhere between their bounds, by whole days and each end of an interval by itself; an interval's open or unknown
 * end lies anywhere past its other; and a date-time written in EDTF, read to its day, is a second somewhere in it.
 * Answered bare; a caller that stores it records `runtimeVersions()` beside it.
 */
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
// canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
export const comparePeriods: (
  a: PeriodGiven,
  b: PeriodGiven,
) => PeriodsCompared | Refusal<"date_invalid" | "zone_invalid" | "edtf_unsupported" | "range_inverted"> =
  comparePeriodsImpl;
