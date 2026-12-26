// What entities does once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`). Every
// mention in the document, what it resolved to and what was said of that go with it, and so does each identifier read from
// it, whose value is what the document says. The entity stays, and so does a relation a member declared, without what it
// cited.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import { whenExpunged } from "@civicsmith/kernel-passages";
import type { RecordHold } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { EntityId } from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { must } from "./outcome.ts";
import { changed } from "./resolve.ts";
import { type EntitiesState, runIn, text } from "./state.ts";
import { DISPUTE, EXPUNGED, IDENTIFIER, REFERENCE, RELATION, RESOLUTION, STALE } from "./tables.ts";

/** Before the rebuild of what a purge left stale, and after that of every package that rests on entities. */
const PHASE = 37;

/** Of the documents named, those that entities holds anything of. */
function heldOf(tx: Transaction, documents: readonly Id<string>[]): readonly Id<string>[] {
  return runIn(
    tx,
    sql`SELECT d.value AS document FROM json_each(${canonicalJson(documents)}) d WHERE EXISTS (SELECT 1 FROM ${REFERENCE} r WHERE r.document = d.value) OR EXISTS (SELECT 1 FROM ${RESOLUTION} r WHERE r.document = d.value) OR EXISTS (SELECT 1 FROM ${IDENTIFIER} i WHERE i.document = d.value) OR d.value IN (SELECT json_extract(cites, '$.document') FROM ${RELATION} WHERE cites IS NOT NULL)`,
  ).map((row) => text(row.document) as Id<string>);
}

/** Tells the feed of each entity that the documents name or give an identifier of, once. */
// canon:tnxf4b — The removal of cited material is never silent
function tell(state: EntitiesState, tx: Transaction, documents: readonly Id<string>[]): void {
  const named = canonicalJson(documents);
  for (const { entity } of runIn(
    tx,
    sql`SELECT entity FROM ${RESOLUTION} WHERE document IN (SELECT value FROM json_each(${named})) UNION SELECT entity FROM ${IDENTIFIER} WHERE document IN (SELECT value FROM json_each(${named})) AND withdrawn_at IS NULL ORDER BY entity`,
  ))
    changed(state, tx, text(entity) as EntityId);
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
    files: false,
    tables: EXPUNGED,
    held: (tx, _ctx, documents) => heldOf(tx, documents),
    marks: (tx, _ctx, documents) => tell(state, tx, documents),
    // What another document or a member states of an entity stands in a row of its own. A relation cites one document or
    // none, and a member's word stands without it.
    remove: (tx, _ctx, { document }) => {
      runIn(tx, sql`DELETE FROM ${IDENTIFIER} WHERE document = ${document}`);
      runIn(
        tx,
        sql`UPDATE ${RELATION} SET cites = NULL, unchecked = NULL WHERE json_extract(cites, '$.document') = ${document}`,
      );
    },
    under: [REFERENCE, STALE, RESOLUTION, DISPUTE],
  });
