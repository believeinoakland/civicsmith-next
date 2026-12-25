// Starting the checks: their consumer registered with `kernel/scheduler`, every op provided, and their handle made; and
// the slot the composition root fills.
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
import type { PositionReader } from "@civicsmith/substrate-money";
import type { InterestChecks, InterestChecksStart, RegistrationRefused, SlotClosed } from "../contract.ts";
import {
  checkResultsRun,
  checksConsumer,
  defineCheckRun,
  interestChecksRun,
  recordCheckGateRun,
  switchCheckRun,
} from "./checks.ts";
import * as D from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { ChecksState } from "./state.ts";

type Run<T extends JsonValue, C extends string> = (
  state: ChecksState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<T, C, OffendingItems>>;

/** Takes what the checks are given and starts them. Each handler marks them as serving, closing the slot, and runs its
 *  op's parser first. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:v36r0q — The machine runs interest checks on its own over what the record already holds, and fetches nothing
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startInterestChecks(
  start: InterestChecksStart,
): Outcome<
  InterestChecks,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const state = new ChecksState(start);
  const made = registerConsumer(state.scheduler, checksConsumer(state));
  if (!made.ok) return refuse("registration_refused", { kernel: "scheduler", kernelCode: made.code });
  const provide = <A, T extends JsonValue, C extends string, N extends "look" | "authored">(
    op: Op<A, T, C, N>,
    run: Run<T, C>,
  ) => provideOp(state.ops, op, (ctx, given) => run(state.serve(), ctx, given), null, null);
  const provisions = [
    provide(D.defineCheck, defineCheckRun),
    provide(D.switchCheck, switchCheckRun),
    provide(D.recordCheckGate, recordCheckGateRun),
    provide(D.interestChecks, interestChecksRun),
    provide(D.checkResults, checkResultsRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError(
        "interest-checks: an op's provision does not match its declaration (standing_check_mismatch)",
      );
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as InterestChecks);
}

export function registerPositionReader(checks: InterestChecks, reader: PositionReader): Outcome<true, SlotClosed> {
  const state = ChecksState.of(checks);
  if (state.served || state.position !== null) return refuse("slot_closed");
  state.position = reader;
  return accept(true);
}
