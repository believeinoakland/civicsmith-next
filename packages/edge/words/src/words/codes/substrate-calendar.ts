// The words of `substrate/calendar`'s codes.

import type * as Calendar from "@civicsmith/substrate-calendar";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Calendar.NothingOwed, "nothingOwed">
  | At<Calendar.Stage, "nature">
  | Calendar.StageHolds
  | At<Calendar.StageTiming, "due">
  | At<Calendar.StageTiming, "unit">
  | Calendar.StageRequired
  | Calendar.StageUndetermined
  | At<Calendar.Decision, "decision">
  | At<Calendar.Decision, "version">
  | At<Calendar.LocalFactAct, "act">
>;

export const calendar = vocabulary<Met, Record<never, never>, { time: readonly ["after", "before"] }>()(
  {
    event_canceled: "Nothing is owed, because the event was canceled.",
    referential: "About each other",
    temporal: "In time",
    one: "Exactly one",
    at_most_one: "One at most",
    any: "Any number",
    days: "days",
    business_days: "business days",
    months: "months",
    always: "Always",
    usually: "Usually",
    sometimes: "Sometimes",
    never: "Never",
    unless_exception: "Unless an exception applies",
    order_undetermined: "because it can't be told which came first",
    anchor_undated: "because the date of what it is counted from isn't known",
    anchor_postponed: "because what it is counted from was put off",
    calendar_undetermined: "because the calendar for it is not certain",
    basis_undetermined: "because the rule for it can't be told",
    item_withdrawn: "because what was placed here, or in a stage beside it, was withdrawn, as recorded by mistake",
    dismissed: "Dismissed",
    kept: "Kept",
    not_recorded: "It wasn't recorded which version.",
    confirm: "Confirm",
    correct: "Correct",
    dispute: "Dispute",
  },
  { time: ["after", "before"] },
);

export const calendarStageReadingState = vocabulary<
  Codes<At<Calendar.StageReading, "state">>,
  Record<never, never>,
  { time: readonly ["undetermined"] }
>()(
  {
    missing: "Missing",
    present: "There",
    overdue: "Overdue",
    not_yet_due: "Not due yet",
    skipped_with_exception: "Skipped, with an exception",
    skipped_without_exception: "Skipped, with no exception",
    owes_nothing: "Nothing is owed",
  },
  { time: ["undetermined"] },
);
