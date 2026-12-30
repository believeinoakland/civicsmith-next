// What the record says reversed or amended an event: that a vote was taken back, which is judged here alone, for an adoption
// and for every norm that one answer turns on.
import {
  NEIGHBOURS_PAGE_MAX,
  type NeighboursCursor,
  type NeighboursPage,
  neighbours,
} from "@civicsmith/kernel-dimension";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { NormId } from "@civicsmith/substrate-norms";
import { type EventId, eventKinds, eventOf, TIME_PACKAGE } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { must } from "./outcome.ts";
import { dayBand } from "./shapes.ts";
import type { BindingState } from "./state.ts";

/** The standing relations by which an event reversed or amended another, read through the dimensions' one read: those to
 *  the one given, as the call sees them. */
// canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
export const takenBackBy: typeof C.takenBackBy = (time, dimensions) => (ctx, event) => {
  const { reverses, amends } = eventKinds(time).relations;
  const found: C.TakenBack[] = [];
  let after: NeighboursCursor | null = null;
  do {
    const ask = { node: event, kinds: [reverses, amends], at: null, after, limit: NEIGHBOURS_PAGE_MAX };
    const page: NeighboursPage = must(neighbours(dimensions, ctx, TIME_PACKAGE.name, ask), "what took an event back");
    if (page.hub !== null) throw new TypeError("norm-binding: more events took one back than can be read");
    for (const { id, from, to, grounds } of page.items)
      if (to === event) found.push({ relation: id, event: from as EventId, documents: grounds.basis.cites });
    after = page.next;
  } while (after !== null);
  return found;
};

/** That an event was taken back, and the first day on which it may have been; `null` where that may be any. `next` is the
 *  norm's next version, where the later event enacted that: it then tells what became of this one. */
export type Undoing = C.BindingTurnsOn["reversals"][number] & { readonly from: string | null };

/** What the record says reversed or amended any of these events, but by one that was canceled. How much of what was decided
 *  one takes back, and from when, isn't said by that, so none ends anything for certain. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export function takenBack(state: BindingState, ctx: CallContext, events: Iterable<EventId>): readonly Undoing[] {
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

/** The events by which a norm was enacted or at which it starts. */
function enactedAt(state: BindingState, ctx: CallContext, id: NormId | null): readonly EventId[] {
  const norm = state.norm(ctx, id);
  if (norm === null) return [];
  const { basis } = norm;
  const { start } = norm.period;
  const enactment = basis !== null && "enactment" in basis ? basis.enactment : null;
  return [
    ...(start.stated && "event" in start ? [start.event] : []),
    ...(enactment !== null && "event" in enactment ? [enactment.event] : []),
  ];
}
/** The same of a norm: what took back the vote that enacted it or at which it starts, with its next version beside one that
 *  enacted that. */
export function enactmentTakenBack(state: BindingState, ctx: CallContext, norm: NormId): readonly Undoing[] {
  const events = enactedAt(state, ctx, norm);
  if (events.length === 0) return [];
  const next = state.norm(ctx, norm)?.supersededBy ?? null;
  const byNext = enactedAt(state, ctx, next);
  return takenBack(state, ctx, events).map((one) => (byNext.includes(one.event) ? { ...one, next } : one));
}

/** Whether any of these is a sign on a day. The letter that says that one event took another back tells of it by itself:
 *  where the later event counts for nothing, no day is known from which it may have. One that enacted the norm's next
 *  version is none, since what it did, and from when, that version tells; but where that counts for nothing, nothing does. */
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
export const isUndone = (all: readonly Undoing[], date: string, without: ReadonlySet<string>): boolean =>
  all.some(
    ({ relation, event, next, from }) =>
      !without.has(relation) &&
      (next === null || without.has(next)) &&
      (from === null || without.has(event) || date >= from),
  );
