// What organisations does once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`).
// A line read from it goes as one that a member expunges, by the hold's answer for the whole store too, and whoever
// might have seen it is told so. A sector stays as the member set it, with the document's id alone, by which the act
// is seen by nobody. The mark of the lines moves as the document is marked, since every reader loses them then,
// whatever keeps the rows.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import { type ExpungedDocument, whenExpunged } from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { expunge, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { PRODUCED_BY } from "./declare.ts";
import { keepRemoved, moveLinesMark } from "./lines.ts";
import { must } from "./outcome.ts";
import { text } from "./shapes.ts";
import { type OrgState, runIn } from "./state.ts";
import { EXPUNGED, LINE, LINE_GIVEN, PROPOSAL, SECTOR } from "./tables.ts";

/** Before that of money, time and entities, beneath, and after that of every package that rests on organisations. */
const PHASE = 32;

/** Of the documents named, those that organisations holds anything of. */
function heldOf(tx: Transaction, documents: readonly Id<string>[]): readonly Id<string>[] {
  return runIn(
    tx,
    sql`SELECT d.value AS document FROM json_each(${canonicalJson(documents)}) d WHERE EXISTS (SELECT 1 FROM ${LINE} l WHERE l.document = d.value) OR d.value IN (SELECT json_extract(basis, '$.document') FROM ${SECTOR} WHERE json_type(basis, '$.extent') IS NOT NULL) OR d.value IN (SELECT t.atom FROM ${PROPOSAL} p JOIN json_tree(json_array(json(p.proposal), json(p.uptake))) t WHERE t.key = 'document')`,
  ).map((row) => text(row.document) as Id<string>);
}

/** Moves the mark of the lines and sectors, where any goes with the documents. */
// canon:tnxf4b — The removal of cited material is never silent
function tell(tx: Transaction, documents: readonly Id<string>[]): void {
  const named = canonicalJson(documents);
  const some = sql`SELECT 1 AS some WHERE EXISTS (SELECT 1 FROM ${LINE} WHERE document IN (SELECT value FROM json_each(${named}))) OR EXISTS (SELECT 1 FROM ${SECTOR} WHERE json_extract(basis, '$.document') IN (SELECT value FROM json_each(${named})))`;
  if (runIn(tx, some).length > 0) moveLinesMark(tx);
}

/** Expunges each line read from the document by the line's own id, by which it is told of, and keeps what is kept of one a
 *  member expunges. Its withdrawal stays, with the member's reason. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function takeLines(state: OrgState, tx: Transaction, { document, ground, by, hold }: ExpungedDocument): void {
  for (const row of runIn(tx, sql`SELECT * FROM ${LINE} WHERE document = ${document} ORDER BY seq`)) {
    must(expunge(tx, LINE, { id: text(row.id) } as Row, ground, by, hold), "an expunging of a line");
    keepRemoved(state, tx, row, true);
    runIn(tx, sql`DELETE FROM ${LINE_GIVEN} WHERE line = ${text(row.id)}`);
  }
}

/** Takes the passages of the document, and what was proposed from it, out of the rows that stay. Of a proposal, what was
 *  proposed and what a member took up in its place each go where that cites it: one not decided goes whole, and one
 *  decided keeps who decided it, when, and as what. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function takeWords(tx: Transaction, document: string): void {
  runIn(
    tx,
    sql`UPDATE ${SECTOR} SET basis = json_object('document', ${document}) WHERE json_extract(basis, '$.document') = ${document}`,
  );
  const citing = runIn(
    tx,
    sql`SELECT DISTINCT p.id, t.fullkey LIKE '$[0]%' AS proposed FROM ${PROPOSAL} p JOIN json_tree(json_array(json(p.proposal), json(p.uptake))) t WHERE t.key = 'document' AND t.atom = ${document}`,
  );
  const citedIn = (proposed: 0 | 1) =>
    canonicalJson(citing.filter((row) => Number(row.proposed) === proposed).map((row) => text(row.id)));
  runIn(
    tx,
    sql`DELETE FROM ${PROPOSAL} WHERE uptake IS NULL AND aside_by IS NULL AND id IN (SELECT value FROM json_each(${citedIn(1)}))`,
  );
  runIn(tx, sql`UPDATE ${PROPOSAL} SET proposal = '{}' WHERE id IN (SELECT value FROM json_each(${citedIn(1)}))`);
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET uptake = json_remove(uptake, '$.content') WHERE id IN (SELECT value FROM json_each(${citedIn(0)}))`,
  );
}

/** The consumer `organisations-expunged`. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const organisationsExpunged = (state: OrgState): ConsumerSpec =>
  whenExpunged({
    store: state.store,
    record: state.record,
    clock: { now: () => state.nowMs() },
    producedBy: PRODUCED_BY,
    name: "organisations-expunged",
    phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
    files: false,
    tables: EXPUNGED,
    held: (tx, _ctx, documents) => heldOf(tx, documents),
    marks: (tx, _ctx, documents) => tell(tx, documents),
    remove: (tx, _ctx, { document }) => takeWords(tx, document),
    under: [],
    // Any hold in the team covers a line, whatever document it was read from.
    elsewhere: () => [{ over: { form: "whole" }, remove: (tx, _ctx, expunged) => takeLines(state, tx, expunged) }],
  });
