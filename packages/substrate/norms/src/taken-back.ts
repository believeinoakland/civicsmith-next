// What the record says reversed or amended an event: that a vote was taken back. Judged here alone, of the enactment of a
// norm, of what ended one, and of any events that a package above asks of, as of those by which a standard was adopted.
import {
  type DimensionsReader,
  NEIGHBOURS_PAGE_MAX,
  type NeighboursCursor,
  type NeighboursPage,
  neighbours,
} from "@civicsmith/kernel-dimension";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import { type EventId, eventKinds, eventOf, TIME_PACKAGE, type Time } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { basisSeen, boundSeen, type PeriodHeld, successorOf } from "./norms.ts";
import type { Asked } from "./portions.ts";
import { dayBand, json, text } from "./shapes.ts";
import { madeAt, type NormsState } from "./state.ts";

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

/** What the record says reversed or amended any of these events, but by one that was canceled. How much of what was decided
 *  one takes back, and from when, isn't said by that, so none ends anything for certain. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export function ofEvents(state: NormsState, ctx: CallContext, events: readonly EventId[]): readonly C.Undoing[] {
  const { time, takenBackBy: read } = state.given;
  const all = [...new Set(events)].flatMap((made) => {
    const its = eventOf(time, ctx, made);
    return its.ok ? read(ctx, its.value.id) : [];
  });
  return all.flatMap((one) => {
    const by = eventOf(time, ctx, one.event);
    if (!by.ok || by.value.status === "canceled") return [];
    const when = state.whenOf(ctx, one.event);
    return [{ ...one, next: null, from: when === null ? null : dayBand(when).earliest }];
  });
}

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

/** What took back an event that a norm began, changed or ended by, with its next version beside one that enacted that. */
function ofNorm(state: NormsState, ctx: CallContext, row: Row, events: readonly EventId[]): readonly C.Undoing[] {
  const all = events.length === 0 ? [] : ofEvents(state, ctx, events);
  if (all.length === 0) return [];
  const next = successorOf(state, ctx, text(row.id));
  const its = next === null ? null : state.normRow(ctx, next);
  const byNext = its === null ? [] : enactedAt(state, ctx, its);
  return all.map((one) => (byNext.includes(one.event) ? { ...one, next } : one));
}

/** The same of the vote that enacted a norm or at which it starts. */
export const enactmentTakenBack = (state: NormsState, ctx: CallContext, row: Row): readonly C.Undoing[] =>
  ofNorm(state, ctx, row, enactedAt(state, ctx, row));

/** The same of what ends a norm: the event at which it ends, if at one, and the enactment of the norm that ends it, if one
 *  does. */
export function endTakenBack(
  state: NormsState,
  ctx: CallContext,
  row: Row,
  { event, by }: { readonly event: string | null; readonly by: string | null },
): readonly C.Undoing[] {
  const acting = by === null ? null : state.normRow(ctx, by);
  return [
    ...(event === null ? [] : ofNorm(state, ctx, row, [event as EventId])),
    ...(acting === null ? [] : enactmentTakenBack(state, ctx, acting)),
  ];
}

const NONE: ReadonlySet<string> = new Set();
/** Whether one is a sign on a day. The letter that says that one event took another back tells of it by itself: where the
 *  later event counts for nothing, no day is known from which it may have. One that enacted the norm's next version is
 *  none, since what it did, and from when, that version tells; but where that counts for nothing, nothing does. */
// canon:8ghvb1 — Undetermined is a first-class answer
const isSign =
  (date: string, uncounted: ReadonlySet<string>) =>
  ({ relation, event, next, from }: C.Undoing): boolean =>
    !uncounted.has(relation) &&
    (next === null || uncounted.has(next)) &&
    (from === null || uncounted.has(event) || date >= from);

export const isTakenBack: typeof C.isTakenBack = (all, date, uncounted) => all.some(isSign(date, uncounted));

/** The first of these by which it isn't known on a day whether what was decided still stood, `null` for none. */
export const signOn = (
  all: readonly C.Undoing[],
  { uncounted = NONE }: Pick<Asked, "uncounted">,
  date: string,
): C.Undoing | null => all.find(isSign(date, uncounted)) ?? null;
