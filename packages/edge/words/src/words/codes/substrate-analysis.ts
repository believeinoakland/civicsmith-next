// The words of `substrate/analysis`'s codes.

import type * as Analysis from "@civicsmith/substrate-analysis";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Analysis.SourceExtent, "whole">
  | Analysis.ColumnRole
  | Analysis.FigureLocale
  | Analysis.CellWhy
  | At<Analysis.ValidOn, "undetermined">
  | Analysis.Engine
  | Analysis.CalculationKind
  | At<Analysis.Value, "comparison">
  | At<Analysis.TargetReading, "reading.met">
  | At<Analysis.TargetReading, "reading.comparison">
  | At<Analysis.TargetReading, "reading.binds">
  | Analysis.InputGradeWhy
  | Analysis.RecomputeStatus
  | Analysis.Finding
  | At<Analysis.Estimate, "assumption">
  | Analysis.RecomputeOutcome
  | Analysis.NotRecomputedWhy
  | At<Analysis.SecondCheck, "outcome">
>;

export const analysis = vocabulary<Met>()({
  file: "the whole file",
  export: "the whole export",
  amount: "Amount",
  payer: "Who paid",
  payee: "Who was paid",
  fund: "Fund",
  account: "Account",
  period: "Period",
  kind: "Kind of money",
  phase: "Proposed, adopted, adjusted or actual",
  stage: "How far the money has gone",
  basis: "Accounting basis",
  currency: "Currency",
  person_key: "Identifier of a person",
  entity_key: "Identifier of a body or thing",
  roster_organisation: "Organization on a roster",
  roster_person: "Person on a roster",
  roster_post: "Position on a roster",
  roster_period: "Period of a roster",
  crosswalk_from: "From this identifier",
  crosswalk_to: "To this identifier",
  decimal_point: "1,234.56 (a point marks the decimals)",
  decimal_comma: "1.234,56 (a comma marks the decimals)",
  type_mismatch: "because it holds something of another kind than its column",
  locale_ambiguous: "because it can't be told whether a point or a comma marks the decimals",
  unreadable: "because it can't be read",
  not_looked_for: "because Civicsmith does not look for it yet",
  none_settles: "because none of the tables covers that day",
  several_settle: "because several tables cover that day",
  vintage_open: "because it isn't said for how long the table holds",
  recipe: "Steps Civicsmith works out",
  workbook: "A member's workbook",
  count: "Count",
  total: "Total",
  share: "Share",
  ratio: "Ratio",
  difference: "Difference",
  comparison: "Comparison",
  span: "Time between",
  unit_cost: "Cost for each",
  budget_against_actuals: "Budget against actual spending",
  ranking: "List in order",
  estimate: "Estimate",
  target: "Against a target",
  outcome_share: "Share of each outcome",
  consistency: "How alike the decisions are",
  before_after: "Before and after",
  reasons_missing: "Decisions with no reason given",
  reasons_repeated: "Decisions that repeat one reason",
  waiver_share: "Share of waivers",
  lower: "Lower",
  equal: "The same",
  higher: "Higher",
  met: "Met",
  not_met: "Not met",
  undetermined: "Undetermined",
  at_or_above: "At or above",
  below: "Below",
  differs: "Differs",
  capture: "because of the grade of the copy it was read from",
  derivation_cap: "because of how it was read from the document",
  testimony: "because it rests on a person's word",
  engine_unmeasured: "because nobody has measured how well the program that read it does",
  formula_unread: "because a formula could not be read",
  unchecked: "Not checked yet",
  agrees: "Agrees",
  stale: "Out of date",
  yes: "Yes",
  no: "No",
  could_not_tell: "Could not tell",
  simple_random_draw: "It is worked out as for a sample in which everything had the same chance to be drawn.",
  partial: "Checked in part",
  not_recomputed_here: "Not worked out again here",
  no_worker: "because your team's Civicsmith has no program that works out workbooks",
  worker_refused: "because the program that works out workbooks could not take it",
  over_bound: "because it is too large",
  disagrees: "Disagrees",
  could_not_check: "Could not check",
});

export const analysisLintKind = vocabulary<Codes<Analysis.LintKind>>()({
  formula_unread: "A formula could not be read.",
  range_short: "A sum stops short of its last figures.",
  constant_in_formula: "A figure is written inside a formula.",
  hidden_input: "A figure it uses is hidden.",
  number_as_text: "A number is kept as text.",
  error_value: "A cell holds an error.",
  totals_not_cross_footed: "The totals across and down do not agree.",
});

export const analysisTargetReadingDefinition = vocabulary<Codes<At<Analysis.TargetReading, "definition">>>()({
  differs: "The target is counted in another way.",
  no_definition_stated: "The target does not say how it is counted.",
});
