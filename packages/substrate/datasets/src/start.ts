// Starting datasets: its two consumers registered with `kernel/scheduler`, every op provided, and its handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
} from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type { Datasets, DatasetsStart, RegistrationRefused } from "../contract.ts";
import { declareTableRun, readTableRun, stateTableDataRun, tablesHeldRun, tableValidOnRun } from "./datasets.ts";
import * as D from "./declare.ts";
import { datasetsExpunged } from "./expunged.ts";
import { frozenStandsRun } from "./frozen-stands.ts";
import { adoptBindingRun, ingestConsumer, readIngestRun, writeMoneyRun } from "./ingest.ts";
import { freezeOccurrencesRun } from "./occurrence-acts.ts";
import { accept, refuse } from "./outcome.ts";
import { tablesRemovedRun } from "./removed.ts";
import {
  drawsFromRun,
  drawsHeldRun,
  freezeSetRun,
  readDrawRun,
  recordDrawRun,
  recordVisitRun,
  spotCheckRun,
} from "./sets.ts";
import { DatasetsState } from "./state.ts";
import { freezeUsesRun } from "./uses.ts";

type Run = (
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<JsonValue, string, OffendingItems>>;

/** Takes what datasets is given and starts it. Each handler marks it as serving, closing its slot, and runs its op's
 *  parser first. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startDatasets(
  start: DatasetsStart,
): Outcome<
  Datasets,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const state = new DatasetsState(start);
  for (const consumer of [datasetsExpunged(state), ingestConsumer(state)]) {
    const added = registerConsumer(state.scheduler, consumer);
    if (!added.ok) return refuse("registration_refused", { kernel: "scheduler", kernelCode: added.code });
  }
  const provide = <A, T extends JsonValue, C extends string, N extends "look" | "authored">(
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
    provide(D.stateTableData, stateTableDataRun),
    provide(D.readTable, readTableRun),
    provide(D.tablesHeld, tablesHeldRun),
    provide(D.tablesRemoved, tablesRemovedRun),
    provide(D.tableValidOn, tableValidOnRun),
    provide(D.adoptBinding, adoptBindingRun),
    provide(D.writeMoneyFromTable, writeMoneyRun),
    provide(D.readMoneyIngest, readIngestRun),
    provide(D.freezeSet, freezeSetRun),
    provide(D.recordDraw, recordDrawRun),
    provide(D.recordVisit, recordVisitRun),
    provide(D.readDraw, readDrawRun),
    provide(D.drawsFrom, drawsFromRun),
    provide(D.drawsHeld, drawsHeldRun),
    provide(D.spotCheck, spotCheckRun),
    provide(D.freezeUses, freezeUsesRun),
    provide(D.freezeOccurrences, freezeOccurrencesRun),
    provide(D.frozenStands, frozenStandsRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("datasets: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as Datasets);
}
