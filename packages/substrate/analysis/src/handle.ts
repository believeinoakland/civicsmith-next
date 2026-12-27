// The slots higher packages fill at startup, and what analysis offers through its handle: the reads of the packages
// above (grade facts, a calculation for a case, stalings) and the source a slot of a lower package is filled with.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { HypothesisTest, SlotClosed } from "@civicsmith/substrate-datasets";
import type { OccurrenceEvidence } from "@civicsmith/substrate-obligations";
import type {
  Analysis,
  CalculationForCase,
  CalculationId,
  GradeFacts,
  InputDocuments,
  RecomputeStatus,
  Staled,
  StalePosition,
  SuggestionsReader,
} from "../contract.ts";
import {
  calculationRemovedRun,
  occurrenceEvidence as evidenceOf,
  gradeFactsOfRun,
  staleSinceRun,
} from "./calculations.ts";
import { calculationForCaseRun } from "./for-case.ts";
import { standingMarkOf } from "./mark.ts";
import { accept, refuse } from "./outcome.ts";
import { AnalysisState } from "./state.ts";

export function registerHypothesisTest(analysis: Analysis, test: HypothesisTest): Outcome<true, SlotClosed> {
  const state = AnalysisState.of(analysis);
  if (state.served || state.hypothesis !== null) return refuse("slot_closed");
  state.hypothesis = test;
  return accept(true);
}

export function registerAccountTest(analysis: Analysis, test: (id: Id<string>) => boolean): Outcome<true, SlotClosed> {
  const state = AnalysisState.of(analysis);
  if (state.served || state.account !== null) return refuse("slot_closed");
  state.account = test;
  return accept(true);
}

export function registerSuggestionsReader(analysis: Analysis, reader: SuggestionsReader): Outcome<true, SlotClosed> {
  const state = AnalysisState.of(analysis);
  if (state.served || state.suggestions !== null) return refuse("slot_closed");
  state.suggestions = reader;
  return accept(true);
}

export function occurrenceEvidence(analysis: Analysis): OccurrenceEvidence {
  return evidenceOf(AnalysisState.of(analysis));
}

export function gradeFactsOf(
  analysis: Analysis,
  ctx: CallContext,
  id: unknown,
): Outcome<
  {
    readonly grade: GradeFacts;
    readonly accepted: boolean;
    readonly status: RecomputeStatus;
    readonly restsOn: () => readonly InputDocuments[];
  },
  "calculation_unknown"
> {
  return gradeFactsOfRun(AnalysisState.of(analysis).serve(), ctx, id);
}

export function calculationForCase(
  analysis: Analysis,
  ctx: CallContext,
  id: unknown,
): Outcome<CalculationForCase, "calculation_unknown" | "calculation_stale"> {
  return calculationForCaseRun(AnalysisState.of(analysis).serve(), ctx, id);
}

export function staleSince(
  analysis: Analysis,
  ctx: CallContext,
  after: StalePosition | null,
  limit: number,
): Outcome<
  { readonly items: readonly Staled[]; readonly next: StalePosition | null },
  "arguments_malformed" | "position_malformed"
> {
  return staleSinceRun(AnalysisState.of(analysis).serve(), ctx, after, limit);
}

export const calculationRemoved = (analysis: Analysis, ctx: CallContext, of: string): readonly RemovedNote[] =>
  calculationRemovedRun(AnalysisState.of(analysis).serve(), ctx, of);

export const standingMark = (analysis: Analysis, calculation: CalculationId): string | null =>
  standingMarkOf(AnalysisState.of(analysis).serve(), calculation);
