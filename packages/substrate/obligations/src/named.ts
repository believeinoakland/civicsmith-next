// The instance of an obligation's trigger that an occurrence's key names. A key holds the instance only as a digest, so
// it is looked for: by the reference recorded with the occurrence, or else among those the trigger gives.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { eventOf } from "@civicsmith/substrate-time";
import type { ObligationId, OccurrenceTrigger, SourceUnread } from "../contract.ts";
import { fieldsOf, type Held } from "./held.ts";
import { dayOf, type EventRests, eventRests, occurrenceKey, startedBy, triggersOf } from "./occurrences.ts";
import { entityIds, namesEntity } from "./rests.ts";
import { addDays, json, text } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { TRANSITION } from "./tables.ts";

/** Every day there is: what a source is asked over for one item by its reference. */
export const EVERY_DAY = { from: "0001-01-01", to: "9999-12-31" } as const;

/** How many days of a recurrence are expanded at once: fewer than the engine gives in one expansion, whether it stops at
 *  24 months or at 500 instances. */
const PIECE_DAYS = 480;
/** How far past the instant asked an occurrence of a recurrence is looked for, in days: two years. */
const AHEAD_DAYS = 731;
/** The most pieces a recurrence is looked through in, some fifty years. */
const PIECES_MAX = 40;

type Found = {
  readonly trigger: OccurrenceTrigger | null;
  readonly resting: EventRests | null;
  readonly unread: readonly SourceUnread[];
};

/** The instance of an event or a source's item recorded with the occurrence, read again by its reference under the
 *  call's own sight, or `null`. What was recorded says only where to look, since the consumer sees every project. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function recorded(state: ObligationsState, ctx: CallContext, held: Held, key: string): Found | null {
  const id = text(held.row.id);
  const [row] = state.rows(
    sql`SELECT trigger FROM ${TRANSITION} WHERE obligation = ${id} AND occurrence = ${key} ORDER BY write_order DESC LIMIT 1`,
  );
  if (row === undefined) return null;
  const { kind, ref } = json<OccurrenceTrigger>(row.trigger);
  const given = fieldsOf(held).trigger;
  if (kind === "event" && given.kind === "event") {
    const event = eventOf(state.time, ctx, ref);
    if (!event.ok || event.value.kind !== given.eventKind) return null;
    if (!namesEntity(event.value, entityIds(state, ctx, given.entity))) return null;
    return { trigger: startedBy(event.value), resting: eventRests(event.value), unread: [] };
  }
  if (kind === "source" && given.kind === "source") {
    const source = state.slots.triggers.get(given.source);
    const read = source?.(ctx, { obligation: id as ObligationId, ...EVERY_DAY, ref: ref as Id<string> });
    const item = read?.ok === true ? read.value.find((one) => one.ref === ref) : undefined;
    if (item === undefined) return null;
    return { trigger: { kind, ref, when: item.when, label: item.label }, resting: null, unread: [] };
  }
  return null;
}

/** The days a recurrence is looked for an instance in, a piece at a time: those about the day asked first, then those
 *  ahead of it, then those back to its start. */
// canon:e8d7zz — A recurrence is expanded within bounds: at most 24 months or 500 instances
function* piecesAbout(day: string, start: string): Generator<readonly [string, string]> {
  const near = addDays(day, -PIECE_DAYS / 2);
  const last = addDays(day, AHEAD_DAYS);
  for (let from = near; from <= last; from = addDays(from, PIECE_DAYS)) yield [from, addDays(from, PIECE_DAYS - 1)];
  for (let to = addDays(near, -1); to >= start; to = addDays(to, -PIECE_DAYS)) yield [addDays(to, 1 - PIECE_DAYS), to];
}

/** The instance of the trigger the key names, among all it gives, and what could not be read where there is none. */
async function among(state: ObligationsState, ctx: CallContext, held: Held, key: string, asOf: string): Promise<Found> {
  const id = text(held.row.id);
  const fields = fieldsOf(held);
  const { trigger: gives } = fields;
  const windows =
    gives.kind === "recurrence"
      ? piecesAbout(dayOf(state, asOf), gives.start.value.slice(0, 10))
      : [[EVERY_DAY.from, EVERY_DAY.to] as const];
  const missed: SourceUnread[] = [];
  let pieces = 0;
  for (const [from, to] of windows) {
    if (pieces === PIECES_MAX) {
      missed.push({ source: "recurrence", why: "truncated", code: null });
      break;
    }
    pieces += 1;
    const { items, unread, resting } = await triggersOf(state, ctx, id, fields, from, to, "concerning");
    const trigger = items.find((one) => occurrenceKey(id, one.kind, one.ref) === key);
    if (trigger !== undefined) return { trigger, resting: resting.get(trigger.ref) ?? null, unread: [] };
    missed.push(...unread);
  }
  return { trigger: null, resting: null, unread: missed };
}

/** The instance the key names of the obligation's trigger as its current version gives it and the call sees it, of a
 *  recurrence at most two years past the instant asked; or `null`, with what could not be read. */
export async function triggerNamed(
  state: ObligationsState,
  ctx: CallContext,
  held: Held,
  key: string,
  asOf: string,
): Promise<Found> {
  const known = recorded(state, ctx, held, key);
  if (known?.trigger != null && occurrenceKey(text(held.row.id), known.trigger.kind, known.trigger.ref) === key)
    return known;
  return among(state, ctx, held, key, asOf);
}
