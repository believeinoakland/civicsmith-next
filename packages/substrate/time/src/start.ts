// Starting time: its row kinds (events and participants) registered with `kernel/record`, its kinds, its read and
// what it answers to a search with `kernel/dimension`, the rebuild of stale whens with `kernel/scheduler`, every op
// provided, and its handle made.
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
import { askForDateRun, datedFactsForRun, datesRemovedRun, markStaleRun, recordDatedFactsRun } from "./dated-facts.ts";
import * as D from "./declare.ts";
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
  withdrawParticipantRun,
} from "./event-acts.ts";
import { holdEventFoundRun } from "./event-found.ts";
import {
  eventForActRun,
  eventsForRun,
  readEventRun,
  relationsOfEventsRun,
  sequenceRun,
  statementsOfRun,
  timelineRun,
  whoWasSentRun,
} from "./event-reads.ts";
import { eventSeen, participantSeen } from "./events.ts";
import { whenExpunged } from "./expunged.ts";
import { importSourceRowsRun } from "./import.ts";
import { HUB_BOUND, neighboursOf } from "./neighbours.ts";
import { accept, refuse } from "./outcome.ts";
import { partEventsRun } from "./parting.ts";
import { acceptTimeProposalRun, openTimeProposalsRun, proposeToTimeRun, setAsideTimeProposalRun } from "./proposals.ts";
import { eventPutRightRun } from "./put-right.ts";
import { whenRebuild } from "./rebuild.ts";
import { relationshipsRemoved } from "./removed.ts";
import { RECORD_TYPES, searchOf } from "./searched.ts";
import { type KindNames, TimeState } from "./state.ts";
import { bringEventBackRun, withdrawEventRun } from "./withdrawn.ts";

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
  const held: object = state;
  const time = held as Time;
  // An event, or one who took part, that was withdrawn is held as before for whoever would see it: what rests on it is
  // told of that, and every act that names an event asks time itself whether it counts.
  const row = registerRowKind(state.record, D.EVENT_ID, (id, ctx) => eventSeen(state.asBefore(), ctx, id));
  if (!row.ok) return refuse("registration_refused", { kernel: "record", kernelCode: row.code });
  const part = registerRowKind(state.record, D.PARTICIPANT_ID, (id, ctx) => participantSeen(state.asBefore(), ctx, id));
  if (!part.ok) return refuse("registration_refused", { kernel: "record", kernelCode: part.code });
  const registered = registerDimension(state.dimension, {
    recordTypes: RECORD_TYPES,
    relationshipKinds: [
      ...D.ROLES.map((role) => `event_${role}`),
      "event_concerns",
      ...D.RELATION_KINDS.map((kind) => `event_${kind}`),
    ].map((name) => ({ name, graded: true, hubBound: HUB_BOUND, class: "evidenced" as const })),
    neighbours: (ctx, ask) => neighboursOf(state.serve(), state.names(), ctx, ask),
    removed: (ctx, ask) => relationshipsRemoved(state.serve(), ctx, ask),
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
  state.kinds = { roles, concerns: take(D.ROLES.length), relations } as KindNames;
  for (const spec of [whenExpunged(state), whenRebuild(state)]) {
    const consumer = registerConsumer(state.scheduler, spec);
    if (!consumer.ok) return refuse("registration_refused", { kernel: "scheduler", kernelCode: consumer.code });
  }
  const provide = <A, T extends JsonValue, C extends string, N extends "look" | "authored" | "propose">(
    op: Op<A, T, C, N>,
    run: Run<T, C>,
  ) => provideOp(state.ops, op, (ctx, given) => run(state.serve(), ctx, given), null, null);
  const provisions = [
    provide(D.recordDatedFacts, recordDatedFactsRun),
    provide(D.askForDate, askForDateRun),
    provide(D.markDatedFactsStale, markStaleRun),
    provide(D.datedFactsFor, datedFactsForRun),
    provide(D.datesRemoved, datesRemovedRun),
    provide(D.holdEvent, holdEventRun),
    provide(D.holdEventFound, holdEventFoundRun),
    provide(D.attest, attestRun),
    provide(D.setWhere, setWhereRun),
    provide(D.chooseGoverning, chooseGoverningRun),
    provide(D.setStatus, setStatusRun),
    provide(D.addParticipant, addParticipantRun),
    provide(D.correctParticipant, correctParticipantRun),
    provide(D.withdrawParticipant, withdrawParticipantRun),
    provide(D.mergeEvents, mergeEventsRun),
    provide(D.partEvents, partEventsRun),
    provide(D.eventPutRight, eventPutRightRun),
    provide(D.withdrawEvent, withdrawEventRun),
    provide(D.bringEventBack, bringEventBackRun),
    provide(D.splitEvent, splitEventRun),
    provide(D.relateEvents, relateEventsRun),
    provide(D.withdrawEventRelation, withdrawEventRelationRun),
    provide(D.aliasAct, aliasActRun),
    provide(D.importSourceRows, importSourceRowsRun),
    provide(D.readEvent, readEventRun),
    provide(D.relationsOfEvents, relationsOfEventsRun),
    provide(D.eventsFor, eventsForRun),
    provide(D.eventForAct, eventForActRun),
    provide(D.whoWasSent, whoWasSentRun),
    provide(D.statementsOf, statementsOfRun),
    provide(D.sequence, sequenceRun),
    provide(D.timeline, timelineRun),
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
  return accept(time);
}
