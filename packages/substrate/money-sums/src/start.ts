// Starting this package: its consumers registered with the scheduler, every op provided, and its handle made.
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
import type { RegistrationRefused } from "@civicsmith/substrate-money";
import type { MoneySums, MoneySumsStart } from "../contract.ts";
import { authorityChainRun } from "./authority.ts";
import { contractChecksRun, flowChecksRun, stateParameterRun } from "./checks.ts";
import * as D from "./declare.ts";
import { detectorResultsRun } from "./detector-results.ts";
import { detectorsConsumer } from "./detector-run.ts";
import { defineDetectorRun, detectorsRun, recordGateRun, switchDetectorRun } from "./detectors.ts";
import { moneySumsExpunged } from "./expunged.ts";
import { accept, refuse } from "./outcome.ts";
import { reconcileRun, summableRun } from "./questions.ts";
import { SumsState } from "./state.ts";

type Run<T extends JsonValue, C extends string> = (
  state: SumsState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<T, C, OffendingItems>>;

/** Takes what this package is given and starts it. Each handler marks it as serving, closing its slot, and runs its op's
 *  parser first. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startMoneySums(
  start: MoneySumsStart,
): Outcome<
  MoneySums,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const state = new SumsState(start);
  for (const spec of [detectorsConsumer(state), moneySumsExpunged(state)]) {
    const consumer = registerConsumer(start.scheduler, spec);
    if (!consumer.ok) return refuse("registration_refused", { kernel: "scheduler", kernelCode: consumer.code });
  }
  const provide = <A, T extends JsonValue, C extends string, N extends "look" | "authored" | "propose">(
    op: Op<A, T, C, N>,
    run: Run<T, C>,
  ) => provideOp(state.ops, op, (ctx, given) => run(state.serve(), ctx, given), null, null);
  const provisions = [
    provide(D.summable, summableRun),
    provide(D.reconcile, reconcileRun),
    provide(D.authorityChain, authorityChainRun),
    provide(D.stateCheckParameter, stateParameterRun),
    provide(D.contractChecks, contractChecksRun),
    provide(D.flowChecks, flowChecksRun),
    provide(D.defineDetector, defineDetectorRun),
    provide(D.switchDetector, switchDetectorRun),
    provide(D.recordDetectorGate, recordGateRun),
    provide(D.detectors, detectorsRun),
    provide(D.detectorResults, detectorResultsRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("money-sums: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as MoneySums);
}
