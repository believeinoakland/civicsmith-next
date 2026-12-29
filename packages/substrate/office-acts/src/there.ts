// Whether an act is there for a call, and under which ids what was said of it may be held: a use, while its event is
// linked to the power; an occurrence, while the obligation gives it. Both are `substrate/obligations`' to say, and the
// events' ids `substrate/time`'s.
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type HeldUse,
  heldUses,
  type ObligationId,
  obligationOf,
  occurrenceAt,
  occurrencesFor,
} from "@civicsmith/substrate-obligations";
import { dateGiven, type Event, type EventId, type EventKind, eventOf } from "@civicsmith/substrate-time";
import type { ActAsked, ActHeld, ActUnknown, ActUnread } from "../contract.ts";
import { dayBand } from "./shapes.ts";
import type { ActsState } from "./state.ts";

/** An act as what is said of it is looked for: as it is held; every id its event has or had, one merged into it since
 *  among them; and, of a use, the event's kind. */
export type Act = { readonly held: ActHeld; readonly events: ReadonlySet<string>; readonly kind: EventKind | null };

export type NotThere = ActUnknown | ActUnread;

/** The most uses `heldUses` answers at once. */
const USES_MAX = 5000;

const idsOf = (event: Event): ReadonlySet<string> => new Set([event.id, ...event.aliases]);

/** Answers events to a call, asking once for each. */
function eventsFor(state: ActsState, ctx: CallContext): (id: string) => Event | null {
  const read = new Map<string, Event | null>();
  return (id) => {
    const known = read.get(id);
    if (known !== undefined) return known;
    const found = eventOf(state.given.time, ctx, id);
    const event = found.ok ? found.value : null;
    read.set(id, event);
    return event;
  };
}

type Uses = { readonly uses: ReadonlyMap<EventId, HeldUse>; readonly more: boolean };

/** The local days that an event may fall on, or any where it has none. */
function daysOf(event: Event | null): ReturnType<typeof dayBand> {
  const when = event === null ? null : dateGiven(event);
  return when === null ? { from: null, to: null } : dayBand(when);
}

/** The uses of a power that the call sees, on the days that an event may fall on or on any. */
function usesOf(state: ActsState, ctx: CallContext, power: ObligationId, event: Event | null): Uses {
  const asked = { office: null, powers: [power], ...daysOf(event), limit: USES_MAX };
  const found = heldUses(state.given.obligations, ctx, asked);
  if (!found.ok) return { uses: new Map(), more: false };
  return { uses: new Map(found.value.uses.map((one) => [one.event, one])), more: found.value.more };
}

/** Tells of each act asked whether it is there for the call. Of an occurrence it waits, and of a use it doesn't. */
export function actsThere(state: ActsState, ctx: CallContext): (asked: ActAsked) => Promise<Act | NotThere> {
  const eventAt = eventsFor(state, ctx);
  const ofPower = new Map<string, Uses>();
  return async (asked) => {
    if ("occurrence" in asked) return occurrenceThere(state, ctx, asked, eventAt);
    const event = eventAt(asked.event);
    if (event === null) return "act_unknown";
    const all = ofPower.get(asked.power) ?? usesOf(state, ctx, asked.power, null);
    ofPower.set(asked.power, all);
    // Of a power with more uses than are answered at once, those of the event's own days are asked for.
    const some = all.uses.has(event.id) || !all.more ? all : usesOf(state, ctx, asked.power, event);
    const use = some.uses.get(event.id);
    if (use === undefined) return some.more ? "act_unread" : "act_unknown";
    return { held: { event: event.id, office: use.office }, events: idsOf(event), kind: use.kind };
  };
}

async function occurrenceThere(
  state: ActsState,
  ctx: CallContext,
  asked: Extract<ActAsked, { readonly occurrence: unknown }>,
  eventAt: (id: string) => Event | null,
): Promise<Act | NotThere> {
  const read = await occurrenceAt(state.given.obligations, ctx, { ...asked, asOf: state.asOf() });
  if (!read.ok && read.code === "date_malformed") throw new TypeError("office-acts: the present was refused as a date");
  if (!read.ok) return read.code === "occurrence_unread" ? "act_unread" : "act_unknown";
  const { key, trigger } = read.value.occurrence;
  const event = trigger.kind === "event" ? eventAt(trigger.ref) : null;
  if (trigger.kind === "event" && event === null) return "act_unknown";
  return {
    held: { obligation: read.value.obligation, occurrence: key, startedBy: event?.id ?? null },
    events: event === null ? new Set() : idsOf(event),
    kind: null,
  };
}

/** Tells of an act, as a caller has it from `substrate/obligations`, under which ids what was said of it is held; or
 *  `null` where the call may not see its event or its obligation. It doesn't ask whether the act is there. */
export function actsHeld(state: ActsState, ctx: CallContext): (held: ActHeld) => Act | null {
  const eventAt = eventsFor(state, ctx);
  const seen = new Map<string, boolean>();
  const today = state.now().slice(0, 10);
  return (held) => {
    if ("office" in held) {
      const event = eventAt(held.event);
      return event && { held: { ...held, event: event.id }, events: idsOf(event), kind: event.kind };
    }
    const { obligation, startedBy } = held;
    const isSeen = seen.get(obligation) ?? obligationOf(state.given.obligations, ctx, obligation, today).ok;
    seen.set(obligation, isSeen);
    const event = startedBy === null ? null : eventAt(startedBy);
    if (!isSeen || (startedBy !== null && event === null)) return null;
    return {
      held: event === null ? held : { ...held, startedBy: event.id },
      events: event === null ? new Set() : idsOf(event),
      kind: null,
    };
  };
}

/** Whether the act that something is held of is there for the call: a use, of any power of an office that is read as its
 *  own, since what was said is answered by each. */
export async function isThere(state: ActsState, ctx: CallContext, held: ActHeld): Promise<Act | null> {
  const act = actsHeld(state, ctx)(held);
  if (act === null) return null;
  if ("office" in act.held) {
    const { office, event } = act.held;
    const on = eventOf(state.given.time, ctx, event);
    if (!on.ok) return null;
    const asked = { office: null, ...daysOf(on.value), limit: USES_MAX };
    const found = heldUses(state.given.obligations, ctx, asked);
    const isSame = state.sameOffice();
    return found.ok && found.value.uses.some((one) => one.event === event && isSame(one.office, office)) ? act : null;
  }
  const { obligation, occurrence, startedBy } = act.held;
  const found = await actsThere(state, ctx)({ obligation, occurrence });
  if (typeof found !== "string") return found;
  // The key is another once the event was merged into one, so the occurrence is looked for by the event then.
  return startedBy !== null && (await startsOne(state, ctx, obligation, startedBy)) ? act : null;
}

/** Whether an event sets an occurrence of the obligation running, as the call sees it. */
async function startsOne(
  state: ActsState,
  ctx: CallContext,
  obligation: ObligationId,
  event: EventId,
): Promise<boolean> {
  const eventAt = eventsFor(state, ctx);
  const asked = { obligation, asOf: state.asOf(), ...daysOf(eventAt(event)) };
  const read = await occurrencesFor(state.given.obligations, ctx, asked);
  if (!read.ok) return false;
  return [...read.value.occurrences, ...read.value.undated].some(
    ({ trigger }) => trigger.kind === "event" && eventAt(trigger.ref)?.id === event,
  );
}
