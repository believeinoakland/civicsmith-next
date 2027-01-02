// The slots higher packages fill at startup, and the reads time offers through its handle to the packages above.
import type { Grade } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { NotedField, RemovedNote } from "@civicsmith/kernel-passages";
import type { DocumentId, Page } from "@civicsmith/substrate-entities";
import type {
  AttestationId,
  DatedFact,
  DatedFactId,
  DayReader,
  Event,
  EventBefore,
  EventDetails,
  EventId,
  EventKind,
  EventOffs,
  EventsAsked,
  EventsConcerning,
  EventWindow,
  EventWithdrawal,
  FollowReader,
  HypothesisTest,
  LimitedTo,
  SlotClosed,
  SourceNameTaken,
  TeamEvent,
  TeamTime,
  Time,
  TimelineSource,
} from "../contract.ts";
import { standingTo } from "./apart.ts";
import { datedFactOfRun, daysStatedRun, ownDaysRun, statedOrderRun } from "./dated-facts.ts";
import {
  eventDocumentsRun,
  eventIdsConcerningRun,
  eventOfRun,
  eventsConcerningRun,
  eventsListedRun,
  eventsOfDaysRun,
  PAGE_MAX,
} from "./event-reads.ts";
import {
  attestationIdSeen,
  attestationsTo,
  attestedOnce,
  dateGiven,
  daysPutOffFrom,
  detailsSeen,
  eventDateHeldRun,
  eventIdOf,
  eventView,
  hypothesisFence,
  limitedToOf,
  offsSeen,
  seenOrGoneOf,
  standing,
  withdrawnSeen,
} from "./events.ts";
import { idsSeenBy, type KnownThrough, knownThrough, lostOf } from "./ids-seen.ts";
import { movesGone, movesOn } from "./moves-seen.ts";
import { hopGrade } from "./neighbours.ts";
import { accept, refuse } from "./outcome.ts";
import { beforeOfEntity, knownAs, lastChange, thenOf, undoneTold, withdrawalOf } from "./put-right.ts";
import { eventsRemoved as eventsRemovedOf } from "./removed.ts";
import { type KindNames, TimeState } from "./state.ts";
import { teamTimeOf } from "./team-time.ts";

const NAME = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

/** Fills a slot that takes one filler, unless time has served a call or the slot is filled. */
function fillOnce(state: TimeState, filled: boolean, fill: () => void): Outcome<true, SlotClosed> {
  if (state.served || filled) return refuse("slot_closed");
  fill();
  return accept(true);
}

/** The names of time's kinds; giving them closes no slot, since they are asked at startup. */
export const eventKinds = (time: Time): KindNames => TimeState.of(time).names();

export function registerTimelineSource(
  time: Time,
  name: string,
  source: TimelineSource,
): Outcome<true, SlotClosed | SourceNameTaken> {
  const { served, slots } = TimeState.of(time);
  if (served) return refuse("slot_closed");
  if (!NAME.test(name) || slots.sources.has(name)) return refuse("source_name_taken");
  slots.sources.set(name, source);
  return accept(true);
}

export function registerHypothesisTest(time: Time, test: HypothesisTest): Outcome<true, SlotClosed> {
  const state = TimeState.of(time);
  return fillOnce(state, state.slots.hypothesis !== null, () => {
    state.slots.hypothesis = test;
  });
}

// canon:8ghvb1 — Undetermined is a first-class answer
export function registerDayReader(time: Time, reader: DayReader): Outcome<true, SlotClosed> {
  const state = TimeState.of(time);
  return fillOnce(state, state.slots.days !== null, () => {
    state.slots.days = reader;
  });
}

export function registerFollowReader(time: Time, reader: FollowReader): Outcome<true, SlotClosed> {
  const state = TimeState.of(time);
  return fillOnce(state, state.slots.follows !== null, () => {
    state.slots.follows = reader;
  });
}

export function eventOf(
  time: Time,
  ctx: CallContext,
  id: unknown,
): Outcome<Event, "arguments_malformed" | "event_unknown" | "when_stale"> {
  return eventOfRun(TimeState.of(time).serve(), ctx, id);
}

export const eventPutOffFrom = (
  time: Time,
  ctx: CallContext,
  event: Pick<Event, "id" | "status" | "putOff" | "when">,
  zones: readonly string[] = [],
): TeamEvent["putOffFrom"] => daysPutOffFrom(TimeState.of(time).serve(), ctx, event.id, dateGiven(event), zones);

export const eventDateHeld = (time: Time, id: unknown): Event["when"] =>
  eventDateHeldRun(TimeState.of(time).serve(), id);

/** What was withdrawn of an event that the call sees no more, as whoever could see it may read; or, `beside`, of one that
 *  it still sees too. One joined since to another that the call sees is told as it was (`sidesOf`). */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function eventWithdrawn(time: Time, ctx: CallContext, id: string, beside = false): readonly EventWithdrawal[] {
  const state = TimeState.of(time).serve();
  const [asked, event] = [eventIdOf(id), standing(state, id)];
  if (asked === null || event === null) return [];
  const isSeen = attestationsTo(state, ctx, asked).length > 0;
  const marked = isSeen && !beside ? [] : withdrawnSeen(state, ctx, asked);
  if (marked.length === 0) return [];
  const then = isSeen ? { id: event, rows: marked } : thenOf(state, event, asked, marked);
  return then.rows.map((row) => withdrawalOf(state, row, then.id));
}

export const eventsBefore = (time: Time, ctx: CallContext, entity: Id<string>): readonly EventBefore[] =>
  beforeOfEntity(TimeState.of(time).serve(), ctx, entity);

export const eventsUndone = (time: Time, ctx: CallContext, event: Id<string>): readonly EventBefore[] =>
  undoneTold(TimeState.of(time).serve(), ctx, event);

export const eventsMoved = (time: Time): string => lastChange(TimeState.of(time).serve());

export const eventAttestedOnce = (time: Time, id: Id<string>): readonly (readonly DocumentId[])[] =>
  attestedOnce(TimeState.of(time).serve(), id) as readonly (readonly DocumentId[])[];

export const eventsRemoved = (
  time: Time,
  ctx: CallContext,
  asked: EventsAsked,
  about: NotedField["about"],
): readonly RemovedNote[] => eventsRemovedOf(TimeState.of(time).serve(), ctx, asked, about);

export const eventMovesGone = (
  time: Time,
  changes: Parameters<typeof movesGone>[1],
): readonly (readonly DocumentId[])[] =>
  movesGone(TimeState.of(time).serve(), changes) as readonly (readonly DocumentId[])[];

export const eventMovesOn = (time: Time, changes: Parameters<typeof movesOn>[1]): readonly (readonly DocumentId[])[] =>
  movesOn(TimeState.of(time).serve(), changes) as readonly (readonly DocumentId[])[];

export const eventIdsSeen = (time: Time, ctx: CallContext, id: Id<string>) =>
  idsSeenBy(TimeState.of(time).serve(), ctx, id).map((one) => ({
    ...one,
    by: one.by.map(({ since, documents }) => ({ since, documents })),
  }));

export const knownBy = (
  time: Time,
  ctx: CallContext,
  id: Id<string>,
  at: Instant | null,
  as: Id<string> = id,
): readonly (readonly Id<string>[])[] =>
  knownThrough(TimeState.of(time).serve(), ctx, id, at, as).map((one) => one.documents);

export const knownByEach = (
  time: Time,
  ctx: CallContext,
  id: Id<string>,
  at: Instant | null,
  as: Id<string> = id,
): readonly KnownThrough[] => knownThrough(TimeState.of(time).serve(), ctx, id, at, as);

export const eventLost = (time: Time, ctx: CallContext, id: Id<string>, at: Instant | null) =>
  lostOf(TimeState.of(time).serve(), ctx, id, at);

export const eventKnownAs = (time: Time, ctx: CallContext, id: Id<string>): EventId =>
  knownAs(TimeState.of(time).serve(), ctx, id);

/** When what the call keeps of these events is held as made, each by the id that it knows the event by: the instant given;
 *  or, where the call is told of what is kept by that id only from a joining on, the first after that, to the second or
 *  the millisecond as the one given. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function keptAt(time: Time, ctx: CallContext, events: readonly Id<string>[], at: Instant): Instant {
  const state = TimeState.of(time).serve();
  const [unit, precision] = at.includes(".") ? ([1, "millisecond"] as const) : ([1000, "second"] as const);
  const from = events.flatMap((event) => {
    const id = eventKnownAs(time, ctx, event);
    const since = idsSeenBy(state, ctx, id).find((one) => one.id === id)?.since ?? null;
    return since === null ? [] : [(Math.floor(Date.parse(since) / unit) + 1) * unit];
  });
  return from.every((one) => one <= Date.parse(at)) ? at : instantAt(Math.max(...from), precision);
}

export function datedFactOf(time: Time, ctx: CallContext, id: DatedFactId): DatedFact | null {
  return datedFactOfRun(TimeState.of(time).serve(), ctx, id);
}

// canon:8ghvb1 — Undetermined is a first-class answer
export function isDayUnfound(
  time: Time,
  ctx: CallContext,
  { when, attestations }: Pick<Event, "when" | "attestations">,
): boolean {
  if (when === null || attestations.find((one) => one.governs)?.inText !== false) return false;
  return !attestations.some(({ by, inText }) => {
    const fact = "datedFact" in by && inText !== false ? datedFactOf(time, ctx, by.datedFact) : null;
    if (fact === null || fact.stale !== undefined) return false;
    const { value, precision, zone } = fact.value;
    return value === when.value && precision === when.precision && zone === when.zone;
  });
}

export function statedOrder(time: Time, ctx: CallContext, documents: readonly DocumentId[]) {
  return statedOrderRun(TimeState.of(time).serve(), ctx, documents);
}

export const ownDaysOf = (time: Time, ctx: CallContext, documents: readonly DocumentId[]): readonly (string | null)[] =>
  ownDaysRun(TimeState.of(time).serve(), ctx, documents);

export const daysStated = (
  time: Time,
  ctx: CallContext,
  documents: readonly DocumentId[],
  found?: Parameters<typeof daysStatedRun>[3],
) => daysStatedRun(TimeState.of(time).serve(), ctx, documents, found);

export function eventDocuments(
  time: Time,
  ctx: CallContext,
  id: unknown,
): Outcome<readonly DocumentId[], "arguments_malformed" | "event_unknown" | "when_stale"> {
  return eventDocumentsRun(TimeState.of(time).serve(), ctx, id);
}

// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
export function eventsListed(
  time: Time,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Outcome<Page<Event>, "arguments_malformed" | "position_malformed"> {
  return eventsListedRun(TimeState.of(time).serve(), ctx, after, limit);
}

export const EVENTS_CONCERNING_MAX = PAGE_MAX;

export function eventsConcerning(
  time: Time,
  ctx: CallContext,
  entity: unknown,
  kinds: readonly EventKind[] | null,
  limit: number,
  window: EventWindow | null = null,
): Outcome<EventsConcerning, "arguments_malformed" | "date_malformed" | "entity_unknown" | "vocabulary_unknown"> {
  return eventsConcerningRun(TimeState.of(time).serve(), ctx, entity, kinds, limit, window);
}

export function eventIdsConcerning(
  time: Time,
  ctx: CallContext,
  entity: unknown,
  kind: EventKind,
): Outcome<readonly EventId[], "entity_unknown" | "vocabulary_unknown"> {
  return eventIdsConcerningRun(TimeState.of(time).serve(), ctx, entity, kind);
}

export function eventsOfDays(
  time: Time,
  ctx: CallContext,
  kinds: readonly EventKind[],
  window: { readonly from: string; readonly to: string },
  limit: number,
): Outcome<EventsConcerning, "arguments_malformed" | "date_malformed"> {
  return eventsOfDaysRun(TimeState.of(time).serve(), ctx, kinds, window, limit);
}

export function eventDetails(time: Time, ctx: CallContext, id: Id<string>): EventDetails | null {
  const state = TimeState.of(time).serve();
  const event = standingTo(state, ctx, id);
  if (event === null || typeof eventView(state, ctx, event, true) === "string") return null;
  return detailsSeen(state, ctx, event);
}

export function eventListed(time: Time, ctx: CallContext, id: Id<string>): Event | null {
  const state = TimeState.of(time).serve();
  const event = standingTo(state, ctx, id);
  const view = event === null ? null : eventView(state, ctx, event, true);
  return typeof view === "string" ? null : view;
}

export function eventOffs(time: Time, ctx: CallContext, id: Id<string>, whole = false): EventOffs | null {
  const state = TimeState.of(time).serve();
  const event = standingTo(state, ctx, id);
  return event === null ? null : offsSeen(state, ctx, event, whole);
}

export const limitedTo = (time: Time, id: AttestationId | Id<string>): LimitedTo =>
  limitedToOf(TimeState.of(time).serve(), id);

export const seenOrGone = (time: Time, ctx: CallContext, id: AttestationId | Id<string>, to: LimitedTo): boolean =>
  seenOrGoneOf(TimeState.of(time).serve(), ctx, id, to);

export function attestationSeen(time: Time, ctx: CallContext, id: AttestationId): boolean {
  return attestationIdSeen(TimeState.of(time).serve(), ctx, id);
}

export function eventGrade(event: Pick<Event, "attestations">): Grade {
  const governing = event.attestations.find((one) => one.governs);
  return governing === undefined ? { scale: "connection", letter: null } : hopGrade(governing.grade);
}

// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
export function noHypothesisCited(
  time: Time,
  ids: readonly Id<string>[],
): Outcome<true, "hypothesis_cited" | "hypotheses_unreadable", OffendingItems> {
  return hypothesisFence(TimeState.of(time).serve(), ids) ?? accept(true);
}

// canon:m3nb22 — A count is a disclosure
export function teamTime(time: Time, ctx: CallContext, zones: readonly string[] = []): TeamTime {
  return teamTimeOf(TimeState.of(time).serve(), ctx, zones);
}
