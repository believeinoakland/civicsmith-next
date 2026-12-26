// The reverse reads: the documents that concern an entity and those that name it, each a page of the documents the
// call may see; the entities a member's words name; and the directory of the entities held.
import { canonicalJson, type Instant, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, type Statement, sql } from "@civicsmith/kernel-store";
import type {
  ArgumentsMalformed,
  ConcernedDocument,
  DocumentId,
  Entity,
  EntityId,
  EntityUnknown,
  KindUnknown,
  LeftOut,
  Page,
  PositionMalformed,
  Removed,
  Resolution,
} from "../contract.ts";
import { ENTITY_KINDS, parseDirectory, parsePage, parseSubjects } from "./declare.ts";
import { isGivenAll, isRowKept, type KeptOf, keptIn, notCounted, resolutionsApart, standingOf } from "./kept.ts";
import { accept, refuse } from "./outcome.ts";
import { entitiesOf, entityIdOf, heldEntity } from "./registry.ts";
import { documentsRemoved, namingRemoved } from "./removed.ts";
import { reportsOn, resolutionsOfRows } from "./resolve.ts";
import { documentId, fold } from "./shapes.ts";
import { type EntitiesState, text } from "./state.ts";
import { ALIAS, DISPUTE, ENTITY, REFERENCE, RESOLUTION, STALE } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most documents one page of a reverse read holds. */
export const DOCUMENTS_PAGE_MAX = 500;
/** The most entities one page of `subjectsNamed` or of the directory holds. */
export const SUBJECTS_PAGE_MAX = 200;
/** How many rows a read takes from storage at a time while it leaves out documents the call may not see. */
const BATCH = 200;

const whole = (limit: number, max: number): boolean => Number.isInteger(limit) && limit >= 1 && limit <= max;

/** A position in the strongest-first order: a grade's rank and a document. A position names what the read's own
 *  positions name (a rank and a document's id, a document's id, an entity's id), or it is not one the read made. */
type Strongest = { readonly rank: number; readonly document: string };

const START: Strongest = { rank: 5, document: "" };

function strongestPosition(position: string | null): Strongest | null {
  if (position === null) return START;
  const match = /^c:([1-4]):(.+)$/.exec(position);
  const document = match === null ? null : documentId(match[2]);
  return match === null || document === null ? null : { rank: Number(match[1]), document };
}

/** For each document holding a resolution to the entity and seen by the call, its strongest resolution, strongest
 *  first and then by document, after the position; at most `limit`, and whether more are held. Given what is kept from
 *  the call, a document is answered by those alone that aren't, and left out where all are; so is one of which nothing
 *  stands that names the entity. */
// canon:n8eedk — The record answers which documents concern an entity and which name it
export function strongestAfter(
  state: EntitiesState,
  ctx: CallContext,
  entity: EntityId,
  after: Strongest,
  limit: number,
  keptOf: KeptOf | null = null,
): { readonly documents: readonly ConcernedDocument[]; readonly more: boolean } {
  const kept: Row[] = [];
  const read = (statement: Statement) => state.rows(statement);
  /** The resolutions of a document of which something is kept from the call or may no longer stand, by the document. */
  const apart = new Map<string, ReturnType<typeof resolutionsApart>>();
  /** What each document read is answered by, asked of it once: its strongest that isn't left out, or `null` for none. */
  const answers = new Map<string, { readonly rank: unknown; readonly row: Row | null } | null>();
  const answerOf = (document: DocumentId, top: unknown) => {
    if (!state.sees(ctx, document)) return null;
    const isKept = keptOf?.(document) ?? null;
    if (isKept === null && state.since(document) === null) return { rank: top, row: null };
    const held = resolutionsApart(state, isKept, document, entity);
    apart.set(document, held);
    const [one] = held.given;
    return one === undefined ? null : { rank: one.rank, row: one };
  };
  /** What a document is answered by, if at the row's rank. */
  const answeredBy = (row: Row): Row | null => {
    const document = text(row.document) as DocumentId;
    const known = answers.get(document);
    const answer = known === undefined ? answerOf(document, row.top) : known;
    answers.set(document, answer);
    return answer === null || answer.rank !== row.rank ? null : (answer.row ?? row);
  };
  let cursor = after;
  for (;;) {
    const rows = state.rows(
      sql`SELECT * FROM (SELECT r.*, f.body, f.unchecked, max(r.rank) OVER (PARTITION BY r.document) AS top, row_number() OVER (PARTITION BY r.document, r.rank ORDER BY r.made_at, r.ref_key) AS pick FROM ${RESOLUTION} r JOIN ${REFERENCE} f ON f.document = r.document AND f.ref_key = r.ref_key WHERE r.entity = ${entity}) WHERE pick = 1 AND (rank < ${cursor.rank} OR (rank = ${cursor.rank} AND document > ${cursor.document})) ORDER BY rank DESC, document LIMIT ${BATCH}`,
    );
    for (const row of rows) {
      const one = answeredBy(row);
      if (one !== null) kept.push(one);
      if (kept.length > limit) break;
    }
    const last = rows[rows.length - 1];
    if (kept.length > limit || rows.length < BATCH || last === undefined) break;
    cursor = { rank: Number(last.rank), document: text(last.document) };
  }
  const page = kept.slice(0, limit);
  if (page.length === 0) return { documents: [], more: false };
  const documents = page.map((row) => text(row.document));
  const reports = reportsOn(read, documents);
  const leftKeys = documents.flatMap((document) =>
    (apart.get(document)?.left ?? []).map((row) => `${document} ${text(row.ref_key)}`),
  );
  const since = namedSince(read, reports, entity, documents, leftKeys);
  const resolutions = resolutionsOfRows(read, page, reports);
  return {
    documents: resolutions.map((strongest, i) => {
      const document = documents[i] as DocumentId;
      return { document, strongest, since: since.get(document) ?? strongest.at };
    }),
    more: kept.length > limit,
  };
}

/** Since when each document given has named the entity, by the references alone that aren't among those left out, each
 *  named by its document and key. A reference counts whether or not a reading still gives it, and
 *  one reported as wrong only where every one is. The references nobody reported are read as one row for each document,
 *  and the others one by one, by when each was last resolved, which is what a report on it is judged by. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
// canon:dt7k55 — Resolving references is not a bias-bearing judgment, and is revised by improving a recognizer
function namedSince(
  read: (statement: Statement) => readonly Row[],
  reports: ReturnType<typeof reportsOn>,
  entity: EntityId,
  documents: readonly string[],
  leftKeys: readonly string[],
): ReadonlyMap<string, Instant> {
  const rows = read(
    sql`SELECT document, ${entity} AS entity, reported AS ref_key, max(made_at) AS made_at, min(first_at) AS first_at FROM (SELECT r.document, r.made_at, r.first_at, (SELECT d.ref_key FROM ${DISPUTE} d WHERE d.document = r.document AND d.ref_key = r.ref_key AND d.entity = r.entity LIMIT 1) AS reported FROM ${RESOLUTION} r WHERE r.entity = ${entity} AND r.document IN (SELECT value FROM json_each(${canonicalJson(documents)})) AND r.document || ' ' || r.ref_key NOT IN (SELECT value FROM json_each(${canonicalJson(leftKeys)}))) GROUP BY document, reported ORDER BY first_at`,
  );
  const since = new Map<string, Instant>();
  const standing = rows.filter((row) => row.ref_key === null || reports(row) === null);
  // The earliest comes first, and those reported as wrong after all that stand.
  for (const row of [...standing, ...rows])
    if (!since.has(text(row.document))) since.set(text(row.document), text(row.first_at) as Instant);
  return since;
}

/** The references in the document that stand and resolve to the entity, each with its strongest resolution, in the order
 *  `strongestAfter` picks one of them by; one reference alone where its key is given; those the readings give now alone
 *  where asked; at most `limit`, and whether more are held. */
// canon:zgzxbd — A connection points at the specific mention in each document that established it
export function mentionsIn(
  state: EntitiesState,
  ctx: CallContext,
  document: DocumentId,
  entity: EntityId,
  refKey: string | null,
  limit: number,
  given?: "now",
): { readonly mentions: readonly Resolution[]; readonly more: boolean } {
  if (!state.sees(ctx, document)) return { mentions: [], more: false };
  const isWhole = state.since(document) === null;
  const standing = isWhole
    ? null
    : standingOf(
        state,
        document,
        state.rows(sql`SELECT ref_key, read_at FROM ${REFERENCE} WHERE document = ${document}`),
      );
  const among = standing === null ? null : canonicalJson(standing.map((row) => text(row.ref_key)));
  const rows = state.rows(
    sql`SELECT * FROM (SELECT r.*, f.body, f.unchecked, row_number() OVER (PARTITION BY r.ref_key ORDER BY r.rank DESC, r.made_at, r.testifier) AS pick FROM ${RESOLUTION} r JOIN ${REFERENCE} f ON f.document = r.document AND f.ref_key = r.ref_key WHERE r.document = ${document} AND r.entity = ${entity} AND (${refKey} IS NULL OR r.ref_key = ${refKey}) AND (${among} IS NULL OR r.ref_key IN (SELECT value FROM json_each(${among}))) AND (${given ?? null} IS NULL OR NOT EXISTS (SELECT 1 FROM ${STALE} s WHERE s.document = r.document AND s.ref_key = r.ref_key))) WHERE pick = 1 ORDER BY rank DESC, made_at, ref_key LIMIT ${limit + 1}`,
  );
  const mentions = resolutionsOfRows((statement) => state.rows(statement), rows.slice(0, limit));
  return { mentions, more: rows.length > limit };
}

/** A page of the documents that concern the entity, strongest first, by no reference that is kept from the call. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:n8eedk — The record answers which documents concern an entity and which name it
export async function concernsRun(
  state: EntitiesState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<ConcernedDocument> & LeftOut & Removed, ArgumentsMalformed | EntityUnknown | PositionMalformed> {
  const args = parsePage(given);
  if (!args.ok) return args;
  if (!whole(args.value.limit, DOCUMENTS_PAGE_MAX)) return refuse("arguments_malformed");
  const entity = heldEntity(state, args.value.entity);
  if (entity === null) return refuse("entity_unknown");
  const after = strongestPosition(args.value.after);
  if (after === null) return refuse("position_malformed");
  const keptOf = isGivenAll(ctx) ? null : keptIn(state, ctx);
  const { documents, more } = strongestAfter(state, ctx, entity, after, args.value.limit, keptOf);
  const last = documents[documents.length - 1];
  const next = more && last !== undefined ? `c:${rankOfGrade(last.strongest.grade.letter)}:${last.document}` : null;
  const removed = args.value.after === null ? documentsRemoved(state, ctx, entity) : [];
  return accept({ items: documents, next, ...notCounted(ctx), removed });
}

const rankOfGrade = (letter: "A" | "B" | "C" | "D" | null): number =>
  letter === "A" ? 4 : letter === "B" ? 3 : letter === "C" ? 2 : 1;

/** A page of the documents that name the entity: those holding a reference whose text or name folds as one of its
 *  standing aliases does, resolved or not, in document order; by no reference that is kept from the call. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:n8eedk — The record answers which documents concern an entity and which name it
export async function namingDocumentsRun(
  state: EntitiesState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<DocumentId> & LeftOut & Removed, ArgumentsMalformed | EntityUnknown | PositionMalformed> {
  const args = parsePage(given);
  if (!args.ok) return args;
  if (!whole(args.value.limit, DOCUMENTS_PAGE_MAX)) return refuse("arguments_malformed");
  const entity = heldEntity(state, args.value.entity);
  if (entity === null) return refuse("entity_unknown");
  const position = args.value.after;
  if (position !== null && !(position.startsWith("n:") && documentId(position.slice(2)) !== null))
    return refuse("position_malformed");
  let cursor = position === null ? "" : position.slice(2);
  const kept: DocumentId[] = [];
  const limit = args.value.limit;
  const keptOf = keptIn(state, ctx);
  /** Whether a reference that the call is given names the entity. */
  const isNamed = (document: DocumentId): boolean => {
    const isKept = keptOf(document);
    if (isKept === null && state.since(document) === null) return true;
    const rows = state.rows(
      sql`SELECT f.body, f.read_at, EXISTS (SELECT 1 FROM ${STALE} s WHERE s.document = f.document AND s.ref_key = f.ref_key) AS gone FROM ${REFERENCE} f WHERE f.document = ${document} AND (f.text_fold IN (SELECT fold FROM ${ALIAS} WHERE entity = ${entity} AND withdrawn_at IS NULL) OR f.name_fold IN (SELECT fold FROM ${ALIAS} WHERE entity = ${entity} AND withdrawn_at IS NULL))`,
    );
    return standingOf(state, document, rows).some((row) => isKept === null || !isRowKept(isKept, row));
  };
  for (;;) {
    const rows = state.rows(
      sql`SELECT DISTINCT document FROM ${REFERENCE} WHERE document > ${cursor} AND (text_fold IN (SELECT fold FROM ${ALIAS} WHERE entity = ${entity} AND withdrawn_at IS NULL) OR name_fold IN (SELECT fold FROM ${ALIAS} WHERE entity = ${entity} AND withdrawn_at IS NULL)) ORDER BY document LIMIT ${BATCH}`,
    );
    for (const row of rows) {
      const document = text(row.document) as DocumentId;
      if (state.sees(ctx, document) && isNamed(document)) kept.push(document);
      if (kept.length > limit) break;
    }
    const last = rows[rows.length - 1];
    if (kept.length > limit || rows.length < BATCH || last === undefined) break;
    cursor = text(last.document);
  }
  const items = kept.slice(0, limit);
  const last = items[items.length - 1];
  const next = kept.length > limit && last !== undefined ? `n:${last}` : null;
  const removed = position === null ? namingRemoved(state, ctx, entity) : [];
  return accept({ items, next, ...notCounted(ctx), removed });
}

/** A page of the entities, of the kinds asked, whose label or one standing alias holds every word given, compared
 *  folded and word by word, in id order. It ranks nothing. */
// canon:8fbmdz — A statement's subject is a registry entry, never free text
export async function subjectsNamedRun(
  state: EntitiesState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<Entity>, ArgumentsMalformed | KindUnknown | PositionMalformed> {
  const args = parseSubjects(given);
  if (!args.ok) return args;
  const words = [
    ...new Set(
      fold(args.value.words)
        .split(" ")
        .filter((word) => word.length > 0),
    ),
  ];
  if (words.length === 0 || !whole(args.value.limit, SUBJECTS_PAGE_MAX)) return refuse("arguments_malformed");
  const kinds = args.value.kinds;
  if (kinds !== null && kinds.some((kind) => !(ENTITY_KINDS as readonly string[]).includes(kind)))
    return refuse("kind_unknown");
  const position = args.value.after;
  if (position !== null && !(position.startsWith("s:") && entityIdOf(position.slice(2)) !== null))
    return refuse("position_malformed");
  const after = position === null ? "" : position.slice(2);
  const terms = canonicalJson(words);
  const kindList = canonicalJson(kinds === null ? [...ENTITY_KINDS] : [...kinds]);
  const ids = state
    .rows(
      sql`SELECT e.id FROM ${ENTITY} e WHERE e.id > ${after} AND e.kind IN (SELECT value FROM json_each(${kindList})) AND (NOT EXISTS (SELECT 1 FROM json_each(${terms}) w WHERE instr(' ' || e.label_fold || ' ', ' ' || w.value || ' ') = 0) OR EXISTS (SELECT 1 FROM ${ALIAS} a WHERE a.entity = e.id AND a.withdrawn_at IS NULL AND NOT EXISTS (SELECT 1 FROM json_each(${terms}) w WHERE instr(' ' || a.fold || ' ', ' ' || w.value || ' ') = 0))) ORDER BY e.id LIMIT ${args.value.limit + 1}`,
    )
    .map((row) => text(row.id));
  const page = ids.slice(0, args.value.limit);
  const last = page[page.length - 1];
  return accept({
    items: entitiesOf(state, ctx, page),
    next: ids.length > args.value.limit && last !== undefined ? `s:${last}` : null,
  });
}

/** A page of the entities of the kinds asked, newest first or by label. A page's worth of each kind is read from the
 *  kind's own index and the whole then put in order, so a page's cost doesn't grow with the registry. */
// canon:3j471j — People
// canon:bhmp07 — People may be searched, sorted and ranked by held facts, and a combined measure never orders people
export async function entityDirectoryRun(
  state: EntitiesState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<Entity>, ArgumentsMalformed | KindUnknown | PositionMalformed> {
  const args = parseDirectory(given);
  if (!args.ok) return args;
  const { order, limit, after: position } = args.value;
  if (!whole(limit, SUBJECTS_PAGE_MAX)) return refuse("arguments_malformed");
  const kinds = [...new Set(args.value.kinds ?? ENTITY_KINDS)];
  if (kinds.some((kind) => !(ENTITY_KINDS as readonly string[]).includes(kind))) return refuse("kind_unknown");
  const newest = order === "newest";
  // A position names its order and its kinds: read on with others, it would pass over entities no page had given.
  const mark = `d:${order}:${kinds.toSorted().join(",")}:`;
  // Before the first of either order: "~" is after every instant as text, and no label folds to nothing.
  let after = { at: newest ? "~" : "", marked: 0, fold: "", id: "" };
  if (position !== null) {
    const id = position.startsWith(mark) ? entityIdOf(position.slice(mark.length)) : null;
    const [row] =
      id === null
        ? []
        : state.rows(
            sql`SELECT e.id, e.kind, e.made_at, a.label_plain, a.fold <> a.label_plain AS marked, a.fold FROM ${ENTITY} e JOIN ${ALIAS} a ON a.entity = e.id AND a.label_kind IS NOT NULL WHERE e.id = ${id}`,
          );
    if (row === undefined || !kinds.some((kind) => kind === row.kind)) return refuse("position_malformed");
    after = {
      at: text(newest ? row.made_at : row.label_plain),
      marked: Number(row.marked),
      fold: text(row.fold),
      id: text(row.id),
    };
  }
  const found = kinds.flatMap((kind) =>
    state.rows(
      newest
        ? sql`SELECT id FROM ${ENTITY} WHERE kind = ${kind} AND (made_at, id) < (${after.at}, ${after.id}) ORDER BY made_at DESC, id DESC LIMIT ${limit + 1}`
        : sql`SELECT entity AS id FROM ${ALIAS} WHERE label_kind = ${kind} AND (label_plain, fold <> label_plain, fold, entity) > (${after.at}, ${after.marked}, ${after.fold}, ${after.id}) ORDER BY label_plain, fold <> label_plain, fold, entity LIMIT ${limit + 1}`,
    ),
  );
  const list = canonicalJson(found.map((row) => text(row.id)));
  const ids = state
    .rows(
      newest
        ? sql`SELECT id FROM ${ENTITY} WHERE id IN (SELECT value FROM json_each(${list})) ORDER BY made_at DESC, id DESC LIMIT ${limit + 1}`
        : sql`SELECT entity AS id FROM ${ALIAS} WHERE label_kind IS NOT NULL AND entity IN (SELECT value FROM json_each(${list})) ORDER BY label_plain, fold <> label_plain, fold, entity LIMIT ${limit + 1}`,
    )
    .map((row) => text(row.id));
  const page = ids.slice(0, limit);
  const last = page[page.length - 1];
  return accept({
    items: entitiesOf(state, ctx, page),
    next: ids.length > limit && last !== undefined ? `${mark}${last}` : null,
  });
}
