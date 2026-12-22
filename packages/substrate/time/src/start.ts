// Starting time: its row kinds (events and participants) registered with `kernel/record`, its kinds, its read and
// what it answers to a search with `kernel/dimension`, the overdue scan and the rebuild of stale whens with
// `kernel/scheduler`, every op provided, and its handle made.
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
import { registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type { RegistrationRefused, Time, TimeStart } from "../contract.ts";
import { datedFactsForRun, markStaleRun, recordDatedFactsRun } from "./dated-facts.ts";
import * as D from "./declare.ts";
import { factsDueRun, proposeDeadlineRun, rulesDueRun } from "./due.ts";
import {
  addParticipantRun,
  aliasActRun,
  attestRun,
  chooseGoverningRun,
  correctParticipantRun,
  holdEventRun,
  mergeEventsRun,
  relateEventsRun,
  setStatusRun,
  setWhereRun,
  splitEventRun,
  withdrawEventRelationRun,
} from "./event-acts.ts";
import {
  eventForActRun,
  eventsForRun,
  readEventRun,
  sequenceRun,
  statementsOfRun,
  timelineRun,
  whoWasSentRun,
} from "./event-reads.ts";
import { eventSeen, participantSeen } from "./events.ts";
import { importSourceRowsRun } from "./import.ts";
import { actOnLocalFactRun, localFactRun } from "./local-facts.ts";
import { HUB_BOUND, neighboursOf } from "./neighbours.ts";
import { accept, refuse } from "./outcome.ts";
import {
  decideQuestionRun,
  declareProgressionRun,
  dischargeStageRun,
  instancesForRun,
  placeInStageRun,
  readInstanceRun,
  readProgressionRun,
} from "./progressions.ts";
import { acceptTimeProposalRun, openTimeProposalsRun, proposeToTimeRun, setAsideTimeProposalRun } from "./proposals.ts";
import { whenRebuild } from "./rebuild.ts";
import { expectedMeetingsRun, holdRecurrenceRun, withdrawRecurrenceRun } from "./recurrences.ts";
import { overdueScan } from "./scan.ts";
import { RECORD_TYPES, searchOf } from "./searched.ts";
import { type KindNames, TimeState } from "./state.ts";

type Run<T extends JsonValue, C extends string> = (
  state: TimeState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<T, C, OffendingItems>>;

/** Takes what time is given and starts it. Each handler marks time as serving, closing its slots, and runs its op's
 *  parser first, as the door does, so a package's call is held to the same checks as a request from outside. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startTime(
  start: TimeStart,
): Outcome<
  Time,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const state = new TimeState(start);
  const row = registerRowKind(state.record, D.EVENT_ID, (id, ctx) => eventSeen(state, ctx, id));
  if (!row.ok) return refuse("registration_refused", { kernel: "record", kernelCode: row.code });
  const part = registerRowKind(state.record, D.PARTICIPANT_ID, (id, ctx) => participantSeen(state, ctx, id));
  if (!part.ok) return refuse("registration_refused", { kernel: "record", kernelCode: part.code });
  const registered = registerDimension(state.dimension, {
    recordTypes: RECORD_TYPES,
    relationshipKinds: [
      ...D.ROLES.map((role) => `event_${role}`),
      "event_concerns",
      ...D.RELATION_KINDS.map((kind) => `event_${kind}`),
      "placed_in_stage",
    ].map((name) => ({ name, graded: true, hubBound: HUB_BOUND, class: "evidenced" as const })),
    neighbours: (ctx, ask) => neighboursOf(state.serve(), state.names(), ctx, ask),
    find: searchOf(state),
  });
  if (!registered.ok) return refuse("registration_refused", { kernel: "dimension", kernelCode: registered.code });
  const names = registered.value;
  const take = (index: number) => {
    const name = names[index];
    if (name === undefined) throw new TypeError("time: the registry named fewer kinds than were registered");
    return name;
  };
  const roles = Object.fromEntries(D.ROLES.map((role, i) => [role, take(i)]));
  const relations = Object.fromEntries(D.RELATION_KINDS.map((kind, i) => [kind, take(D.ROLES.length + 1 + i)]));
  state.kinds = {
    roles,
    concerns: take(D.ROLES.length),
    relations,
    placed: take(D.ROLES.length + 1 + D.RELATION_KINDS.length),
  } as KindNames;
  for (const spec of [overdueScan(state), whenRebuild(state)]) {
    const consumer = registerConsumer(state.scheduler, spec);
    if (!consumer.ok) return refuse("registration_refused", { kernel: "scheduler", kernelCode: consumer.code });
  }
  const provide = <A, T extends JsonValue, C extends string, N extends "look" | "authored" | "propose">(
    op: Op<A, T, C, N>,
    run: Run<T, C>,
  ) => provideOp(state.ops, op, (ctx, given) => run(state.serve(), ctx, given), null, null);
  const provisions = [
    provide(D.recordDatedFacts, recordDatedFactsRun),
    provide(D.markDatedFactsStale, markStaleRun),
    provide(D.datedFactsFor, datedFactsForRun),
    provide(D.holdEvent, holdEventRun),
    provide(D.attest, attestRun),
    provide(D.setWhere, setWhereRun),
    provide(D.chooseGoverning, chooseGoverningRun),
    provide(D.setStatus, setStatusRun),
    provide(D.addParticipant, addParticipantRun),
    provide(D.correctParticipant, correctParticipantRun),
    provide(D.mergeEvents, mergeEventsRun),
    provide(D.splitEvent, splitEventRun),
    provide(D.relateEvents, relateEventsRun),
    provide(D.withdrawEventRelation, withdrawEventRelationRun),
    provide(D.aliasAct, aliasActRun),
    provide(D.importSourceRows, importSourceRowsRun),
    provide(D.readEvent, readEventRun),
    provide(D.eventsFor, eventsForRun),
    provide(D.eventForAct, eventForActRun),
    provide(D.whoWasSent, whoWasSentRun),
    provide(D.statementsOf, statementsOfRun),
    provide(D.sequence, sequenceRun),
    provide(D.timeline, timelineRun),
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
    provide(D.proposeToTime, proposeToTimeRun),
    provide(D.openTimeProposals, openTimeProposalsRun),
    provide(D.acceptTimeProposal, acceptTimeProposalRun),
    provide(D.setAsideTimeProposal, setAsideTimeProposalRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("time: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as Time);
}
