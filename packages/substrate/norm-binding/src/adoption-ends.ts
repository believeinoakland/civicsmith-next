// When an adoption ends: with the act that made it, where that is a held norm; and what is a sign that it may have ended,
// from when on whether it still holds can't be told: that the act may have ended, or was changed; that the body adopted
// another edition later; or that a later event reversed or amended one by which it was made or began.
import type { PortionPath } from "@civicsmith/found-passages";
import {
  NEIGHBOURS_PAGE_MAX,
  type NeighboursCursor,
  type NeighboursPage,
  neighbours,
} from "@civicsmith/kernel-dimension";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import type { NormId } from "@civicsmith/substrate-norms";
import { type EventId, eventKinds, eventOf, TIME_PACKAGE } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { areEditions, othersAdopted } from "./editions.ts";
import { rowSeen } from "./facts.ts";
import { must } from "./outcome.ts";
import type { Force, Said, Says } from "./provisions.ts";
import { dayBand, json, text } from "./shapes.ts";
import { adoptionEvents, adoptionStart } from "./standing.ts";
import type { BindingState } from "./state.ts";

/** What is asked of an adoption: on which day, by which reading of the norms, and what counts for nothing. */
type Asked = { readonly date: string; readonly without: ReadonlySet<string>; readonly force: Force };

/** Whether an adoption counts: neither it, its body, the act that made it nor an event of its is what counts for nothing. */
export const isCounted = (row: Row, without: ReadonlySet<string>): boolean =>
  ![row.id, row.body, row.act_norm, ...adoptionEvents(row)].some((one) => one !== null && without.has(text(one)));

/** Where an adoption's act says so, of an act that is a held norm: the section named, where one is; else `null`. */
export const actSaid = (row: Row): Said | null =>
  row.act_norm === null
    ? null
    : {
        norm: text(row.act_norm) as NormId,
        path: json<{ path?: PortionPath }>(row.act).path ?? null,
        cites: json(row.cites),
      };

// ---- another edition adopted later ----

/** Something by which an adoption may have ended, and the first day on which it may have; `null` where that may be any. */
type Sign = { readonly from: string | null };

/** The adoptions by the same body, that the call may see, of another edition of the norm, each of which may start later. */
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
// canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
export function laterEditions(
  state: BindingState,
  ctx: CallContext,
  row: Row,
): readonly (Sign & { readonly row: Row })[] {
  const others = othersAdopted(state, text(row.norm), text(row.body));
  const its = others.length === 0 ? null : state.norm(ctx, row.norm);
  if (its === null) return [];
  const own = adoptionStart(state, ctx, row);
  return others.flatMap((other) => {
    const start = adoptionStart(state, ctx, other);
    // Both start at one event, or on one known day.
    const isAtOnce =
      other.start === row.start ||
      (start.earliest !== null && [start.latest, own.earliest, own.latest].every((day) => day === start.earliest));
    if (isAtOnce || start.unadopted) return [];
    if (start.latest !== null && own.earliest !== null && start.latest <= own.earliest) return [];
    const edition = state.norm(ctx, other.norm);
    if (edition === null || !rowSeen(state, ctx, "adoption", other) || !areEditions(state, ctx, its, edition))
      return [];
    return [{ row: other, from: start.earliest }];
  });
}

// ---- an event that took back the one by which it was adopted ----

/** The standing relations by which an event reversed or amended another, read through the dimensions' one read: the events
 *  that did it to the one given, as the call sees them. */
// canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
export const takenBackBy: typeof C.takenBackBy = (time, dimensions) => (ctx, event) => {
  const { reverses, amends } = eventKinds(time).relations;
  const found = new Set<EventId>();
  let after: NeighboursCursor | null = null;
  do {
    const ask = { node: event, kinds: [reverses, amends], at: null, after, limit: NEIGHBOURS_PAGE_MAX };
    const page: NeighboursPage = must(neighbours(dimensions, ctx, TIME_PACKAGE.name, ask), "what took an event back");
    if (page.hub !== null) throw new TypeError("norm-binding: more events took one back than can be read");
    for (const { from, to } of page.items) if (to === event) found.add(from as EventId);
    after = page.next;
  } while (after !== null);
  return [...found];
};

/** The events by which an adoption was made or began: its act and its start; and, of an act that is a held norm, the one by
 *  which that was enacted or at which it starts, since a vote on it is the vote to adopt. */
function madeAt(state: BindingState, ctx: CallContext, row: Row): ReadonlySet<EventId> {
  const act = state.norm(ctx, row.act_norm);
  const start = act?.period.start;
  const enactment = act != null && act.basis !== null && "enactment" in act.basis ? act.basis.enactment : null;
  return new Set([
    ...adoptionEvents(row),
    ...(start?.stated === true && "event" in start ? [start.event] : []),
    ...(enactment !== null && "event" in enactment ? [enactment.event] : []),
  ]);
}

/** The events that the record says reversed or amended one by which an adoption was made or began, but any canceled: from the
 *  first day on which each may have been, or from any while it has none. How much of the adoption one takes back, and from
 *  when, isn't said by that, so none ends it for certain. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export function takenBack(
  state: BindingState,
  ctx: CallContext,
  row: Row,
): readonly (Sign & { readonly event: EventId })[] {
  const { time, takenBackBy: read } = state.given;
  const events = [...madeAt(state, ctx, row)].flatMap((made) => {
    const its = eventOf(time, ctx, made);
    return its.ok ? read(ctx, its.value.id) : [];
  });
  return [...new Set(events)].flatMap((event) => {
    const by = eventOf(time, ctx, event);
    if (!by.ok || by.value.status === "canceled") return [];
    const when = state.whenOf(ctx, event);
    return [{ event, from: when === null ? null : dayBand(when).earliest }];
  });
}

// ---- whether it holds ----

/** Whether an adoption still held on the day, whenever it started: no more once the act that made it, or the section of
 *  it that adopts, had ended; and not known from any sign on that doesn't settle it. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
export function stillHolds(state: BindingState, ctx: CallContext, row: Row, { date, without, force }: Asked): Says {
  const act = actSaid(row);
  const says = act === null ? "holds" : force.says(act, true);
  if (says !== "holds") return says;
  const isSign = ({ from }: Sign): boolean => from === null || date >= from;
  // The letter by which another edition was adopted tells of it by itself, though the act or the event that it names counts
  // for nothing. Where that is the event at which it starts, no day is known from which it may have taken this one's place.
  const isOther = ({ row: other, from }: Sign & { readonly row: Row }): boolean => {
    if ([other.id, other.body, other.norm].some((one) => without.has(text(one)))) return false;
    const { event } = json<{ readonly event?: EventId }>(other.start);
    return isSign({ from: event !== undefined && without.has(event) ? null : from });
  };
  const isDoubted =
    laterEditions(state, ctx, row).some(isOther) ||
    takenBack(state, ctx, row).some((one) => isSign(one) && !without.has(one.event));
  return isDoubted ? "not_known" : "holds";
}

/** Whether an adoption held on the day: it had started and not ended; else why that can't be told, its start first, or
 *  `null` where it surely didn't. */
export function holdsOn(
  state: BindingState,
  ctx: CallContext,
  row: Row,
  asked: Asked,
): { readonly started: boolean; readonly unsure: C.BindingUndetermined | null } {
  const { earliest, latest, unadopted } = adoptionStart(state, ctx, row);
  const hasBegun = !unadopted && latest !== null && asked.date >= latest;
  const isOut = { started: false, unsure: null };
  if (!hasBegun && earliest !== null && asked.date < earliest) return isOut;
  const still = stillHolds(state, ctx, row, asked);
  if (still === "gone") return isOut;
  if (!hasBegun) return { started: false, unsure: "date_undetermined" };
  return still === "holds" ? { started: true, unsure: null } : { started: false, unsure: "adoption_undetermined" };
}
