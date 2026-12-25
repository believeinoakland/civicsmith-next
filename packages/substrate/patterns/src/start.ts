// Starting patterns: its one consumer registered with `kernel/scheduler`, every op provided, and its handle made.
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
import type { Patterns, PatternsStart, RegistrationRefused } from "../contract.ts";
import * as D from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { patternResultsRun, patternsConsumer, patternsRun, recordGateRun, switchPatternRun } from "./patterns.ts";
import { PatternsState } from "./state.ts";

type Run = (
  state: PatternsState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<JsonValue, string, OffendingItems>>;

/** Takes what patterns is given and starts it. Each handler runs its op's parser first. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startPatterns(
  start: PatternsStart,
): Outcome<
  Patterns,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const state = new PatternsState(start);
  const added = registerConsumer(start.scheduler, patternsConsumer(state));
  if (!added.ok) return refuse("registration_refused", { kernel: "scheduler", kernelCode: added.code });
  const provide = <A, T extends JsonValue, C extends string, N extends "look" | "authored">(
    op: Op<A, T, C, N>,
    run: Run,
  ) =>
    provideOp(
      start.ops,
      op,
      (ctx, given) => run(state, ctx, given) as Promise<Outcome<T, C, OffendingItems>>,
      null,
      null,
    );
  for (const provided of [
    provide(D.patterns, patternsRun),
    provide(D.recordPatternGate, recordGateRun),
    provide(D.switchPattern, switchPatternRun),
    provide(D.patternResults, patternResultsRun),
  ]) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("patterns: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as Patterns);
}
