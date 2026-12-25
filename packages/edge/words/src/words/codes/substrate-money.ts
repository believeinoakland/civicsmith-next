// The words of `substrate/money`'s codes.

import type * as Money from "@civicsmith/substrate-money";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which field it is about, and what is wrong. The contract has no type of
 *  them. */
type Told =
  | "act"
  | "balance_class"
  | "buys"
  | "check"
  | "currency_missing"
  | "debt_part"
  | "denominator"
  | "derivation"
  | "figure"
  | "fiscal_body"
  | "fiscal_label"
  | "fund_type"
  | "input_unstated"
  | "label"
  | "label_other_time"
  | "label_yearless"
  | "method"
  | "not_a_quantity"
  | "not_a_share"
  | "not_money"
  | "output_no_share"
  | "payee_identifier"
  | "payee_identifier_kind"
  | "payee_written"
  | "payer_identifier"
  | "payer_identifier_kind"
  | "payer_written"
  | "period_unstated"
  | "purpose"
  | "quantity"
  | "reason"
  | "share"
  | "team_zone_unstated";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | Money.ReconcileDimension
  | Money.MoneyKind
  | Money.Phase
  | Money.Stage
  | Money.Basis
  | At<Money.FiscalYearUnread, "why">
  | Money.DebtPart
  | Money.BalanceClass
  | At<Money.FactSource, "tableRow.use">
  | Money.ReadingMethod
  | At<Money.Summable, "summable">
  | Money.SumAxis
  | At<Money.Reconciled, "consistent">
  | At<Money.SetAct, "act">
  | Money.SetPurpose
  | At<Money.AuthorityChain, "chains.cut">
  | Money.FundType
  | Money.AmountCheckName
  | Money.AmountCheckUndetermined
  | At<Money.Population, "subject">
>;

export const money = vocabulary<Met>()({
  amount: "Amount",
  basis: "Accounting basis",
  period: "Period",
  rounding: "Rounding",
  kind: "Kind of money",
  phase: "Proposed, adopted, adjusted or actual",
  stage: "How far the money has gone",
  currency: "Currency",
  parties: "Who paid and was paid",
  revenue: "Revenue",
  expenditure: "Spending",
  transfer: "Transfer",
  allocation: "Allocation",
  payment: "Payment",
  contribution: "Contribution",
  gift: "Gift",
  income: "Income",
  behested: "Payment at an official's request",
  settlement: "Settlement",
  debt: "Debt",
  balance: "Balance",
  fee_charged: "Fee charged",
  other: "Other",
  proposed: "Proposed",
  adopted: "Adopted",
  adjusted: "Amended",
  actual: "Actual",
  encumbered: "Committed",
  incurred: "Spent, not yet paid",
  paid: "Paid",
  assessed: "Billed",
  collected: "Collected",
  budgetary: "Budget basis",
  cash: "Cash",
  modified_accrual: "Modified accrual",
  accrual: "Accrual",
  undetermined: "Undetermined",
  body_year_unstated: "because it isn't said when this body's fiscal year begins",
  year_unstated: "because no year is given",
  years_differ: "because two different years are given",
  label_outside_year: "because the year's name does not fit its dates",
  principal: "Principal",
  interest: "Interest",
  nonspendable: "Can't be spent",
  restricted: "Restricted",
  committed: "Committed by the governing body",
  assigned: "Set aside for a purpose",
  unassigned: "Not set aside",
  net_investment_in_capital_assets: "Tied up in buildings, land and equipment",
  unrestricted: "Unrestricted",
  typed: "Typed by a member",
  reader: "Read by a program",
  ocr: "Read off a picture by a program",
  table_binding: "Read from a table whose columns a member matched",
  include: "Included",
  exclude: "Left out",
  trail: "Money trail",
  attribution: "Counted toward this contract",
  depth: "because the chain is longer than is followed",
  fanout: "because one step leads to too many others",
  hub: "because one step leads nearly everywhere",
  nodes: "because there are too many steps",
  governmental: "Government fund",
  proprietary: "Fund run like a business",
  fiduciary: "Money held for others",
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
  act: "Whether to include it or leave it out",
  balance_class: "What the balance may be used for",
  buys: "What it pays for",
  check: "Which check",
  debt_part: "Part of the debt",
  denominator: "What it is measured against",
  derivation: "How it is worked out",
  figure: "The figure, as printed",
  fiscal_body: "Whose fiscal year it is",
  fiscal_label: "Its fiscal year, as printed",
  fund_type: "What kind of fund it is",
  label: "Name",
  method: "How it was read",
  payee_identifier: "Number of who was paid",
  payee_identifier_kind: "What kind of number it is, of who was paid",
  payee_written: "Who was paid, as printed",
  payer_identifier: "Number of who paid",
  payer_identifier_kind: "What kind of number it is, of who paid",
  payer_written: "Who paid, as printed",
  purpose: "What it is gathered for",
  quantity: "How much of it",
  reason: "Your reason",
  share: "The share it is measured by",
  currency_missing: "its currency isn't given",
  input_unstated: "it reads something that isn't among the settings given",
  label_other_time: "the fiscal year and the dates given beside it are different times",
  label_yearless: "the name of the fiscal year has no year of four digits in it",
  not_money: "it is no amount of money",
  not_a_quantity: "it is an amount of money, and here a number of things is meant",
  not_a_share: "it is no single share, such as 10% or 0.1",
  output_no_share: "it does not end by comparing a share or a ratio",
  period_unstated: "neither dates nor a fiscal year are given",
  team_zone_unstated: "your team's time zone isn't set",
});
