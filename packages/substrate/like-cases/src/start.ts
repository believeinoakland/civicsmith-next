// Starting like-cases: its four looks provided, and its handle made.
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
import type { LikeCases, LikeCasesStart } from "../contract.ts";
import * as D from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { columnsRun, composeRun, readRun, tellsRun } from "./reads.ts";
import { LikeCasesState } from "./state.ts";

type Run<T extends JsonValue, C extends string> = (
  state: LikeCasesState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<T, C, OffendingItems>>;

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startLikeCases(start: LikeCasesStart): Outcome<LikeCases, OpNotOwned | OpNameTaken | DryRunMismatch> {
  const state = new LikeCasesState(start);
  const provide = <A, T extends JsonValue, C extends string>(op: Op<A, T, C, "look">, run: Run<T, C>) =>
    provideOp(start.ops, op, (ctx, given) => run(state, ctx, given), null, null);
  const provisions = [
    provide(D.composeMeasure, composeRun),
    provide(D.readMeasure, readRun),
    provide(D.measureColumns, columnsRun),
    provide(D.whatCalculationTells, tellsRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("like-cases: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as LikeCases);
}
