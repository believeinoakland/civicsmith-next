// The words of `substrate/money-sums`' codes: whether figures may be added, how two readings differ, the amount checks and
// what a detector runs over. What a refusal of these acts tells of a field or a fault is worded under `money`, whose ops
// they are.

import type * as MoneySums from "@civicsmith/substrate-money-sums";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | MoneySums.ReconcileDimension
  | At<MoneySums.Summable, "summable">
  | MoneySums.SumAxis
  | At<MoneySums.Reconciled, "consistent">
  | MoneySums.AmountCheckName
  | MoneySums.AmountCheckUndetermined
  | At<MoneySums.Population, "subject">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  money: ["basis", "period", "kind", "phase", "stage", "undetermined"],
} as const satisfies Elsewhere<Met>;

export const moneySums = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    amount: "Amount",
    rounding: "Rounding",
    currency: "Currency",
    parties: "Who paid and was paid",
    committed_against_paid: "Committed against paid",
    signed_against_award: "Amount signed against amount awarded",
    change_orders_against_award: "Change orders against amount awarded",
    flow_signed_against_award: "Amount signed against amount awarded, over a whole flow",
    flow_amendments_against_award: "Amendments against amount awarded, over a whole flow",
    no_threshold_stated: "because nobody has stated the share it is measured against",
    no_paid_held: "because no payment is recorded",
    no_committed_held: "because no amount committed is recorded",
    no_signed_held: "because no signed amount is recorded",
    no_award_held: "because no amount awarded is recorded",
    no_change_order_held: "because no change order's amount is recorded",
    concerning_events_cut: "because too many events are tied to it for all of them to be read",
    period_undetermined: "because the period of one of the figures can't be told",
    sum_mixed_kind: "because the figures to add up are different kinds of money",
    sum_mixed_stage: "because the figures to add up are at different stages",
    sum_mixed_basis: "because the figures to add up are kept by different accounting rules",
    sum_mixed_currency: "because the figures to add up are in different currencies",
    sum_mixed_period: "because the figures to add up are for different periods",
    readings_overlap: "because the two amounts may be the same or not",
    approximate_unsettled: "because one of the amounts is only approximate",
    unit_mismatch: "because the two amounts are in different currencies",
    figure_invalid: "because one of the amounts can't be read as a figure",
    fact: "Figures",
    set: "Sets of figures",
    contract: "Contracts",
    pattern: "Patterns",
  },
  ELSEWHERE,
);
