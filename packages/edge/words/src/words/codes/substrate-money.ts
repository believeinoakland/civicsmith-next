// The words of `substrate/money`'s codes.

import type * as Money from "@civicsmith/substrate-money";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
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
  fact: "Figures",
  set: "Sets of figures",
  contract: "Contracts",
  pattern: "Patterns",
});
