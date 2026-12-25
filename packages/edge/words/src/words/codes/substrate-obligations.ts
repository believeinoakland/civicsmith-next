// The words of `substrate/obligations`'s codes.

import type * as Obligations from "@civicsmith/substrate-obligations";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Obligations.Modality
  | At<Obligations.ObligationSource, "kind">
  | At<Obligations.Trigger, "kind">
  | At<Obligations.DueBasis, "basis">
  | At<Obligations.DueBasis, "statedBy">
  | At<Obligations.Derivation, "statedBy">
  | At<Obligations.InForceRead, "source">
  | At<Obligations.InForceRead, "heldAs">
  | Obligations.TriggerKind
  | Obligations.OccurrenceState
  | Obligations.UndeterminedReason
  | Obligations.TransitionCause
  | At<Obligations.SourceUnread, "why">
  | At<Obligations.SetAgainst, "comparison">
  | At<Obligations.ProposedSource, "kind">
  | Obligations.Place
>;

export const obligations = vocabulary<
  Met,
  Record<never, never>,
  { "civil-time": readonly ["law", "report", "contract", "body", "team"] }
>()(
  {
    duty: "Duty",
    prohibition: "Prohibition",
    power: "Power",
    norm: "A rule",
    court: "A court",
    recommendation: "A recommendation",
    practice: "What the office does",
    dependency: "Something that has to come first",
    clause: "A clause of a contract",
    event: "An event",
    recurrence: "A repeating date",
    date: "A date",
    source: "What the source says",
    rule: "Set by a rule",
    commitment: "Set by a commitment",
    window: "Set by a period of time",
    met: "Met",
    met_late: "Met late",
    overdue: "Overdue",
    pending: "Not due yet",
    discharged: "Nothing is owed any more",
    undetermined: "Undetermined",
    trigger_undated: "because what starts it has no date",
    trigger_postponed: "because what starts it was put off",
    deadline_not_held: "because the rule for its deadline is not held",
    due_not_computed: "because its due date could not be worked out",
    due_between_days: "because its due date falls between two days",
    match_undated: "because what may have met it has no date",
    order_unsettled: "because it can't be told which came first",
    source_unread: "because part of what it rests on could not be read",
    first_derived: "It was worked out for the first time.",
    due_passed: "Its due date passed.",
    matched: "A member matched it to what met it.",
    evidence_read: "New evidence was read.",
    source_changed: "What it rests on changed.",
    unregistered: "It can't be read yet.",
    truncated: "There was too much to read all of it.",
    refused: "It could not be read.",
    lower: "Lower than allowed",
    equal: "Exactly as allowed",
    higher: "Higher than allowed",
    norm_proposal: "A proposed rule",
    obligor: "Owes it",
    obligee: "Is owed it",
    enforcer: "Can enforce it",
  },
  { "civil-time": ["law", "report", "contract", "body", "team"] },
);
