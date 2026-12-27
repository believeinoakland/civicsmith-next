// What ties does once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`). A connection
// derived with it goes, as one goes that no longer holds; any other row stays for what points at it, holding of the
// document its id alone, by which the row is seen by nobody. A connection to it that a member asserted holds nothing of
// what it says. Nothing is told of it here: entities' feed tells which entities the document no longer names, and each is
// derived through again, which tells whoever reads the derivations.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import { despiteHold, type ExpungedDocument, whenExpunged } from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { append, expunge, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { Ties, TiesExpungedDespiteHold, TiesUnderHoldPosition } from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { must } from "./outcome.ts";
import { runIn, TiesState, text } from "./state.ts";
import { AWAITING_USE, CHOICE, CONNECTION, DERIVATION_MADE, EXPUNGED, PLACEMENT, SHARED } from "./tables.ts";

/** Before that of entities, beneath, and after that of every package that rests on ties. */
const PHASE = 34;

/** Of the documents named, those that ties holds anything of. */
function heldOf(tx: Transaction, documents: readonly Id<string>[]): readonly Id<string>[] {
  const asked = canonicalJson(documents);
  return runIn(
    tx,
    sql`SELECT d.value AS document FROM json_each(${asked}) d WHERE EXISTS (SELECT 1 FROM ${CONNECTION} o WHERE o.kind = 'mentioned_together' AND (o.from_id = d.value OR o.to_id = d.value)) OR d.value IN (SELECT json_extract(c.value, '$.document') FROM ${CONNECTION} o JOIN json_each(o.cites) c WHERE json_type(c.value, '$.extent') IS NOT NULL) OR d.value IN (SELECT json_extract(reference, '$.passage.document') FROM ${CHOICE} WHERE reference <> 'null') OR EXISTS (SELECT 1 FROM ${SHARED} s WHERE s.judgment <> 'null' AND d.value IN (json_extract(s.first, '$.document'), json_extract(s.second, '$.document'))) OR EXISTS (SELECT 1 FROM ${PLACEMENT} p WHERE p.document = d.value) OR d.value IN (SELECT json_extract(uptake, '$.content.target.document') FROM ${PLACEMENT} WHERE json_type(uptake, '$.content') IS NOT NULL) OR EXISTS (SELECT 1 FROM ${AWAITING_USE} a WHERE a.document = d.value) OR EXISTS (SELECT 1 FROM ${DERIVATION_MADE} m WHERE m.strongest IS NOT NULL AND d.value IN (json_extract(m.strongest, '$.from'), json_extract(m.strongest, '$.to')))`,
  ).map((row) => text(row.document) as Id<string>);
}

/** Takes the document's words, and where they stood, out of the rows that no one document owns: the connections derived
 *  with it, whole; of any other connection the passages it cites and the bound one went unchecked at, with a key that
 *  holds a value or a passage's digest; the mention a member chose; the values judged shared, which both ends state, with
 *  the judgment; and what a member placed in the stead of a proposal, where that cites it. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function takeWords(tx: Transaction, document: string): void {
  runIn(
    tx,
    sql`DELETE FROM ${CONNECTION} WHERE kind = 'mentioned_together' AND (from_id = ${document} OR to_id = ${document})`,
  );
  for (const { id, cites } of runIn(
    tx,
    sql`SELECT id, cites FROM ${CONNECTION} WHERE EXISTS (SELECT 1 FROM json_each(cites) c WHERE json_extract(c.value, '$.document') = ${document})`,
  )) {
    const left = (JSON.parse(text(cites)) as readonly CitedPassage[]).map((one) =>
      one.document === document ? { document } : one,
    );
    runIn(
      tx,
      sql`UPDATE ${CONNECTION} SET cites = ${JSON.stringify(left)}, unchecked = NULL, pair_key = iif(kind IN ('step_source', 'shared_identifier'), NULL, pair_key) WHERE id = ${text(id)}`,
    );
  }
  runIn(
    tx,
    sql`UPDATE ${CHOICE} SET reference = 'null', unchecked = NULL WHERE json_extract(reference, '$.passage.document') = ${document}`,
  );
  runIn(
    tx,
    sql`UPDATE ${SHARED} SET first = json_remove(first, '$.value'), second = json_remove(second, '$.value'), judgment = 'null' WHERE json_extract(first, '$.document') = ${document} OR json_extract(second, '$.document') = ${document}`,
  );
  runIn(
    tx,
    sql`UPDATE ${PLACEMENT} SET uptake = json_remove(uptake, '$.content') WHERE json_extract(uptake, '$.content.target.document') = ${document}`,
  );
}

/** The derivations as made whose strongest connection has the document at an end. */
const strongestWith = (document: string) =>
  sql`SELECT * FROM ${DERIVATION_MADE} WHERE json_extract(strongest, '$.from') = ${document} OR json_extract(strongest, '$.to') = ${document} ORDER BY position`;

/** Writes each of them anew under its own position without that connection: who derived, when, over what and how many
 *  pairs were written stand. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function takeStrongest(tx: Transaction, { document, ground, by, hold }: ExpungedDocument): void {
  for (const { write_order: _, ...row } of runIn(tx, strongestWith(document))) {
    must(
      expunge(tx, DERIVATION_MADE, { position: row.position } as Row, ground, by, hold),
      "an expunging of a derivation as made",
    );
    must(append(tx, DERIVATION_MADE, { ...row, strongest: null } as Row), "a derivation without its strongest");
  }
}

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
    files: false,
    tables: EXPUNGED,
    held: (tx, _ctx, documents) => heldOf(tx, documents),
    remove: (tx, _ctx, { document }) => takeWords(tx, document),
    under: [PLACEMENT, AWAITING_USE],
    // A derivation as made belongs to no document, so it goes only by the hold's answer for the whole store.
    elsewhere: (document) =>
      state.rows(strongestWith(document)).length === 0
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
  return despiteHold(state.store, PACKAGE_NAME, [DERIVATION_MADE], after, limit);
}
