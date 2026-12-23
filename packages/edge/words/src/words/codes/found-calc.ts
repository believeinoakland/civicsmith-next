// The words of `found/calc`'s codes.

import type * as Calc from "@civicsmith/found-calc";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Calc.SingleFigure, "sign">
  | At<Calc.SingleFigure, "precision">
  | At<Calc.RangeFigure, "sign">
  | At<Calc.RangeFigure, "precision">
  | At<Calc.RangeFigure, "lowPrecision">
  | At<Calc.RangeFigure, "highPrecision">
  | Calc.MethodVersion
  | At<Calc.Recipe, "inputs.kind">
  | At<Calc.Step, "op">
  | At<Calc.Step, "measure.op">
  | At<Calc.Step, "unit">
  | At<Calc.Step, "order">
  | At<Calc.Condition, "test">
  | At<Calc.Rounding, "mode">
  | Calc.UndeterminedCode
  | At<Calc.TableField, "composed">
  | Calc.FieldType
  | Calc.EvaluationRefusalCode
  | Calc.RecipeFaultCode
  | Calc.FigureFault
  | At<Calc.TraceStep, "output">
  | At<Calc.SetAside, "side">
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  "bio-calc/1": "format",
  "+": "shape",
  "-": "shape",
} as const satisfies Unworded<Met>;

export const calc = vocabulary<Met, typeof UNMET>()({
  division_by_zero: "because it would divide by zero",
  divisor_spans_zero: "because what it divides by may be zero",
  approximate_unsettled: "because the figures are only approximate, and the answer could go either way",
  readings_overlap: "because the possible values overlap",
  cell_empty: "because a cell it needs is empty",
  cell_mistyped: "because a cell it needs holds something of another kind",
  locale_ambiguous: "because it can't be told whether a point or a comma marks the decimals",
  condition_undecided: "because it can't be told whether a condition is met",
  range_unordered: "because the order of two values can't be told",
  time_undetermined: "because a time it needs can't be told",
  resolver_absent: "because part of what it needs can't be read just now",
  identifier_unresolved: "because an identifier could not be matched to anything",
  crosswalk_unmatched: "because a row found no match in the table that joins the two",
  total_undetermined: "because the total can't be told",
  input_undetermined: "because a figure it needs can't be told",
  select: "Choose the rows",
  count: "Count",
  sum: "Add up",
  difference: "Subtract",
  ratio: "Divide",
  share: "Work out a share",
  group: "Group",
  span: "Count the time between",
  compare: "Compare",
  round: "Round",
  join: "Join two tables",
  sort: "Put in order",
  days: "days",
  "business days": "business days",
  hours: "hours",
  months: "months",
  years: "years",
  asc: "smallest first",
  desc: "largest first",
  input_unbound: "A table or figure the calculation needs is not named.",
  input_invalid: "A table or figure the calculation needs can't be used.",
  unit_mismatch: "Two values are counted in different units.",
  sort_not_quantity: "Rows can be put in order only by something that can be counted.",
  sum_mixed_kind: "The sum would mix different kinds of money.",
  sum_mixed_stage: "The sum would mix money committed with money spent.",
  sum_mixed_basis: "The sum would mix figures kept by different accounting rules.",
  sum_mixed_currency: "The sum would mix currencies.",
  sum_mixed_period: "The sum would mix different periods.",
  work_over_bound: "The calculation is too large to work out here.",
  recipe_invalid: "The calculation is not written in a form that can be worked out.",
  method_unknown: "The calculation names a way of working that this release does not have.",
  name_undefined: "The calculation uses a name before saying what it stands for.",
  join_unkeyed: "It isn't said which columns join the two tables.",
  empty: "There is nothing there.",
  not_a_figure: "That is not a figure.",
  parenthesis_unbalanced: "A parenthesis is not closed.",
  two_signs: "The figure has two signs.",
  scale_word_unknown: "The word after the figure is not one such as thousand or million.",
  two_currencies: "Two currencies are given.",
  currency_and_percent: "It can't be both money and a percentage.",
  range_currencies_differ: "The two ends of the range are in different currencies.",
  range_mixes_percent: "One end of the range is a percentage and the other is not.",
  range_inverted: "The range ends below where it begins.",
  fields_invalid: "Part of the figure is missing or can't be read.",
  string: "Text",
  number: "Number",
  integer: "Whole number",
  date: "Date",
  datetime: "Date and time",
  boolean: "Yes or no",
  exact: "exact",
  rounded: "rounded",
  approximate: "approximate",
  range: "a range",
  table: "A table",
  figure: "A figure",
  eq: "is",
  ne: "is not",
  lt: "is less than",
  le: "is at most",
  gt: "is more than",
  ge: "is at least",
  in: "is one of",
  between: "is between",
  half_even: "to the nearest, and from the middle to the even one",
  half_up: "to the nearest, and up from the middle",
  down: "down",
  up: "up",
  combined_measure: "A score made of several others",
  other: "Something else",
  lower: "Lower",
  equal: "The same",
  higher: "Higher",
  left: "the first table",
  right: "the second table",
});

export const calcUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
