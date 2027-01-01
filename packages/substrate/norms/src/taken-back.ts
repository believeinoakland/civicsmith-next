// What the record says reversed or amended an event: that a vote was taken back. Judged here alone, of the enactment of a
// norm, of what ended one, and of any events that a package above asks of, as of those by which a standard was adopted.
import type { DateTime } from "@civicsmith/found-civil-time";
import {
  type DimensionsReader,
  NEIGHBOURS_PAGE_MAX,
  type NeighboursCursor,
  type NeighboursPage,
  neighbours,
  type RelationshipId,
} from "@civicsmith/kernel-dimension";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { AsJson } from "@civicsmith/substrate-entities";
import {
  dateGiven,
  type Event,
  type EventId,
  eventKinds,
  eventOf,
  eventsUndone,
  TIME_PACKAGE,
  type Time,
} from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { basisSeen, boundSeen, type PeriodHeld, successorOf } from "./norms.ts";
import { type Asked, isLeftOut, WHOLE } from "./portions.ts";
import { dayBand, json, text } from "./shapes.ts";
import { madeAt, type NormsState } from "./state.ts";
import { NORM } from "./tables.ts";

/** The standing relations by which an event reversed or amended another, read through the dimensions' one read: those to
 *  the one given, as the call sees them. */
// canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
export const takenBackBy =
  (time: Time, dimensions: DimensionsReader): C.TakenBackReader =>
  (ctx, event) => {
    const { reverses, amends } = eventKinds(time).relations;
    const found: C.TakenBack[] = [];
    let after: NeighboursCursor | null = null;
    do {
      const ask = { node: event, kinds: [reverses, amends], at: null, after, limit: NEIGHBOURS_PAGE_MAX };
      const read = neighbours(dimensions, ctx, TIME_PACKAGE.name, ask);
      if (!read.ok) throw new TypeError(`norms: what took an event back was not read (${read.code})`);
      const page: NeighboursPage = read.value;
      if (page.hub !== null) throw new TypeError("norms: more events took one back than can be read");
      for (const { id, from, to, grounds } of page.items)
        if (to === event) found.push({ relation: id, event: from as EventId, documents: grounds.basis.cites });
      after = page.next;
    } while (after !== null);
    return found;
  };

/** These events by the ids they stand under, each once, those the call may not see left out: a norm names an event by the id
 *  it had, which may have been merged into another record of the same event since. */
const standingOf = (state: NormsState, ctx: CallContext, events: readonly EventId[]): readonly EventId[] => [
  ...new Set(
    events.flatMap((one) => {
      const its = eventOf(state.given.time, ctx, one);
      return its.ok ? [its.value.id] : [];
    }),
  ),
];

/** What took an event back, as `ofEvents` tells it; `undoneAt`, of one that counts no more for the call, is when the last
 *  that the call could see of it was withdrawn. */
type Took = C.Undoing & { readonly undoneAt?: Instant };
/** How what took an event back is read: as it stands, or with what counts no more beside it. */
export type Taking = (state: NormsState, ctx: CallContext, event: EventId) => readonly Took[];

/** One that took an event back: its first day, and whether it was canceled, by the event as the call reads it. */
const tookBack = (one: C.TakenBack, by: Event): Took => {
  const when = dateGiven(by);
  const from = when === null ? null : dayBand(when).earliest;
  return { ...one, next: null, from, ...(by.status === "canceled" && { isCanceled: true }) };
};

/** What the record says reversed or amended the event, as it stands. */
const standing: Taking = (state, ctx, event) =>
  state.given.takenBackBy(ctx, event).flatMap((one) => {
    const by = eventOf(state.given.time, ctx, one.event);
    return by.ok ? [tookBack(one, by.value)] : [];
  });

/** The same, and beside it each that did and counts no more for the call, by its own id in place of its relation's, which
 *  nothing tells. */
export const withUndone: Taking = (state, ctx, event) => [
  ...standing(state, ctx, event),
  ...eventsUndone(state.given.time, ctx, event).map(({ was, at }) => ({
    ...tookBack({ relation: was.id as string as RelationshipId, event: was.id, documents: [] }, was),
    undoneAt: at,
  })),
];

/** What the record says reversed or amended any of these events, one that was canceled marked so: it took nothing back, but
 *  whoever doesn't see what says that it was canceled reads otherwise, so whoever keeps an answer has to name it. How much of what was decided
 *  one takes back, and from when, isn't said by that, so none ends anything for certain. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export const ofEvents = (
  state: NormsState,
  ctx: CallContext,
  events: readonly EventId[],
  taking: Taking = standing,
): readonly Took[] => standingOf(state, ctx, events).flatMap((one) => taking(state, ctx, one));

/** The events at which a norm starts or by which it was enacted, as the call may read them. */
function enactedAt(state: NormsState, ctx: CallContext, row: Row): readonly EventId[] {
  const start = boundSeen(state, ctx, json<PeriodHeld>(row.period).start, madeAt(row));
  const basis = basisSeen(state, ctx, row);
  const enactment = basis !== null && "enactment" in basis ? basis.enactment : null;
  return [
    ...(start.stated && "event" in start ? [start.event] : []),
    ...(enactment !== null && "event" in enactment ? [enactment.event] : []),
  ];
}

/** What took back the vote that enacted a norm or at which it starts, with its next version beside one that enacted that. */
export function enactmentTakenBack(
  state: NormsState,
  ctx: CallContext,
  row: Row,
  taking: Taking = standing,
): readonly Took[] {
  const events = enactedAt(state, ctx, row);
  const all = events.length === 0 ? [] : ofEvents(state, ctx, events, taking);
  if (all.length === 0) return [];
  const next = successorOf(state, ctx, text(row.id));
  const its = next === null ? null : state.normRow(ctx, next);
  const byNext = its === null ? [] : standingOf(state, ctx, enactedAt(state, ctx, its));
  return all.map((one) => (byNext.includes(one.event) ? { ...one, next } : one));
}

/** The other versions of a norm that the call may see: what supersedes it, step after step, and those of its instrument. */
// canon:3nfd2b — Norms that share an instrument key are its versions
export function othersOf(state: NormsState, ctx: CallContext, row: Row): readonly Row[] {
  const found = new Map<string, Row>();
  const take = (id: string): boolean => {
    const one = found.has(id) || id === row.id ? null : state.normRow(ctx, id);
    if (one !== null) found.set(id, one);
    return one !== null;
  };
  for (let id = successorOf(state, ctx, text(row.id)); id !== null && take(id); ) id = successorOf(state, ctx, id);
  if (row.instrument !== null)
    for (const { id } of state.rows(sql`SELECT id FROM ${NORM} WHERE instrument = ${text(row.instrument)}`))
      take(text(id));
  return [...found.values()];
}

/** The first day by which a norm has surely started, `null` where its period gives none, or only by what doesn't count. */
function startedBy(state: NormsState, ctx: CallContext, row: Row, asked: Asked): string | null {
  const start = boundSeen(state, ctx, json<PeriodHeld>(row.period).start, madeAt(row));
  if (!start.stated || isLeftOut(asked, "event" in start ? start.event : start.cites.document)) return null;
  const when = "event" in start ? state.whenOf(ctx, start.event) : (start.date as AsJson<DateTime>);
  return when === null ? null : dayBand(when).latest;
}

/** What took back what ends a norm: the event at which it ends, if at one, and the enactment of the norm that ends it, if
 *  one does. Where a later version of the norm ended it (`link`), and the vote that took that one's enactment back enacted
 *  the next after it, that next one tells: this one is over still. Where such a vote enacted any other version of the norm,
 *  that tells once it has started (`until`), and until then nothing does; nor once a still later vote took back the one
 *  that enacted it, which may have left the end undone and nothing in its place (`after`). The next version of another law
 *  that ended it tells nothing: it may repeal the norm no more. Nor does a version that doesn't count (`asked`), nor one
 *  whose first day is told only by what doesn't, since no day is known from which it would; nor, of the norm that ends it,
 *  one that doesn't count by which vote it was enacted. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function endTakenBack(
  state: NormsState,
  ctx: CallContext,
  row: Row,
  { event, by }: { readonly event: string | null; readonly by: string | null },
  asked: Asked,
  taking: Taking = standing,
): readonly Took[] {
  const acting = by === null || isLeftOut(asked, by) ? null : state.normRow(ctx, by);
  const events = [
    ...(event === null ? [] : [event as EventId]),
    ...(acting === null ? [] : enactedAt(state, ctx, acting)),
  ];
  const all = events.length === 0 ? [] : ofEvents(state, ctx, events, taking);
  if (all.length === 0) return [];
  const endedBy = standingOf(state, ctx, events);
  const others = othersOf(state, ctx, row)
    .filter((one) => !isLeftOut(asked, text(one.id)))
    .map((one) => ({ one, made: standingOf(state, ctx, enactedAt(state, ctx, one)) }));
  const inChain = others
    .filter(({ made }) => made.some((at) => endedBy.includes(at)))
    .flatMap(({ one }) =>
      enactmentTakenBack(state, ctx, one, taking).map((its) => ({ ...its, link: text(one.id) as C.NormId })),
    )
    .filter(({ next }) => next !== null);
  return all.flatMap((undoing): readonly Took[] => {
    const told = inChain.find(({ relation }) => relation === undoing.relation);
    const later =
      told === undefined
        ? (others.find(({ made }) => made.includes(undoing.event))?.one ?? null)
        : state.normRow(ctx, told.next);
    const until = later === null ? null : startedBy(state, ctx, later, asked);
    if (told !== undefined) return [until === null ? told : { ...told, until }];
    if (later === null || until === null) return [undoing];
    const again = undoing.isCanceled === true ? [] : enactmentTakenBack(state, ctx, later, taking);
    return [
      { ...undoing, next: text(later.id) as C.NormId, until },
      ...again.map((one) => ({ ...one, after: undoing.relation })),
    ];
  });
}

/** The same of the end that a norm states, where that is an event. */
export function statedEndTakenBack(
  state: NormsState,
  ctx: CallContext,
  row: Row,
  taking: Taking = standing,
): readonly Took[] {
  const end = boundSeen(state, ctx, json<PeriodHeld>(row.period).end, madeAt(row));
  if (!end.stated || !("event" in end)) return [];
  return endTakenBack(state, ctx, row, { event: end.event, by: null }, WHOLE, taking);
}

const NONE: ReadonlySet<string> = new Set();
/** Whether one is a sign on a day. The letter that says that one event took another back tells of it by itself: where the
 *  later event counts for nothing, no day is known from which it may have. One that enacted the norm's next version is
 *  none, since what it did, and from when, that version tells; but where that counts for nothing, nothing does, nor, of
 *  what ended the norm, before that version has started (`until`), unless the version between them counts (`link`). One
 *  that took back what took back the end is none where that counts for nothing (`after`). One that was canceled is none
 *  either, but where what tells of that event counts for nothing: the letter says still that it took the other back. */
// canon:8ghvb1 — Undetermined is a first-class answer
const isSign =
  (date: string, uncounted: ReadonlySet<string>) =>
  ({ relation, event, next, from, until, link, after, isCanceled }: C.Undoing): boolean => {
    if (uncounted.has(relation) || (after !== undefined && uncounted.has(after))) return false;
    if (isCanceled === true && !uncounted.has(event)) return false;
    const isLinked = link !== undefined && !uncounted.has(link);
    const hasStarted = until === undefined ? link === undefined : date >= until;
    if (next !== null && !uncounted.has(next) && (isLinked || hasStarted)) return false;
    return from === null || uncounted.has(event) || date >= from;
  };

export const isTakenBack: typeof C.isTakenBack = (all, date, uncounted) => all.some(isSign(date, uncounted));

/** The first of these by which it isn't known on a day whether what was decided still stood, `null` for none. */
export const signOn = (
  all: readonly C.Undoing[],
  { uncounted = NONE }: Pick<Asked, "uncounted">,
  date: string,
): C.Undoing | null => all.find(isSign(date, uncounted)) ?? null;

/** Those of these that count no more, each event once, which would leave it open on the day if they did. */
export const undoneAmong = (all: readonly Took[], date: string): C.InForceUndone => {
  const signs = all.filter(isSign(date, NONE));
  return [
    ...new Map(
      signs.flatMap(({ event, undoneAt }) => (undoneAt === undefined ? [] : [[event, { event, at: undoneAt }]])),
    ).values(),
  ];
};
