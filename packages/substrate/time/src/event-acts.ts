// The acts on events: holding one, attesting it, choosing what governs its when, its status and where, its
// participants, merging and splitting, relating two events, and aliasing an old act's identifier. Each is a member's
// act in their own session, writes in one transaction, and rebuilds every when it touches there.
import type { DateTime } from "@civicsmith/found-civil-time";
import { canonicalJson, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { allocateId, type Row, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import type { CitationRefused, CitedPassage, EntityId, UncheckedBound } from "@civicsmith/substrate-entities";
import type {
  AttestationId,
  CascadeReach,
  Event,
  EventId,
  EventKind,
  EventRelation,
  EventStatus,
  Participant,
  ParticipantId,
  Where,
} from "../contract.ts";
import { idsOfEvent, idsRead, type Moved, NOTHING_MOVED, setOff } from "./cascade.ts";
import { mayAttest } from "./citing.ts";
import { order } from "./dates.ts";
import {
  EVENT_ID,
  PARTICIPANT_ID,
  PRODUCED_BY,
  parseAddParticipant,
  parseAliasAct,
  parseAttest,
  parseChooseGoverning,
  parseCorrectParticipant,
  parseHoldEvent,
  parseMerge,
  parseRelate,
  parseSetStatus,
  parseSetWhere,
  parseSplit,
  parseWithdrawParticipant,
  parseWithdrawRelation,
  RELATION_ID,
  RELATION_KINDS,
} from "./declare.ts";
import {
  type AttestationRefused,
  addConcerns,
  attestationIdSeen,
  attestationOfEventSeen,
  datedInOrder,
  entityHeld,
  eventView,
  type GivenAttestation,
  givenAttestation,
  givenWhere,
  holdAttestation,
  holdEventRow,
  holdStated,
  holdWithin,
  hypothesisFence,
  isEventKind,
  isEventStatus,
  isMember,
  isOpen,
  isRole,
  keptWithout,
  nextSeq,
  participantOf,
  rebuildWhen,
  sameAttestation,
  sameRelation,
  seenStanding,
  standing,
  withdrawnIn,
  withinLoops,
} from "./events.ts";
import { asTold } from "./ids-seen.ts";
import { dateHeld, movedEvent, movedSince, settleFirst, telling } from "./moved.ts";
import { readersOf } from "./moves-seen.ts";
import { accept, must, refuse } from "./outcome.ts";
import { joiningOf, keepPieces } from "./pieces.ts";
import { tellRelation } from "./relation-feed.ts";
import { relationOf } from "./relations.ts";
import { idText, isObject, LIST_MAX, memberReason, memberText, text, textOrNull } from "./shapes.ts";
import { runIn, type TimeState } from "./state.ts";
import {
  ALIAS,
  ATTESTATION,
  CHANGE,
  CHOICE,
  CONCERN,
  EVENT,
  PARTICIPANT,
  PIECE,
  RELATION,
  STATED,
  WHEN,
  WITHIN,
} from "./tables.ts";
import { cameToRead, statedNoMore } from "./took-part.ts";
import { type Taking, takeUp } from "./uptake.ts";

/** An event as an act that may have moved its date answers it. */
type EventTold = Event & { readonly cascade: CascadeReach };

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** Judges what the attestation an act was given or named cites, again where a document has another version by then, and
 *  then runs the act, which waits on nothing. */
async function attested<T, C extends string>(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
  act: (unchecked: UncheckedBound | null) => Outcome<T, C, OffendingItems>,
): Answer<T, C | CitationRefused> {
  const judged = await mayAttest(state, ctx, isObject(given) ? given.attestation : null);
  if (!judged.ok) return judged;
  return judged.value.isOfNow() ? act(judged.value.bounds[0] ?? null) : attested(state, ctx, given, act);
}

/** Runs the work as one transaction in time's scope, attributed to the caller. */
export function inTransaction<T, C extends string = never>(
  state: TimeState,
  ctx: CallContext,
  work: (tx: Transaction) => Outcome<T, C>,
): Outcome<T, C> {
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, work);
}

/** The event as it now reads, after an act that wrote it; a refusal here is a defect. */
export function readBack(state: TimeState, ctx: CallContext, id: EventId): Event {
  const view = eventView(state, ctx, id);
  if (typeof view === "string") throw new TypeError(`time: an event just written reads ${view}`);
  return asTold(state, ctx, view);
}

/** Writes a change to the event's history. */
export function logChange(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  event: EventId,
  kind: string,
  other: string | null,
  reason: string,
): void {
  runIn(
    tx,
    sql`INSERT INTO ${CHANGE} (event, kind, other, reason, author, made_at) VALUES (${event}, ${kind}, ${other}, ${reason}, ${ctx.caller}, ${state.now()})`,
  );
}

/** Allocates a new event's id in the transaction. */
export function newEventId(state: TimeState, tx: Transaction): EventId {
  return must(allocateId(tx, EVENT_ID, state.year(), null), "an event's id") as EventId;
}

/** Holds a participant in the transaction under a newly allocated id, numbered in the order held; returns its id. Its
 *  attestation names there the entity itself, unless `stated` says whom else. */
export function holdParticipant(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  part: {
    readonly event: string;
    readonly entity: string;
    readonly role: string;
    readonly attestation: string;
    readonly vote: string | null;
    readonly stated?: string;
  },
): ParticipantId {
  const seq = nextSeq(tx, PARTICIPANT);
  const id = must(allocateId(tx, PARTICIPANT_ID, state.year(), null), "a participant's id") as string as ParticipantId;
  runIn(
    tx,
    sql`INSERT INTO ${PARTICIPANT} (seq, id, event, entity, stated, role, attestation, vote, author, made_at) VALUES (${seq}, ${id}, ${part.event}, ${part.entity}, ${part.stated ?? part.entity}, ${part.role}, ${part.attestation}, ${part.vote}, ${ctx.caller}, ${state.now()})`,
  );
  return id;
}

// ---- holding and attesting ----

/** Holds an event from its first attestation as the member's act. */
// canon:e21cm5 — From a document to an event: a member holds an event from a cited passage, and further records attest it
// canon:588ywb — No event is created only to join two readings or to stand for an aggregate
export function holdEventNow(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
  unchecked: UncheckedBound | null,
  taking: Taking | null = null,
): Outcome<
  Event,
  | "arguments_malformed"
  | "not_a_member"
  | "vocabulary_unknown"
  | "passage_unknown"
  | "part_unknown"
  | "entity_unknown"
  | "text_malformed"
  | "event_unknown"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
  | "when_stale"
  | "date_malformed",
  OffendingItems
> {
  const args = parseHoldEvent(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const event = judgeEvent(state, ctx, args.value, () => givenAttestation(state, ctx, args.value.attestation));
  if (!event.ok) return event;
  const id = inTransaction(state, ctx, (tx) => {
    const id = newEventId(state, tx);
    writeEvent(state, tx, ctx, id, event.value, event.value.attestation, unchecked);
    if (taking !== null) must(takeUp(state, tx, ctx, taking, id), "a proposal's uptake");
    return accept(id);
  });
  return id.ok ? accept(readBack(state, ctx, id.value)) : id;
}

export const holdEventRun = (state: TimeState, ctx: CallContext, given: unknown) =>
  attested(state, ctx, given, (unchecked) => holdEventNow(state, ctx, given, unchecked));

const eventLike = (value: string): boolean => value.startsWith("EVT-");

/** An event as an act that holds one takes it, but for what attests it. */
type EventGiven = {
  readonly kind: string;
  readonly status: string;
  readonly where: unknown;
  readonly concerns: readonly string[];
  readonly within: string | null;
};

/** An event judged and ready to hold. */
type JudgedEvent = {
  readonly kind: EventKind;
  readonly status: EventStatus;
  readonly where: Where;
  readonly concerns: readonly string[];
  readonly within: EventId | null;
};

/** Judges an event to be held, and between its kind and the rest what attests it, as `attested` judges that. */
// canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
export function judgeEvent<A extends { readonly passage: CitedPassage | null }>(
  state: TimeState,
  ctx: CallContext,
  given: EventGiven,
  attested: () => A | AttestationRefused,
): Outcome<
  JudgedEvent & { readonly attestation: A },
  | AttestationRefused
  | "vocabulary_unknown"
  | "entity_unknown"
  | "event_unknown"
  | "hypothesis_cited"
  | "hypotheses_unreadable",
  OffendingItems
> {
  const { kind, status } = given;
  if (given.concerns.length > LIST_MAX) return refuse("arguments_malformed");
  if (!isEventKind(kind) || !isEventStatus(status)) return refuse("vocabulary_unknown");
  const attestation = attested();
  if (typeof attestation === "string") return refuse(attestation);
  const where = givenWhere(state, ctx, given.where);
  if (typeof where === "string") return refuse(where);
  const concerns: string[] = [];
  for (const target of given.concerns) {
    const event = seenStanding(state, ctx, target);
    const entity = event === null ? entityHeld(state, ctx, target) : null;
    if (event === null && entity === null) return refuse(eventLike(target) ? "event_unknown" : "entity_unknown");
    concerns.push(event ?? (entity as string));
  }
  const within = given.within === null ? null : seenStanding(state, ctx, given.within);
  if (given.within !== null && within === null) return refuse("event_unknown");
  const fence = hypothesisFence(state, [...given.concerns, given.within, attestation.passage?.document ?? null]);
  if (fence !== null) return fence;
  return accept({ kind, status, where, concerns, within, attestation });
}

/** Writes a judged event in the transaction under the id allocated for it, with its first attestation, which states all
 *  the event holds, and its when. */
export function writeEvent(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  id: EventId,
  { kind, status, where, concerns, within }: JudgedEvent,
  attestation: GivenAttestation,
  unchecked: UncheckedBound | null,
): void {
  holdEventRow(state, tx, ctx, kind, id);
  const first = holdAttestation(state, tx, ctx, id, attestation, unchecked);
  if (within !== null) holdWithin(tx, id, within, first);
  holdStated(state, tx, ctx, id, first, { status, place: where });
  addConcerns(tx, id, first, concerns);
  rebuildWhen(state, tx, id);
}

/** Adds a further attestation to an event, rebuilding its when in the same transaction; one the event already holds
 *  is not held twice. A first day that it gives, to everybody or to whoever sees no other, sets off the cascade. */
// canon:7wncy1 — One event is attested by several records and kept apart from them, never one event per document
function attestNow(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
  unchecked: UncheckedBound | null,
): Outcome<
  EventTold,
  | "arguments_malformed"
  | "not_a_member"
  | "event_unknown"
  | "passage_unknown"
  | "part_unknown"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
  | "when_stale"
  | "text_malformed"
  | "date_malformed",
  OffendingItems
> {
  const args = parseAttest(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const event = seenStanding(state, ctx, args.value.event);
  if (event === null) return refuse("event_unknown");
  const attestation = givenAttestation(state, ctx, args.value.attestation);
  if (typeof attestation === "string") return refuse(attestation);
  const fence = hypothesisFence(state, [attestation.passage?.document ?? null]);
  if (fence !== null) return fence;
  return toldAfter(state, ctx, event, (tx) => attestOnce(state, tx, ctx, event, attestation, unchecked));
}

export const attestRun = (state: TimeState, ctx: CallContext, given: unknown) =>
  attested(state, ctx, given, (unchecked) => attestNow(state, ctx, given, unchecked));

/** Holds an attestation of the event in the transaction, rebuilding its when, unless the event holds the same; returns
 *  the id of the one held. */
function attestOnce(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  event: EventId,
  given: GivenAttestation,
  unchecked: UncheckedBound | null,
): AttestationId {
  const same = sameAttestation(state, tx, event, given);
  if (same !== null) return same;
  const id = holdAttestation(state, tx, ctx, event, given, unchecked);
  rebuildWhen(state, tx, event);
  return id;
}

/** Runs an act on one event as one transaction, and answers the event as it then reads, with what the cascade reached where
 *  the act moved its date. */
function toldAfter(
  state: TimeState,
  ctx: CallContext,
  event: EventId,
  act: (tx: Transaction) => unknown,
): Outcome<EventTold, never> {
  const told = inTransaction(state, ctx, (tx) => accept(telling(state, tx, ctx, event, () => act(tx)).cascade));
  return told.ok ? accept({ ...readBack(state, ctx, event), cascade: told.value }) : told;
}

/** An attestation named or given: an id of one the event holds, or one given from outside, held in the transaction. */
function namedOrGiven(
  state: TimeState,
  ctx: CallContext,
  event: EventId,
  value: unknown,
): { readonly id: AttestationId } | GivenAttestation | ReturnType<typeof givenAttestation> {
  if (typeof value === "string")
    return attestationOfEventSeen(state, ctx, event, value) ? { id: value as AttestationId } : "part_unknown";
  return givenAttestation(state, ctx, value);
}

/** Records where an event took place, with the attestation that states it: one the event holds, or a further one. */
// canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
function setWhereNow(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
  unchecked: UncheckedBound | null,
): Outcome<
  EventTold,
  | "arguments_malformed"
  | "not_a_member"
  | "event_unknown"
  | "entity_unknown"
  | "passage_unknown"
  | "part_unknown"
  | "text_malformed"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
  | "date_malformed",
  OffendingItems
> {
  const args = parseSetWhere(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const event = seenStanding(state, ctx, args.value.event);
  if (event === null) return refuse("event_unknown");
  const where = givenWhere(state, ctx, args.value.where);
  if (typeof where === "string") return refuse(where);
  const attestation = namedOrGiven(state, ctx, event, args.value.attestation);
  if (typeof attestation === "string") return refuse(attestation);
  const fence = hypothesisFence(state, [
    where !== null && "entity" in where ? where.entity : null,
    "form" in attestation ? (attestation.passage?.document ?? null) : null,
  ]);
  if (fence !== null) return fence;
  return toldAfter(state, ctx, event, (tx) => {
    const stating = "form" in attestation ? attestOnce(state, tx, ctx, event, attestation, unchecked) : attestation.id;
    holdStated(state, tx, ctx, event, stating, { place: where });
  });
}

export const setWhereRun = (state: TimeState, ctx: CallContext, given: unknown) =>
  attested(state, ctx, given, (unchecked) => setWhereNow(state, ctx, given, unchecked));

/** Records an event's status, with the attestation that states it; where the event then gives another date, or none, to
 *  what is dated by it, the cascade is set off over its direct dependents. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:32j4h4 — A canceled meeting is one event with a status, never a missing event
function setStatusNow(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
  unchecked: UncheckedBound | null,
): Outcome<
  EventTold,
  | "arguments_malformed"
  | "not_a_member"
  | "event_unknown"
  | "vocabulary_unknown"
  | "passage_unknown"
  | "part_unknown"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
  | "text_malformed"
  | "date_malformed",
  OffendingItems
> {
  const args = parseSetStatus(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const event = seenStanding(state, ctx, args.value.event);
  if (event === null) return refuse("event_unknown");
  if (!isEventStatus(args.value.status)) return refuse("vocabulary_unknown");
  const attestation = givenAttestation(state, ctx, args.value.attestation);
  if (typeof attestation === "string") return refuse(attestation);
  const fence = hypothesisFence(state, [attestation.passage?.document ?? null]);
  if (fence !== null) return fence;
  const status = args.value.status;
  return toldAfter(state, ctx, event, (tx) => {
    const before = datedInOrder(state, tx, event);
    const stating = attestOnce(state, tx, ctx, event, attestation, unchecked);
    holdStated(state, tx, ctx, event, stating, { status }, before);
  });
}

export const setStatusRun = (state: TimeState, ctx: CallContext, given: unknown) =>
  attested(state, ctx, given, (unchecked) => setStatusNow(state, ctx, given, unchecked));

/** Makes one of an event's dated attestations the governing one, kept with the member's reason; where the date moves,
 *  the cascade is set off over the event's direct dependents. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
function chooseGoverningNow(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Outcome<
  { readonly event: Event; readonly cascade: CascadeReach },
  "arguments_malformed" | "not_a_member" | "event_unknown" | "part_unknown" | "text_malformed" | "when_stale",
  OffendingItems
> {
  const args = parseChooseGoverning(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const event = seenStanding(state, ctx, args.value.event);
  if (event === null) return refuse("event_unknown");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  const choosable = state.rows(
    sql`SELECT a.id FROM ${ATTESTATION} a WHERE a.id = ${args.value.attestation} AND a.event = ${event} AND (a.value IS NOT NULL OR a.dated_fact IS NOT NULL)`,
  );
  if (choosable.length === 0 || !attestationOfEventSeen(state, ctx, event, args.value.attestation))
    return refuse("part_unknown");
  const attestation = args.value.attestation;
  const reached = inTransaction(state, ctx, (tx) => {
    const { cascade } = telling(state, tx, ctx, event, () => {
      runIn(
        tx,
        sql`INSERT INTO ${CHOICE} (event, attestation, reason, author, made_at) VALUES (${event}, ${attestation}, ${reason}, ${ctx.caller}, ${state.now()})`,
      );
      rebuildWhen(state, tx, event);
    });
    return accept(cascade);
  });
  return reached.ok ? accept({ event: readBack(state, ctx, event), cascade: reached.value }) : reached;
}

export const chooseGoverningRun = (state: TimeState, ctx: CallContext, given: unknown) =>
  attested(state, ctx, given, () => chooseGoverningNow(state, ctx, given));

// ---- participants ----

/** Adds a participant, an entity in a role, citing an attestation the event holds; a vote's value where stated. */
// canon:369ryw — A participant is an entity with a role, as a document states it, never text
// canon:vehp3e — Each participant cites the attestation that states it
// canon:j67j3p — A participant is never filled in from who held the office on the date
function addParticipantNow(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Outcome<
  Participant,
  "arguments_malformed" | "not_a_member" | "event_unknown" | "entity_unknown" | "vocabulary_unknown" | "part_unknown",
  OffendingItems
> {
  const args = parseAddParticipant(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const event = seenStanding(state, ctx, args.value.event);
  if (event === null) return refuse("event_unknown");
  const entity = entityHeld(state, ctx, args.value.entity);
  if (entity === null) return refuse("entity_unknown");
  if (!isRole(args.value.role)) return refuse("vocabulary_unknown");
  const vote = args.value.vote === null ? null : memberText(args.value.vote, 100);
  if (args.value.vote !== null && vote === null) return refuse("arguments_malformed");
  const [attestation] = state.rows(
    sql`SELECT id FROM ${ATTESTATION} WHERE id = ${args.value.attestation} AND event = ${event}`,
  );
  if (attestation === undefined || !attestationOfEventSeen(state, ctx, event, attestation.id))
    return refuse("part_unknown");
  const role = args.value.role;
  return inTransaction(state, ctx, (tx) => {
    const id = participantIn(state, tx, ctx, { event, entity, role, attestation: text(attestation.id), vote });
    const [row] = runIn(tx, sql`SELECT * FROM ${PARTICIPANT} WHERE id = ${id}`);
    return accept(participantOf(row ?? {}));
  });
}

export const addParticipantRun = (state: TimeState, ctx: CallContext, given: unknown) =>
  attested(state, ctx, given, () => addParticipantNow(state, ctx, given));

/** Holds a participant in the transaction, or finds the standing one that is the same; returns its id. */
function participantIn(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  part: Parameters<typeof holdParticipant>[3],
): ParticipantId {
  const [held] = runIn(
    tx,
    sql`SELECT id FROM ${PARTICIPANT} WHERE event = ${part.event} AND entity = ${part.entity} AND role = ${part.role} AND attestation = ${part.attestation} AND vote IS ${part.vote} AND replaced_by IS NULL`,
  );
  return held === undefined ? holdParticipant(state, tx, ctx, part) : (text(held.id) as ParticipantId);
}

/** Takes up a proposed participant, already judged: attests the event with the attestation given, unless it holds the
 *  same, and adds the participant citing it, the proposal marked taken up, in one transaction; returns the
 *  participant's id, and what the cascade reached where the event was given a first day by it. */
// canon:vehp3e — Each participant cites the attestation that states it
export function attestParticipant(
  state: TimeState,
  ctx: CallContext,
  part: { readonly event: EventId; readonly entity: string; readonly role: string },
  given: GivenAttestation,
  unchecked: UncheckedBound | null,
  taking: Taking,
): { readonly made: ParticipantId; readonly cascade: CascadeReach } {
  const held = inTransaction(state, ctx, (tx) => {
    const { done: attestation, cascade } = telling(state, tx, ctx, part.event, () =>
      attestOnce(state, tx, ctx, part.event, given, unchecked),
    );
    const made = participantIn(state, tx, ctx, { ...part, attestation, vote: null });
    must(takeUp(state, tx, ctx, taking, made), "a proposal's uptake");
    return accept({ made, cascade });
  });
  return must(held, "a participant taken up");
}

/** Marks a participant replaced by another, or by nobody (`''`), with who did it, when and why; `null` for why where the
 *  source's own later row did. Answers what a cascade is set off over. */
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
export function giveWay(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  old: Row,
  to: ParticipantId | "",
  reason: string | null,
): Moved {
  runIn(
    tx,
    sql`UPDATE ${PARTICIPANT} SET replaced_by = ${to}, replaced_author = ${ctx.caller}, replaced_at = ${state.now()}, replaced_reason = ${reason} WHERE id = ${text(old.id)}`,
  );
  return {
    fact: text(old.id) as ParticipantId,
    event: text(old.event) as EventId,
    cause: "participant_corrected",
    readers: readersOf(state, text(old.attestation), tx),
  };
}

/** Puts a participant in place of the one given, with the entity or the vote it is corrected to and all else as it
 *  stood; the one given stays, replaced (`giveWay`). `stated` is given where its attestation now names another. Answers
 *  the new one, and what a cascade is set off over. */
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
export function replaceParticipant(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  old: Row,
  to: { readonly entity?: EntityId; readonly stated?: EntityId; readonly vote?: string | null },
  reason: string | null,
): { readonly participant: Participant; readonly moved: Moved } {
  const id = holdParticipant(state, tx, ctx, {
    event: text(old.event),
    entity: to.entity ?? text(old.entity),
    stated: to.stated ?? text(old.stated),
    role: text(old.role),
    attestation: text(old.attestation),
    vote: to.vote !== undefined ? to.vote : textOrNull(old.vote),
  });
  const moved = giveWay(state, tx, ctx, old, id, reason);
  const [row] = runIn(tx, sql`SELECT * FROM ${PARTICIPANT} WHERE id = ${id}`);
  return { participant: participantOf(row ?? {}), moved };
}

/** Corrects a participant forward to the entity it now resolves to: the corrected participant stays, replaced, with
 *  who, when and why; the cascade is set off over the participant and over its event, whose dependents may rest on
 *  who took part without citing the participant. A correction to the entity the participant already names changes
 *  nothing: the participant is answered as it stands, and nothing is set off. */
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
export async function correctParticipantRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly participant: Participant; readonly cascade: CascadeReach },
  "arguments_malformed" | "not_a_member" | "part_unknown" | "entity_unknown" | "text_malformed"
> {
  const args = parseCorrectParticipant(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const [old] = state.rows(
    sql`SELECT * FROM ${PARTICIPANT} WHERE id = ${args.value.participant} AND replaced_by IS NULL`,
  );
  if (old === undefined) return refuse("part_unknown");
  const event = seenStanding(state, ctx, old.event);
  if (event === null || !attestationOfEventSeen(state, ctx, event, old.attestation)) return refuse("part_unknown");
  const entity = entityHeld(state, ctx, args.value.entity);
  if (entity === null) return refuse("entity_unknown");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  if (entity === old.entity) return accept({ participant: participantOf(old), cascade: NOTHING_MOVED });
  return inTransaction(state, ctx, (tx) => {
    const { participant, moved } = replaceParticipant(state, tx, ctx, old, { entity }, reason);
    return accept({ participant, cascade: setOff(state, tx, ctx, [moved]) });
  });
}

/** Withdraws somebody who took no part: the participant stays, marked with who, when and why, and counts for nothing from
 *  then on. What rests on it, or on its event, is told as of a correction. */
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
export async function withdrawParticipantRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly participant: Participant; readonly cascade: CascadeReach },
  "arguments_malformed" | "not_a_member" | "part_unknown" | "text_malformed"
> {
  const args = parseWithdrawParticipant(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const [old] = state.rows(
    sql`SELECT * FROM ${PARTICIPANT} WHERE id = ${args.value.participant} AND replaced_by IS NULL`,
  );
  const event = old === undefined ? null : seenStanding(state, ctx, old.event);
  if (old === undefined || event === null || !attestationOfEventSeen(state, ctx, event, old.attestation))
    return refuse("part_unknown");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  return inTransaction(state, ctx, (tx) => {
    const cascade = setOff(state, tx, ctx, [giveWay(state, tx, ctx, old, "", reason)]);
    return accept({ participant: participantOf(old), cascade });
  });
}

// ---- merge and split ----

/** Merges the absorbed event into the kept one: its attestations, participants, choices, concerns, relations and
 *  aliases move, and its id becomes an alias of the kept event. Each statement moves with the attestation stating it,
 *  though the kept event holds the same from another. The kept event's governing attestation stays governing, as each
 *  call sees it, and so do its kind, status and where, and the larger event it is held within; what the absorbed one was
 *  held within comes behind it. Nothing is left that has the kept event lie within itself or concern itself. Where a date moves, for the kept
 *  event or for what rested on the absorbed one's, or either comes to be read with somebody who took part in the other,
 *  the cascade is set off. What is taken from the absorbed event is kept piece by piece, so that the two can be parted
 *  again (`partEventsRun`). */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
export async function mergeEventsRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly event: Event; readonly cascade: CascadeReach },
  "arguments_malformed" | "not_a_member" | "event_unknown" | "text_malformed" | "when_stale"
> {
  const args = parseMerge(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const keep = seenStanding(state, ctx, args.value.keep);
  const absorb = seenStanding(state, ctx, args.value.absorb);
  if (keep === null || absorb === null) return refuse("event_unknown");
  if (keep === absorb) return refuse("arguments_malformed");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  const reached = inTransaction(state, ctx, (tx) => {
    const now = state.now();
    for (const event of [keep, absorb]) settleFirst(state, tx, ctx, event);
    const [kept, absorbed] = [dateHeld(state, tx, keep), dateHeld(state, tx, absorb)];
    // Each date is told by the ids that gave it until now.
    const [keptBy, absorbedBy] = [idsOfEvent(tx, keep), idsOfEvent(tx, absorb)];
    const gained = [
      ...cameToRead(state, tx, ctx, keptBy, { own: keep, others: absorb, isToJoin: true }),
      ...cameToRead(state, tx, ctx, absorbedBy, { own: absorb, others: keep, isToJoin: true }),
      ...statedNoMore(state, tx, ctx, keptBy, { own: keep, others: absorb }),
      ...statedNoMore(state, tx, ctx, absorbedBy, { own: absorb, others: keep }),
    ];
    keepPieces(state, tx, keep, absorb);
    // Each is chosen again, the governing one last, so that whichever of them a call may see, the one that governed for
    // it still does; so does one that was withdrawn, once it is brought back.
    // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
    for (const { id } of [...datedInOrder(state.asBefore(), tx, keep)].reverse())
      runIn(
        tx,
        sql`INSERT INTO ${CHOICE} (event, attestation, reason, author, made_at) VALUES (${keep}, ${id}, ${reason}, ${ctx.caller}, ${now})`,
      );
    runIn(tx, sql`UPDATE ${ATTESTATION} SET event = ${keep} WHERE event = ${absorb}`);
    runIn(tx, sql`UPDATE ${PARTICIPANT} SET event = ${keep} WHERE event = ${absorb}`);
    runIn(tx, sql`UPDATE ${CHOICE} SET event = ${keep} WHERE event = ${absorb}`);
    // The kept event's statements are numbered after the absorbed one's, so that its kind, status and where stay
    // as they were.
    for (const { seq } of runIn(tx, sql`SELECT seq FROM ${STATED} WHERE event = ${keep} ORDER BY seq`)) {
      const next = nextSeq(tx, STATED);
      runIn(tx, sql`UPDATE ${STATED} SET seq = ${next} WHERE seq = ${Number(seq)}`);
      runIn(tx, sql`UPDATE ${PIECE} SET n = ${next} WHERE what IN ('stated', 'stated_kept') AND n = ${Number(seq)}`);
    }
    runIn(tx, sql`UPDATE ${STATED} SET event = ${keep} WHERE event = ${absorb}`);
    // canon:p80hn5 — A fact from a public document follows that document's visibility
    runIn(
      tx,
      sql`INSERT INTO ${CONCERN} (event, target, attestation) SELECT ${keep}, target, attestation FROM ${CONCERN} WHERE event = ${absorb} ON CONFLICT DO NOTHING`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${CONCERN} (event, target, attestation) SELECT event, ${keep}, attestation FROM ${CONCERN} WHERE target = ${absorb} ON CONFLICT DO NOTHING`,
    );
    runIn(
      tx,
      sql`DELETE FROM ${CONCERN} WHERE event = ${absorb} OR target = ${absorb} OR (event = ${keep} AND target = ${keep})`,
    );
    runIn(tx, sql`UPDATE ${RELATION} SET from_event = ${keep} WHERE from_event = ${absorb}`);
    runIn(tx, sql`UPDATE ${RELATION} SET to_event = ${keep} WHERE to_event = ${absorb}`);
    runIn(tx, sql`UPDATE ${ALIAS} SET event = ${keep} WHERE event = ${absorb}`);
    runIn(
      tx,
      sql`INSERT INTO ${WITHIN} (event, larger, attestation) SELECT ${keep}, larger, attestation FROM ${WITHIN} WHERE event = ${absorb} ORDER BY seq ON CONFLICT DO NOTHING`,
    );
    runIn(tx, sql`DELETE FROM ${WITHIN} WHERE event = ${absorb}`);
    runIn(tx, sql`UPDATE ${WITHIN} SET larger = ${keep} WHERE larger = ${absorb}`);
    // Neither lies within the other any more. A longer way round is judged at each read, by what the call may see
    // (`upwardFrom`), so nothing is taken from whoever sees only a part of it.
    // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
    runIn(tx, sql`DELETE FROM ${WITHIN} WHERE event = ${keep} AND larger = ${keep}`);
    const between = runIn(
      tx,
      sql`SELECT id FROM ${RELATION} WHERE from_event = ${keep} AND to_event = ${keep} AND withdrawn_at IS NULL ORDER BY seq`,
    );
    runIn(
      tx,
      sql`UPDATE ${RELATION} SET withdrawn_by = ${ctx.caller}, withdrawn_at = ${now}, withdrawn_reason = ${reason} WHERE from_event = ${keep} AND to_event = ${keep} AND withdrawn_at IS NULL`,
    );
    for (const { id } of between) tellRelation(tx, now, text(id), "withdrawn");
    // What cites either event now answers to every relation of both, though its own end didn't move.
    // canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
    const borne = sql`SELECT id FROM ${RELATION} WHERE ${keep} IN (from_event, to_event) AND withdrawn_at IS NULL ORDER BY seq`;
    for (const { id } of runIn(tx, borne)) tellRelation(tx, now, text(id), "recorded");
    runIn(tx, sql`UPDATE ${EVENT} SET absorbed_into = ${keep} WHERE id = ${absorb}`);
    runIn(tx, sql`DELETE FROM ${WHEN} WHERE event = ${absorb}`);
    logChange(state, tx, ctx, keep, "merged_in", absorb, reason);
    logChange(state, tx, ctx, absorb, "merged_into", keep, reason);
    rebuildWhen(state, tx, keep);
    const merged = dateHeld(state, tx, keep);
    const facts = [
      ...movedEvent(keptBy, movedSince(state, tx, ctx, kept, merged)),
      ...movedEvent(absorbedBy, movedSince(state, tx, ctx, absorbed, merged)),
      ...gained,
    ];
    return accept(facts.length === 0 ? NOTHING_MOVED : setOff(state, tx, ctx, facts));
  });
  return reached.ok ? accept({ event: readBack(state, ctx, keep), cascade: reached.value }) : reached;
}

/** Whether these are all that the call sees of one of two events that were joined: as a new event they would leave behind
 *  what was kept by the id of their own, which a parting gives back. Of a joining that the call isn't told of, nothing is
 *  said: to it they are papers of one event. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function isParting(state: TimeState, ctx: CallContext, event: EventId, moving: readonly string[]): boolean {
  const isWhole = (side: readonly string[]): boolean => {
    const seen = side.filter((id) => attestationOfEventSeen(state, ctx, event, id));
    return seen.length > 0 && seen.every((id) => moving.includes(id));
  };
  return idsRead(state, event).some((id) => {
    const joining = id === event ? null : joiningOf(state, ctx, id);
    return joining !== null && (isWhole(joining.own) || isWhole(joining.other));
  });
}

/** Splits an event: the attestations named, and the participants and choices resting on them, move to a new event of
 *  the same kind, status, place and concerns, as whatever wasn't withdrawn states them; both whens are rebuilt; where the kept event's date moves, or somebody is read in it
 *  no more, the cascade is set off. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export async function splitEventRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly kept: Event; readonly split: Event; readonly cascade: CascadeReach },
  | "arguments_malformed"
  | "not_a_member"
  | "event_unknown"
  | "part_unknown"
  | "split_empty"
  | "events_joined"
  | "text_malformed"
  | "when_stale"
> {
  const args = parseSplit(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const event = seenStanding(state, ctx, args.value.event);
  if (event === null) return refuse("event_unknown");
  const moving = [...new Set(args.value.attestations)];
  if (moving.length === 0 || moving.length > LIST_MAX) return refuse("arguments_malformed");
  const held = state.rows(sql`SELECT id FROM ${ATTESTATION} WHERE event = ${event}`).map((row) => text(row.id));
  const unknown = moving.filter((id) => !held.includes(id) || !attestationOfEventSeen(state, ctx, event, id));
  if (unknown.length > 0) return refuse("part_unknown", { items: unknown as never[] });
  // An attestation the call may not see is answered as absent: one the call sees must stay, or the kept event would
  // be one it no longer sees, and whether any it may not see stay is not told.
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  if (held.filter((id) => attestationOfEventSeen(state, ctx, event, id)).length <= moving.length)
    return refuse("split_empty");
  if (isParting(state, ctx, event, moving)) return refuse("events_joined");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  const list = canonicalJson(moving);
  const done = inTransaction(state, ctx, (tx) => {
    const split = (): EventId => {
      const id = newEventId(state, tx);
      const now = state.now();
      // What was withdrawn from the event states nothing of the new one.
      const withdrawn = withdrawnIn(state, event, tx);
      const out = canonicalJson([...withdrawn]);
      runIn(
        tx,
        sql`INSERT INTO ${EVENT} (id, kind, absorbed_into, author, made_at) SELECT ${id}, kind, NULL, ${ctx.caller}, ${now} FROM ${EVENT} WHERE id = ${event}`,
      );
      runIn(
        tx,
        sql`INSERT INTO ${CONCERN} (event, target, attestation) SELECT ${id}, target, attestation FROM ${CONCERN} WHERE event = ${event} AND attestation NOT IN (SELECT value FROM json_each(${out}))`,
      );
      runIn(
        tx,
        sql`INSERT INTO ${WITHIN} (event, larger, attestation) SELECT ${id}, larger, attestation FROM ${WITHIN} WHERE event = ${event} AND attestation NOT IN (SELECT value FROM json_each(${out})) ORDER BY seq`,
      );
      runIn(
        tx,
        sql`INSERT INTO ${STATED} (event, part, value, attestation, put_off_from, by_row, author, made_at) SELECT ${id}, part, value, attestation, put_off_from, by_row, author, made_at FROM ${STATED} WHERE event = ${event} AND attestation NOT IN (SELECT value FROM json_each(${out})) ORDER BY seq`,
      );
      if (withdrawn.size > 0)
        for (const { seq, put_off_from } of runIn(
          tx,
          sql`SELECT seq, put_off_from FROM ${STATED} WHERE event = ${id} AND put_off_from IS NOT NULL`,
        ))
          runIn(
            tx,
            sql`UPDATE ${STATED} SET put_off_from = ${keptWithout(text(put_off_from), withdrawn)} WHERE seq = ${Number(seq)}`,
          );
      runIn(tx, sql`UPDATE ${ATTESTATION} SET event = ${id} WHERE id IN (SELECT value FROM json_each(${list}))`);
      runIn(
        tx,
        sql`UPDATE ${PARTICIPANT} SET event = ${id} WHERE attestation IN (SELECT value FROM json_each(${list}))`,
      );
      runIn(tx, sql`UPDATE ${CHOICE} SET event = ${id} WHERE attestation IN (SELECT value FROM json_each(${list}))`);
      logChange(state, tx, ctx, event, "split_out", id, reason);
      logChange(state, tx, ctx, id, "split_from", event, reason);
      rebuildWhen(state, tx, event);
      rebuildWhen(state, tx, id);
      return id;
    };
    const { done: id, cascade } = telling(state, tx, ctx, event, split, (other) =>
      cameToRead(state, tx, ctx, idsOfEvent(tx, event), { own: event, others: other, isToJoin: false }),
    );
    return accept({ id, cascade });
  });
  if (!done.ok) return done;
  return accept({
    kept: readBack(state, ctx, event),
    split: readBack(state, ctx, done.value.id),
    cascade: done.value.cascade,
  });
}

// ---- relations ----

/** Relates two events by a kind of the closed list, resting on an attestation; `precedes` only where the dates leave
 *  the order undetermined, and `within` never so that an event lies within itself. A relation already standing with
 *  the same attestation is answered, not held twice. */
// canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
// canon:rbda4a — "Precedes" is a cited order a member records only where the dates leave the order undetermined
// canon:4gc66g — Cause is stated, never inferred, and a source's stated cause is held as that source's claim
// canon:xhc8th — Event relations are kept apart from the lines between organizations and from the relations between laws
export function relateEventsNow(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
  unchecked: UncheckedBound | null,
  taking: Taking | null = null,
): Outcome<
  EventRelation,
  | "arguments_malformed"
  | "not_a_member"
  | "event_unknown"
  | "vocabulary_unknown"
  | "passage_unknown"
  | "part_unknown"
  | "order_settled"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
  | "text_malformed"
  | "date_malformed",
  OffendingItems
> {
  const args = parseRelate(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const from = seenStanding(state, ctx, args.value.from);
  const to = seenStanding(state, ctx, args.value.to);
  if (from === null || to === null) return refuse("event_unknown");
  if (from === to) return refuse("arguments_malformed");
  const kind = args.value.kind;
  if (!(RELATION_KINDS as readonly string[]).includes(kind)) return refuse("vocabulary_unknown");
  const attestation = givenAttestation(state, ctx, args.value.attestation, null, true);
  if (typeof attestation === "string") return refuse(attestation);
  // A stated cause is held only as a source's claim, so it rests on the document that states it, and on nobody's word.
  // canon:4gc66g — Cause is stated, never inferred, and a source's stated cause is held as that source's claim
  if (kind === "stated_cause" && isOpen(attestation.form)) return refuse("arguments_malformed");
  const fence = hypothesisFence(state, [args.value.from, args.value.to, attestation.passage?.document ?? null]);
  if (fence !== null) return fence;
  if (kind === "precedes" && order(seenWhen(state, ctx, from), seenWhen(state, ctx, to)) !== "undetermined")
    return refuse("order_settled");
  if (kind === "within" && withinLoops(state, ctx, null, from, to)) return refuse("arguments_malformed");
  return inTransaction(state, ctx, (tx) => {
    const answer = (id: string) => {
      if (taking !== null) must(takeUp(state, tx, ctx, taking, id), "a proposal's uptake");
      return accept(relationOf(state, ctx, tx, id));
    };
    const held = sameRelation(state, tx, { kind, from, to }, attestation);
    if (held !== null) return answer(held);
    const att = holdAttestation(state, tx, ctx, null, attestation, unchecked);
    const seq = nextSeq(tx, RELATION);
    const id = must(allocateId(tx, RELATION_ID, state.year(), null), "a relation's id");
    const now = state.now();
    runIn(
      tx,
      sql`INSERT INTO ${RELATION} (seq, id, kind, from_event, to_event, attestation, author, made_at) VALUES (${seq}, ${id}, ${kind}, ${from}, ${to}, ${att}, ${ctx.caller}, ${now})`,
    );
    tellRelation(tx, now, id, "recorded");
    return answer(id);
  });
}

export const relateEventsRun = (state: TimeState, ctx: CallContext, given: unknown) =>
  attested(state, ctx, given, (unchecked) => relateEventsNow(state, ctx, given, unchecked));

/** An event's when as the call may see it, or `null`. */
function seenWhen(state: TimeState, ctx: CallContext, event: EventId): DateTime | null {
  const view = eventView(state, ctx, event, true);
  return typeof view === "string" ? null : (view.when as DateTime | null);
}

/** Withdraws a standing relation, the withdrawal kept with who, when and why. One whose attestation or either event the
 *  call doesn't see is answered as one never held. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function withdrawEventRelationRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly relation: EventRelation["id"] },
  "arguments_malformed" | "not_a_member" | "part_unknown" | "text_malformed"
> {
  const args = parseWithdrawRelation(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const [row] = state.rows(
    sql`SELECT id, attestation, from_event, to_event FROM ${RELATION} WHERE id = ${args.value.relation} AND withdrawn_at IS NULL`,
  );
  const isSeen =
    row !== undefined &&
    attestationIdSeen(state, ctx, text(row.attestation)) &&
    [row.from_event, row.to_event].every((end) => seenStanding(state, ctx, end) !== null);
  if (!isSeen) return refuse("part_unknown");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  return inTransaction(state, ctx, (tx) => {
    const now = state.now();
    runIn(
      tx,
      sql`UPDATE ${RELATION} SET withdrawn_by = ${ctx.caller}, withdrawn_at = ${now}, withdrawn_reason = ${reason} WHERE id = ${text(row.id)}`,
    );
    tellRelation(tx, now, text(row.id), "withdrawn");
    return accept({ relation: text(row.id) as EventRelation["id"] });
  });
}

// ---- aliases ----

/** Makes an old act's identifier an alias of an event; the same alias given again is answered, one aliasing another
 *  event refused. */
// canon:ca7gvc — The act a determination judges is an event
export async function aliasActRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<Event, "arguments_malformed" | "not_a_member" | "text_malformed" | "event_unknown" | "act_aliased"> {
  const args = parseAliasAct(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  const act = idText(args.value.act);
  if (act === null) return refuse("arguments_malformed");
  const event = seenStanding(state, ctx, args.value.event);
  if (event === null) return refuse("event_unknown");
  const [held] = state.rows(sql`SELECT event FROM ${ALIAS} WHERE act = ${act}`);
  if (held !== undefined && standing(state, held.event) !== event) return refuse("act_aliased");
  if (held === undefined) {
    const done = inTransaction(state, ctx, (tx) => {
      runIn(
        tx,
        sql`INSERT INTO ${ALIAS} (act, event, author, made_at) VALUES (${act}, ${event}, ${ctx.caller}, ${state.now()})`,
      );
      logChange(state, tx, ctx, event, "act_aliased", act, reason);
      return accept(true);
    });
    if (!done.ok) return done;
  }
  return accept(readBack(state, ctx, event));
}
