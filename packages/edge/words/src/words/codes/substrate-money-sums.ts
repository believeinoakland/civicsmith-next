// The words of `substrate/money-sums`' codes: whether figures may be added, how two readings differ, the amount checks,
// what a detector runs over and why a chain of authority stops; and the fields and faults that its refusals tell.

import type * as MoneySums from "@civicsmith/substrate-money-sums";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which field it is about, and what is wrong. The contract has no type of
 *  them. */
type Told =
  | "check"
  | "denominator"
  | "derivation"
  | "input_unstated"
  | "label"
  | "member_word"
  | "not_a_share"
  | "output_no_share"
  | "period_asked"
  | "resolution"
  | "share"
  | "standing"
  | "state_chosen";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | MoneySums.ReconcileDimension
  | At<MoneySums.Summable, "summable">
  | MoneySums.SumAxis
  | At<MoneySums.Reconciled, "consistent">
  | MoneySums.AmountCheckName
  | MoneySums.AmountCheckUndetermined
  | At<MoneySums.Population, "subject">
  | At<MoneySums.WaitsOn, "why">
  | At<MoneySums.LeftOut, "why">
  | At<MoneySums.ReadingsRelated, "figure">
  | At<MoneySums.ReadingsRelated, "why">
  | At<MoneySums.AuthorityChain, "chains.cut">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  calc: [
    "choice_needed",
    "choice_meets_none",
    "choice_meets_several",
    "latest_untold",
    "earlier_state",
    "other_standing",
    "other_state",
    "period_crosses_edge",
    "period_coarser",
  ],
  money: ["basis", "period", "kind", "phase", "stage", "undetermined"],
} as const satisfies Elsewhere<Met>;

export const moneySums = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    amount: "Amount",
    rounding: "Rounding",
    currency: "Currency",
    parties: "From whom and to whom",
    committed_against_paid: "Committed against paid",
    signed_against_award: "Amount signed against amount awarded",
    change_orders_against_award: "Change orders against amount awarded",
    flow_signed_against_award: "Amount signed against amount awarded, over a whole flow",
    flow_amendments_against_award: "Amendments against amount awarded, over a whole flow",
    no_threshold_stated: "because nobody has stated the share it is measured against",
    no_paid_held: "because no payment that you can see is recorded on this contract",
    no_committed_held:
      "because no amount that you can see is recorded as committed at this contract's award, or by a change to it",
    no_signed_held: "because no signed amount that you can see is tied to its award or signing",
    no_award_held: "because no awarded amount that you can see is tied to its award",
    no_change_order_held: "because no amount that you can see is tied to a change to it",
    nothing_counts: "because each figure recorded changes an amount that isn't counted",
    concerning_events_cut: "because too many events are tied to it for all of them to be read",
    period_undetermined: "because the period of one of the figures can't be told",
    sum_mixed_kind: "because the figures to add up are different kinds of money",
    sum_mixed_stage: "because the figures to add up are at different stages",
    sum_mixed_basis: "because the figures to add up are kept by different accounting rules",
    sum_mixed_currency: "because the figures to add up are in different currencies",
    sum_mixed_period: "because the figures to add up are for different periods",
    sum_periods_overlap: "because the periods of two figures overlap, so that something could be counted twice",
    one_or_two_unsaid:
      "because nobody has said whether some of the figures are one amount told more than once, or separate amounts",
    states_to_choose: "because the sources give different figures for one amount, and nobody has chosen which counts",
    told_apart:
      "because what is recorded of the two differs, or one document gives both, and nobody has said whether they are one amount",
    period_asked_unread: "because it isn't known when the period asked for begins there",
    nothing_in_period: "because no figure lies whole within the period asked for",
    readings_overlap: "because the two amounts may be the same or not",
    approximate_unsettled: "because one of the amounts is only approximate",
    unit_mismatch: "because the two amounts are in different currencies",
    figure_invalid: "because one of the amounts can't be read as a figure",
    fact: "Figures",
    set: "Sets of figures",
    contract: "Contracts",
    pattern: "Patterns",
    standing: "How settled its source says it is",
    counted_once: "because another source gives the same amount, and it is counted once",
    adjusted_left_out: "because the figure that it changes isn't counted",
    period_outside: "because its period lies outside the one asked for",
    one: "They are one amount, told more than once.",
    two: "They are two separate amounts.",
    check: "Which check",
    denominator: "What it is measured against",
    derivation: "How it is worked out",
    label: "Name",
    member_word: "Your own words for why",
    period_asked: "The period to add up over",
    resolution: "Whether each figure stands for its own period or for a longer one",
    share: "The share it is measured by",
    state_chosen: "Which of the figures the sources give",
    input_unstated: "it reads something that isn't among the settings given",
    not_a_share: "it is no single share, such as 10% or 0.1",
    output_no_share: "it does not end by comparing a share or a ratio",
    depth: "because the chain is longer than is followed",
    fanout: "because one step leads to too many others",
    hub: "because one step leads nearly everywhere",
    nodes: "because there are too many steps",
  },
  ELSEWHERE,
);
