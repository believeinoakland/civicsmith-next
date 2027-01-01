// Starting calendar: its kind, its read and what it answers to a search registered with `kernel/dimension`, the overdue
// scan and what follows an expunging with `kernel/scheduler`, every op provided, and its handle made.
import { registerDimension } from "@civicsmith/kernel-dimension";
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
import type { Calendar, CalendarStart, RegistrationRefused } from "../contract.ts";
import * as D from "./declare.ts";
import { factsDueRun, proposeDeadlineRun, rulesDueRun } from "./due.ts";
import { calendarExpunged } from "./expunged.ts";
import { actOnLocalFactRun, localFactRun } from "./local-facts.ts";
import { HUB_BOUND, neighboursOf } from "./neighbours.ts";
import { accept, refuse } from "./outcome.ts";
import { placingsInRun, placingsOfRun, takeOutOfStageRun } from "./placings.ts";
import {
  decideQuestionRun,
  declareProgressionRun,
  dischargeStageRun,
  instancesForRun,
  placeInStageRun,
  progressionsRun,
  readInstanceRun,
  readProgressionRun,
} from "./progressions.ts";
import { expectedMeetingsRun, holdRecurrenceRun, withdrawRecurrenceRun } from "./recurrences.ts";
import { placedRemoved } from "./removed.ts";
import { overdueScan } from "./scan.ts";
import { RECORD_TYPES, searchOf } from "./searched.ts";
import { CalendarState } from "./state.ts";
import { workOutDeadlineRun } from "./told.ts";

type Run<T extends JsonValue, C extends string> = (
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<T, C, OffendingItems>>;

/** Takes what calendar is given and starts it. Each handler marks calendar as serving, closing its slots, and runs its
 *  op's parser first, as the door does, so a package's call is held to the same checks as a request from outside. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startCalendar(
  start: CalendarStart,
): Outcome<
  Calendar,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const state = new CalendarState(start);
  const held: object = state;
  const registered = registerDimension(state.dimension, {
    recordTypes: RECORD_TYPES,
    relationshipKinds: [{ name: "placed_in_stage", graded: true, hubBound: HUB_BOUND, class: "evidenced" }],
    neighbours: (ctx, ask) => neighboursOf(state.serve(), ctx, ask),
    removed: (ctx, { node }) => placedRemoved(state.serve(), ctx, { entity: node }),
    find: searchOf(state),
  });
  if (!registered.ok) return refuse("registration_refused", { kernel: "dimension", kernelCode: registered.code });
  state.placed = registered.value[0] ?? null;
  for (const spec of [calendarExpunged(state), overdueScan(state)]) {
    const consumer = registerConsumer(state.scheduler, spec);
    if (!consumer.ok) return refuse("registration_refused", { kernel: "scheduler", kernelCode: consumer.code });
  }
  const provide = <A, T extends JsonValue, C extends string, N extends "look" | "authored">(
    op: Op<A, T, C, N>,
    run: Run<T, C>,
  ) => provideOp(state.ops, op, (ctx, given) => run(state.serve(), ctx, given), null, null);
  const provisions = [
    provide(D.declareProgression, declareProgressionRun),
    provide(D.readProgression, readProgressionRun),
    provide(D.progressions, progressionsRun),
    provide(D.placeInStage, placeInStageRun),
    provide(D.takeOutOfStage, takeOutOfStageRun),
    provide(D.placingsIn, placingsInRun),
    provide(D.placingsOf, placingsOfRun),
    provide(D.dischargeStage, dischargeStageRun),
    provide(D.decideQuestion, decideQuestionRun),
    provide(D.readInstance, readInstanceRun),
    provide(D.instancesFor, instancesForRun),
    provide(D.proposeDeadline, proposeDeadlineRun),
    provide(D.workOutDeadline, workOutDeadlineRun),
    provide(D.actOnLocalFact, actOnLocalFactRun),
    provide(D.localFact, localFactRun),
    provide(D.factsDue, factsDueRun),
    provide(D.rulesDue, rulesDueRun),
    provide(D.holdRecurrence, holdRecurrenceRun),
    provide(D.withdrawRecurrence, withdrawRecurrenceRun),
    provide(D.expectedMeetings, expectedMeetingsRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("calendar: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  return accept(held as Calendar);
}
