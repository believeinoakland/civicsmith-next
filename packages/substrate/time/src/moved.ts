// Whether an act moved an event's date, for whoever reads it. What an event gives as its date rests on its when and on
// its status, and each reader reads both by the attestations they may see; so what is held of both is read before the
// act and after it, and compared for each reader there may be. Every act that attests an event, states its status or
// chooses what governs it runs through here, so that none moves a date and tells nobody.
import type { DateTime } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { purgedBundle, wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { AttestationId, CascadeReach, EventId, EventStatus } from "../contract.ts";
import { idsOfEvent, type Moved, NOTHING_MOVED, setOff } from "./cascade.ts";
import { plain } from "./dates.ts";
import {
  attestationIdSeen,
  type DayHeld,
  datedBy,
  dateGiven,
  daysHeld,
  daysThen,
  documentsOnce,
  isPutOff,
  putOffInZone,
  rebuildWhen,
} from "./events.ts";
import { documentsHeld, EVERYBODY, type Readers } from "./moves-seen.ts";
import { json, text, textOrNull } from "./shapes.ts";
import { NO_SIGHT, rowsIn, runIn, type TimeState } from "./state.ts";
import { ATTESTATION, DATED_FACT, GONE, PASSAGE_ON, STATED, WHEN } from "./tables.ts";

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

/** Whether an event's date moved: `when`, a day read as its when is now another or none; `given`, what it gives to what is
 *  dated by it (`dateGiven`) is another, a day given where there was none being one too. */
type Move = { readonly when: boolean; readonly given: boolean };

/** How an event's date moved: for anybody; as the caller may be told, for anybody by what the caller sees alone; and for
 *  which readers, whatever each document is limited to later. */
export type Movement = { readonly any: Move; readonly told: Move; readonly readers: () => readonly Readers[] };

/** What a reader of an attestation must be let in by, or `null` where nobody sees it. */
type Needs = (by: AttestationId) => readonly string[] | null;
/** What a reader is let in by, and what not, as far as it is settled. */
type Lets = ReadonlyMap<string, boolean>;

/** What one reader reads an event's date as, by the attestations they see: its when, and what it gives. */
function readAs(state: TimeState, tx: Transaction, held: DateHeld, sees: Sees, purged: Purged) {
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
}

const moveOf = (before: ReturnType<typeof readAs>, after: ReturnType<typeof readAs>): Move => ({
  when: before.when !== null && before.when !== after.when,
  given: before.given !== after.given,
});

/** What a reader must be let in by to see a document that was held before a purge: the projects it was limited to, where
 *  the record still tells them; where it was purged, itself, since who saw it then is told no more. */
function limitOnce(state: TimeState, document: Id<string>): string | null {
  const to = wholeRestriction(state.record, document);
  if (to !== null) return canonicalJson([...to].sort());
  return purgedBundle(state.record, document) ? document : null;
}

/** Whether an event's date moved between two readings of what it rests on, for anybody, and by what the caller sees: an
 *  attestation hidden from them counts there for nobody, so that nothing told by it tells of it.
 *
 *  A reader is told apart by which of the limits they are let in by, and only where an answer turns on it: an
 *  attestation open to every member ends the search for whoever comes to it. One that nobody sees any more counts for
 *  nobody, and one that a purge has just taken was seen before it by whoever saw each document it rested on: somebody
 *  may have seen one of two that were purged, and not the other.
 *
 *  Whom it moved for (`readers`) is told by the documents themselves, one open to every member too, since any may be
 *  released or limited before that is asked of. It is worked out for a move that sets off a cascade, and for no other. */
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function movedSince(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  was: DateHeld,
  now: DateHeld,
  purged: Purged = NONE_PURGED,
): Movement {
  const documents = once((by: AttestationId) => documentsHeld(state, by, tx));
  const limitsNow = once<ReturnType<Needs>>((by) => {
    const held = documents(by);
    return held === null ? null : held.flatMap((one) => limitOnce(state, one as Id<string>) ?? []);
  });
  const limitsThen = once<ReturnType<Needs>>((by) =>
    purged.has(by)
      ? documentsOnce(state, by, tx).flatMap((one) => limitOnce(state, one as Id<string>) ?? [])
      : limitsNow(by),
  );
  /** How the date moved for a reader who is let in as `lets` says; and what else it turns on, `null` for nothing. */
  const movedFor = (then: Needs, after: Needs, among: Sees, lets: Lets) => {
    let unsettled: string | null = null;
    const letIn =
      (needs: Needs): Sees =>
      (by) =>
        among(by) &&
        (needs(by)?.every((one) => {
          const isIn = lets.get(one);
          if (isIn === undefined) unsettled ??= one;
          return isIn === true;
        }) ??
          false);
    const move = moveOf(readAs(state, tx, was, letIn(then), purged), readAs(state, tx, now, letIn(after), purged));
    return { move, unsettled: unsettled as string | null };
  };
  const compared = (among: Sees, lets: Lets = new Map()): Move => {
    const { move, unsettled } = movedFor(limitsThen, limitsNow, among, lets);
    if (unsettled === null) return move;
    const inside = compared(among, new Map([...lets, [unsettled, true]]));
    if (inside.when && inside.given) return inside;
    const outside = compared(among, new Map([...lets, [unsettled, false]]));
    return { when: inside.when || outside.when, given: inside.given || outside.given };
  };
  const documentsThen = once<ReturnType<Needs>>((by) =>
    purged.has(by) ? documentsOnce(state, by, tx) : documents(by),
  );
  /** The kinds of reader it moved for, each told apart by the documents it turned on. */
  const readers = (lets: Lets = new Map()): readonly Readers[] => {
    const { move, unsettled } = movedFor(documentsThen, documents, () => true, lets);
    if (unsettled === null) return move.when || move.given ? [EVERYBODY] : [];
    const inside = readers(new Map([...lets, [unsettled, true]]));
    const outside = readers(new Map([...lets, [unsettled, false]]));
    // Where it moved for whoever sees the document, those who don't need not be told apart by it.
    const isInside = inside.includes(EVERYBODY);
    if (isInside && outside.includes(EVERYBODY)) return [EVERYBODY];
    return [
      ...inside.map((one) => ({ ...one, seeing: [...one.seeing, unsettled] })),
      ...outside.map((one) => (isInside ? one : { ...one, notSeeing: [...one.notSeeing, unsettled] })),
    ];
  };
  const any = compared(() => true);
  if (!any.when && !any.given) return { any, told: any, readers: () => [] };
  const sees = once((by: AttestationId) => attestationIdSeen(state, ctx, by, tx));
  return { any, told: compared(sees), readers: () => readers() };
}

/** Asks what is told of an attestation once. */
function once<T>(ask: (by: AttestationId) => T): (by: AttestationId) => T {
  const known = new Map<AttestationId, { readonly told: T }>();
  return (by) => {
    const held = known.get(by) ?? { told: ask(by) };
    known.set(by, held);
    return held.told;
  };
}

const sameDay = (day: DateTime | null): string | null =>
  day === null ? null : canonicalJson(day as unknown as JsonValue);

/** What an event whose date moved, as `movedSince` tells it, is told by: once for both, by every id that gives its date
 *  (`idsOfEvent`), the first being its own. */
export const movedEvent = (ids: readonly EventId[], { any, told, readers }: Movement): readonly Moved[] => {
  const [event] = ids;
  if (event === undefined || (!any.when && !any.given)) return [];
  return [{ event, ids, cause: "date_moved", isTold: told.when || told.given, readers: readers() }];
};

/** Runs an act on one event in the transaction, and sets off the cascade over it, once, where the act moved its date for
 *  anybody; answers what the act did, and, where what the caller sees tells of it, what was reached. */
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
  const moved = movedEvent(idsOfEvent(tx, event), movedSince(state, tx, ctx, was, dateHeld(tx, event)));
  return { done, cascade: moved.length === 0 ? NOTHING_MOVED : setOff(state, tx, ctx, moved) };
}

/** An attestation that a purge took, with the event whose when still keeps the day it gave: its dated fact went with its
 *  document, or the other document that states the happening did (`PASSAGE_ON`). So is one that rests on a document
 *  marked expunged (`GONE`), whose rows stand yet. */
type Taken = { readonly id: string; readonly event: EventId };

const takenOf = (rows: readonly Row[]): readonly Taken[] =>
  rows.map((row) => ({ id: text(row.id), event: text(row.event) as EventId }));

/** Every attestation so taken, whichever event holds it, in the order of the events' ids. */
export const takenByPurge = (state: TimeState, tx: Transaction | null = null): readonly Taken[] =>
  takenOf(
    rowsIn(
      state,
      tx,
      sql`SELECT a.id, a.event FROM ${ATTESTATION} a JOIN ${WHEN} w ON w.event = a.event LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact LEFT JOIN ${PASSAGE_ON} p ON p.attestation = a.id WHERE a.form = 'dated_fact' AND (f.id IS NULL OR (a.passage IS NOT NULL AND p.attestation IS NULL) OR EXISTS (SELECT 1 FROM ${GONE} g WHERE g.document IN (f.document, p.document))) AND instr(w.days, a.id) > 0 ORDER BY a.event`,
    ),
  );

/** The attestations that an act on one event asks of: those it holds, and those that a split left with another event and
 *  that its own status still rests on, by what states it or by what it was put off from. */
const askedOf = (tx: Transaction, event: EventId): string =>
  canonicalJson(
    runIn(
      tx,
      sql`SELECT id FROM ${ATTESTATION} WHERE event = ${event} UNION SELECT attestation FROM ${STATED} WHERE event = ${event} AND part = 'status' UNION SELECT d.value FROM ${STATED} s JOIN json_tree(s.put_off_from) d WHERE s.event = ${event} AND s.part = 'status' AND d.key = 'by'`,
    ).map((row) => text(row.id)),
  );

/** Those of them that a purge took. */
const takenAmong = (tx: Transaction, asked: string): readonly Taken[] =>
  takenOf(
    runIn(
      tx,
      sql`SELECT a.id, a.event FROM json_each(${asked}) o JOIN ${ATTESTATION} a ON a.id = o.value JOIN ${WHEN} w ON w.event = a.event LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact LEFT JOIN ${PASSAGE_ON} p ON p.attestation = a.id WHERE a.form = 'dated_fact' AND (f.id IS NULL OR (a.passage IS NOT NULL AND p.attestation IS NULL) OR EXISTS (SELECT 1 FROM ${GONE} g WHERE g.document IN (f.document, p.document))) AND instr(w.days, a.id) > 0`,
    ),
  );

/** The documents they rest on that were expunged and are not marked yet: held by the record no more, and not purged. A
 *  passage is read from its attestation, since a copy put back has no row under a document that is held no more. */
const goneAmong = (state: TimeState, tx: Transaction, asked: string): readonly string[] =>
  runIn(
    tx,
    sql`SELECT f.document FROM ${ATTESTATION} a JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.id IN (SELECT value FROM json_each(${asked})) UNION SELECT json_extract(passage, '$.document') FROM ${ATTESTATION} WHERE id IN (SELECT value FROM json_each(${asked})) AND json_type(passage, '$.extent') IS NOT NULL EXCEPT SELECT document FROM ${GONE}`,
  )
    .map((row) => text(row.document))
    .filter((document) => !state.sees(NO_SIGHT, document) && !purgedBundle(state.record, document as Id<string>));

/** Marks documents as expunged, so that nothing resting on them counts from here on, their rows to be removed at once, and
 *  tells of what that moved. A copy taken before that was told brings no row for a passage of one, which the record holds
 *  no more: each is put back first, and the whens as they were, so that it is told there too. */
// canon:tnxf4b — The removal of cited material is never silent
export function settleGone(state: TimeState, tx: Transaction, ctx: CallContext, documents: readonly string[]): void {
  const missing = runIn(
    tx,
    sql`SELECT a.id, a.event, d.value AS document FROM json_each(${canonicalJson(documents)}) d JOIN ${ATTESTATION} a ON json_extract(a.passage, '$.document') = d.value AND a.passage IS NOT NULL WHERE a.event IS NOT NULL AND a.id NOT IN (SELECT attestation FROM ${PASSAGE_ON})`,
  );
  // Rebuilding a when would lose what a purge left stale in it untold.
  if (missing.length > 0) settlePurged(state, tx, ctx, takenByPurge(state, tx));
  for (const { id, document } of missing)
    runIn(tx, sql`INSERT INTO ${PASSAGE_ON} (attestation, document) VALUES (${text(id)}, ${text(document)})`);
  for (const event of new Set(missing.map((row) => text(row.event) as EventId))) rebuildWhen(state, tx, event);
  for (const document of documents)
    runIn(tx, sql`INSERT INTO ${GONE} (document, again_at) VALUES (${document}, ${state.now()})`);
  settlePurged(state, tx, ctx, takenByPurge(state, tx));
}

/** Before an act on an event whose when or status a purge or an expunging left stale, tells of what that moved, so that it
 *  isn't lost in what the act moves. */
// canon:tnxf4b — The removal of cited material is never silent
export function settleFirst(state: TimeState, tx: Transaction, ctx: CallContext, event: EventId): void {
  const asked = askedOf(tx, event);
  const gone = goneAmong(state, tx, asked);
  if (gone.length === 0) settlePurged(state, tx, ctx, takenAmong(tx, asked));
  else settleGone(state, tx, ctx, gone);
}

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
    const movement = movedSince(state, tx, ctx, was, dateHeld(tx, event), purged);
    moved.push(...movedEvent(idsOfEvent(tx, event), movement));
  }
  // An attestation whose passage went with a purged document keeps the document's id and not where the passage stood,
  // as one of an expunged document does: in a copy put back the record doesn't tell the two apart, and `goneAmong` would
  // tell of the purge again.
  runIn(
    tx,
    sql`UPDATE ${ATTESTATION} SET passage = json_object('document', json_extract(passage, '$.document')), unchecked = NULL WHERE id IN (SELECT value FROM json_each(${canonicalJson([...ids])})) AND passage IS NOT NULL AND id NOT IN (SELECT attestation FROM ${PASSAGE_ON})`,
  );
  if (moved.length > 0) setOff(state, tx, ctx, moved);
}
