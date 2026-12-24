// The words of `substrate/time`'s codes.

import type * as Calendar from "@civicsmith/substrate-calendar";
import type * as Time from "@civicsmith/substrate-time";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Time.DatedFactKind
  | At<Calendar.NothingOwed, "nothingOwed">
  | Time.Lane
  | Time.EventKind
  | Time.EventStatus
  | At<Time.Attestation, "directness">
  | Time.CascadeLimit
  | Time.EventRelationKind
  | At<Time.Sequence, "order">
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

export const time = vocabulary<Met>()({
  meeting: "Meeting",
  adopted: "Adopted",
  effective: "Took effect",
  signed: "Signed",
  entered: "Entered",
  issued: "Issued",
  published: "Published",
  received: "Received",
  hearing: "Hearing",
  period_covered: "Period it covers",
  edited: "Last edited",
  event_canceled: "Nothing is owed, because the event was canceled.",
  what_they_did: "What they did",
  what_we_did: "What we did",
  vote: "Vote",
  adoption: "Adoption",
  enactment: "Enactment",
  signing: "Signing",
  award: "Award",
  payment: "Payment",
  transfer: "Transfer",
  filing: "Filing",
  order: "Order",
  issuance: "Issuance",
  publication: "Publication",
  statement: "Statement",
  communication: "Communication",
  appointment: "Appointment",
  departure: "Departure",
  inspection: "Inspection",
  discretion: "Use of discretion",
  waiver: "Waiver",
  assessment: "Assessment",
  renewal: "Renewal",
  termination: "Termination",
  expiry: "Expiry",
  other: "Other",
  scheduled: "Scheduled",
  canceled: "Canceled",
  postponed: "Postponed",
  rescheduled: "Rescheduled",
  moved_online: "Moved online",
  direct: "Seen or recorded at first hand",
  reported: "Reported by somebody else",
  other_scope: "Something in a project you can't see from here may rest on this too.",
  authorizes: "Authorizes",
  answers: "Answers",
  amends: "Amends",
  reverses: "Reverses",
  stated_cause: "Is given as the cause of",
  precedes: "Comes before",
  within: "Is part of",
  before: "Before",
  after: "After",
  undetermined: "Undetermined",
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
  anchor_undated: "because what it is counted from has no date",
  anchor_postponed: "because what it is counted from was put off",
  calendar_undetermined: "because the calendar for it is not certain",
  basis_undetermined: "because the rule for it can't be told",
  dismissed: "Dismissed",
  kept: "Kept",
  not_recorded: "It wasn't recorded which version.",
  confirm: "Confirm",
  correct: "Correct",
  dispute: "Dispute",
});

export const timeStageReadingState = vocabulary<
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

export const timeRole = vocabulary<Codes<Time.Role>>()({
  author: "Wrote it",
  recipient: "Received it",
  subject: "Whom or what it is about",
  present: "Was there",
  actor: "Acted",
  organizer: "Organized it",
  mover: "Moved it",
  seconder: "Seconded it",
  voted: "Voted",
  speaker: "Spoke",
  sender: "Sent it",
  copied: "Was copied",
  signatory: "Signed it",
  decider: "Decided it",
  implementer: "Carried it out",
  party: "Party",
});

export const timeSequenceBy = vocabulary<Codes<At<Time.Sequence, "by">>>()({
  dates: "by their dates",
  precedes: "because a member said which came first",
});
