// The act's event as it is pinned at a look, and whether a call saw it move since. What is kept of who could see what
// told it is shown to nobody.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type AttestationId,
  dateGiven,
  type Event,
  eventDateHeld,
  eventOf,
  type LimitedTo,
  limitedTo,
  seenOrGone,
} from "@civicsmith/substrate-time";
import type { State } from "./state.ts";

/** What an event tells of itself here: when it happened, and who took part as what. */
export type EventTold = { readonly when: JsonValue; readonly took: readonly string[] };
/** An attestation by which something was told, and who could see it then: neither is shown to anybody. */
export type Witness = { readonly by: AttestationId; readonly to: LimitedTo };
/** What is pinned of the event: that, with what told when it happened, all of which a reader had to see to read so; and
 *  what told of each who took part, any one of which was enough. */
export type EventPin = EventTold & {
  readonly whenBy: readonly Witness[];
  readonly tookBy: Readonly<Record<string, readonly Witness[]>>;
};

const partOf = ({ entity, role }: { readonly entity: string; readonly role: string }): string => `${role} ${entity}`;
/** What an event tells, as it was read: its participants are compared by who and as what. */
const eventTold = (read: Event | null, when: Event["when"]): EventTold => ({
  when: when as unknown as JsonValue,
  took: [...new Set((read?.participants ?? []).map(partOf))].sort(),
});
const eventRead = (state: State, ctx: CallContext, event: string): Event | null => {
  const read = eventOf(state.given.time, ctx, event);
  return read.ok ? read.value : null;
};
/** What it tells now, by all that is held of it. */
export const eventToldNow = (state: State, event: string): EventTold =>
  eventTold(eventRead(state, state.given.whole(), event), eventDateHeld(state.given.time, event));
export function eventPinNow(state: State, event: string): EventPin {
  const { time, whole } = state.given;
  const read = eventRead(state, whole(), event);
  const told = eventToldNow(state, event);
  const witness = (by: AttestationId): Witness => ({ by, to: limitedTo(time, by) });
  const governs = (read?.attestations ?? []).filter((one) => one.governs).map(({ id }) => id);
  // One put off or canceled gives no day by its status, whatever day is stated of it.
  const status = told.when === null && read !== null && read.statusBy !== null ? [read.statusBy] : [];
  const tookBy: Record<string, Witness[]> = {};
  for (const one of read?.participants ?? []) (tookBy[partOf(one)] ??= []).push(witness(one.attestation));
  return { ...told, whenBy: [...new Set([...governs, ...status])].map(witness), tookBy };
}
const could = (state: State, ctx: CallContext, { by, to }: Witness): boolean =>
  seenOrGone(state.given.time, ctx, by, to);
/** Whether a call could read the day that stood of an event when it was pinned. */
export const readDay = (state: State, ctx: CallContext, { whenBy }: EventPin): boolean =>
  whenBy.every((one) => could(state, ctx, one));
/** What an event's day was once it had moved, as a seal that tells no day, and by what it stood. */
export type DayTaken = { readonly day: string; readonly by: readonly Witness[] };
const sealOf = (state: State, { when }: EventTold): string => state.sealed("day", canonicalJson(when));
export function dayTaken(state: State, event: string): DayTaken {
  const now = eventPinNow(state, event);
  return { day: sealOf(state, now), by: now.whenBy };
}
/** Whether a call saw an event move since it was pinned: `moved`; or `back`, where it reads as it did then and the call
 *  could read a day that stood between, of those taken in while they stood (`daysTaken` of `moves.ts`). A move is seen
 *  by who could read what stood before and reads what stands now. Of a day or a person told by a document kept from it
 *  a call hears nothing, not even that something is withheld, by which it would learn of the document. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function eventMovedSeen(
  state: State,
  ctx: CallContext,
  event: string,
  stood: EventPin,
  taken: readonly DayTaken[],
): "moved" | "back" | null {
  const read = eventRead(state, ctx, event);
  if (read === null) return null;
  const [now, seen] = [eventToldNow(state, event), eventTold(read, dateGiven(read))];
  const isSame = (one: unknown, other: unknown) =>
    canonicalJson(one as JsonValue) === canonicalJson(other as JsonValue);
  const readsDay = isSame(seen.when, now.when) && readDay(state, ctx, stood);
  const isDayMoved = !isSame(stood.when, now.when);
  const left = stood.took.filter((one) => !now.took.includes(one));
  const came = now.took.filter((one) => !stood.took.includes(one));
  if (isDayMoved && readsDay) return "moved";
  if (
    left.some((one) => stood.tookBy[one]?.some((by) => could(state, ctx, by))) ||
    came.some((one) => seen.took.includes(one))
  )
    return "moved";
  if (isDayMoved || left.length > 0 || came.length > 0 || !readsDay) return null;
  const day = sealOf(state, stood);
  return taken.some((one) => one.day !== day && one.by.every((by) => could(state, ctx, by))) ? "back" : null;
}
