// What time does once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`): which of the
// documents it holds anything of, what their removal moved, told as each is marked, and what goes of the rows that stay.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import { whenExpunged as whenExpungedOf } from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { PRODUCED_BY } from "./declare.ts";
import { settleGone } from "./moved.ts";
import { must } from "./outcome.ts";
import { text } from "./shapes.ts";
import { runIn, type TimeState } from "./state.ts";
import {
  ATTESTATION,
  DATED_FACT,
  DRAWN_FOR,
  EARNED,
  EXPUNGED,
  PARTICIPANT,
  PASSAGE_ON,
  PROPOSAL,
  STALE,
  STATED,
} from "./tables.ts";

/** Before the rebuild of what a purge left stale, which then finds nothing of an expunged document's; after every
 *  package that rests on time, and before those that time rests on. */
const PHASE = 35;

/** Of the documents named, those that time holds anything of. */
function heldOf(tx: Transaction, documents: readonly Id<string>[]): readonly Id<string>[] {
  const asked = canonicalJson(documents);
  return runIn(
    tx,
    sql`SELECT DISTINCT d.value AS document FROM json_each(${asked}) d WHERE EXISTS (SELECT 1 FROM ${DATED_FACT} f WHERE f.document = d.value) OR EXISTS (SELECT 1 FROM ${ATTESTATION} a WHERE json_extract(a.passage, '$.document') = d.value AND a.passage IS NOT NULL AND json_type(a.passage, '$.extent') IS NOT NULL) OR EXISTS (SELECT 1 FROM ${ATTESTATION} a WHERE a.fact_from = d.value AND a.dated_fact IS NOT NULL) OR d.value IN (SELECT t.atom FROM ${PROPOSAL} p JOIN json_tree(json_array(json(p.proposal), json(p.uptake))) t WHERE t.key = 'document')`,
  ).map((row) => text(row.document) as Id<string>);
}

/** Takes the document's words, and where they stood, out of the rows that stay, its dated facts' among them that a purge
 *  took first. An attestation keeps which documents it
 *  rested on, by which it stays hidden, and neither the passage nor its dated fact's id, a digest of what the fact said.
 *  What it stated in the document's words, a place and a vote, goes. Of a proposal, what was proposed and what a member
 *  took up in its place each go where that cites the document itself: one not decided goes whole, and one decided keeps
 *  who decided it, when, and as what. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function takeWords(tx: Transaction, document: string): void {
  const resting = canonicalJson(
    runIn(
      tx,
      sql`SELECT id FROM ${ATTESTATION} WHERE dated_fact IN (SELECT id FROM ${DATED_FACT} WHERE document = ${document}) UNION SELECT id FROM ${ATTESTATION} WHERE fact_from = ${document} UNION SELECT id FROM ${ATTESTATION} WHERE json_extract(passage, '$.document') = ${document} AND passage IS NOT NULL`,
    ).map((row) => text(row.id)),
  );
  runIn(
    tx,
    sql`UPDATE ${STATED} SET value = 'null' WHERE part = 'place' AND attestation IN (SELECT value FROM json_each(${resting})) AND json_type(value, '$.stated') IS NOT NULL`,
  );
  runIn(
    tx,
    sql`UPDATE ${PARTICIPANT} SET vote = NULL WHERE vote IS NOT NULL AND attestation IN (SELECT value FROM json_each(${resting}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${ATTESTATION} SET passage = json_object('document', ${document}), unchecked = NULL WHERE json_extract(passage, '$.document') = ${document} AND passage IS NOT NULL`,
  );
  runIn(
    tx,
    sql`UPDATE ${ATTESTATION} SET dated_fact = NULL WHERE fact_from = ${document} OR dated_fact IN (SELECT id FROM ${DATED_FACT} WHERE document = ${document})`,
  );
  const citing = runIn(
    tx,
    sql`SELECT DISTINCT p.id, t.fullkey LIKE '$[0]%' AS proposed FROM ${PROPOSAL} p JOIN json_tree(json_array(json(p.proposal), json(p.uptake))) t WHERE t.key = 'document' AND t.atom = ${document}`,
  );
  const citedIn = (proposed: 0 | 1) =>
    canonicalJson(citing.filter((row) => Number(row.proposed) === proposed).map((row) => text(row.id)));
  const cites = canonicalJson(citing.map((row) => text(row.id)));
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET made = NULL WHERE made IN (SELECT id FROM ${DATED_FACT} WHERE document = ${document}) OR (coalesce(json_type(proposal, '$.datedFact'), json_type(uptake, '$.content.datedFact')) IS NOT NULL AND id IN (SELECT value FROM json_each(${cites})) AND made NOT IN (SELECT id FROM ${DATED_FACT}))`,
  );
  runIn(
    tx,
    sql`DELETE FROM ${PROPOSAL} WHERE uptake IS NULL AND aside_by IS NULL AND id IN (SELECT value FROM json_each(${citedIn(1)}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET proposal = 'null', unchecked = NULL WHERE id IN (SELECT value FROM json_each(${citedIn(1)}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET uptake = json_remove(uptake, '$.content') WHERE id IN (SELECT value FROM json_each(${citedIn(0)}))`,
  );
}

/** The consumer `when-expunged`. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const whenExpunged = (state: TimeState): ConsumerSpec =>
  whenExpungedOf({
    store: state.store,
    record: state.record,
    clock: { now: () => state.nowMs() },
    producedBy: PRODUCED_BY,
    name: "when-expunged",
    phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
    files: false,
    tables: EXPUNGED,
    held: (tx, _ctx, documents) => heldOf(tx, documents),
    marks: (tx, ctx, documents) => settleGone(state, tx, ctx, documents),
    remove: (tx, _ctx, { document }) => takeWords(tx, document),
    under: [DATED_FACT, EARNED, STALE, DRAWN_FOR, PASSAGE_ON],
  });
