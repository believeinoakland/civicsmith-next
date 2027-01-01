// The words of `substrate/analysis`'s codes, and of what `substrate/datasets` answers, whose tables and samples are read
// on the same screens.

import type * as Analysis from "@civicsmith/substrate-analysis";
import type * as Datasets from "@civicsmith/substrate-datasets";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in the two packages' answers, and may choose among in what they ask; and what a refusal of
 *  analysis calls wrong. */
type Met = Codes<
  | At<Datasets.SourceExtent, "whole">
  | Datasets.ColumnRole
  | Datasets.FigureLocale
  | At<Datasets.Column, "contacts">
  | Datasets.CellWhy
  | Datasets.StandingWhy
  | Datasets.ResolutionWhy
  | At<Datasets.ValidOn, "undetermined">
  | Analysis.Engine
  | Analysis.CalculationKind
  | At<Analysis.Value, "comparison">
  | At<Analysis.TargetReading, "reading.met">
  | At<Analysis.TargetReading, "reading.comparison">
  | At<Analysis.TargetReading, "reading.binds">
  | Analysis.LimitUndetermined
  | Analysis.InputGradeWhy
  | Analysis.RecomputeStatus
  | Datasets.Finding
  | At<Datasets.Estimate, "assumption">
  | Analysis.RecomputeOutcome
  | Analysis.NotRecomputedWhy
  | At<Analysis.Recompute, "cannotCompute.cause">
  | At<Analysis.SecondCheck, "outcome">
  | Analysis.RefusedPart
  | Analysis.FigureLeftOutWhy
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  calc: ["earlier_state", "other_standing", "other_state", "period_crosses_edge", "period_coarser"],
  "money-sums": ["counted_once", "adjusted_left_out", "period_outside", "one_or_two_unsaid"],
} as const satisfies Elsewhere<Met>;

export const analysis = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    file: "the whole file",
    export: "the whole export",
    amount: "Amount",
    payer: "From whom the money comes",
    payee: "To whom the money goes",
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
    standing: "How settled each row is, in its source's words",
    decimal_point: "1,234.56 (a point marks the decimals)",
    decimal_comma: "1.234,56 (a comma marks the decimals)",
    not_personal: "None is a person's: keep them",
    type_mismatch: "because it holds something of another kind than its column",
    locale_ambiguous: "because it can't be told whether a point or a comma marks the decimals",
    unreadable: "because it can't be read",
    not_looked_for: "because nobody has looked for it",
    none_stated: "because a document that a member read states none",
    not_settled: "because what is held doesn't agree, or can't tell it",
    not_owed: "because the rule was not in force that day and asked nothing",
    not_stated: "because nobody has said it yet",
    by_row: "because its source says it row by row, in a column of the table",
    cell_unread: "because the period of a row can't be read exactly",
    units_differ: "because its rows are of periods of different lengths",
    no_unit: "because its rows' periods are no days, weeks, months, quarters or years",
    unit_unknown: "because it isn't known here when a week or a fiscal year begins",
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
    consistency: "How often like cases ended alike",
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
    formula_unread: "because it could not be told which cells a formula reads",
    no_capture: "because no captured document and no visit stands behind it",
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
    file_unread: "because its file can't be read just now",
    not_computed: "this program gave nothing for it",
    disagrees: "Disagrees",
    could_not_check: "Could not check",
    question: "The question",
    counts: "What it counts",
    population: "Out of how many",
    definition: "How it is counted",
    method_note: "How this was done",
    reason: "Your reason",
    note: "Your note",
    purpose: "What it is for",
    sources: "Where its figures come from",
    steps: "The steps taken",
    limitations: "What it can't show",
    measures_on: "The day it measures",
    measures: "What it measures, as the source puts it",
    words: "The source's own words",
    calculation_kinds: "The kinds of calculation",
    lint_kinds: "The remarks a check can make",
    check_outcomes: "What a check can come to",
    inputs: "What it is worked out from",
    result_key: "The inputs and steps as a whole",
    results: "The figures",
    recipe_required: "This kind of calculation needs its steps written out.",
    budget_inputs: "It takes two tables of figures: the adopted budget and what was spent.",
    budget_phase: "The adopted figures have to be adopted ones, and the spending actual.",
    budget_basis: "The figures of one table are kept on more than one accounting basis.",
    budget_period: "A figure has no period, or one outside the period asked about.",
    unit_cost_ratio: "A cost for each has to end in a division.",
    draw_required: "An estimate has to be made from a sample with a question.",
    norm_unknown: "There is no such rule that you can see.",
    not_in_force: "The rule was not in force then.",
    no_target: "The rule states no figure to reach.",
    displacement_undetermined: "because another rule applied in place of a part of it, or may have",
    not_throughout: "because it didn't apply to this body for the whole of that time, or may not have",
    too_large: "It is too large for a spreadsheet.",
    resolution: "The period to combine figures over",
    combining: "How the figures of one period are made one",
    state_chosen: "Which of the figures the sources give",
    combining_needed:
      "It isn't said how the figures of one period are made one, as by adding them up or taking the last.",
    resolution_differs: "Its steps combine figures over another period, or in another way, than was chosen for it.",
    input_left_out: "It needs figures that were left out, since others for the same thing were chosen.",
    nothing_counts: "None of the figures it adds up counts, so there is no sum.",
  },
  ELSEWHERE,
);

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
