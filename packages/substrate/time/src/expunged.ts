// What time does once a document is expunged, or stays while its file gives way, by the consumer that `kernel/passages`
// makes (`whenExpunged`): which of the documents it holds anything of, what their going moved, told as each is marked, and
// what goes of the rows that stay. Of a file, what was read in it goes, hidden from everybody since then by the reads
// themselves; what was read in the copy stays.
import { canonicalJson } from "@civicsmith/kernel-grammar";
import {
  type DocumentWent,
  despiteHold,
  type FileWent,
  whenExpunged as whenExpungedOf,
} from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import type { Time, TimeExpungedDespiteHold, TimeUnderHoldPosition } from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { settleGone } from "./moved.ts";
import { must } from "./outcome.ts";
import { keepDatesNote } from "./removed.ts";
import { text } from "./shapes.ts";
import { runIn, TimeState } from "./state.ts";
import {
  ATTESTATION,
  DATED_FACT,
  DRAWN_FOR,
  EARNED,
  EXPUNGED,
  IN_TEXT,
  PARTICIPANT,
  PASSAGE_ON,
  PROPOSAL,
  STALE,
  STATED,
} from "./tables.ts";

/** Before the rebuild of what a purge left stale, which then finds nothing of an expunged document's; after every
 *  package that rests on time, and before those that time rests on. */
const PHASE = 35;

type Went = DocumentWent | FileWent;

/** Whether what was read of a document at that instant goes with what went: all of it with the document; with a file,
 *  what was read up to when it gave way. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const goesWith = (went: Went, at: unknown): boolean =>
  went.went === "document" || Date.parse(text(at)) <= Date.parse(went.until);

const readsOf = (went: Went, tx: Transaction, facts: ReturnType<typeof sql>): readonly Row[] =>
  runIn(tx, facts).filter(({ at }) => goesWith(went, at));

/** Of what went, what time holds anything of. */
function heldOf(tx: Transaction, asked: readonly Went[]): readonly Went[] {
  const named = canonicalJson(asked.map(({ document }) => document));
  const held = runIn(
    tx,
    sql`SELECT document, made_at AS at FROM ${DATED_FACT} WHERE document IN (SELECT value FROM json_each(${named})) UNION SELECT json_extract(passage, '$.document'), made_at FROM ${ATTESTATION} WHERE passage IS NOT NULL AND json_extract(passage, '$.document') IN (SELECT value FROM json_each(${named})) AND json_type(passage, '$.extent') IS NOT NULL UNION SELECT fact_from, made_at FROM ${ATTESTATION} WHERE dated_fact IS NOT NULL AND fact_from IN (SELECT value FROM json_each(${named})) UNION SELECT t.atom, CASE WHEN t.fullkey LIKE '$[0]%' THEN p.made_at ELSE p.taken_at END FROM ${PROPOSAL} p JOIN json_tree(json_array(json(p.proposal), json(p.uptake))) t WHERE t.key = 'document' AND t.atom IN (SELECT value FROM json_each(${named}))`,
  );
  return asked.filter((went) => held.some((row) => row.document === went.document && goesWith(went, row.at)));
}

/** Takes the document's words, and where they stood, out of the rows that stay, its dated facts' among them that a purge
 *  took first; of a file, those that were read in it. An attestation keeps which documents it
 *  rested on, by which it stays hidden, and neither the passage nor its dated fact's id, a digest of what the fact said.
 *  What it stated in the document's words, a place and a vote, goes. Of a proposal, what was proposed and what a member
 *  took up in its place each go where that cites the document itself: one not decided goes whole, and one decided keeps
 *  who decided it, when, and as what. What a member took up in place of a proposal was read as they did so. Of a file, the
 *  dated facts leave the mark by which it is told that they went. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function takeWords(state: TimeState, tx: Transaction, went: Went): void {
  const { document } = went;
  const dated = readsOf(
    went,
    tx,
    sql`SELECT id, document, made_at, made_at AS at FROM ${DATED_FACT} WHERE document = ${document}`,
  );
  if (went.went === "file") keepDatesNote(state, tx, document, dated);
  const facts = canonicalJson(dated.map((row) => text(row.id)));
  const resting = canonicalJson(
    readsOf(
      went,
      tx,
      sql`SELECT id, made_at AS at FROM ${ATTESTATION} WHERE dated_fact IN (SELECT id FROM ${DATED_FACT} WHERE document = ${document}) UNION SELECT id, made_at FROM ${ATTESTATION} WHERE fact_from = ${document} UNION SELECT id, made_at FROM ${ATTESTATION} WHERE json_extract(passage, '$.document') = ${document} AND passage IS NOT NULL`,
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
    sql`UPDATE ${ATTESTATION} SET passage = json_object('document', ${document}), unchecked = NULL WHERE id IN (SELECT value FROM json_each(${resting})) AND passage IS NOT NULL AND json_extract(passage, '$.document') = ${document}`,
  );
  runIn(
    tx,
    sql`UPDATE ${ATTESTATION} SET dated_fact = NULL WHERE id IN (SELECT value FROM json_each(${resting})) AND (fact_from = ${document} OR dated_fact IN (SELECT value FROM json_each(${facts})))`,
  );
  const citing = readsOf(
    went,
    tx,
    sql`SELECT DISTINCT p.id, t.fullkey LIKE '$[0]%' AS proposed, CASE WHEN t.fullkey LIKE '$[0]%' THEN p.made_at ELSE p.taken_at END AS at FROM ${PROPOSAL} p JOIN json_tree(json_array(json(p.proposal), json(p.uptake))) t WHERE t.key = 'document' AND t.atom = ${document}`,
  );
  const citedIn = (proposed: 0 | 1) =>
    canonicalJson(citing.filter((row) => Number(row.proposed) === proposed).map((row) => text(row.id)));
  const cites = canonicalJson(citing.map((row) => text(row.id)));
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET made = NULL WHERE made IN (SELECT value FROM json_each(${facts})) OR (coalesce(json_type(proposal, '$.datedFact'), json_type(uptake, '$.content.datedFact')) IS NOT NULL AND id IN (SELECT value FROM json_each(${cites})) AND made NOT IN (SELECT id FROM ${DATED_FACT}))`,
  );
  runIn(
    tx,
    sql`DELETE FROM ${PROPOSAL} WHERE uptake IS NULL AND aside_by IS NULL AND id IN (SELECT value FROM json_each(${citedIn(1)}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET proposal = 'null', unchecked = NULL, aside_reason = NULL WHERE id IN (SELECT value FROM json_each(${citedIn(1)}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET uptake = json_remove(uptake, '$.content') WHERE id IN (SELECT value FROM json_each(${citedIn(0)}))`,
  );
}

/** The document's rows of a table that were read in the copy, what stands beside a dated fact being as that is. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
function readSince(tx: Transaction, table: TableDeclaration, went: FileWent): readonly Row[] {
  const since = (row: Row): boolean => !goesWith(went, row.at);
  if (table === DATED_FACT)
    return runIn(tx, sql`SELECT * FROM ${table} WHERE document = ${went.document} ORDER BY write_order`).filter(
      ({ made_at }) => !goesWith(went, made_at),
    );
  const [made, column] =
    table === PASSAGE_ON
      ? [
          sql`SELECT id, made_at AS at FROM ${ATTESTATION} WHERE json_extract(passage, '$.document') = ${went.document}`,
          "attestation",
        ]
      : [sql`SELECT id, made_at AS at FROM ${DATED_FACT} WHERE document = ${went.document}`, "fact"];
  const stands = new Set(
    runIn(tx, made)
      .filter(since)
      .map(({ id }) => id),
  );
  return runIn(tx, sql`SELECT * FROM ${table} WHERE document = ${went.document} ORDER BY rowid`).filter((row) =>
    stands.has(row[column] ?? null),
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
    files: true,
    tables: EXPUNGED,
    held: (tx, _ctx, went) => heldOf(tx, went),
    marks: (tx, ctx, went) => {
      const of = (what: Went["went"]) => went.filter((one) => one.went === what).map(({ document }) => document);
      settleGone(state, tx, ctx, of("document"), of("file"));
    },
    remove: (tx, _ctx, went) => takeWords(state, tx, went),
    under: [DATED_FACT, EARNED, STALE, IN_TEXT, DRAWN_FOR, PASSAGE_ON],
    stays: readSince,
  });

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const timeExpungedUnderHold = (
  time: Time,
  after: TimeUnderHoldPosition | null,
  limit: number,
): { readonly expunged: readonly TimeExpungedDespiteHold[]; readonly next: TimeUnderHoldPosition | null } =>
  despiteHold(TimeState.of(time).serve().store, PACKAGE_NAME, [EXPUNGED.gaveWay], after, limit);
