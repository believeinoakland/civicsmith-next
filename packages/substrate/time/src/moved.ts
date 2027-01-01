// Whether an act moved an event's date, for whoever reads it. What an event gives as its date rests on its when and on
// its status, and each reader reads both by the attestations they may see; so what is held of both is read before the
// act and after it, and compared for each reader there may be. Every act that attests an event, states its status or
// chooses what governs it runs through here, so that none moves a date and tells nobody.
import type { DateTime } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { purgedBundle, wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { AttestationId, CascadeReach, EventId, EventStatus } from "../contract.ts";
import { idsOfEvent, type Moved, NOTHING_MOVED, setOff } from "./cascade.ts";
import { basisOf, type Move, movedForReader, moveFor, type Rested } from "./day-moves.ts";
import {
  attestationIdSeen,
  type DayHeld,
  datedBy,
  daysHeld,
  documentsOnce,
  documentsWent,
  isOpen,
  isOutdated,
  keptWithout,
  putOffInZone,
  putOffOf,
  rebuildWhen,
  withdrawnIn,
} from "./events.ts";
import { documentsHeld, NOBODY, type Readers, readersBy } from "./moves-seen.ts";
import { holds, readersToJudge, type Shown, type Shows } from "./readers.ts";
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
  /** The attestations it is seen by: one that every member sees alone, where there is one. */
  readonly attested: readonly AttestationId[];
};

/** An attestation as a purge took it, by its id: the day it gave. */
type Purged = ReadonlyMap<string, DateTime>;
const NONE_PURGED: Purged = new Map();

/** What the event's date rests on, as the transaction has it: nothing that was withdrawn from it by then, in what a status
 *  that put it off keeps neither. */
export function dateHeld(state: TimeState, tx: Transaction, event: EventId): DateHeld {
  const withdrawn = withdrawnIn(state, event, tx);
  const statuses = runIn(
    tx,
    sql`SELECT value, attestation, put_off_from FROM ${STATED} WHERE event = ${event} AND part = 'status' ORDER BY seq DESC`,
  ).map((row) => ({
    by: text(row.attestation) as AttestationId,
    status: json<EventStatus>(row.value),
    from: keptWithout(textOrNull(row.put_off_from), withdrawn),
  }));
  const attested = runIn(
    tx,
    sql`SELECT id, form FROM ${ATTESTATION} WHERE event = ${event} AND withdrawn_at IS NULL ORDER BY form IN ('testimony', 'source_row') DESC, seq`,
  );
  const open = attested.findIndex(({ form }) => isOpen(form));
  const ids = attested.map(({ id }) => text(id) as AttestationId);
  const counting = statuses.filter(({ by }) => !withdrawn.has(by));
  return { days: daysHeld(tx, event), statuses: counting, attested: open === -1 ? ids : ids.slice(open, open + 1) };
}

/** What an event's date rested on, with the day a source's row gave in one zone read in another, there and in what each
 *  status keeps. */
export const inZone = (held: DateHeld, row: string, was: string, zone: string): DateHeld => ({
  ...held,
  statuses: held.statuses.map((one) => ({
    ...one,
    from: one.from === null ? null : putOffInZone(one.from, row, was, zone),
  })),
  days: held.days.map((day) =>
    day.by === row && day.when.zone === was ? { ...day, when: { ...day.when, zone } } : day,
  ),
});

/** How an event's date moved: for anybody; as the caller may be told, for anybody by what the caller sees alone; and whom
 *  it is told to later, whatever each document is limited to by then. */
export type Movement = { readonly any: Move; readonly told: Move; readonly readers: () => Readers };

/** What each status leaves the event to give as its date, as `isPutOff` and `dateGiven` judge it. */
const LEAVES: { readonly [status in EventStatus]?: "nothing" | "another_day" } = {
  canceled: "nothing",
  postponed: "nothing",
  rescheduled: "another_day",
};

const restedOf = ({ days, statuses, attested }: DateHeld): Rested => ({
  days,
  statuses: statuses.map(({ by, status, from }) => ({ by, leaves: LEAVES[status] ?? "when", from: putOffOf(from) })),
  attested,
});

/** What a reader must be let in by to see a document that was held before a purge: the projects it was limited to, where
 *  the record still tells them; where it was purged, itself, since who saw it then is told no more. */
function limitOnce(state: TimeState, document: string): string | null {
  const to = wholeRestriction(state.record, document as Id<string>);
  if (to !== null) return canonicalJson([...to].sort());
  return purgedBundle(state.record, document as Id<string>) ? document : null;
}

/** Whether an event's date moved between two readings of what it rests on, for anybody, and by what the caller sees: an
 *  attestation hidden from them counts there for nobody, so that nothing told by it tells of it.
 *
 *  A reader is told apart by which of the limits they are let in by, and only as far as they read otherwise by it
 *  (`readersToJudge`). One that nobody sees any more counts for nobody, and one that a purge has just taken was seen
 *  before it by whoever saw each document it rested on: somebody may have seen one of two that were purged, and not the
 *  other.
 *
 *  Whom it is told to later (`readers`) goes by the same limits: for each reader it moved for, the documents they read it
 *  by, but for those who read it by all that another did. It is worked out for a move that sets off a cascade, and for
 *  no other. */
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
  // Each of the two holds nothing that was withdrawn from its event by then (`dateHeld`), and is judged by that.
  const asHeld = state.asBefore();
  const documents = once((by: AttestationId) => documentsHeld(asHeld, by, tx));
  const { basis, ids } = basisOf(restedOf(was), restedOf(now), {
    then: (by) => (purged.has(by) ? documentsOnce(state, by, tx) : documents(by)),
    after: documents,
    dayOf: once((by: AttestationId) => purged.get(by) ?? datedBy(state, by, tx)),
  });
  const limits = new Map<string, bigint>();
  /** The limit's bit: the next, for one not met before. */
  const bitOf = (limit: string): bigint => {
    const bit = limits.get(limit) ?? 1n << BigInt(limits.size);
    limits.set(limit, bit);
    return bit;
  };
  const asks = basis.documents.map((document, number) => {
    const limit = limitOnce(state, document);
    return { limits: limit === null ? 0n : bitOf(limit), documents: 1n << BigInt(number) };
  });
  const purgedOnes = basis.documents.reduce((all, document) => all | (limits.get(document) ?? 0n), 0n);
  const shownBy = (side: "was" | "now"): readonly Shown[] =>
    basis.rests.map(
      (rests) =>
        rests[side]?.reduce((all, document) => {
          const one = asks[document] ?? NOTHING_ASKED;
          return { limits: all.limits | one.limits, documents: all.documents | one.documents };
        }, NOTHING_ASKED) ?? null,
    );
  const shown = { was: shownBy("was"), now: shownBy("now") };
  const showsWhere = (counts: (by: number, one: NonNullable<Shown>) => boolean): Shows => {
    const on = (side: "was" | "now") => (by: number) => {
      const one = shown[side][by] ?? null;
      return one !== null && counts(by, one) ? one : null;
    };
    return { was: on("was"), now: on("now") };
  };
  /** What a reader sees who is let in by these limits; `read` is told the documents of each attestation they see. */
  const letIn = (by: bigint, shows: (one: number) => Shown, read: (documents: bigint) => void = () => {}): Sees => {
    return (one) => {
      const asked = shows(one);
      if (asked === null || !holds(by, asked.limits)) return false;
      read(asked.documents);
      return true;
    };
  };
  const compared = (among: Sees): Move => {
    const shows = showsWhere(among);
    const isMoved = (part: "when" | "given"): boolean => {
      for (const by of readersToJudge(basis, shows, part))
        if (moveFor(basis, letIn(by, shows.was), letIn(by, shows.now))[part]) return true;
      return false;
    };
    return { when: isMoved("when"), given: isMoved("given") };
  };
  /** Of each reader it moved for, the documents they read it by. Who saw one that was purged is told of it no more. */
  const readBy = (): readonly (readonly string[])[] => {
    const shows = showsWhere((_, one) => (one.limits & purgedOnes) === 0n);
    let told: readonly bigint[] = [];
    const isTold = (documents: bigint) => told.some((one) => holds(documents, one));
    for (const by of readersToJudge(basis, shows, "told", isTold)) {
      let read = 0n;
      const reads = (documents: bigint) => {
        read |= documents;
      };
      if (movedForReader(basis, letIn(by, shows.was, reads), letIn(by, shows.now, reads)) && !isTold(read))
        told = [...told.filter((one) => !holds(one, read)), read];
    }
    return told.map((read) => basis.documents.filter((_, number) => holds(read, 1n << BigInt(number))).sort());
  };
  const any = compared(() => true);
  if (!any.when && !any.given) return { any, told: any, readers: () => NOBODY };
  const sees = once((by: number) => {
    const id = ids[by];
    return id !== undefined && attestationIdSeen(asHeld, ctx, id, tx);
  });
  return { any, told: compared(sees), readers: () => readersBy(readBy(), basis) };
}

/** What an attestation that every member sees asks of a reader. */
const NOTHING_ASKED = { limits: 0n, documents: 0n };
/** Whether a reader sees an attestation, by its number in the basis. */
type Sees = (by: number) => boolean;

/** Asks what is told of a thing once. */
function once<K, T>(ask: (of: K) => T): (of: K) => T {
  const known = new Map<K, { readonly told: T }>();
  return (of) => {
    const held = known.get(of) ?? { told: ask(of) };
    known.set(of, held);
    return held.told;
  };
}

/** What an event whose date moved, as `movedSince` tells it, is told by: once for both, by every id that gives its date
 *  (`idsOfEvent`), the first being its own. `gone` is the documents by whose going it moved, where no act moved it. */
export const movedEvent = (
  ids: readonly EventId[],
  { any, told, readers }: Movement,
  gone: () => readonly string[] = () => [],
): readonly Moved[] => {
  const [event] = ids;
  if (event === undefined || (!any.when && !any.given)) return [];
  const by = gone();
  const kept = by.length === 0 ? readers() : { ...readers(), gone: by };
  return [{ event, ids, cause: "date_moved", isTold: told.when || told.given, readers: kept }];
};

/** Runs an act on one event in the transaction, and sets off the cascade over it, once, where the act moved its date for
 *  anybody, and over what else it did (`also`); answers what the act did, and, where what the caller sees tells of it, what was reached. */
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
// canon:tnxf4b — The removal of cited material is never silent
export function telling<T>(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  event: EventId,
  act: () => T,
  also: (done: T) => readonly Moved[] = () => [],
): { readonly done: T; readonly cascade: CascadeReach } {
  settleFirst(state, tx, ctx, event);
  const was = dateHeld(state, tx, event);
  const done = act();
  const moved = [
    ...movedEvent(idsOfEvent(tx, event), movedSince(state, tx, ctx, was, dateHeld(state, tx, event))),
    ...also(done),
  ];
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

/** The documents they rest on that were expunged and are not marked yet: held by the record no more, and not purged. In a
 *  copy put back one that a passage alone is of has no row, and is told of as a purged one is (`timeRebuild`). */
const goneAmong = (state: TimeState, tx: Transaction, asked: string): readonly string[] =>
  runIn(
    tx,
    sql`SELECT f.document FROM ${ATTESTATION} a JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.id IN (SELECT value FROM json_each(${asked})) UNION SELECT document FROM ${PASSAGE_ON} WHERE attestation IN (SELECT value FROM json_each(${asked})) EXCEPT SELECT document FROM ${GONE}`,
  )
    .map((row) => text(row.document))
    .filter((document) => !state.sees(NO_SIGHT, document) && !purgedBundle(state.record, document as Id<string>));

/** Those of the attestations asked that were made of a file that gave way since, and whose going hasn't been told. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const outdatedAmong = (state: TimeState, tx: Transaction, asked: string): readonly Taken[] =>
  takenOf(
    runIn(
      tx,
      sql`SELECT a.id, a.event, a.form, a.fact_from, a.passage, a.made_at FROM json_each(${asked}) o JOIN ${ATTESTATION} a ON a.id = o.value JOIN ${WHEN} w ON w.event = a.event WHERE a.form = 'dated_fact' AND a.gone_told = 0 AND instr(w.days, a.id) > 0`,
    ).filter((row) => isOutdated(state, row)),
  );

/** Marks documents as expunged, so that nothing resting on them counts from here on, their rows to be removed at once. */
const markGone = (state: TimeState, tx: Transaction, documents: readonly string[]): void => {
  for (const document of documents)
    runIn(tx, sql`INSERT INTO ${GONE} (document, again_at) VALUES (${document}, ${state.now()})`);
};

/** Marks documents as expunged, and tells of what that moved, and of what the going of a file of other documents did. */
// canon:tnxf4b — The removal of cited material is never silent
export function settleGone(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  documents: readonly string[],
  letters: readonly string[],
): void {
  markGone(state, tx, documents);
  const named = canonicalJson(letters);
  const resting = runIn(
    tx,
    sql`SELECT id FROM ${ATTESTATION} WHERE dated_fact IN (SELECT id FROM ${DATED_FACT} WHERE document IN (SELECT value FROM json_each(${named}))) UNION SELECT id FROM ${ATTESTATION} WHERE passage IS NOT NULL AND json_extract(passage, '$.document') IN (SELECT value FROM json_each(${named}))`,
  );
  settlePurged(state, tx, ctx, [
    ...(documents.length === 0 ? [] : takenByPurge(state, tx)),
    ...outdatedAmong(state, tx, canonicalJson(resting.map(({ id }) => text(id)))),
  ]);
}

/** Before an act on an event whose when or status a purge, an expunging or the going of a file left stale, tells of what that moved, so that it
 *  isn't lost in what the act moves. */
// canon:tnxf4b — The removal of cited material is never silent
export function settleFirst(state: TimeState, tx: Transaction, ctx: CallContext, event: EventId): void {
  const asked = askedOf(tx, event);
  const gone = goneAmong(state, tx, asked);
  markGone(state, tx, gone);
  settlePurged(state, tx, ctx, [
    ...(gone.length === 0 ? takenAmong(tx, asked) : takenByPurge(state, tx)),
    ...outdatedAmong(state, tx, asked),
  ]);
}

/** Rebuilds each when by the attestations given, which a purge took, or an expunging or the going of a file, none of which
 *  gives a day from here on (`gone_told`), and sets off the cascade over every event whose
 *  date it moved: by a day it took, or by a status, which after a split another event may hold too. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
// canon:tnxf4b — The removal of cited material is never silent
export function settlePurged(state: TimeState, tx: Transaction, ctx: CallContext, taken: readonly Taken[]): void {
  if (taken.length === 0) return;
  const ids = new Set(taken.map(({ id }) => id));
  const stale = new Set(taken.map(({ event }) => event));
  const purged = new Map<string, DateTime>();
  for (const event of stale) for (const { by, when } of daysHeld(tx, event)) if (ids.has(by)) purged.set(by, when);
  runIn(
    tx,
    sql`UPDATE ${ATTESTATION} SET gone_told = 1 WHERE id IN (SELECT value FROM json_each(${canonicalJson([...ids])}))`,
  );
  const stating = runIn(
    tx,
    sql`SELECT DISTINCT s.event FROM json_each(${canonicalJson([...ids])}) p JOIN ${STATED} s ON s.attestation = p.value OR instr(s.put_off_from, p.value) > 0 WHERE s.part = 'status' ORDER BY s.event`,
  ).map((row) => text(row.event) as EventId);
  const moved: Moved[] = [];
  /** The documents that the event's date rested on by what was taken, and that the record holds no more, or holds with
   *  another file. */
  const goneOf =
    (event: EventId, { statuses }: DateHeld) =>
    (): readonly string[] => {
      const own = taken.filter(
        ({ id, event: its }) => its === event || statuses.some(({ by, from }) => by === id || from?.includes(id)),
      );
      return [...new Set(own.flatMap(({ id }) => documentsWent(state, id, tx)))].sort();
    };
  for (const event of new Set([...stale, ...stating])) {
    const was = dateHeld(state, tx, event);
    if (stale.has(event)) rebuildWhen(state, tx, event);
    const movement = movedSince(state, tx, ctx, was, dateHeld(state, tx, event), purged);
    moved.push(...movedEvent(idsOfEvent(tx, event), movement, goneOf(event, was)));
  }
  if (moved.length > 0) setOff(state, tx, ctx, moved);
}
