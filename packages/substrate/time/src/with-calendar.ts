// The items of time's contract that calendar answers, or answers with time: each takes time's handle, by which
// calendar's own is found.
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RestingReader } from "@civicsmith/kernel-passages";
import type * as C from "../contract.ts";
import * as calendar from "./calendar/handle.ts";
import { registerItems } from "./calendar/items.ts";
import { keptOn } from "./calendar/resting.ts";
import { type Calendar, CalendarState } from "./calendar/state.ts";
import { restingWith } from "./resting.ts";
import { type KindNames, TimeState } from "./state.ts";

/** Calendar's handle, held with time's. */
function calendarOf(time: C.Time): Calendar {
  const held: object | null = TimeState.of(time).calendar;
  if (held === null) throw new TypeError("time: calendar was not started with it");
  return held as Calendar;
}

export const registerInForceResolver = (time: C.Time, resolver: C.InForceResolver) =>
  calendar.registerInForceResolver(calendarOf(time), resolver);

export const registerGoverningLines = (time: C.Time, kinds: readonly RelationshipKindName[]) =>
  calendar.registerGoverningLines(calendarOf(time), kinds);

export const registerLiveDeadlines = (time: C.Time, name: string, source: C.LiveDeadlineSource) =>
  calendar.registerLiveDeadlines(calendarOf(time), name, source);

export const lateStage = (time: C.Time): C.LateStageMeasure => calendar.lateStage(calendarOf(time));

export const dueDate = (time: C.Time, ctx: CallContext, ask: C.DueAsk) => calendar.dueDate(calendarOf(time), ctx, ask);

export const overdueRaised = (time: C.Time, ctx: CallContext, after: C.OverduePosition | null, limit: number) =>
  calendar.overdueRaised(calendarOf(time), ctx, after, limit);

export const registerTimeItems: typeof C.registerTimeItems = (time, items) => registerItems(calendarOf(time), items);

export const eventKinds = (time: C.Time): KindNames => TimeState.of(time).names();

/** What rests, of time's and of calendar's, on documents about to be limited to some projects. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function eventsResting(time: C.Time): RestingReader {
  const above = CalendarState.of(calendarOf(time));
  return restingWith(time, (asked) => keptOn(above, asked));
}
