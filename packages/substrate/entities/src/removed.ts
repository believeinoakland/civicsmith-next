// What entities tells of what it read in a letter whose file gave way since: that an identifier of an entity went, a
// document that concerned it, what a declared relation cites, or a reference of the letter's own, and the day.
// `kernel/passages` judges who is told and says it; here is where each is noted. An entity may be a person or an
// organisation whatever its kind says, and a relation joins two of them, so what stands on either is of a party.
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
import type { DocumentId, EntityId } from "../contract.ts";
import { isGivenAll, keptIn } from "./kept.ts";
import { type EntitiesState, type Standing, text, textOrNull } from "./state.ts";
import { EXPUNGED, REFERENCE, RESOLUTION } from "./tables.ts";

/** What each place on an entity, a relation or a letter is called. */
export type Noted = "identifiers" | "documents" | "cites" | "references";
const noted = (of: string, field: Noted): NotePlace => ({ of: of as Id<string>, field });

/** When something was read that was held before its time was kept: before any file could give way. */
const BEFORE_ANY = "1970-01-01T00:00:00.000Z" as Instant;

/** A row's document and when it was read (`at`), as it is judged. */
const readIn = ({ document, at }: Row): ReadThen => ({
  readIn: [text(document) as Id<string>],
  seenBy: [],
  at: (textOrNull(at) ?? BEFORE_ANY) as Instant,
});

/** What the call is told went from a field, given its rows. Without the record nothing is known to have gone. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function toldOf(
  { store, record }: EntitiesState,
  ctx: CallContext,
  of: string,
  field: Noted,
  rows: readonly Row[],
): readonly RemovedNote[] {
  if (record === null) return [];
  const what: NotedField = {
    holds: field === "cites" ? "one" : "several",
    rests: rows.map(readIn),
    about: field === "references" ? "other" : "party",
  };
  return removedNotes({ store, record, tables: EXPUNGED }, ctx, noted(of, field), what);
}

/** Marks that rows go from a field, given each row's document and when it was read. */
export function keepNote(
  { store, record }: EntitiesState,
  tx: Transaction,
  of: string,
  field: Noted,
  rows: readonly Row[],
): void {
  if (record === null) return;
  const keeps: KeepsNotes = { store, record, tables: EXPUNGED };
  keepRemovedNote(tx, keeps, noted(of, field), rows.map(readIn));
}

/** What the call is told went from the documents that concern an entity. A caller that something may be kept from is told
 *  nothing, as it is always told that what is kept wasn't counted (`notCounted`): what went may have been of such a text,
 *  which nothing says any more. Only what no longer stands is handed over, since the rest of a list tells nothing. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function documentsRemoved(state: EntitiesState, ctx: CallContext, entity: EntityId): readonly RemovedNote[] {
  if (!isGivenAll(ctx)) return [];
  const rows = state.rows(
    sql`SELECT DISTINCT r.document, f.read_at AS at FROM ${RESOLUTION} r JOIN ${REFERENCE} f ON f.document = r.document AND f.ref_key = r.ref_key WHERE r.entity = ${entity}`,
  );
  return toldOf(state, ctx, entity, "documents", gone(state.standing(), rows));
}

/** What the call is told went from the references read in a letter: nothing where any of its words are kept from it. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function referencesRemoved(state: EntitiesState, ctx: CallContext, document: DocumentId) {
  if (keptIn(state, ctx)(document) !== null) return [];
  const rows = state.rows(sql`SELECT DISTINCT document, read_at AS at FROM ${REFERENCE} WHERE document = ${document}`);
  return toldOf(state, ctx, document, "references", rows);
}

const gone = (stands: Standing, rows: readonly Row[]): readonly Row[] =>
  rows.filter(({ document, at }) => !stands(text(document), textOrNull(at) as Instant | null));
