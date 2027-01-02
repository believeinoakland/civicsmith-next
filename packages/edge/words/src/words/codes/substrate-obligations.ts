// The words of `substrate/obligations`'s codes.

import type * as Obligations from "@civicsmith/substrate-obligations";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which field it is about, and what is wrong. The contract has no type of
 *  them. */
type Told =
  | "act"
  | "acting_for_not_public"
  | "acting_for_not_recorded"
  | "acting_for_unnamed"
  | "amount"
  | "amounts"
  | "as_read"
  | "basis_kind"
  | "clause_named"
  | "currency"
  | "due_why"
  | "event_kind"
  | "exception_words"
  | "figure"
  | "modality"
  | "no_tie_seen"
  | "not_office_or_body"
  | "own_policy"
  | "person_not_bound"
  | "person_without_law"
  | "place"
  | "practice_statement"
  | "reason"
  | "sector_not_recorded"
  | "source_kind"
  | "source_why"
  | "sum"
  | "total"
  | "trigger_kind"
  | "value_amount";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | Obligations.Modality
  | At<Obligations.ObligationSource, "kind">
  | At<Obligations.Trigger, "kind">
  | At<Obligations.DueBasis, "basis">
  | At<Obligations.DueBasis, "statedBy">
  | At<Obligations.Derivation, "statedBy">
  | At<NonNullable<Obligations.Derivation["heldAgainst"]>, "lies">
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
    amount_not_held: "because no amount is held, that you can see, by which to tell whether it is owed",
    currency_differs: "because the amount that decides whether it is owed is in another currency than its limit",
    amount_unsettled: "because what is entered of the amount doesn't settle whether it is owed",
    limit_not_held: "because the figure of its limit is not held any more, and its limit has to be stated again",
    within: "Its amount lies within the limits",
    outside: "Its amount lies outside the limits, so nothing is owed",
    trigger_undated: "because what starts it has no date",
    trigger_postponed: "because what starts it was put off",
    deadline_not_held: "because the rule for its deadline is not held",
    due_not_computed: "because its due date could not be worked out",
    due_between_days: "because its due date falls between two days",
    match_undated: "because what may have met it has no date",
    match_unsure: "because it isn't known whether what may have met it has happened",
    due_day_not_found: "because a day that it goes by wasn't found in the words cited for it, as they were read",
    paid_amount_not_found:
      "because an amount that it was said to be paid by wasn't found in the words that it was read from, as they were read",
    order_unsettled: "because it can't be told which came first",
    source_unread: "because part of what it rests on could not be read",
    measure_not_judged: "because what was worked out for it doesn't say whether it is enough",
    kept_untold: "because it says what must not be done, and nothing here shows whether that was kept to",
    event_withdrawn: "because what was recorded of an event that it goes by was withdrawn, as a mistake",
    first_derived: "It was worked out for the first time.",
    due_passed: "Its due date passed.",
    due_may_have_passed: "The first day that it may have been due passed.",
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
    act: "What has to be done",
    amount: "Amount",
    amounts: "Amounts",
    as_read: "The figure, as printed",
    basis_kind: "What sets the date",
    clause_named: "The paragraph that says so",
    currency: "Currency",
    due_why: "Why it has to come before",
    event_kind: "What kind of event starts it",
    exception_words: "What an exception says",
    figure: "Figure",
    modality: "Whether it is a duty, a prohibition or a power",
    place: "Whether it owes, is owed or can enforce",
    practice_statement: "What the office does",
    reason: "Your reason",
    source_kind: "Where it comes from",
    source_why: "Why it has to come first",
    sum: "Sum",
    total: "Total",
    trigger_kind: "What starts it",
    value_amount: "Amount",
    acting_for_not_public: "the one it is said to act for is no public body or office",
    acting_for_not_recorded:
      "it isn't recorded, that you can see, whether the one it is said to act for is part of government",
    acting_for_unnamed: "it is outside government, and the public body it acts for isn't named",
    no_tie_seen: "nothing that you can see ties it to the public body it is said to act for",
    not_office_or_body: "it is no office, body or organization",
    own_policy: "this is the organization's own policy",
    person_not_bound: "this law or order is held not to bind the person named",
    person_without_law: "a person is named, and what this comes from is no law or order",
    sector_not_recorded:
      "it is entered as an organization, and it isn't recorded, that you can see, whether it is part of government",
  },
  { "civil-time": ["law", "report", "contract", "body", "team"] },
);
