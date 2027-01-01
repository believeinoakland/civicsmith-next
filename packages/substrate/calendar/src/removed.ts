// What calendar tells of what it read in a letter whose file gave way since, or in a document that is gone: that a
// definition's basis went, or a recurrence of a body, and the day; and that a document placed in a stage is gone. `kernel/passages` judges who is told and says it; here is where each is noted. What
// norms and time tell of what a stage or a due date rests on is handed on where that is read, and kept nowhere.
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type KeepsNotes,
  keepRemovedNote,
  type NotePlace,
  type ReadThen,
  type RemovedNote,
  removedNotes,
} from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import { eventListed, eventsRemoved } from "@civicsmith/substrate-time";
import type { DefinitionBasis } from "../contract.ts";
import { placingSeen } from "./placed.ts";
import { json, text } from "./shapes.ts";
import type { CalendarState } from "./state.ts";
import { EXPUNGED, PLACEMENT, RECURRENCE, TAKEN_OUT } from "./tables.ts";
import { eventIdOf } from "./time.ts";

/** One note for each letter, by its id, with the last day. */
export function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
  return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
}

const keeps = ({ store, record }: CalendarState): KeepsNotes => ({ store, record, tables: EXPUNGED });
const readIn = (document: unknown, row: Row): ReadThen => ({
  readIn: [text(document) as Id<string>],
  seenBy: [],
  at: text(row.made_at) as Instant,
});

/** A basis is noted on its own version, since the next one's is a later reading. */
const basisNoted = ({ progression, version }: Row): NotePlace => ({
  of: `progression:${text(progression)}:${text(version)}` as Id<string>,
  field: "basis",
});
/** What a version's basis was read in: a document, or, of any other basis and of one taken out, nothing. */
function basisRead(row: Row): readonly ReadThen[] {
  const basis = json<DefinitionBasis>(row.basis);
  return "statement" in basis && "document" in basis.cites ? [readIn(basis.cites.document, row)] : [];
}

/** What the call is told went from the basis of a definition's version, given its row as it is held. */
// canon:tnxf4b — The removal of cited material is never silent
export const basisRemoved = (state: CalendarState, ctx: CallContext, row: Row): readonly RemovedNote[] =>
  removedNotes(keeps(state), ctx, basisNoted(row), { holds: "one", rests: basisRead(row), about: "other" });
/** Marks that the basis of a definition's version goes, given its row as it was held. */
export const keepBasisNote = (state: CalendarState, tx: Transaction, row: Row): void =>
  keepRemovedNote(tx, keeps(state), basisNoted(row), basisRead(row));

const recurrencesNoted = (body: unknown): NotePlace => ({ of: text(body) as Id<string>, field: "recurrences" });

/** What the call is told went from a body's standing recurrences. The note stands on an organisation, so of what went as
 *  confidential only whoever could see the document removed is told. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const recurrencesRemoved = (state: CalendarState, ctx: CallContext, body: EntityId): readonly RemovedNote[] => {
  const gaveWay = bundlesGaveWay(state.record, ctx);
  if (gaveWay.size === 0) return [];
  const observed = state.rows(
    sql`SELECT document, made_at FROM ${RECURRENCE} WHERE body = ${body} AND document IN (SELECT value FROM json_each(${canonicalJson([...gaveWay])})) AND withdrawn_at IS NULL`,
  );
  const rests = observed.map((row) => readIn(row.document, row));
  return removedNotes(keeps(state), ctx, recurrencesNoted(body), { holds: "several", rests, about: "party" });
};
/** Marks that a recurrence goes, given its row; one withdrawn was missed by nobody. */
export function keepRecurrenceNote(state: CalendarState, tx: Transaction, row: Row): void {
  if (row.withdrawn_at === null)
    keepRemovedNote(tx, keeps(state), recurrencesNoted(row.body), [readIn(row.document, row)]);
}

/** What the call is told went of an item placed in a stage that it is answered no more, given when it was placed: of an
 *  event, as time tells it; a document, where it is gone itself, by the row that stays with its id. */
// canon:tnxf4b — The removal of cited material is never silent
export function itemRemoved(state: CalendarState, ctx: CallContext, row: Row): readonly RemovedNote[] {
  const event = eventIdOf(row.item);
  if (event !== null) return eventsRemoved(state.time, ctx, { event }, "other");
  const place = { of: text(row.item) as Id<string>, field: "placed" };
  return removedNotes(keeps(state), ctx, place, { holds: "several", rests: [readIn(row.item, row)], about: "other" });
}

/** What the call is told went of the events and documents placed in the stages of whatever follows an entity, or of one
 *  progression there, those taken out again too: of each that it is answered no more. */
// canon:tnxf4b — The removal of cited material is never silent
export function placedRemoved(
  state: CalendarState,
  ctx: CallContext,
  { entity, progression = null }: { readonly entity: string; readonly progression?: string | null },
): readonly RemovedNote[] {
  const gaveWay = bundlesGaveWay(state.record, ctx);
  if (gaveWay.size === 0) return [];
  const held = state.rows(
    sql`SELECT item, made_at FROM ${PLACEMENT} WHERE entity = ${entity} AND (${progression} IS NULL OR progression = ${progression}) UNION SELECT item, made_at FROM ${TAKEN_OUT} WHERE entity = ${entity} AND progression = ${progression}`,
  );
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  const rows = held.filter((row) => placingSeen(state, ctx, row).isTold);
  const isAnswered = (item: Id<string>): boolean =>
    eventIdOf(item) === null
      ? !gaveWay.has(item) || state.sees(ctx, item)
      : eventListed(state.time, ctx, item) !== null;
  return oneEach(rows.flatMap((row) => (isAnswered(text(row.item) as Id<string>) ? [] : itemRemoved(state, ctx, row))));
}
