// Providing calendar's ops: each handler marks calendar as serving, closing its slots, and runs its op's parser first,
// as the door does, so a package's call is held to the same checks as a request from outside.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import * as D from "./declare.ts";
import { factsDueRun, proposeDeadlineRun, rulesDueRun } from "./due.ts";
import { actOnLocalFactRun, localFactRun } from "./local-facts.ts";
import {
  decideQuestionRun,
  declareProgressionRun,
  dischargeStageRun,
  instancesForRun,
  placeInStageRun,
  readInstanceRun,
  readProgressionRun,
} from "./progressions.ts";
import { expectedMeetingsRun, holdRecurrenceRun, withdrawRecurrenceRun } from "./recurrences.ts";
import type { CalendarState } from "./state.ts";

type Run<T extends JsonValue, C extends string> = (
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<T, C, OffendingItems>>;

/** Provides every op of calendar's, answering how each provision went. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function provideOps(state: CalendarState) {
  const provide = <A, T extends JsonValue, C extends string, N extends "look" | "authored">(
    op: Op<A, T, C, N>,
    run: Run<T, C>,
  ) => provideOp(state.ops, op, (ctx, given) => run(state.serve(), ctx, given), null, null);
  return [
    provide(D.declareProgression, declareProgressionRun),
    provide(D.readProgression, readProgressionRun),
    provide(D.placeInStage, placeInStageRun),
    provide(D.dischargeStage, dischargeStageRun),
    provide(D.decideQuestion, decideQuestionRun),
    provide(D.readInstance, readInstanceRun),
    provide(D.instancesFor, instancesForRun),
    provide(D.proposeDeadline, proposeDeadlineRun),
    provide(D.actOnLocalFact, actOnLocalFactRun),
    provide(D.localFact, localFactRun),
    provide(D.factsDue, factsDueRun),
    provide(D.rulesDue, rulesDueRun),
    provide(D.holdRecurrence, holdRecurrenceRun),
    provide(D.withdrawRecurrence, withdrawRecurrenceRun),
    provide(D.expectedMeetings, expectedMeetingsRun),
  ];
}
