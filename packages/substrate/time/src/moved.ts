// Whether an act moved an event's date, for whoever reads it. What an event gives as its date rests on its when and on
// its status, and each reader reads both by the attestations they may see; so what is held of both is read before the
// act and after it, and compared for each reader there may be. Every act that attests an event, states its status or
// chooses what governs it runs through here, so that none moves a date and tells nobody.
import type { DateTime } from "@civicsmith/found-civil-time";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { AttestationId, CascadeReach, EventId, EventStatus } from "../contract.ts";
import { type Moved, NOTHING_MOVED, setOff } from "./cascade.ts";
import { plain } from "./dates.ts";
import {
  type DayHeld,
  datedBy,
  dateGiven,
  daysHeld,
  daysThen,
  documentsOf,
  isPutOff,
  putOffInZone,
  rebuildWhen,
} from "./events.ts";
import { json, text, textOrNull } from "./shapes.ts";
import { NO_SIGHT, rowsIn, runIn, type TimeState } from "./state.ts";
import { ATTESTATION, DATED_FACT, STATED, WHEN } from "./tables.ts";

/** All that anybody's reading of an event's date rests on: every day its attestations give, in the order in which they
 *  govern, and every status stated of it, the latest first, with what each that put it off keeps. */
export type DateHeld = {
  readonly days: readonly DayHeld[];
  readonly statuses: readonly {
    readonly by: AttestationId;
    readonly status: EventStatus;
    readonly from: string | null;
  }[];
};

/** An attestation as a purge took it, by its id: the day it gave. */
type Purged = ReadonlyMap<string, DateTime>;
const NONE_PURGED: Purged = new Map();

/** What the event's date rests on, as the transaction has it. */
export function dateHeld(tx: Transaction, event: EventId): DateHeld {
  const statuses = runIn(
    tx,
    sql`SELECT value, attestation, put_off_from FROM ${STATED} WHERE event = ${event} AND part = 'status' ORDER BY seq DESC`,
  ).map((row) => ({
    by: text(row.attestation) as AttestationId,
    status: json<EventStatus>(row.value),
    from: textOrNull(row.put_off_from),
  }));
  return { days: daysHeld(tx, event), statuses };
}

/** What an event's date rested on, with the day a source's row gave in one zone read in another, there and in what each
 *  status keeps. */
export const inZone = (held: DateHeld, row: string, was: string, zone: string): DateHeld => ({
  statuses: held.statuses.map((one) => ({
    ...one,
    from: one.from === null ? null : putOffInZone(one.from, row, was, zone),
  })),
  days: held.days.map((day) =>
    day.by === row && day.when.zone === was ? { ...day, when: { ...day.when, zone } } : day,
  ),
});

/** Whether a reader sees an attestation. */
type Sees = (by: AttestationId) => boolean;

/** Whether an event's date moved between two readings of what it rests on: `when`, whether somebody read a day as its
 *  when and now reads another or none; `given`, whether what it gives to what is dated by it (`dateGiven`) is another
 *  for somebody, a day given where there was none being one too.
 *
 *  A reader is told apart by which of the limits they are let in by, and only where an answer turns on it: an
 *  attestation open to every member ends the search for whoever comes to it. One that nobody sees any more counts for
 *  nobody, and one that a purge has just taken was seen before it. */
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function movedSince(
  state: TimeState,
  tx: Transaction,
  was: DateHeld,
  now: DateHeld,
  purged: Purged = NONE_PURGED,
): { readonly when: boolean; readonly given: boolean } {
  const known = new Map<AttestationId, readonly string[] | null>();
  /** The limits that a reader of an attestation must be let in by, or `null` where nobody sees it. */
  const limits = (by: AttestationId): readonly string[] | null => {
    const held = known.get(by);
    if (held !== undefined) return held;
    const out = new Set<string>();
    let isHeld = true;
    for (const document of documentsOf(state, by, tx)) {
      if (document === null || !state.sees(NO_SIGHT, document)) isHeld = false;
      else {
        const to = wholeRestriction(state.record, document as Parameters<typeof wholeRestriction>[1]);
        if (to !== null) out.add(canonicalJson([...to].sort()));
      }
    }
    const answer = isHeld ? [...out] : null;
    known.set(by, answer);
    return answer;
  };
  const read = (held: DateHeld, sees: Sees) => {
    const when = held.days.find(({ by }) => sees(by))?.when ?? null;
    const last = held.statuses.find(({ by }) => sees(by));
    const from = (): DateTime | null => {
      const [first] = daysThen(sees, last?.from ?? null).held;
      return first === undefined ? null : (first.row ?? purged.get(first.by) ?? datedBy(state, first.by, tx));
    };
    const status = last?.status ?? null;
    const putOff = status !== null && isPutOff(status, from, when);
    const day = when === null ? null : plain(when);
    return { when: sameDay(day), given: sameDay(dateGiven({ status, putOff, when: day })) };
  };
  const compared = (lets: ReadonlyMap<string, boolean>): { when: boolean; given: boolean } => {
    let unsettled: string | null = null;
    const isLetIn = (by: AttestationId): boolean =>
      limits(by)?.every((limit) => {
        const isIn = lets.get(limit);
        if (isIn === undefined) unsettled ??= limit;
        return isIn === true;
      }) ?? false;
    const before = read(was, (by) => purged.has(by) || isLetIn(by));
    const after = read(now, isLetIn);
    if (unsettled === null)
      return { when: before.when !== null && before.when !== after.when, given: before.given !== after.given };
    const inside = compared(new Map([...lets, [unsettled, true]]));
    if (inside.when && inside.given) return inside;
    const outside = compared(new Map([...lets, [unsettled, false]]));
    return { when: inside.when || outside.when, given: inside.given || outside.given };
  };
  return compared(new Map());
}

const sameDay = (day: DateTime | null): string | null =>
  day === null ? null : canonicalJson(day as unknown as JsonValue);

/** What an event whose date moved, as `movedSince` tells it, is told by: once for both. */
export const movedEvent = (
  event: EventId,
  moved: { readonly when: boolean; readonly given: boolean },
): readonly Moved[] => (moved.when || moved.given ? [{ fact: event, event, cause: "date_moved" }] : []);

/** Runs an act on one event in the transaction, and sets off the cascade over it, once, where the act moved its date for
 *  anybody; answers what the act did, and what was reached. */
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
// canon:tnxf4b — The removal of cited material is never silent
export function telling<T>(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  event: EventId,
  act: () => T,
): { readonly done: T; readonly cascade: CascadeReach } {
  settleFirst(state, tx, ctx, event);
  const was = dateHeld(tx, event);
  const done = act();
  const moved = movedEvent(event, movedSince(state, tx, was, dateHeld(tx, event)));
  return { done, cascade: moved.length === 0 ? NOTHING_MOVED : setOff(state, tx, ctx, moved) };
}

/** An attestation whose dated fact a purge took, with the event whose when still keeps the day it gave. */
type Taken = { readonly id: string; readonly event: EventId };

const takenOf = (rows: readonly Row[]): readonly Taken[] =>
  rows.map((row) => ({ id: text(row.id), event: text(row.event) as EventId }));

/** Every attestation so taken, whichever event holds it, in the order of the events' ids. */
export const takenByPurge = (state: TimeState, tx: Transaction | null = null): readonly Taken[] =>
  takenOf(
    rowsIn(
      state,
      tx,
      sql`SELECT a.id, a.event FROM ${ATTESTATION} a JOIN ${WHEN} w ON w.event = a.event LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.form = 'dated_fact' AND f.id IS NULL AND (a.id = w.governing OR instr(w.days, a.id) > 0) ORDER BY a.event`,
    ),
  );

/** Those of one event, which an act on it asks. */
const takenOfEvent = (tx: Transaction, event: EventId): readonly Taken[] =>
  takenOf(
    runIn(
      tx,
      sql`SELECT a.id, a.event FROM ${ATTESTATION} a JOIN ${WHEN} w ON w.event = a.event LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.event = ${event} AND a.form = 'dated_fact' AND f.id IS NULL AND (a.id = w.governing OR instr(w.days, a.id) > 0)`,
    ),
  );

/** Before an act on an event whose when a purge left stale, tells of what the purge moved, so that it isn't lost in what
 *  the act moves. */
// canon:tnxf4b — The removal of cited material is never silent
export const settleFirst = (state: TimeState, tx: Transaction, ctx: CallContext, event: EventId): void =>
  settlePurged(state, tx, ctx, takenOfEvent(tx, event));

/** Rebuilds each when that a purge left stale by the attestations given, and sets off the cascade over every event whose
 *  date it moved: by a day it took, or by a status, which after a split another event may hold too. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
// canon:tnxf4b — The removal of cited material is never silent
export function settlePurged(state: TimeState, tx: Transaction, ctx: CallContext, taken: readonly Taken[]): void {
  if (taken.length === 0) return;
  const ids = new Set(taken.map(({ id }) => id));
  const stale = new Set(taken.map(({ event }) => event));
  const purged = new Map<string, DateTime>();
  for (const event of stale) for (const { by, when } of daysHeld(tx, event)) if (ids.has(by)) purged.set(by, when);
  const stating = runIn(
    tx,
    sql`SELECT DISTINCT s.event FROM json_each(${canonicalJson([...ids])}) p JOIN ${STATED} s ON s.attestation = p.value OR instr(s.put_off_from, p.value) > 0 WHERE s.part = 'status' ORDER BY s.event`,
  ).map((row) => text(row.event) as EventId);
  const moved: Moved[] = [];
  for (const event of new Set([...stale, ...stating])) {
    const was = dateHeld(tx, event);
    if (stale.has(event)) rebuildWhen(state, tx, event);
    moved.push(...movedEvent(event, movedSince(state, tx, was, dateHeld(tx, event), purged)));
  }
  if (moved.length > 0) setOff(state, tx, ctx, moved);
}
