// What time tells of what it read in a letter whose file gave way since, or in a document that is gone itself: that
// something read there went from an event, from who took part in it, or from the letter's own dates, and the day.
// `kernel/passages` judges who is told, and says it. An attestation stays with its documents and its time once the
// words are taken out (`expunged.ts`), so it is handed over itself; a dated fact goes, and leaves a mark.
import type { RelationshipsRemovedAsk } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type KeepsNotes,
  keepRemovedNote,
  type NotedField,
  type NotePlace,
  type ReadThen,
  type RemovedNote,
  removedNotes,
} from "@civicsmith/kernel-passages";
import { bundlesGaveWay, expungedAt } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Event, EventId, EventKind, EventsAsked } from "../contract.ts";
import { ofAsked, standingTo } from "./apart.ts";
import { ROLES } from "./declare.ts";
import { attestedOnce, isOpen, kindSeen, namedIn, standing } from "./events.ts";
import { idsSeenBy } from "./ids-seen.ts";
import { text, textOrNull } from "./shapes.ts";
import type { TimeState } from "./state.ts";
import { ATTESTATION, CONCERN, DATED_FACT, EVENT, EXPUNGED, PARTICIPANT, RELATION, STATED, WITHIN } from "./tables.ts";

const keepsOf = ({ store, record }: TimeState): KeepsNotes => ({ store, record, tables: EXPUNGED });

/** Whether an attestation, or the end of a relation, is of the event asked for (`ofAsked`). */
type IsOf = ReturnType<typeof ofAsked>;

/** What an attestation rests on: the documents it was read in, one a purge cleared before it was kept standing as the
 *  attestation itself, which nobody sees by that; none for a testimony or a source's row. */
const readBy = (row: Row): ReadThen => ({
  readIn: (!isOpen(row.form)
    ? [
        ...new Set(
          [textOrNull(row.fact_from) ?? text(row.id), textOrNull(row.passage_of)].filter((one) => one !== null),
        ),
      ]
    : []) as unknown as readonly Id<string>[],
  seenBy: [],
  at: text(row.made_at) as Instant,
});

/** What an attestation rests on that states something beside another event, which must be seen too: one that the call
 *  doesn't see was read in the documents of any one attestation it had, so that whoever saw it once is told that it went. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function readBeside(state: TimeState, ctx: CallContext, row: Row): readonly ReadThen[] {
  const read = readBy(row);
  if (row.beside === null || state.sees(ctx, text(row.beside))) return [read];
  return attestedOnce(state, row.beside).map((more) => ({
    ...read,
    readIn: [...new Set([...read.readIn, ...(more as readonly Id<string>[])])],
  }));
}

/** Whether any of it was read in a file that gave way or in a document that is gone, which of most events nothing was. */
function anyWent(state: TimeState, gaveWay: ReadonlySet<Id<string>>, rests: readonly ReadThen[]): boolean {
  const read = rests.flatMap(({ readIn, at }) =>
    readIn.filter((document) => gaveWay.has(document)).map((document) => ({ document, made_at: at })),
  );
  // Whatever was read in a document went with it at the latest, though the record dates by its files alone.
  const isGone = [...new Set(read.map(({ document }) => document))].some(
    (document) => expungedAt(state.record, document) !== null,
  );
  return isGone || state.standing(read).length < read.length;
}

const told = (
  state: TimeState,
  ctx: CallContext,
  of: string,
  field: string,
  about: NotedField["about"],
  rests: readonly ReadThen[],
): readonly RemovedNote[] => {
  if (rests.length === 0) return [];
  return removedNotes(keepsOf(state), ctx, { of: of as Id<string>, field }, { holds: "several", rests, about });
};

/** What went of an event: any attestation of it, and what it holds by one of another event, as after a split, or by one
 *  of a relation: its status, its where, what it concerns, and the larger or the related event, which must be seen too. */
const eventRead = (state: TimeState, ctx: CallContext, event: EventId, isOf: IsOf): readonly ReadThen[] =>
  state
    .rows(
      sql`SELECT a.id, a.fact_from, json_extract(a.passage, '$.document') AS passage_of, a.made_at, a.form, o.beside FROM (SELECT id AS attestation, NULL AS beside FROM ${ATTESTATION} WHERE event = ${event} UNION SELECT attestation, NULL FROM ${STATED} WHERE event = ${event} UNION SELECT attestation, NULL FROM ${CONCERN} WHERE event = ${event} UNION SELECT attestation, larger FROM ${WITHIN} WHERE event = ${event} UNION SELECT attestation, CASE from_event WHEN ${event} THEN to_event ELSE from_event END FROM ${RELATION} WHERE withdrawn_at IS NULL AND (from_event = ${event} OR to_event = ${event})) o JOIN ${ATTESTATION} a ON a.id = o.attestation WHERE a.form NOT IN ('testimony', 'source_row') OR o.beside IS NOT NULL`,
    )
    .filter(({ id }) => isOf(text(id)))
    .flatMap((row) => readBeside(state, ctx, row))
    .filter(({ readIn }) => readIn.length > 0);

/** The field under which it is told who took part in an event, by itself or among those it was sent to. */
const PARTICIPANTS = "participants";

const participantsRemoved = (
  state: TimeState,
  ctx: CallContext,
  event: EventId,
  isOf: IsOf,
  roles: readonly string[] | null,
): readonly RemovedNote[] =>
  told(
    state,
    ctx,
    event,
    PARTICIPANTS,
    // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
    "party",
    state
      .rows(
        sql`SELECT a.id, a.fact_from, json_extract(a.passage, '$.document') AS passage_of, a.made_at, a.form, p.role FROM ${PARTICIPANT} p JOIN ${ATTESTATION} a ON a.id = p.attestation WHERE p.event = ${event} AND p.replaced_by IS NULL AND a.form NOT IN ('testimony', 'source_row')`,
      )
      .filter(({ id, role }) => isOf(text(id)) && (roles === null || roles.includes(text(role))))
      .map(readBy),
  );

/** What the call is told went from an event, and from who took part in it: from what the id asked for it by stands for to
 *  the call. */
// canon:tnxf4b — The removal of cited material is never silent
export function eventRemoved(
  state: TimeState,
  ctx: CallContext,
  event: EventId,
  asked: string,
): Pick<Event, "removed" | "participantsRemoved"> {
  const gaveWay = bundlesGaveWay(state.record, ctx);
  if (gaveWay.size === 0) return { removed: [], participantsRemoved: [] };
  // Whoever took part is named by an attestation of the event, so nothing went of them where none of those did.
  const isOf = ofAsked(state, ctx, event, asked);
  const read = eventRead(state, ctx, event, isOf);
  if (!anyWent(state, gaveWay, read)) return { removed: [], participantsRemoved: [] };
  return {
    removed: told(state, ctx, event, "event", "other", read),
    participantsRemoved: participantsRemoved(state, ctx, event, isOf, null),
  };
}

/** What the call is told went from whom an event was sent to, copied to, or had present. */
// canon:tnxf4b — The removal of cited material is never silent
export const sentRemoved = (state: TimeState, ctx: CallContext, event: EventId): readonly RemovedNote[] =>
  bundlesGaveWay(state.record, ctx).size === 0
    ? []
    : participantsRemoved(state, ctx, event, ofAsked(state, ctx, event, event), ["recipient", "copied", "present"]);

/** What the events asked of were read in: what attests one, by which it is held and has its day; what says of those of a
 *  kind that they concern an entity; or what says of others how they stand to one, each seen with that other. */
function askedRead(
  state: TimeState,
  ctx: CallContext,
  asked: EventsAsked,
  gaveWay: ReadonlySet<Id<string>>,
): readonly ReadThen[] {
  if ("event" in asked) {
    const event = standing(state, asked.event);
    if (event === null) return [];
    const isOf = ofAsked(state, ctx, event, asked.event);
    return state
      .rows(
        sql`SELECT a.id, a.fact_from, json_extract(a.passage, '$.document') AS passage_of, a.made_at, a.form FROM ${ATTESTATION} a WHERE a.event = ${event}`,
      )
      .filter(({ id }) => isOf(text(id)))
      .map(readBy);
  }
  if ("concerning" in asked) {
    const { concerning, kind } = asked;
    return concerningRead(state, ctx, concerning, kind === null ? null : [kind], null, gaveWay);
  }
  const to = standing(state, asked.to);
  if (to === null) return [];
  const isOf = ofAsked(state, ctx, to, asked.to);
  return state
    .rows(
      sql`SELECT r.id AS relation, a.id, a.fact_from, json_extract(a.passage, '$.document') AS passage_of, a.made_at, a.form, r.from_event AS beside FROM ${RELATION} r JOIN ${ATTESTATION} a ON a.id = r.attestation WHERE r.to_event = ${to} AND r.kind = ${asked.relation} AND r.withdrawn_at IS NULL`,
    )
    .filter(({ relation }) => isOf(text(relation), "relation", "to"))
    .flatMap((row) => readBeside(state, ctx, row));
}

/** What says of the events of the kinds given, `null` for any, that they concern an entity, or that it took part in them,
 *  in one of the roles where some are given, `null` among them for a concern: of these only what was read in a letter that gave way or a document that is gone, since a body may
 *  have thousands and the rest tells nothing. */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
function concerningRead(
  state: TimeState,
  ctx: CallContext,
  concerning: string,
  kinds: readonly EventKind[] | null,
  roles: readonly (string | null)[] | null,
  gaveWay: ReadonlySet<Id<string>>,
  named: string | null = null,
): readonly ReadThen[] {
  const isNamed = ({ event, id }: Row): boolean =>
    named === null ||
    namedIn(state, ctx, text(event) as EventId, concerning, { what: "concern", by: text(id) }).includes(named);
  const letters = canonicalJson([...gaveWay]);
  return state
    .rows(
      sql`SELECT a.id, a.fact_from, json_extract(a.passage, '$.document') AS passage_of, a.made_at, a.form, l.event, l.role FROM (SELECT event, attestation, NULL AS role FROM ${CONCERN} WHERE target = ${concerning} UNION SELECT event, attestation, role FROM ${PARTICIPANT} WHERE entity = ${concerning} AND replaced_by IS NULL) l JOIN ${EVENT} e ON e.id = l.event JOIN ${ATTESTATION} a ON a.id = l.attestation WHERE e.absorbed_into IS NULL AND a.form NOT IN ('testimony', 'source_row') AND (a.fact_from IN (SELECT value FROM json_each(${letters})) OR json_extract(a.passage, '$.document') IN (SELECT value FROM json_each(${letters})))`,
    )
    .filter(({ role }) => roles === null || roles.includes(textOrNull(role)))
    .filter((row) => kinds === null || kinds.includes(kindSeen(state, ctx, text(row.event) as EventId)))
    .filter(isNamed)
    .map(readBy);
}

/** What the call is told went of events, one that nobody is answered any more among them. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function eventsRemoved(
  state: TimeState,
  ctx: CallContext,
  asked: EventsAsked,
  about: NotedField["about"],
): readonly RemovedNote[] {
  const gaveWay = bundlesGaveWay(state.record, ctx);
  if (gaveWay.size === 0) return [];
  const of = "event" in asked ? asked.event : "to" in asked ? asked.to : asked.concerning;
  return goneOf(state, ctx, of, about, gaveWay, askedRead(state, ctx, asked, gaveWay));
}

const goneOf = (
  state: TimeState,
  ctx: CallContext,
  of: string,
  about: NotedField["about"],
  gaveWay: ReadonlySet<Id<string>>,
  read: readonly ReadThen[],
): readonly RemovedNote[] => {
  const rests = read.filter(({ readIn }) => readIn.length > 0);
  return anyWent(state, gaveWay, rests) ? told(state, ctx, of, "events", about, rests) : [];
};

/** What the call is told went from the list of an entity's events, of the kinds asked, or of those it had one of some
 *  roles in; on whatever days, since an event that nobody is answered any more gives none. Of an event, only what named it
 *  by an id, where one is given. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function listRemoved(
  state: TimeState,
  ctx: CallContext,
  entity: string,
  kinds: readonly EventKind[] | null,
  roles: readonly (string | null)[] | null,
  named: string | null = null,
): readonly RemovedNote[] {
  const gaveWay = bundlesGaveWay(state.record, ctx);
  if (gaveWay.size === 0) return [];
  const read = concerningRead(state, ctx, entity, kinds, roles, gaveWay, named);
  return goneOf(state, ctx, entity, "party", gaveWay, read);
}

/** What the call is told went of what stands at an event or an entity, given its id, as a list or a walk reads it: of an
 *  event, what `eventRemoved` tells of it, and what else is held within it or said to concern it; of an entity, its
 *  events. */
// canon:tnxf4b — The removal of cited material is never silent
export function atRemoved(state: TimeState, ctx: CallContext, id: string): readonly RemovedNote[] {
  if (bundlesGaveWay(state.record, ctx).size === 0) return [];
  const event = standing(state, id);
  if (event === null) return listRemoved(state, ctx, id, null, null);
  // One that the call never saw is told of by what concerns it alone, where that named it by the id asked, and not by one
  // that was joined to it.
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  if (idsSeenBy(state, ctx, id).length === 0) return listRemoved(state, ctx, event, null, null, id);
  const { removed, participantsRemoved: parts } = eventRemoved(state, ctx, event, id);
  if (standingTo(state, ctx, id) === null) return oneEach([...removed, ...parts]);
  const inside = state
    .rows(
      sql`SELECT a.id, a.fact_from, json_extract(a.passage, '$.document') AS passage_of, a.made_at, a.form, w.event AS beside FROM ${WITHIN} w JOIN ${ATTESTATION} a ON a.id = w.attestation WHERE w.larger = ${event}`,
    )
    .flatMap((row) => readBeside(state, ctx, row));
  return oneEach([
    ...removed,
    ...parts,
    ...goneOf(state, ctx, event, "other", bundlesGaveWay(state.record, ctx), inside),
    ...listRemoved(state, ctx, event, null, null),
  ]);
}

/** What the call is told went of the relationships at a node, of the kinds a walk asks. An event's relationships but for
 *  who took part are told of together, since what attested one may have attested any of them. */
// canon:tnxf4b — The removal of cited material is never silent
export function relationshipsRemoved(
  state: TimeState,
  ctx: CallContext,
  { node, kinds }: RelationshipsRemovedAsk,
): readonly RemovedNote[] {
  if (bundlesGaveWay(state.record, ctx).size === 0) return [];
  const { roles: names, concerns } = state.names();
  const roles = ROLES.filter((role) => kinds?.includes(names[role]) ?? true);
  // More is asked than who took part: what events concern, or how they stand to one another.
  if (kinds === null || kinds.length > roles.length) {
    if (standing(state, node) !== null || kinds === null) return atRemoved(state, ctx, node);
    return listRemoved(state, ctx, node, null, kinds.includes(concerns) ? [...roles, null] : roles);
  }
  const event = standing(state, node);
  return event === null
    ? listRemoved(state, ctx, node, null, roles)
    : participantsRemoved(state, ctx, event, ofAsked(state, ctx, event, node), roles);
}

/** Each letter once, by its id, with the last day told of it. */
export function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
  return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
}

// ---- a document's dates ----

const datesOf = (document: string): NotePlace => ({ of: document as Id<string>, field: "dates" });

const factRead = ({ document, made_at }: Row): ReadThen => ({
  readIn: [text(document) as Id<string>],
  seenBy: [],
  at: text(made_at) as Instant,
});

/** What the call is told went of the dates read in a document, and of the happenings that a passage of it states beside
 *  a date of another. An event that it alone attested has no place of its own left to tell it. */
// canon:tnxf4b — The removal of cited material is never silent
export function datesRemoved(state: TimeState, ctx: CallContext, document: string): readonly RemovedNote[] {
  // Where its file never gave way, none of this went by that, and no mark was left. One gone itself is asked of by nobody.
  if (!bundlesGaveWay(state.record, ctx).has(document as Id<string>)) return [];
  const facts = state.rows(sql`SELECT document, made_at FROM ${DATED_FACT} WHERE document = ${document}`);
  const stating = state.rows(
    sql`SELECT id, fact_from, json_extract(passage, '$.document') AS passage_of, made_at, form FROM ${ATTESTATION} WHERE passage IS NOT NULL AND json_extract(passage, '$.document') = ${document}`,
  );
  return removedNotes(keepsOf(state), ctx, datesOf(document), {
    ...{ holds: "several", about: "other" },
    rests: [...facts.map(factRead), ...stating.map(readBy)],
  });
}

/** Leaves the mark of dated facts that are about to be removed with a file of their document. */
// canon:tnxf4b — The removal of cited material is never silent
export const keepDatesNote = (state: TimeState, tx: Transaction, document: string, facts: readonly Row[]): void =>
  keepRemovedNote(tx, keepsOf(state), datesOf(document), facts.map(factRead));
