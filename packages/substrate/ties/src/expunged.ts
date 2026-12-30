// What ties does once a document is expunged, or stays while its file gives way, by the consumer that `kernel/passages`
// makes (`whenExpunged`). A connection derived with it goes, as one goes that no longer holds; any other row stays for
// what points at it, holding of the document its id alone, and so is seen by nobody. A connection to it that a member
// asserted holds nothing of what it says. Of a file, that goes which was read up to when it gave way, hidden since then
// by the reads themselves (`standing` of `TiesState`): every row by when it was made, a
// derived connection among them. Where it stood, a member is told (`src/removed.ts`); no feed tells of it here:
// entities' feed tells which entities the document no longer names, and each is derived through again, which tells whoever
// reads the derivations.
import { canonicalJson } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type DocumentWent,
  despiteHoldWithWords,
  type ExpungedDocument,
  type FileWent,
  forgetsWords,
  whenExpunged,
} from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import {
  append,
  expunge,
  type Row,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import { type Uptake, type WordsForgetter, withoutFreeWords } from "@civicsmith/kernel-work";
import { type CitedPassage, type DocumentId, type EntityId, mentionsOf } from "@civicsmith/substrate-entities";
import type { Ties, TiesExpungedDespiteHold, TiesUnderHoldPosition } from "../contract.ts";
import { restingNow } from "./connections.ts";
import { PACKAGE_NAME, PRODUCED_BY, THEME_FREE_WORDS } from "./declare.ts";
import { must } from "./outcome.ts";
import type { Aside } from "./placed.ts";
import { keepConnectionNote, keepMemberNote } from "./removed.ts";
import { placedAt, runIn, TiesState, text } from "./state.ts";
import { AWAITING_USE, CHOICE, CONNECTION, DERIVATION_MADE, EXPUNGED, PLACEMENT, SHARED } from "./tables.ts";

/** Before that of entities, beneath, and after that of every package that rests on ties. */
const PHASE = 34;

type Went = DocumentWent | FileWent;

/** Whether what was read of a document at an instant goes with what went: all of it with the document; with a file,
 *  what was read up to when it gave way. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const goesWith = (went: Went, at: unknown): boolean =>
  went.went === "document" || Date.parse(text(at)) <= Date.parse(went.until);

/** The connections derived with one of the documents, `named` as JSON. */
const derivedWith = (tx: Transaction, named: string): readonly Row[] =>
  runIn(
    tx,
    sql`SELECT * FROM ${CONNECTION} WHERE kind = 'mentioned_together' AND (from_id IN (SELECT value FROM json_each(${named})) OR to_id IN (SELECT value FROM json_each(${named})))`,
  );

/** Whether a connection derived with the document goes with what went: with a file, where it was derived up to when that
 *  gave way. */
const isTaken = (rests: (row: Row) => boolean, went: Went, row: Row): boolean =>
  went.went === "document" || (goesWith(went, row.made_at) && !rests(row));

/** The entities through which the document is waited for, until it is released for use, that go with what went: with a
 *  file, those it doesn't name now. */
const awaitedBy = (state: TiesState, tx: Transaction, ctx: CallContext, went: Went): readonly string[] =>
  runIn(tx, sql`SELECT entity FROM ${AWAITING_USE} WHERE document = ${went.document}`)
    .map((row) => text(row.entity))
    .filter((entity) => {
      if (went.went === "document") return true;
      const named = mentionsOf(state.entities, ctx, went.document as DocumentId, entity as EntityId, 1);
      return !named.ok || named.value.mentions.length === 0;
    });

/** Of what went, what ties holds anything of. */
function heldOf(state: TiesState, tx: Transaction, ctx: CallContext, asked: readonly Went[]): readonly Went[] {
  const named = canonicalJson(asked.map(({ document }) => document));
  // Each the document of what a row holds and when that was read, one by one: a statement joins no more than five.
  const held = [
    sql`SELECT json_extract(c.value, '$.document') AS document, o.made_at AS at FROM ${CONNECTION} o JOIN json_each(o.cites) c WHERE o.kind <> 'mentioned_together' AND json_type(c.value, '$.extent') IS NOT NULL AND json_extract(c.value, '$.document') IN (SELECT value FROM json_each(${named}))`,
    sql`SELECT json_extract(reference, '$.passage.document') AS document, made_at AS at FROM ${CHOICE} WHERE json_extract(reference, '$.passage.document') IN (SELECT value FROM json_each(${named}))`,
    sql`SELECT json_extract(e.value, '$.document') AS document, made_at AS at FROM ${SHARED} JOIN json_each(json_array(json(first), json(second))) e WHERE judgment <> 'null' AND json_extract(e.value, '$.document') IN (SELECT value FROM json_each(${named}))`,
    sql`SELECT document, coalesce(placed_at, proposed_at) AS at FROM ${PLACEMENT} WHERE document IN (SELECT value FROM json_each(${named}))`,
    sql`SELECT json_extract(uptake, '$.content.target.document') AS document, iif(ended = 'taken_up', ended_at, placed_at) AS at FROM ${PLACEMENT} WHERE json_extract(uptake, '$.content.target.document') IN (SELECT value FROM json_each(${named}))`,
    sql`SELECT e.value AS document, made_at AS at FROM ${DERIVATION_MADE} JOIN json_each(json_array(json_extract(strongest, '$.from'), json_extract(strongest, '$.to'))) e WHERE strongest IS NOT NULL AND e.value IN (SELECT value FROM json_each(${named}))`,
  ].flatMap((statement) => runIn(tx, statement));
  const derived = derivedWith(tx, named);
  const rests = restingNow(state);
  return asked.filter(
    (went) =>
      held.some((row) => row.document === went.document && goesWith(went, row.at)) ||
      derived.some((row) => [row.from_id, row.to_id].includes(went.document) && isTaken(rests, went, row)) ||
      awaitedBy(state, tx, ctx, went).length > 0,
  );
}

/** Takes the document's words, and where they stood, out of the rows that no one document owns: the connections derived
 *  with it, whole; of any other connection the passages it cites and the bound one went unchecked at, with a key that
 *  holds a value or a passage's digest; the mention a member chose; the values judged shared, which both ends state, with
 *  the judgment; and what a member placed in the stead of a proposal, where that cites it. And where a file went, it
 *  lets go of what that alone had it wait for. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function takeWords(state: TiesState, tx: Transaction, ctx: CallContext, went: Went): void {
  const { document } = went;
  const rests = restingNow(state);
  for (const row of derivedWith(tx, canonicalJson([document])))
    if (isTaken(rests, went, row)) {
      keepConnectionNote(state, tx, row);
      runIn(tx, sql`DELETE FROM ${CONNECTION} WHERE seq = ${Number(row.seq)}`);
    }
  // These go with the document's own tables, once this has run.
  for (const row of runIn(tx, sql`SELECT * FROM ${PLACEMENT} WHERE document = ${document}`))
    if (goesWith(went, placedAt(row))) keepMemberNote(state, tx, row);
  for (const { id, cites, made_at } of runIn(
    tx,
    sql`SELECT id, cites, made_at FROM ${CONNECTION} WHERE kind <> 'mentioned_together' AND EXISTS (SELECT 1 FROM json_each(cites) c WHERE json_extract(c.value, '$.document') = ${document})`,
  )) {
    if (!goesWith(went, made_at)) continue;
    const left = (JSON.parse(text(cites)) as readonly CitedPassage[]).map((one) =>
      one.document === document ? { document } : one,
    );
    runIn(
      tx,
      sql`UPDATE ${CONNECTION} SET cites = ${JSON.stringify(left)}, unchecked = NULL, pair_key = iif(kind IN ('step_source', 'shared_identifier'), NULL, pair_key) WHERE id = ${text(id)}`,
    );
  }
  for (const { seq, made_at } of runIn(
    tx,
    sql`SELECT seq, made_at FROM ${CHOICE} WHERE json_extract(reference, '$.passage.document') = ${document}`,
  ))
    if (goesWith(went, made_at))
      runIn(tx, sql`UPDATE ${CHOICE} SET reference = 'null', unchecked = NULL WHERE seq = ${Number(seq)}`);
  for (const { seq, made_at } of runIn(
    tx,
    sql`SELECT seq, made_at FROM ${SHARED} WHERE json_extract(first, '$.document') = ${document} OR json_extract(second, '$.document') = ${document}`,
  ))
    if (goesWith(went, made_at))
      runIn(
        tx,
        sql`UPDATE ${SHARED} SET first = json_remove(first, '$.value'), second = json_remove(second, '$.value'), judgment = 'null' WHERE seq = ${Number(seq)}`,
      );
  // What was placed in its stead was read as the hunch was taken up, there or elsewhere.
  for (const { seq, at } of runIn(
    tx,
    sql`SELECT seq, iif(ended = 'taken_up', ended_at, placed_at) AS at FROM ${PLACEMENT} WHERE json_extract(uptake, '$.content.target.document') = ${document}`,
  ))
    if (goesWith(went, at))
      runIn(tx, sql`UPDATE ${PLACEMENT} SET uptake = json_remove(uptake, '$.content') WHERE seq = ${Number(seq)}`);
  if (went.went === "file")
    for (const entity of awaitedBy(state, tx, ctx, went))
      runIn(tx, sql`DELETE FROM ${AWAITING_USE} WHERE entity = ${entity} AND document = ${document}`);
}

/** The document's rows of a table that stay where its file went: the placements read in the copy; and whatever is still
 *  waited for once `takeWords` has run. */
const readSince = (tx: Transaction, table: TableDeclaration, went: FileWent): readonly Row[] =>
  runIn(tx, sql`SELECT * FROM ${table} WHERE document = ${went.document} ORDER BY rowid`).filter(
    (row) => table === AWAITING_USE || !goesWith(went, placedAt(row)),
  );

/** The derivations as made whose strongest connection has the document at an end and goes with what went. */
const strongestWith = (rows: (statement: Statement) => readonly Row[], went: Went): readonly Row[] =>
  rows(
    sql`SELECT * FROM ${DERIVATION_MADE} WHERE json_extract(strongest, '$.from') = ${went.document} OR json_extract(strongest, '$.to') = ${went.document} ORDER BY position`,
  ).filter((row) => goesWith(went, row.made_at));

/** Writes each of them anew under its own position without that connection: who derived, when, over what and how many
 *  pairs were written stand. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function takeStrongest(tx: Transaction, went: ExpungedDocument): void {
  const { ground, by, hold } = went;
  for (const { write_order: _, ...row } of strongestWith((statement) => runIn(tx, statement), went)) {
    must(
      expunge(tx, DERIVATION_MADE, { position: row.position } as Row, ground, by, hold),
      "an expunging of a derivation as made",
    );
    must(append(tx, DERIVATION_MADE, { ...row, strongest: null } as Row), "a derivation without its strongest");
  }
}

/** Removes the note that a run proposed a placement with, once something it had read is expunged, and why the hunch was set
 *  aside; the placement stands, and what a member made their own of it. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const forgetThemeWords = (state: TiesState): WordsForgetter =>
  forgetsWords({
    store: state.store,
    producedBy: PRODUCED_BY,
    forget: (tx, { by, from }, rows) => {
      for (const row of runIn(
        tx,
        sql`SELECT * FROM ${PLACEMENT} WHERE machine = 1 AND proposed_by = ${by} AND proposed_at >= ${from}`,
      )) {
        const held = { note: row.proposal_note === null ? null : text(row.proposal_note) };
        const taken = row.uptake === null ? null : (JSON.parse(text(row.uptake)) as Uptake<typeof held>);
        const note = withoutFreeWords(THEME_FREE_WORDS, held, taken)?.note ?? null;
        const aside = row.aside === null ? null : (JSON.parse(text(row.aside)) as Aside);
        const isRejected = row.ended === "rejected" && row.ended_reason !== null;
        if (note === held.note && !isRejected && (aside?.reason ?? null) === null) continue;
        rows.put(PLACEMENT, { proposal: text(row.proposal) }, row, {
          proposal_note: note,
          ...(isRejected && { ended_reason: null }),
          ...(aside && { aside: JSON.stringify({ ...aside, reason: null } satisfies Aside) }),
        });
      }
    },
  });

/** The consumer `ties-expunged`. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const tiesExpunged = (state: TiesState): ConsumerSpec =>
  whenExpunged({
    store: state.store,
    record: state.record,
    clock: { now: () => state.nowMs() },
    producedBy: PRODUCED_BY,
    name: "ties-expunged",
    phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
    files: true,
    tables: EXPUNGED,
    held: (tx, ctx, went) => heldOf(state, tx, ctx, went),
    remove: (tx, ctx, went) => takeWords(state, tx, ctx, went),
    under: [PLACEMENT, AWAITING_USE],
    stays: readSince,
    // A derivation as made belongs to no document, so it goes only by the hold's answer for the whole store.
    elsewhere: (went) =>
      strongestWith((statement) => state.rows(statement), went).length === 0
        ? []
        : [{ over: { form: "whole" }, remove: (tx, _ctx, expunged) => takeStrongest(tx, expunged) }],
  });

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function tiesExpungedUnderHold(
  ties: Ties,
  after: TiesUnderHoldPosition | null,
  limit: number,
): { readonly expunged: readonly TiesExpungedDespiteHold[]; readonly next: TiesUnderHoldPosition | null } {
  const state = TiesState.of(ties);
  state.served = true;
  return despiteHoldWithWords(
    state.store,
    PACKAGE_NAME,
    [DERIVATION_MADE, EXPUNGED.gaveWay],
    [PLACEMENT],
    after,
    limit,
  );
}
