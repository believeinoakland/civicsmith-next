// The slots higher packages fill at startup, and the reads calendar offers through its handle to the packages above.

import type { RelationshipId, RelationshipKindName } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { eventListed, type SourceNameTaken } from "@civicsmith/substrate-time";
import type {
  Calendar,
  Definition,
  DueAsk,
  InForceResolver,
  LateStageMeasure,
  LiveDeadlineSource,
  OfficeReader,
  OverduePosition,
  OverdueRaised,
  OwnDaysAsk,
  ProgressionKey,
  ProgressionUnknown,
  SlotClosed,
} from "../contract.ts";
import { dueDateRun, governingLinesRun } from "./due.ts";
import { lateStageOf } from "./lateness.ts";
import { correctedDaysOf } from "./local-facts.ts";
import { accept, refuse } from "./outcome.ts";
import { definition } from "./progressions.ts";
import { overdueRaisedRun } from "./scan.ts";
import { text } from "./shapes.ts";
import { CalendarState } from "./state.ts";
import { PLACEMENT } from "./tables.ts";

const NAME = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

/** Fills a slot that takes one filler, unless calendar has served a call or the slot is filled. */
function fillOnce(state: CalendarState, filled: boolean, fill: () => void): Outcome<true, SlotClosed> {
  if (state.served || filled) return refuse("slot_closed");
  fill();
  return accept(true);
}

export function registerInForceResolver(calendar: Calendar, resolver: InForceResolver): Outcome<true, SlotClosed> {
  const state = CalendarState.of(calendar);
  return fillOnce(state, state.slots.inForce !== null, () => {
    state.slots.inForce = resolver;
  });
}

export function registerGoverningLines(
  calendar: Calendar,
  kinds: readonly RelationshipKindName[],
): Outcome<true, SlotClosed> {
  const state = CalendarState.of(calendar);
  return fillOnce(state, state.slots.lines !== null, () => {
    state.slots.lines = [...kinds];
  });
}

export function registerOfficeReader(calendar: Calendar, reader: OfficeReader): Outcome<true, SlotClosed> {
  const state = CalendarState.of(calendar);
  return fillOnce(state, state.slots.offices !== null, () => {
    state.slots.offices = reader;
  });
}

export function registerLiveDeadlines(
  calendar: Calendar,
  name: string,
  source: LiveDeadlineSource,
): Outcome<true, SlotClosed | SourceNameTaken> {
  const { served, slots } = CalendarState.of(calendar);
  if (served) return refuse("slot_closed");
  if (!NAME.test(name) || slots.deadlines.has(name)) return refuse("source_name_taken");
  slots.deadlines.set(name, source);
  return accept(true);
}

/** The name of calendar's one relationship kind. */
export const stageKinds = (calendar: Calendar): { readonly placed: RelationshipKindName } => ({
  placed: CalendarState.of(calendar).kind(),
});

/** The measure of a stage met late; giving it closes no slot, since it is given at startup and serves later. */
export function lateStage(calendar: Calendar): LateStageMeasure {
  const state = CalendarState.of(calendar);
  return lateStageOf(() => state.serve());
}

export const correctedDays = (calendar: Calendar, profile: string, from: string, to: string): readonly string[] =>
  correctedDaysOf(CalendarState.of(calendar).serve(), profile, from, to);
export function progressionOf(calendar: Calendar, key: string): Outcome<Definition, ProgressionUnknown> {
  const found = definition(CalendarState.of(calendar).serve(), key, null);
  return found === null ? refuse("progression_unknown") : accept(found);
}

/** The progressions in a stage of which the item stands, by every id an event the call sees answers to, from the index
 *  on the item placed. */
export function progressionsHolding(calendar: Calendar, ctx: CallContext, item: Id<string>): readonly ProgressionKey[] {
  const state = CalendarState.of(calendar).serve();
  const event = eventListed(state.time, ctx, item);
  const placedAs = event === null ? [item] : [event.id, ...event.aliases];
  return state
    .rows(
      sql`SELECT DISTINCT progression FROM ${PLACEMENT} WHERE item IN (SELECT value FROM json_each(${canonicalJson(placedAs)})) ORDER BY progression`,
    )
    .map((row) => text(row.progression) as ProgressionKey);
}

export function dueDate(calendar: Calendar, ctx: CallContext, ask: DueAsk | OwnDaysAsk) {
  return dueDateRun(CalendarState.of(calendar).serve(), ctx, ask);
}

export function governingLines(
  calendar: Calendar,
  ctx: CallContext,
  ask: DueAsk | OwnDaysAsk,
): readonly RelationshipId[] {
  return governingLinesRun(CalendarState.of(calendar).serve(), ctx, ask);
}

export function overdueRaised(
  calendar: Calendar,
  ctx: CallContext,
  after: OverduePosition | null,
  limit: number,
): Outcome<{ readonly items: readonly OverdueRaised[]; readonly next: OverduePosition | null }, "position_malformed"> {
  return overdueRaisedRun(CalendarState.of(calendar).serve(), ctx, after, limit);
}
