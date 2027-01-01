// The words of `substrate/money`'s codes, and of the fields and faults that its refusals tell. What comes of taking facts
// together (sums, readings compared, checks, detectors) has its words under `money-sums`.

import type * as Money from "@civicsmith/substrate-money";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which field it is about, and what is wrong. The contract has no type of
 *  them. */
type Told =
  | "act"
  | "adjusts"
  | "balance_class"
  | "basis"
  | "buys"
  | "currency"
  | "currency_missing"
  | "debt_part"
  | "figure"
  | "fiscal_body"
  | "fiscal_label"
  | "fund_type"
  | "kind"
  | "label"
  | "label_other_time"
  | "label_yearless"
  | "method"
  | "not_a_quantity"
  | "not_money"
  | "payee"
  | "payee_identifier"
  | "payee_identifier_kind"
  | "payee_written"
  | "payer"
  | "payer_identifier"
  | "payer_identifier_kind"
  | "payer_written"
  | "period"
  | "period_unstated"
  | "phase"
  | "purpose"
  | "quantity"
  | "reason"
  | "stage"
  | "standing"
  | "standing_passage"
  | "standing_words"
  | "team_zone_unstated";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | Money.MoneyKind
  | Money.Phase
  | Money.Stage
  | Money.Basis
  | At<Money.FiscalYearUnread, "why">
  | Money.DebtPart
  | Money.BalanceClass
  | At<Money.FactSource, "tableRow.use">
  | Money.ReadingMethod
  | At<Money.SetAct, "act">
  | Money.SetPurpose
  | At<Money.AuthorityChain, "chains.cut">
  | Money.FundType
  | At<Money.FactStanding, "why">
>;

export const money = vocabulary<Met>()({
  basis: "Accounting basis",
  period: "Period",
  kind: "Kind of money",
  phase: "Proposed, adopted, adjusted or actual",
  stage: "How far the money has gone",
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
  label_outside_year: "because no fiscal year there goes by that name",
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
  adjusts: "The figure it changes",
  act: "Whether to include it or leave it out",
  balance_class: "What the balance may be used for",
  buys: "What it pays for",
  currency: "Currency",
  debt_part: "Part of the debt",
  figure: "The figure, as printed",
  fiscal_body: "Whose fiscal year it is",
  fiscal_label: "Its fiscal year, as printed",
  fund_type: "What kind of fund it is",
  label: "Name",
  method: "How it was read",
  payee: "To whom the money goes",
  payee_identifier: "Number of the one it goes to",
  payee_identifier_kind: "What kind of number it is, of the one it goes to",
  payee_written: "To whom, as printed",
  payer: "From whom the money comes",
  payer_identifier: "Number of the one it comes from",
  payer_identifier_kind: "What kind of number it is, of the one it comes from",
  payer_written: "From whom, as printed",
  purpose: "What it is gathered for",
  quantity: "How much of it",
  reason: "Your reason",
  standing: "How settled its source says it is",
  standing_passage: "Where its source says how settled it is",
  standing_words: "What its source says of how settled it is, as printed",
  not_stated: "because its source doesn't say how settled it is",
  not_read: "because nobody has looked whether its source says how settled it is",
  row_says_other: "because its row says something of how settled it is that isn't one of the choices",
  currency_missing: "its currency isn't given",
  label_other_time: "the fiscal year and the dates given beside it are different times",
  label_yearless: "the name of the fiscal year has no year of four digits in it",
  not_money: "it is no amount of money",
  not_a_quantity: "it is an amount of money, and here a number of things is meant",
  period_unstated: "neither dates nor a fiscal year are given",
  team_zone_unstated: "your team's time zone isn't set",
});
