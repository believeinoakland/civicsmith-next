// The act's event as it is pinned at a look, and whether it reads to a call as it read to it then. What is kept of who
// could see what told it is shown to nobody.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type AttestationId,
  datedFactOf,
  dateGiven,
  type Event,
  eventDateHeld,
  eventOf,
  type LimitedTo,
  limitedTo,
  seenOrGone,
  teamTime,
} from "@civicsmith/substrate-time";
import type { State } from "./state.ts";

type Day = { readonly when: JsonValue };
/** What an event tells of itself here: when it happened, to who sees all that is held of it, and to who sees only what
 *  every member may (`null` where that tells of no such event); and who took part as what. */
export type EventTold = Day & { readonly team: Day | null; readonly took: readonly string[] };
/** An attestation, and who could see it at the look: neither is shown to anybody. */
type Witness = { readonly by: AttestationId; readonly to: LimitedTo };
/** What is pinned of the event: that, with the attestations by which its day stood, all of which a reader had to see to
 *  be sure to read it; the others; and those that told of each who took part, any one of which was enough. */
export type EventPin = EventTold & {
  readonly whenBy: readonly Witness[];
  readonly beside: readonly Witness[];
  readonly tookBy: Readonly<Record<string, readonly Witness[]>>;
};

const same = (one: JsonValue, other: JsonValue): boolean => canonicalJson(one) === canonicalJson(other);
const dayOf = (when: Event["when"]): Day => ({ when: when as unknown as JsonValue });
/** Those who took part are compared by who and as what. */
const partOf = ({ entity, role }: { readonly entity: string; readonly role: string }): string => `${role} ${entity}`;
const partsOf = (read: Event | null): readonly string[] => [...new Set((read?.participants ?? []).map(partOf))].sort();
const eventRead = (state: State, ctx: CallContext, event: string): Event | null => {
  const read = eventOf(state.given.time, ctx, event);
  return read.ok ? read.value : null;
};

/** What it tells now. */
export function eventToldNow(state: State, event: string): EventTold {
  const { time, whole } = state.given;
  const read = eventRead(state, whole(), event);
  const team = read === null ? null : teamTime(time, whole()).event(read.id);
  return {
    ...dayOf(eventDateHeld(time, event)),
    team: team === null ? null : dayOf(dateGiven(team)),
    took: partsOf(read),
  };
}
export function eventPinNow(state: State, event: string): EventPin {
  const { time, whole } = state.given;
  const read = eventRead(state, whole(), event);
  const witness = (by: AttestationId): Witness => ({ by, to: limitedTo(time, by) });
  const all = (read?.attestations ?? []).map(({ id, governs }) => ({ id, tells: governs || id === read?.statusBy }));
  const tookBy: Record<string, Witness[]> = {};
  for (const one of read?.participants ?? []) (tookBy[partOf(one)] ??= []).push(witness(one.attestation));
  return {
    ...eventToldNow(state, event),
    whenBy: all.filter(({ tells }) => tells).map(({ id }) => witness(id)),
    beside: all.filter(({ tells }) => !tells).map(({ id }) => witness(id)),
    tookBy,
  };
}

const could = (state: State, ctx: CallContext, { by, to }: Witness): boolean =>
  seenOrGone(state.given.time, ctx, by, to);
/** Each day that a call may have read of an event when it was pinned; none where that isn't known. Who could see what
 *  told the day read that; who could see nothing that was limited read what the whole team did; and who could see some
 *  of what was limited, that or a day which one of those papers states, for `substrate/time` doesn't say which governs
 *  among them. */
function daysRead(state: State, ctx: CallContext, event: string, stood: EventPin): readonly JsonValue[] {
  // One pinned before this was kept says nothing of who could read it.
  if (stood.whenBy === undefined || stood.beside === undefined) return [];
  if (stood.whenBy.every((one) => could(state, ctx, one))) return [stood.when];
  const { time, whole } = state.given;
  const held = eventRead(state, whole(), event)?.attestations ?? [];
  const days = stood.team === null ? [] : [stood.team.when];
  for (const one of [...stood.whenBy, ...stood.beside]) {
    const [isOpen, isSeen] = [one.to.length === 0, could(state, ctx, one)];
    if (isOpen === isSeen) continue;
    const by = held.find(({ id }) => id === one.by)?.by;
    const states = by !== undefined && "datedFact" in by ? datedFactOf(time, whole(), by.datedFact) : null;
    if (states === null) return [];
    const { when } = dayOf(states.value);
    if (isSeen) days.push(when, ...(stood.whenBy.includes(one) ? [stood.when] : []));
    // What told the whole team that day has been limited since, and is kept from the call.
    else if (stood.team !== null && same(when, stood.team.when)) return [];
  }
  return days;
}
/** Whether a call could read the day that stood of an event, by all that was held of it, when it was pinned. */
export function readDay(state: State, ctx: CallContext, event: string, stood: EventPin): boolean {
  const days = daysRead(state, ctx, event, stood);
  return days.length > 0 && days.every((one) => same(one, stood.when));
}
/** Whether an event reads to a call otherwise than it read to it when it was pinned: its day, or who took part. Both are
 *  the call's own readings, so that nothing it may not see bears on this, and it learns of none. One that moved and came
 *  back reads as it did. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function eventMovedSeen(state: State, ctx: CallContext, event: string, stood: EventPin): boolean {
  const read = eventRead(state, ctx, event);
  if (read === null) return false;
  const { when } = dayOf(dateGiven(read));
  const days = daysRead(state, ctx, event, stood);
  if (days.length > 0 && !days.some((one) => same(one, when))) return true;
  if (stood.tookBy === undefined) return false;
  const took = stood.took.filter((one) => stood.tookBy[one]?.some((by) => could(state, ctx, by)));
  return !same(took, partsOf(read));
}
