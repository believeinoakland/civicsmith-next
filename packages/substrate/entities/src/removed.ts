// What entities tells of what it read in a letter whose file gave way since, or in a document that is gone itself: that
// an identifier of an entity went, a document that concerned it, what a declared relation cites, or a reference of the
// letter's own, and the day. `kernel/passages` judges who is told and says it; here is where each is noted. An entity
// may be a person or an organisation whatever its kind says, and a relation joins two of them, so what stands on either
// is of a party.
import type { RelationshipKindName, RelationshipsRemovedAsk } from "@civicsmith/kernel-dimension";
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
  wentAt,
} from "@civicsmith/kernel-passages";
import { bundlesGaveWay, expungedAt, type RecordHold } from "@civicsmith/kernel-record";
import { type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import type { DocumentId, EntityId, RelationKind } from "../contract.ts";
import { isGivenAll, keptIn } from "./kept.ts";
import { citedIfSeen } from "./shapes.ts";
import { type EntitiesState, runIn, type Standing, text, textOrNull } from "./state.ts";
import { ALIAS, EXPUNGED, REFERENCE, RELATION, RESOLUTION } from "./tables.ts";

/** What each place on an entity, a relation or a letter is called. */
export type Noted = "identifiers" | "documents" | "naming" | "cites" | "references" | "numbers";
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

/** The letters of which a file ever gave way and the documents that are gone, as JSON, by which only what rests on them is read; `null` for none. */
export function gaveWayIn({ record }: EntitiesState, ctx: CallContext): string | null {
  const gaveWay = record === null ? null : bundlesGaveWay(record, ctx);
  return gaveWay === null || gaveWay.size === 0 ? null : canonicalJson([...gaveWay]);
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
  const letters = isGivenAll(ctx) ? gaveWayIn(state, ctx) : null;
  if (letters === null) return [];
  const rows = state.rows(
    sql`SELECT DISTINCT r.document, f.read_at AS at FROM ${RESOLUTION} r JOIN ${REFERENCE} f ON f.document = r.document AND f.ref_key = r.ref_key WHERE r.entity = ${entity} AND r.document IN (SELECT value FROM json_each(${letters}))`,
  );
  return toldOf(state, ctx, entity, "documents", gone(state.standing(), rows));
}

/** When what was read in a document went: each time, and, where it is gone itself, the last. */
function goingsOf(record: RecordHold, document: Id<string>) {
  const each = wentAt(record, document).map((one) => Date.parse(one));
  return { each, whole: expungedAt(record, document) === null ? undefined : each.at(-1) };
}

/** Of references that named an entity by an alias, given each with its document, when it was read, and when the alias was
 *  given and withdrawn: those whose file or document went while the alias stood, so that what is told is the same whether the
 *  row is kept a while or gone, and whatever comes of the alias after. */
function namedThen(state: EntitiesState, rows: readonly Row[]): readonly Row[] {
  const { record } = state;
  if (record === null) return [];
  const files = new Map<string, ReturnType<typeof goingsOf>>();
  return rows.filter(({ document, at, given, withdrawn }) => {
    const id = text(document);
    const ends = files.get(id) ?? goingsOf(record, id as Id<string>);
    files.set(id, ends);
    const read = Date.parse(textOrNull(at) ?? BEFORE_ANY);
    // What no file took of a document that is gone went with it, though its time be a moment ahead.
    const until = ends.each.find((one) => read <= one) ?? ends.whole;
    if (until === undefined || Date.parse(text(given)) > until) return false;
    return withdrawn === null || Date.parse(text(withdrawn)) > until;
  });
}

/** The references in some letters that an alias of an entity names, and those of a document that one of any entity does. */
const namedBy = (entity: EntityId, letters: string): Statement =>
  sql`SELECT DISTINCT a.entity, a.made_at AS given, a.withdrawn_at AS withdrawn, f.document, f.read_at AS at FROM ${ALIAS} a JOIN ${REFERENCE} f ON (f.text_fold = a.fold OR f.name_fold = a.fold) WHERE a.entity = ${entity} AND f.document IN (SELECT value FROM json_each(${letters}))`;
const namingIn = (document: DocumentId): Statement =>
  sql`SELECT DISTINCT a.entity, a.made_at AS given, a.withdrawn_at AS withdrawn, f.document, f.read_at AS at FROM ${REFERENCE} f JOIN ${ALIAS} a ON (a.fold = f.text_fold OR a.fold = f.name_fold) WHERE f.document = ${document}`;

/** What the call is told went from the documents that name an entity by an alias, resolved to it or not; nothing, as for
 *  those that concern it, to a caller that something may be kept from. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function namingRemoved(state: EntitiesState, ctx: CallContext, entity: EntityId): readonly RemovedNote[] {
  const letters = isGivenAll(ctx) ? gaveWayIn(state, ctx) : null;
  if (letters === null) return [];
  const rows = gone(state.standing(), state.rows(namedBy(entity, letters)));
  return toldOf(state, ctx, entity, "naming", namedThen(state, rows));
}

/** Marks on each entity that a reference in a document named by an alias that the reference goes, given which go. */
export function keepNamingNotes(
  state: EntitiesState,
  tx: Transaction,
  document: DocumentId,
  isGoing: (row: Row) => boolean,
): void {
  for (const row of namedThen(state, runIn(tx, namingIn(document)).filter(isGoing)))
    keepNote(state, tx, text(row.entity), "naming", [row]);
}

/** What the call is told went from the references read in a letter: nothing where any of its words are kept from it, or
 *  where the letter is gone itself, and its page with it. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function referencesRemoved(state: EntitiesState, ctx: CallContext, document: DocumentId) {
  if (gaveWayIn(state, ctx) === null || !state.sees(ctx, document) || keptIn(state, ctx)(document) !== null) return [];
  const rows = state.rows(sql`SELECT DISTINCT document, read_at AS at FROM ${REFERENCE} WHERE document = ${document}`);
  return toldOf(state, ctx, document, "references", rows);
}

/** Of rows, those that stand no more, each given with its document and when it was read there. */
export const gone = (stands: Standing, rows: readonly Row[]): readonly Row[] =>
  rows.filter(({ document, at }) => !stands(text(document), textOrNull(at) as Instant | null));

/** What the call is told went of the relationships at a node: of an entity, the documents that concerned it; of a letter,
 *  its references; and what the declared relations at it cite; each where its kind is asked. */
// canon:tnxf4b — The removal of cited material is never silent
export function relationshipsRemoved(
  state: EntitiesState,
  ctx: CallContext,
  { node, kinds }: RelationshipsRemovedAsk,
): readonly RemovedNote[] {
  if (state.kinds === null) throw new TypeError("entities: its kinds were not registered");
  if (gaveWayIn(state, ctx) === null) return [];
  const { declared, resolvesTo } = state.kinds;
  const isAsked = (name: RelationshipKindName) => kinds === null || kinds.includes(name);
  const relations = state
    .rows(
      sql`SELECT id, kind, cites, made_at FROM ${RELATION} WHERE (from_entity = ${node} OR to_entity = ${node}) AND withdrawn_at IS NULL`,
    )
    .filter(({ kind }) => isAsked(declared[text(kind) as RelationKind]));
  return [
    ...(isAsked(resolvesTo)
      ? [
          ...documentsRemoved(state, ctx, node as string as EntityId),
          ...referencesRemoved(state, ctx, node as string as DocumentId),
        ]
      : []),
    ...relations.flatMap((row) => citesRemoved(state, ctx, row)),
  ];
}

/** What the call is told went from what a declared relation cites, given its row. */
export function citesRemoved(state: EntitiesState, ctx: CallContext, row: Row): readonly RemovedNote[] {
  const cited = citedIfSeen(row.cites, () => true);
  const rests = cited === null ? [] : [{ document: cited.document, at: text(row.made_at) }];
  return toldOf(state, ctx, text(row.id), "cites", rests);
}
