// The slots higher packages fill at startup, and the reads time offers through its handle to the packages above.
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { DocumentId } from "@civicsmith/substrate-entities";
import type {
  CascadeFeedPosition,
  DueAsk,
  Event,
  EventKind,
  EventsConcerning,
  FollowReader,
  HypothesisTest,
  InForceResolver,
  LiveDeadlineSource,
  OverduePosition,
  OverdueRaised,
  SlotClosed,
  SourceNameTaken,
  Time,
  TimelineSource,
} from "../contract.ts";
import { cascadesAfterRun } from "./cascade.ts";
import { dueDateRun } from "./due.ts";
import { eventDocumentsRun, eventOfRun, eventsConcerningRun, PAGE_MAX } from "./event-reads.ts";
import { accept, refuse } from "./outcome.ts";
import { overdueRaisedRun } from "./scan.ts";
import { type KindNames, TimeState } from "./state.ts";

const NAME = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

/** Fills a slot that takes one filler, unless time has served a call or the slot is filled. */
function fillOnce(state: TimeState, filled: boolean, fill: () => void): Outcome<true, SlotClosed> {
  if (state.served || filled) return refuse("slot_closed");
  fill();
  return accept(true);
}

/** Adds a named source, unless time has served a call, the name is malformed or another source holds it. */
function fillNamed<S>(
  state: TimeState,
  into: Map<string, S>,
  name: string,
  source: S,
): Outcome<true, SlotClosed | SourceNameTaken> {
  if (state.served) return refuse("slot_closed");
  if (!NAME.test(name) || into.has(name)) return refuse("source_name_taken");
  into.set(name, source);
  return accept(true);
}

export function registerInForceResolver(time: Time, resolver: InForceResolver): Outcome<true, SlotClosed> {
  const state = TimeState.of(time);
  return fillOnce(state, state.slots.inForce !== null, () => {
    state.slots.inForce = resolver;
  });
}

export function registerTimelineSource(
  time: Time,
  name: string,
  source: TimelineSource,
): Outcome<true, SlotClosed | SourceNameTaken> {
  const state = TimeState.of(time);
  return fillNamed(state, state.slots.sources, name, source);
}

export function registerGoverningLines(time: Time, kinds: readonly RelationshipKindName[]): Outcome<true, SlotClosed> {
  const state = TimeState.of(time);
  return fillOnce(state, state.slots.lines !== null, () => {
    state.slots.lines = [...kinds];
  });
}

export function registerHypothesisTest(time: Time, test: HypothesisTest): Outcome<true, SlotClosed> {
  const state = TimeState.of(time);
  return fillOnce(state, state.slots.hypothesis !== null, () => {
    state.slots.hypothesis = test;
  });
}

export function registerFollowReader(time: Time, reader: FollowReader): Outcome<true, SlotClosed> {
  const state = TimeState.of(time);
  return fillOnce(state, state.slots.follows !== null, () => {
    state.slots.follows = reader;
  });
}

export function registerLiveDeadlines(
  time: Time,
  name: string,
  source: LiveDeadlineSource,
): Outcome<true, SlotClosed | SourceNameTaken> {
  const state = TimeState.of(time);
  return fillNamed(state, state.slots.deadlines, name, source);
}

export function eventOf(
  time: Time,
  ctx: CallContext,
  id: unknown,
): Outcome<Event, "arguments_malformed" | "event_unknown" | "when_stale"> {
  return eventOfRun(TimeState.of(time).serve(), ctx, id);
}

export function eventDocuments(
  time: Time,
  ctx: CallContext,
  id: unknown,
): Outcome<readonly DocumentId[], "arguments_malformed" | "event_unknown" | "when_stale"> {
  return eventDocumentsRun(TimeState.of(time).serve(), ctx, id);
}

export const EVENTS_CONCERNING_MAX = PAGE_MAX;

export function eventsConcerning(
  time: Time,
  ctx: CallContext,
  entity: unknown,
  kinds: readonly EventKind[] | null,
  limit: number,
): Outcome<EventsConcerning, "arguments_malformed" | "entity_unknown" | "vocabulary_unknown"> {
  return eventsConcerningRun(TimeState.of(time).serve(), ctx, entity, kinds, limit);
}

export function eventKinds(time: Time): KindNames {
  return TimeState.of(time).names();
}

export function dueDate(time: Time, ctx: CallContext, ask: DueAsk) {
  return dueDateRun(TimeState.of(time).serve(), ctx, ask);
}

export function overdueRaised(
  time: Time,
  ctx: CallContext,
  after: OverduePosition | null,
  limit: number,
): { readonly items: readonly OverdueRaised[]; readonly next: OverduePosition | null } {
  return overdueRaisedRun(TimeState.of(time).serve(), ctx, after, limit);
}

export function cascadesAfter(time: Time, after: CascadeFeedPosition | null, limit: number) {
  const read = cascadesAfterRun(TimeState.of(time).serve(), after, limit);
  return { items: read.items, next: read.next as CascadeFeedPosition | null };
}
