// Starting analysis: the calculation registered as a row kind with `kernel/record` and as a record type with
// `kernel/dimension`, its three consumers with `kernel/scheduler`, every op provided, and its handle made.
import { registerDimension } from "@civicsmith/kernel-dimension";
import type { JsonValue, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
} from "@civicsmith/kernel-ops";
import { registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type { Analysis, AnalysisStart, RegistrationRefused } from "../contract.ts";
import {
  acceptRun,
  calculationsOfRun,
  createRun,
  exportRun,
  readRun,
  stalenessConsumer,
  trialRun,
} from "./calculations.ts";
import { declareTableRun, readTableRun, tableValidOnRun } from "./datasets.ts";
import * as D from "./declare.ts";
import { adoptBindingRun, ingestConsumer, readIngestRun, writeMoneyRun } from "./ingest.ts";
import { calculationRow } from "./inputs.ts";
import { accept, refuse } from "./outcome.ts";
import { patternResultsRun, patternsConsumer, patternsRun, recordGateRun, switchPatternRun } from "./patterns.ts";
import { acceptProposalRun, openAnalysisProposalsRun, proposeRun, switchSuggestionsRun } from "./proposals.ts";
import { freezeSetRun, freezeUsesRun, recordDrawRun, recordVisitRun, spotCheckRun } from "./sets.ts";
import { AnalysisState } from "./state.ts";
import {
  addWorkbookRun,
  bindRun,
  methodNoteRun,
  noteLintRun,
  readWorkbookRun,
  recomputeRun,
  secondCheckRun,
  unbindRun,
} from "./workbooks.ts";

type Run = (
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<JsonValue, string, OffendingItems>>;

/** The record type a calculation is cited and graded as. */
const CALCULATION_TYPE = "calculation" as ObjectTypeName;

/** Takes what analysis is given and starts it. A calculation is a row kind whose resolver answers it only to a call
 *  that may see it whole, so a leg citing one resolves only for who may see every input it names. Each handler marks
 *  analysis as serving, closing its slot, and runs its op's parser first. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:49gm19 — A calculation adds no new scale, and its grade is on the capture axis
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startAnalysis(
  start: AnalysisStart,
): Outcome<
  Analysis,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const state = new AnalysisState(start);
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  const row = registerRowKind(state.record, D.CALCULATION_ID, (id, ctx) => calculationRow(state, ctx, id) !== null);
  if (!row.ok) return refuse("registration_refused", { kernel: "record", kernelCode: row.code });
  const registered = registerDimension(state.dimension, {
    recordTypes: [CALCULATION_TYPE],
    relationshipKinds: [],
    neighbours: null,
  });
  if (!registered.ok) return refuse("registration_refused", { kernel: "dimension", kernelCode: registered.code });
  for (const consumer of [patternsConsumer(state), ingestConsumer(state), stalenessConsumer(state)]) {
    const added = registerConsumer(state.scheduler, consumer);
    if (!added.ok) return refuse("registration_refused", { kernel: "scheduler", kernelCode: added.code });
  }
  const provide = <A, T extends JsonValue, C extends string, N extends "look" | "authored" | "propose">(
    op: Op<A, T, C, N>,
    run: Run,
  ) =>
    provideOp(
      state.ops,
      op,
      (ctx, given) => run(state.serve(), ctx, given) as Promise<Outcome<T, C, OffendingItems>>,
      null,
      null,
    );
  const provisions = [
    provide(D.declareTable, declareTableRun),
    provide(D.readTable, readTableRun),
    provide(D.tableValidOn, tableValidOnRun),
    provide(D.adoptBinding, adoptBindingRun),
    provide(D.writeMoneyFromTable, writeMoneyRun),
    provide(D.readMoneyIngest, readIngestRun),
    provide(D.createCalculation, createRun),
    provide(D.trialEvaluation, trialRun),
    provide(D.acceptCalculation, acceptRun),
    provide(D.readCalculation, readRun),
    provide(D.calculationsOf, calculationsOfRun),
    provide(D.exportCalculation, exportRun),
    provide(D.freezeSet, freezeSetRun),
    provide(D.recordDraw, recordDrawRun),
    provide(D.recordVisit, recordVisitRun),
    provide(D.spotCheck, spotCheckRun),
    provide(D.freezeUses, freezeUsesRun),
    provide(D.patterns, (state) => patternsRun(state)),
    provide(D.recordPatternGate, recordGateRun),
    provide(D.switchPattern, switchPatternRun),
    provide(D.patternResults, patternResultsRun),
    provide(D.addWorkbook, addWorkbookRun),
    provide(D.bindWorkbookInput, bindRun),
    provide(D.unbindWorkbookInput, unbindRun),
    provide(D.recomputeWorkbook, recomputeRun),
    provide(D.readWorkbook, readWorkbookRun),
    provide(D.noteLint, noteLintRun),
    provide(D.recordMethodNote, methodNoteRun),
    provide(D.recordSecondCheck, secondCheckRun),
    provide(D.proposeToAnalysis, proposeRun),
    provide(D.openAnalysisProposals, openAnalysisProposalsRun),
    provide(D.acceptAnalysisProposal, acceptProposalRun),
    provide(D.switchSuggestions, switchSuggestionsRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("analysis: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as Analysis);
}
