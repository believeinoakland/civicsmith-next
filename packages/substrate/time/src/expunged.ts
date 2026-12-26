// What time does once a document is expunged. Its rows lie in another scope than the document, so they can't go in the
// transaction that removes it: the record's own feed of cascades tells of the deletion, on the one scheduler alarm, which
// every removal leaves at hand. What the removal moved is told at once, whatever stands in the way of the rows, and then
// the rows go by an expunging of their own, on the ground and by the member that the record's history of the document
// states.
import { canonicalJson, type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, type CascadePosition, cascadesSetOff, purgedBundle } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { askHold, expunge, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import { PRODUCED_BY } from "./declare.ts";
import { settleGone } from "./moved.ts";
import { accept, must } from "./outcome.ts";
import { text } from "./shapes.ts";
import { runIn, type TimeState } from "./state.ts";
import {
  ATTESTATION,
  DATED_FACT,
  DELETIONS_READ,
  DRAWN_FOR,
  EARNED,
  GONE,
  PARTICIPANT,
  PASSAGE_ON,
  PROPOSAL,
  STALE,
  STATED,
} from "./tables.ts";

/** Before the rebuild of what a purge left stale, which then finds nothing of an expunged document's. */
const PHASE = 39;

/** How many cascades one read of the feed takes. */
const PAGE = 500;

/** How long after a hold kept a document's rows removing them is tried again. */
const AGAIN = 86_400_000;

/** Of the documents named, those that time holds anything of and hasn't marked. */
function heldOf(tx: Transaction, documents: readonly string[]): readonly string[] {
  const asked = canonicalJson(documents);
  return runIn(
    tx,
    sql`SELECT DISTINCT d.value AS document FROM json_each(${asked}) d WHERE d.value NOT IN (SELECT document FROM ${GONE}) AND (EXISTS (SELECT 1 FROM ${DATED_FACT} f WHERE f.document = d.value) OR EXISTS (SELECT 1 FROM ${ATTESTATION} a WHERE json_extract(a.passage, '$.document') = d.value AND a.passage IS NOT NULL AND json_type(a.passage, '$.extent') IS NOT NULL) OR d.value IN (SELECT t.atom FROM ${PROPOSAL} p JOIN json_tree(json_array(json(p.proposal), json(p.uptake))) t WHERE t.key = 'document'))`,
  ).map((row) => text(row.document));
}

/** Reads the feed on from where it was read to, marks each document deleted since of which time holds anything, and tells
 *  of what each took, a page of the feed a transaction. */
// canon:tnxf4b — The removal of cited material is never silent
function readDeletions(state: TimeState, ctx: CallContext): void {
  for (;;) {
    const [row] = state.rows(sql`SELECT position FROM ${DELETIONS_READ}`);
    const after = row === undefined ? null : (Number(row.position) as CascadePosition);
    const { cascades, next } = must(
      cascadesSetOff(state.record, ctx, "corpus", after, PAGE),
      "the corpus's feed of cascades",
    );
    if (cascades.length === 0 || next === null) return;
    const deleted = cascades
      .filter(({ event }) => event.cause === "gated_deletion" && !purgedBundle(state.record, event.source))
      .map(({ event }) => event.source);
    must(
      transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
        const documents = heldOf(tx, deleted);
        if (documents.length > 0) settleGone(state, tx, ctx, documents);
        runIn(
          tx,
          sql`INSERT INTO ${DELETIONS_READ} (one, position) VALUES (1, ${next}) ON CONFLICT (one) DO UPDATE SET position = excluded.position`,
        );
        return accept(true);
      }),
      "the telling of what expunged documents took",
    );
    if (cascades.length < PAGE) return;
  }
}

/** Takes the document's words, and where they stood, out of the rows that stay. An attestation keeps which documents it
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
      sql`SELECT id FROM ${ATTESTATION} WHERE dated_fact IN (SELECT id FROM ${DATED_FACT} WHERE document = ${document}) UNION SELECT id FROM ${ATTESTATION} WHERE json_extract(passage, '$.document') = ${document} AND passage IS NOT NULL`,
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
    sql`UPDATE ${ATTESTATION} SET dated_fact = NULL WHERE dated_fact IN (SELECT id FROM ${DATED_FACT} WHERE document = ${document})`,
  );
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET made = NULL WHERE made IN (SELECT id FROM ${DATED_FACT} WHERE document = ${document})`,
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
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET proposal = 'null', unchecked = NULL WHERE id IN (SELECT value FROM json_each(${citedIn(1)}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET uptake = json_remove(uptake, '$.content') WHERE id IN (SELECT value FROM json_each(${citedIn(0)}))`,
  );
}

/** Removes what time holds of one document expunged, leaving a tombstone for each table that held rows of it, the mark's
 *  own among them, which stands for what other rows held of it; or, where a hold placed since keeps it, or the record
 *  doesn't tell the ground yet, leaves the mark, to be tried again a day later. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
async function remove(state: TimeState, ctx: CallContext, document: Id<string>): Promise<void> {
  // The whole of its history went last, so that is the newest thing told of it.
  const history = bundleHistory(state.record, ctx, document, 0, 50);
  const act = history.ok ? history.value.expunged.find(({ version }) => version === null) : undefined;
  await askHold(state.store, { form: "bundle", bundle: document }, (hold) => {
    must(
      transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
        if (act === undefined || (act.ground.ground === "confidential" && hold.stands !== false)) {
          const again = instantAt(state.nowMs() + AGAIN, "millisecond");
          runIn(tx, sql`UPDATE ${GONE} SET again_at = ${again} WHERE document = ${document}`);
          return accept(true);
        }
        takeWords(tx, document);
        for (const table of [DATED_FACT, EARNED, STALE, DRAWN_FOR, PASSAGE_ON, GONE]) {
          const gone = expunge(tx, table, { document }, act.ground, act.by, hold);
          if (!gone.ok && gone.code !== "nothing_to_expunge") must(gone, "an expunging of a document's rows");
        }
        return accept(true);
      }),
      "the removal of what is held of an expunged document",
    );
  });
}

/** The consumer `when-expunged`: due at every firing, since a wake can't read the feed; it wakes by itself only for what a
 *  hold kept. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function whenExpunged(state: TimeState): ConsumerSpec {
  return {
    name: "when-expunged",
    phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
    wake: () => {
      const [row] = state.rows(sql`SELECT min(again_at) AS at FROM ${GONE}`);
      return row === undefined || row.at === null ? null : (text(row.at) as Instant);
    },
    due: () => "every_firing",
    run: async (ctx) => {
      readDeletions(state, ctx);
      const due = state.rows(sql`SELECT document FROM ${GONE} WHERE again_at <= ${state.now()} ORDER BY document`);
      for (const { document } of due) await remove(state, ctx, text(document) as Id<string>);
      return { endedRows: false };
    },
    holdsItself: false,
  };
}
