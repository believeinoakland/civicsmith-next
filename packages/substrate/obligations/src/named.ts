// The instance of an obligation's trigger that an occurrence's key names. A key holds the instance only as a digest, so
// it is looked for: by the reference recorded with the occurrence, or else among those the trigger gives.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import { eventIdsConcerning, eventIdsSeen, eventOf } from "@civicsmith/substrate-time";
import type { ObligationId, OccurrenceTrigger, SourceUnread, TriggerItem } from "../contract.ts";
import { keysKnown, matchRows, type Occurring, ownIds, rowsFor } from "./event-keys.ts";
import { fieldsOf, type Held } from "./held.ts";
import { lastNamed } from "./how-far.ts";
import type { Corrects } from "./matches.ts";
import {
  afterWithdrawal,
  dayOf,
  type EventRests,
  eventRests,
  eventTrigger,
  expansion,
  isOwed,
  PIECE_DAYS,
  triggersOf,
} from "./occurrences.ts";
import { entityIds, namesEntity } from "./rests.ts";
import { addDays, json, text, textOrNull } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { MATCH, TRANSITION } from "./tables.ts";

/** Every day there is: what a source is asked over for one item by its reference. */
export const EVERY_DAY = { from: "0001-01-01", to: "9999-12-31" } as const;

/** The most pieces a recurrence is looked through in, some fifty years. */
const PIECES_MAX = 40;

type Found = {
  readonly trigger: OccurrenceTrigger | null;
  readonly resting: EventRests | null;
  readonly unread: readonly SourceUnread[];
};

const NONE: Found = { trigger: null, resting: null, unread: [] };

/** The instance an event starts, where the event is one the obligation's trigger gives as the call sees it. One whose
 *  day is being worked out again cannot be read until it is, and says so. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8ghvb1 — Undetermined is a first-class answer
export function ofEvent(state: ObligationsState, ctx: CallContext, held: Held, ref: string): Found {
  const fields = fieldsOf(held);
  const given = fields.trigger;
  if (!isOwed(fields)) return NONE;
  const event = eventOf(state.time, ctx, ref);
  if (!event.ok)
    return event.code === "when_stale"
      ? { ...NONE, unread: [{ source: "events", why: "refused", code: event.code as ForeignCode }] }
      : NONE;
  if (given.kind !== "event" || event.value.kind !== given.eventKind) return NONE;
  if (!namesEntity(event.value, entityIds(state, ctx, given.entity))) return NONE;
  return { trigger: eventTrigger(event.value), resting: eventRests(state, ctx, event.value), unread: [] };
}

/** One item of a trigger source for an obligation, whatever its date is now, or `null` where the source answers none to
 *  this call; and why it could not be asked. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8ghvb1 — Undetermined is a first-class answer
export function itemOf(
  state: ObligationsState,
  ctx: CallContext,
  obligation: string,
  source: string,
  ref: string,
): { readonly item: TriggerItem | null; readonly unread: SourceUnread | null } {
  const asked = state.slots.triggers.get(source);
  if (asked === undefined) return { item: null, unread: { source, why: "unregistered", code: null } };
  const read = asked(ctx, { obligation: obligation as ObligationId, ...EVERY_DAY, ref: ref as Id<string> });
  if (!read.ok) return { item: null, unread: { source, why: "refused", code: read.code } };
  return { item: read.value.find((one) => one.ref === ref) ?? null, unread: null };
}

/** What an item of a trigger source sets running. */
export const itemTrigger = ({ ref, when, label }: TriggerItem): OccurrenceTrigger => ({
  kind: "source",
  ref,
  when,
  label,
});

/** The instance recorded with the occurrence, read again by its reference under the call's own sight, or none; of an
 *  event merged into another, that one. What was recorded says only where to look, since the consumer sees every
 *  project. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function recorded(state: ObligationsState, ctx: CallContext, held: Held, key: string): Found {
  const id = text(held.row.id);
  const [row] = state.rows(
    sql`SELECT trigger FROM ${TRANSITION} WHERE obligation = ${id} AND occurrence = ${key} ORDER BY write_order DESC LIMIT 1`,
  );
  if (row === undefined) return NONE;
  const trigger = json<OccurrenceTrigger>(row.trigger);
  if (trigger.kind === "event") return ofEvent(state, ctx, held, trigger.ref);
  const given = fieldsOf(held).trigger;
  const source = given.kind === "source" ? given.source : null;
  return { trigger: givenNow(state, ctx, held, trigger, source), resting: null, unread: [] };
}

/** The instance recorded as the obligation's current version gives it and the call reads it now; or `null` where it gives
 *  it no more: a revision left it out or made a power of the duty, or its event was merged into another, which gives that one's alone. `source` is
 *  the trigger source it was recorded from. */
export function givenNow(
  state: ObligationsState,
  ctx: CallContext,
  held: Held,
  { kind, ref }: OccurrenceTrigger,
  source: string | null,
): OccurrenceTrigger | null {
  const fields = fieldsOf(held);
  const given = fields.trigger;
  if (kind !== given.kind || !isOwed(fields)) return null;
  switch (given.kind) {
    case "event": {
      const { trigger } = ofEvent(state, ctx, held, ref);
      return trigger?.ref === ref ? trigger : null;
    }
    case "source": {
      if (source !== given.source) return null;
      const { item } = itemOf(state, ctx, text(held.row.id), source, ref);
      return item === null ? null : itemTrigger(item);
    }
    case "date":
      return ref === given.date.value ? { kind, ref, when: given.date, label: null } : null;
    case "recurrence": {
      const day = ref.slice(0, 10);
      const expanded = expansion(given, day, day);
      const one = "instances" in expanded ? expanded.instances.find(({ value }) => value === ref) : undefined;
      const when = one === undefined ? null : { value: one.value, precision: one.precision, zone: one.zone };
      return when === null ? null : { kind, ref, when, label: null };
    }
  }
}

/** The instance the key names among all the events the trigger gives: looked for by their ids alone, so that none is
 *  past a page or a day's bound, and the one found is read. */
function amongEvents(state: ObligationsState, ctx: CallContext, held: Held, key: string): Found {
  const id = text(held.row.id) as ObligationId;
  const fields = fieldsOf(held);
  const given = fields.trigger;
  if (given.kind !== "event" || !isOwed(fields)) return NONE;
  const ids = eventIdsConcerning(state.time, ctx, given.entity, given.eventKind);
  if (!ids.ok) return { ...NONE, unread: [{ source: "events", why: "refused", code: ids.code as ForeignCode }] };
  const isKey = (one: string): boolean => occurrenceKeyOf(id, "event", one) === key;
  // Those that stand first, and only then by the ids that the events joined into each had.
  const ref = ids.value.find(isKey) ?? ids.value.find((one) => ownIds(state, ctx, one).some(isKey));
  return ref === undefined ? NONE : ofEvent(state, ctx, held, ref);
}

/** The days a recurrence is looked for an instance in, a piece at a time: those about the day asked first, then those
 *  ahead of it, then those back to its start. */
// canon:e8d7zz — A recurrence is expanded within bounds: at most 24 months or 500 instances
function* piecesAbout(day: string, last: string, start: string): Generator<readonly [string, string]> {
  const near = addDays(day, -PIECE_DAYS / 2);
  for (let from = near; from <= last; from = addDays(from, PIECE_DAYS)) yield [from, addDays(from, PIECE_DAYS - 1)];
  for (let to = addDays(near, -1); to >= start; to = addDays(to, -PIECE_DAYS)) yield [addDays(to, 1 - PIECE_DAYS), to];
}

/** The instance of the trigger the key names, among all it gives, and what could not be read where there is none. */
async function among(state: ObligationsState, ctx: CallContext, held: Held, key: string, asOf: string): Promise<Found> {
  const id = text(held.row.id) as ObligationId;
  const fields = fieldsOf(held);
  const { trigger: gives } = fields;
  const today = dayOf(state, asOf);
  const windows =
    gives.kind === "recurrence"
      ? piecesAbout(today, lastNamed(state, fields, today), gives.start.value.slice(0, 10))
      : [[EVERY_DAY.from, EVERY_DAY.to] as const];
  const missed: SourceUnread[] = [];
  let pieces = 0;
  for (const [from, to] of windows) {
    if (pieces === PIECES_MAX) {
      missed.push({ source: "recurrence", why: "truncated", code: null });
      break;
    }
    pieces += 1;
    const { items, unread } = await triggersOf(state, ctx, id, fields, { from, to });
    const trigger = items.find((one) => occurrenceKeyOf(id, one.kind, one.ref) === key);
    if (trigger !== undefined) return { trigger, resting: null, unread: [] };
    missed.push(...unread);
  }
  return { trigger: null, resting: null, unread: missed };
}

/** The instance the key names of the obligation's trigger as its current version gives it and the call sees it, of a
 *  recurrence no further past the instant asked than is looked ahead; or `null`, with what could not be read. One that
 *  the obligation's withdrawal came before starts no occurrence, so it is none. The key that an occurrence had before its
 *  event was joined into another names that of the one that stands, where the call sees something of the joined one. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function triggerNamed(
  state: ObligationsState,
  ctx: CallContext,
  held: Held,
  key: string,
  asOf: string,
): Promise<Found> {
  if (fieldsOf(held).trigger.kind === "event") return eventNamed(state, ctx, held, key);
  const known = recorded(state, ctx, held, key);
  const { trigger } = known;
  const isKnown =
    trigger !== null && occurrenceKeyOf(text(held.row.id) as ObligationId, trigger.kind, trigger.ref) === key;
  return unlessAfter(state, ctx, held, isKnown ? known : await among(state, ctx, held, key, asOf));
}

/** The same of an obligation that an event sets running, in the turn that asks: nothing is waited for, so no event is
 *  joined or parted between this and what its caller does by it. */
export function eventNamed(state: ObligationsState, ctx: CallContext, held: Held, key: string): Found {
  const known = recorded(state, ctx, held, key);
  const { trigger, resting } = known;
  const isKnown =
    trigger !== null && keysKnown(state, ctx, { obligation: text(held.row.id), trigger, resting }).includes(key);
  return unlessAfter(state, ctx, held, isKnown ? known : amongEvents(state, ctx, held, key));
}

/** What was found, but for one that the obligation's withdrawal came before. */
function unlessAfter(state: ObligationsState, ctx: CallContext, held: Held, found: Found): Found {
  const { trigger, resting } = found;
  const isAfter =
    trigger !== null &&
    afterWithdrawal(state, ctx, fieldsOf(held), trigger, resting, textOrNull(held.row.withdrawn_at));
  return isAfter ? NONE : found;
}

/** What was matched to one occurrence by an instant, as the call may hear of it, the latest first (`rowsFor`). */
type MatchedTo = { readonly rows: readonly Row[]; readonly corrects: Corrects };

/** What was matched to each occurrence of an obligation that the call reads, each once, though it was kept under several
 *  keys: of an event, by any id that it went by, and of an item, only where the trigger gives it to this call, since
 *  whoever doesn't see what set the occurrence off isn't told that there was one. A date and a recurrence are hidden from
 *  nobody who sees the obligation, so what was matched under one goes by its key. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
export function matchedTo(
  state: ObligationsState,
  ctx: CallContext,
  held: Held,
  asOf: string = state.now(),
): readonly MatchedTo[] {
  const obligation = text(held.row.id);
  const all = state.rows(
    sql`SELECT * FROM ${MATCH} WHERE obligation = ${obligation} AND made_at <= ${asOf} ORDER BY seq DESC`,
  );
  if (all.length === 0) return [];
  const kept = new Set(all.map(({ occurrence }) => text(occurrence)));
  const isKept = (kind: OccurrenceTrigger["kind"]) => (ref: string) =>
    kept.has(occurrenceKeyOf(obligation as ObligationId, kind, ref));
  const of = (one: Occurring): MatchedTo => rowsFor(state, ctx, one, matchRows(state, one, asOf));
  const gives = fieldsOf(held).trigger;
  if (gives.kind === "event") {
    const ids = eventIdsConcerning(state.time, ctx, gives.entity, gives.eventKind);
    const isIts = isKept("event");
    // Most are kept under the id that stands; the others' are asked for only where something is left.
    const standing = ids.ok ? ids.value.filter(isIts) : [];
    const joined =
      !ids.ok || standing.length === kept.size
        ? []
        : ids.value.filter((id) => !isIts(id) && eventIdsSeen(state.time, ctx, id).some((one) => isIts(one.id)));
    return [...standing, ...joined].flatMap((id) => {
      const { trigger, resting } = ofEvent(state, ctx, held, id);
      return trigger === null ? [] : [of({ obligation, trigger, resting })];
    });
  }
  if (gives.kind === "source") {
    const read = state.slots.triggers.get(gives.source)?.(ctx, {
      ...{ obligation: obligation as ObligationId, ...EVERY_DAY, ref: null },
    });
    const refs = read?.ok ? [...new Set(read.value.map(({ ref }) => ref as string))] : [];
    return refs
      .filter(isKept("source"))
      .map((ref) => of({ obligation, trigger: { kind: "source", ref }, resting: null }));
  }
  // What was matched while an event or an item set it off names one that the call may not see.
  const isByDay = ({ version }: Row): boolean => {
    const kind = held.versions.find((one) => one.version === Number(version))?.fields.trigger.kind;
    return kind === "date" || kind === "recurrence";
  };
  const byKey = new Map<string, Row[]>();
  for (const row of all.filter(isByDay)) {
    const key = text(row.occurrence);
    byKey.set(key, [...(byKey.get(key) ?? []), row]);
  }
  return [...byKey.values()].map((rows) => ({ rows, corrects: () => true }));
}
