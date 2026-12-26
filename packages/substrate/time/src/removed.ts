// What time tells of what it read in a letter whose file gave way since: that something read there went from an event,
// from who took part in it, or from the letter's own dates, and the day. `kernel/passages` judges who is told, and says it.
// An attestation stays with its documents and its time once the words are taken out (`expunged.ts`), so it is handed over
// itself; a dated fact goes, and leaves a mark.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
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
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Event, EventId } from "../contract.ts";
import { text, textOrNull } from "./shapes.ts";
import type { TimeState } from "./state.ts";
import { ATTESTATION, CONCERN, DATED_FACT, EXPUNGED, PARTICIPANT, RELATION, STATED, WITHIN } from "./tables.ts";

const keepsOf = ({ store, record }: TimeState): KeepsNotes => ({ store, record, tables: EXPUNGED });

/** What an attestation rests on: the documents it was read in, one a purge cleared before it was kept standing as the
 *  attestation itself, which nobody sees by that; and what else is needed to see what it states. */
const readBy = (row: Row): ReadThen => ({
  readIn: [
    ...new Set([textOrNull(row.fact_from) ?? text(row.id), textOrNull(row.passage_of)].filter((one) => one !== null)),
  ] as unknown as readonly Id<string>[],
  seenBy: row.beside === null || row.beside === undefined ? [] : [text(row.beside) as Id<string>],
  at: text(row.made_at) as Instant,
});

/** Whether any of it was read in a file that gave way, which of most events nothing was. */
function anyWent(state: TimeState, rests: readonly ReadThen[]): boolean {
  const read = rests.flatMap(({ readIn, at }) => readIn.map((document) => ({ document, made_at: at })));
  return state.standing(read).length < read.length;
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
const eventRead = (state: TimeState, event: EventId): readonly ReadThen[] =>
  state
    .rows(
      sql`SELECT a.id, a.fact_from, json_extract(a.passage, '$.document') AS passage_of, a.made_at, o.beside FROM (SELECT id AS attestation, NULL AS beside FROM ${ATTESTATION} WHERE event = ${event} UNION SELECT attestation, NULL FROM ${STATED} WHERE event = ${event} UNION SELECT attestation, NULL FROM ${CONCERN} WHERE event = ${event} UNION SELECT attestation, larger FROM ${WITHIN} WHERE event = ${event} UNION SELECT attestation, CASE from_event WHEN ${event} THEN to_event ELSE from_event END FROM ${RELATION} WHERE withdrawn_at IS NULL AND (from_event = ${event} OR to_event = ${event})) o JOIN ${ATTESTATION} a ON a.id = o.attestation WHERE a.form = 'dated_fact'`,
    )
    .map(readBy);

/** The field under which it is told who took part in an event, by itself or among those it was sent to. */
const PARTICIPANTS = "participants";

const participantsRemoved = (
  state: TimeState,
  ctx: CallContext,
  event: EventId,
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
        sql`SELECT a.id, a.fact_from, json_extract(a.passage, '$.document') AS passage_of, a.made_at, p.role FROM ${PARTICIPANT} p JOIN ${ATTESTATION} a ON a.id = p.attestation WHERE p.event = ${event} AND p.replaced_by IS NULL AND a.form = 'dated_fact'`,
      )
      .filter(({ role }) => roles === null || roles.includes(text(role)))
      .map(readBy),
  );

/** What the call is told went from an event, and from who took part in it, each only where something did. */
// canon:tnxf4b — The removal of cited material is never silent
export function eventRemoved(
  state: TimeState,
  ctx: CallContext,
  event: EventId,
): Pick<Event, "removed" | "participantsRemoved"> {
  // Whoever took part is named by an attestation of the event, so nothing went of them where none of those did.
  const read = eventRead(state, event);
  if (!anyWent(state, read)) return {};
  const removed = told(state, ctx, event, "event", "other", read);
  const parties = participantsRemoved(state, ctx, event, null);
  return {
    ...(removed.length === 0 ? {} : { removed }),
    ...(parties.length === 0 ? {} : { participantsRemoved: parties }),
  };
}

/** What the call is told went from whom an event was sent to, copied to, or had present. */
// canon:tnxf4b — The removal of cited material is never silent
export function sentRemoved(
  state: TimeState,
  ctx: CallContext,
  event: EventId,
): { readonly removed?: readonly RemovedNote[] } {
  const removed = participantsRemoved(state, ctx, event, ["recipient", "copied", "present"]);
  return removed.length === 0 ? {} : { removed };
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
  // Where its file never gave way, none of this went by that, and no mark was left.
  if (state.fileSince(document) === null) return [];
  const facts = state.rows(sql`SELECT document, made_at FROM ${DATED_FACT} WHERE document = ${document}`);
  const stating = state.rows(
    sql`SELECT id, fact_from, json_extract(passage, '$.document') AS passage_of, made_at FROM ${ATTESTATION} WHERE passage IS NOT NULL AND json_extract(passage, '$.document') = ${document}`,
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
