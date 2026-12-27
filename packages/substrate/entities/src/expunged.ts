// What entities does once a document is expunged, or stays while its file gives way, by the consumer that
// `kernel/passages` makes (`whenExpunged`). Every mention in the document, what it resolved to and what was said of that
// go with it, and so does each identifier read from it, whose value is what the document says. The entity stays, and so
// does a relation a member declared, without what it cited. Of a file, that goes which was read up to when it gave way,
// hidden since then by the reads themselves (`standing` of `EntitiesState`); what was read in the copy stays.
import { canonicalJson } from "@civicsmith/kernel-grammar";
import {
  type DocumentWent,
  despiteHold,
  type ExpungedDocument,
  type FileWent,
  whenExpunged,
} from "@civicsmith/kernel-passages";
import type { RecordHold } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import type {
  DocumentId,
  Entities,
  EntitiesExpungedDespiteHold,
  EntitiesUnderHoldPosition,
  EntityId,
} from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { keepNumberMark, takeNumberMarks } from "./numbers.ts";
import { must } from "./outcome.ts";
import { keepNamingNotes, keepNote } from "./removed.ts";
import { changed } from "./resolve.ts";
import { EntitiesState, runIn, text, textOrNull } from "./state.ts";
import { DISPUTE, EXPUNGED, IDENTIFIER, NUMBER_MARK, REFERENCE, RELATION, RESOLUTION, STALE } from "./tables.ts";

/** Before the rebuild of what a purge left stale, and after that of every package that rests on entities. */
const PHASE = 37;

type Went = DocumentWent | FileWent;

/** Whether what was read of a document at an instant goes with what went: all of it with the document; with a file,
 *  what was read up to when it gave way, `null` being before any did. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const goesWith = (went: Went, at: string | null): boolean =>
  went.went === "document" || at === null || Date.parse(at) <= Date.parse(went.until);

/** Of what went, what entities holds anything of. */
function heldOf(tx: Transaction, asked: readonly Went[]): readonly Went[] {
  const named = canonicalJson(asked.map(({ document }) => document));
  const held = runIn(
    tx,
    sql`SELECT document, min(coalesce(read_at, '')) AS at FROM ${REFERENCE} WHERE document IN (SELECT value FROM json_each(${named})) GROUP BY document UNION SELECT document, made_at FROM ${IDENTIFIER} WHERE document IN (SELECT value FROM json_each(${named})) UNION SELECT json_extract(cites, '$.document'), made_at FROM ${RELATION} WHERE json_extract(cites, '$.document') IN (SELECT value FROM json_each(${named}))`,
  );
  const marked = runIn(
    tx,
    sql`SELECT DISTINCT document FROM ${NUMBER_MARK} WHERE document IN (SELECT value FROM json_each(${named}))`,
  );
  return asked.filter(
    (went) =>
      (went.went === "document" && marked.some(({ document }) => document === went.document)) ||
      held.some((row) => row.document === went.document && goesWith(went, textOrNull(row.at) || null)),
  );
}

/** Tells the feed of each entity that what went named or gave an identifier of, once: not of what was read up to when a
 *  file gave way whose mark still waits, which was told with that. */
// canon:tnxf4b — The removal of cited material is never silent
function tell(state: EntitiesState, tx: Transaction, asked: readonly Went[]): void {
  const named = canonicalJson([...new Set(asked.map(({ document }) => document))]);
  const waiting = runIn(
    tx,
    sql`SELECT document, until FROM ${EXPUNGED.gaveWay} WHERE document IN (SELECT value FROM json_each(${named}))`,
  ).map((row): FileWent => ({ ...(row as Pick<FileWent, "document" | "until">), went: "file" }));
  const isOf = (all: readonly Went[], { document, at }: Row): boolean =>
    all.some((went) => went.document === document && goesWith(went, textOrNull(at)));
  const rows = runIn(
    tx,
    sql`SELECT DISTINCT r.entity, r.document, f.read_at AS at FROM ${RESOLUTION} r JOIN ${REFERENCE} f ON f.document = r.document AND f.ref_key = r.ref_key WHERE r.document IN (SELECT value FROM json_each(${named})) UNION SELECT entity, document, made_at FROM ${IDENTIFIER} WHERE document IN (SELECT value FROM json_each(${named})) AND withdrawn_at IS NULL ORDER BY entity`,
  );
  const told = rows.filter((row) => isOf(asked, row) && !isOf(waiting, row)).map(({ entity }) => text(entity));
  for (const entity of new Set(told)) changed(state, tx, entity as EntityId);
}

/** Takes out what no table of the document's own holds. What another document or a member states of an entity stands in
 *  a row of its own. A relation cites one document or none, and a member's word stands without it. */
// canon:2fvj3r — Expunging
function takeStated(state: EntitiesState, tx: Transaction, went: ExpungedDocument): void {
  const { document } = went;
  if (went.went === "document") takeNumberMarks(tx, document);
  for (const row of runIn(tx, sql`SELECT * FROM ${IDENTIFIER} WHERE document = ${document}`)) {
    const { seq, entity, made_at, withdrawn_at } = row;
    if (!goesWith(went, text(made_at))) continue;
    if (withdrawn_at === null) {
      keepNote(state, tx, text(entity), "identifiers", [{ document, at: text(made_at) }]);
      if (went.went === "file") keepNumberMark(state, tx, row);
    }
    runIn(tx, sql`DELETE FROM ${IDENTIFIER} WHERE seq = ${Number(seq)}`);
  }
  const citing = sql`SELECT id, made_at FROM ${RELATION} WHERE json_extract(cites, '$.document') = ${document}`;
  for (const { id, made_at } of runIn(tx, citing)) {
    if (!goesWith(went, text(made_at))) continue;
    keepNote(state, tx, text(id), "cites", [{ document, at: text(made_at) }]);
    runIn(tx, sql`UPDATE ${RELATION} SET cites = NULL, unchecked = NULL WHERE id = ${text(id)}`);
  }
}

/** Marks what goes with the document's own tables: a reference on the document, and on the entity what each resolved to
 *  and what each named by an alias. */
// canon:tnxf4b — The removal of cited material is never silent
function noteReferences(state: EntitiesState, tx: Transaction, went: ExpungedDocument): void {
  const { document } = went;
  const isGoing = ({ at }: Row): boolean => goesWith(went, textOrNull(at));
  const references = sql`SELECT DISTINCT document, read_at AS at FROM ${REFERENCE} WHERE document = ${document}`;
  keepNote(state, tx, document, "references", runIn(tx, references).filter(isGoing));
  const resolved = sql`SELECT DISTINCT r.entity, r.document, f.read_at AS at FROM ${RESOLUTION} r JOIN ${REFERENCE} f ON f.document = r.document AND f.ref_key = r.ref_key WHERE r.document = ${document}`;
  for (const row of runIn(tx, resolved).filter(isGoing)) keepNote(state, tx, text(row.entity), "documents", [row]);
  keepNamingNotes(state, tx, document as DocumentId, isGoing);
}

/** The document's rows of a table that were read in the copy: its references by when each was read, and every other row
 *  by its reference. */
function readSince(tx: Transaction, table: TableDeclaration, went: FileWent): readonly Row[] {
  const document = went.document as string;
  const references = runIn(
    tx,
    sql`SELECT * FROM ${REFERENCE} WHERE document = ${document} ORDER BY write_order`,
  ).filter((row) => !goesWith(went, textOrNull(row.read_at)));
  if (table === REFERENCE) return references;
  const keys = canonicalJson(references.map((row) => text(row.ref_key)));
  return runIn(
    tx,
    sql`SELECT * FROM ${table} WHERE document = ${document} AND ref_key IN (SELECT value FROM json_each(${keys})) ORDER BY rowid`,
  );
}

/** The consumer `entities-expunged`. */
// canon:2fvj3r — Expunging
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const entitiesExpunged = (state: EntitiesState, record: RecordHold): ConsumerSpec =>
  whenExpunged({
    store: state.store,
    record,
    clock: { now: () => state.nowMs() },
    producedBy: PRODUCED_BY,
    name: "entities-expunged",
    phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
    files: true,
    tables: EXPUNGED,
    held: (tx, _ctx, went) => heldOf(tx, went),
    marks: (tx, _ctx, went) => tell(state, tx, went),
    remove: (tx, _ctx, went) => {
      noteReferences(state, tx, went);
      takeStated(state, tx, went);
    },
    under: [REFERENCE, STALE, RESOLUTION, DISPUTE],
    stays: readSince,
  });

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const entitiesExpungedUnderHold = (
  entities: Entities,
  after: EntitiesUnderHoldPosition | null,
  limit: number,
): { readonly expunged: readonly EntitiesExpungedDespiteHold[]; readonly next: EntitiesUnderHoldPosition | null } =>
  despiteHold(EntitiesState.of(entities).store, PACKAGE_NAME, [EXPUNGED.gaveWay], after, limit);
