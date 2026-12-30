// What organisations does once a document is expunged, or stays while its file gives way, by the consumer that
// `kernel/passages` makes (`whenExpunged`). A line read from it goes as one that a member expunges, by the hold's answer
// for the whole store too, and whoever might have seen it is told so. A sector stays as the member set it, with the
// document's id alone, by which the act is seen by nobody. The mark of the lines moves as the document is marked, since
// every reader loses them by then, whatever keeps the rows. Of a file, that goes which was read up to when it gave way,
// hidden since then by the reads themselves (`standing` of `OrgState`), and nothing is kept that tells by which act; what
// was read in the copy stays. Where a line stood, a member is told that something read there went (`src/notes.ts`).
import { canonicalJson, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type DocumentWent,
  type ExpungedDocument,
  type FileWent,
  forgetsWords,
  readBefore,
  whenExpunged,
} from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { expunge, type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import { type Uptake, type WordsForgetter, withoutFreeWords } from "@civicsmith/kernel-work";
import type { OrganisationsProposal } from "../contract.ts";
import { ORGANISATIONS_FREE_WORDS, PRODUCED_BY } from "./declare.ts";
import { countWent, eventsWithin, keepRemoved, moveLinesMark, withdrawalOf } from "./lines.ts";
import { keepLineNotes } from "./notes.ts";
import { must } from "./outcome.ts";
import { json, text, textOrNull } from "./shapes.ts";
import { type OrgState, runIn } from "./state.ts";
import { EXPUNGED, LINE, LINE_GIVEN, PROPOSAL, SECTOR } from "./tables.ts";

/** Before that of money, time and entities, beneath, and after that of every package that rests on organisations. */
const PHASE = 32;

type Went = DocumentWent | FileWent;

/** Up to when what was read of a document goes with what went, in the form in which a row says when it was made: `null`
 *  for all of it, with the document. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const untilOf = (went: Went): string | null =>
  went.went === "document" ? null : instantAt(Date.parse(went.until), "millisecond");

/** The lines of a document that go with what went. */
const linesWith = (went: Went): Statement =>
  sql`SELECT * FROM ${LINE} WHERE document = ${went.document} AND (${untilOf(went)} IS NULL OR made_at <= ${untilOf(went)}) ORDER BY seq`;

/** Of what went, what organisations holds anything of. A line recorded before it was kept which of its events its
 *  document states is given that first, where time still tells it. */
function heldOf(state: OrgState, tx: Transaction, ctx: CallContext, asked: readonly Went[]): readonly Went[] {
  for (const row of runIn(
    tx,
    sql`SELECT id, document, from_event, to_event FROM ${LINE} WHERE events_within IS NULL AND document IS NOT NULL AND coalesce(from_event, to_event) IS NOT NULL`,
  )) {
    const events = [row.from_event, row.to_event].flatMap((event) => textOrNull(event) ?? []);
    const within = eventsWithin(state, ctx, text(row.document), events);
    if (within !== null) runIn(tx, sql`UPDATE ${LINE} SET events_within = ${within} WHERE id = ${text(row.id)}`);
  }
  const named = canonicalJson(asked.map(({ document }) => document));
  // Each the document of what a row holds and when that was first read.
  const held = [
    sql`SELECT document, min(made_at) AS at FROM ${LINE} WHERE document IN (SELECT value FROM json_each(${named})) GROUP BY 1`,
    sql`SELECT json_extract(basis, '$.document') AS document, min(made_at) AS at FROM ${SECTOR} WHERE json_type(basis, '$.extent') IS NOT NULL AND json_extract(basis, '$.document') IN (SELECT value FROM json_each(${named})) GROUP BY 1`,
    sql`SELECT t.atom AS document, min(iif(t.fullkey LIKE '$[0]%', p.made_at, p.taken_at)) AS at FROM ${PROPOSAL} p JOIN json_tree(json_array(json(p.proposal), json(p.uptake))) t WHERE t.key = 'document' AND t.atom IN (SELECT value FROM json_each(${named})) GROUP BY 1`,
  ].flatMap((statement) => runIn(tx, statement));
  return asked.filter((went) => {
    const until = untilOf(went);
    return held.some((row) => row.document === went.document && (until === null || text(row.at) <= until));
  });
}

/** Moves the mark of the lines and sectors, where any goes: not for what was read up to when a file gave way whose mark
 *  still waits, which was told with that. */
// canon:tnxf4b — The removal of cited material is never silent
function tell(tx: Transaction, asked: readonly Went[]): void {
  const named = canonicalJson(asked.map(({ document }) => document));
  const waiting = runIn(
    tx,
    sql`SELECT document, until FROM ${EXPUNGED.gaveWay} WHERE document IN (SELECT value FROM json_each(${named}))`,
  ).map((row): FileWent => ({ ...(row as Pick<FileWent, "document" | "until">), went: "file" }));
  const isOf = (all: readonly Went[], { document, made_at: at }: Row): boolean =>
    all.some((went) => {
      const until = untilOf(went);
      return went.document === document && (until === null || text(at) <= until);
    });
  const some = runIn(
    tx,
    sql`SELECT document, made_at FROM ${LINE} WHERE document IN (SELECT value FROM json_each(${named})) UNION SELECT json_extract(basis, '$.document'), made_at FROM ${SECTOR} WHERE json_extract(basis, '$.document') IN (SELECT value FROM json_each(${named}))`,
  ).some((row) => isOf(asked, row) && !isOf(waiting, row));
  if (some) moveLinesMark(tx);
}

/** Expunges each line that goes by the line's own id, and keeps what is kept of one a member expunges, by which it is told
 *  of. Its withdrawal stays, with the member's reason. Of a line read in a file that gave way nothing is told so, though
 *  its document is expunged by now: whoever sees the document was told that a passage went, and no more. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function takeLines(state: OrgState, tx: Transaction, went: ExpungedDocument): void {
  const { document, ground, by, hold } = went;
  for (const row of runIn(tx, linesWith(went))) {
    keepLineNotes(state, tx, row, withdrawalOf(state, row) !== null);
    must(expunge(tx, LINE, { id: text(row.id) } as Row, ground, by, hold), "an expunging of a line");
    if (readBefore(state.record, document, text(row.made_at) as Instant)) countWent(tx, row);
    else keepRemoved(state, tx, row, true);
    runIn(tx, sql`DELETE FROM ${LINE_GIVEN} WHERE line = ${text(row.id)}`);
  }
}

/** Takes the passages of what went, and what was proposed from it, out of the rows that stay. Of a proposal, what was
 *  proposed and what a member took up in its place each go where that cites it: one not decided goes whole, and one
 *  decided keeps who decided it, when, and as what. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function takeWords(tx: Transaction, went: Went): void {
  const { document } = went;
  const until = untilOf(went);
  runIn(
    tx,
    sql`UPDATE ${SECTOR} SET basis = json_object('document', ${document}) WHERE json_extract(basis, '$.document') = ${document} AND (${until} IS NULL OR made_at <= ${until})`,
  );
  const citing = runIn(
    tx,
    sql`SELECT DISTINCT p.id, t.fullkey LIKE '$[0]%' AS proposed FROM ${PROPOSAL} p JOIN json_tree(json_array(json(p.proposal), json(p.uptake))) t WHERE t.key = 'document' AND t.atom = ${document} AND (${until} IS NULL OR iif(t.fullkey LIKE '$[0]%', p.made_at, p.taken_at) <= ${until})`,
  );
  const citedIn = (proposed: 0 | 1) =>
    canonicalJson(citing.filter((row) => Number(row.proposed) === proposed).map((row) => text(row.id)));
  runIn(
    tx,
    sql`DELETE FROM ${PROPOSAL} WHERE uptake IS NULL AND aside_by IS NULL AND id IN (SELECT value FROM json_each(${citedIn(1)}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET proposal = '{}', aside_reason = NULL WHERE id IN (SELECT value FROM json_each(${citedIn(1)}))`,
  );
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET uptake = json_remove(uptake, '$.content') WHERE id IN (SELECT value FROM json_each(${citedIn(0)}))`,
  );
}

/** Removes the words of what a run proposed, once something it had read is expunged: a person still open goes whole; of one
 *  decided the name goes, unless a member took it up as it was; and of any, why it was set aside. The key names the row
 *  beside the proposal, by which the feed of what went under a hold tells it from one that went with its line. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const forgetOrganisationsWords = (state: OrgState): WordsForgetter =>
  forgetsWords({
    store: state.store,
    producedBy: PRODUCED_BY,
    forget: (tx, { by, from }, rows) => {
      for (const row of runIn(
        tx,
        sql`SELECT * FROM ${PROPOSAL} WHERE machine = 1 AND proposer = ${by} AND made_at >= ${from}`,
      )) {
        const [key, held] = [{ id: text(row.id), seq: Number(row.seq) }, json<OrganisationsProposal>(row.proposal)];
        const taken = row.uptake === null ? null : json<Uptake<OrganisationsProposal>>(row.uptake);
        const left = withoutFreeWords(ORGANISATIONS_FREE_WORDS, held, taken);
        if (left === null && taken === null && row.aside_by === null) rows.take(PROPOSAL, key);
        else if (left === null || row.aside_reason !== null)
          rows.put(PROPOSAL, key, row, { proposal: canonicalJson(left ?? {}), aside_reason: null });
      }
    },
  });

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
    files: true,
    tables: EXPUNGED,
    held: (tx, ctx, went) => heldOf(state, tx, ctx, went),
    marks: (tx, _ctx, went) => tell(tx, went),
    remove: (tx, _ctx, went) => takeWords(tx, went),
    under: [],
    stays: () => [],
    // Any hold in the team covers a line, whatever document it was read from.
    elsewhere: (went) =>
      state.rows(linesWith(went)).length === 0
        ? []
        : [{ over: { form: "whole" }, remove: (tx, _ctx, expunged) => takeLines(state, tx, expunged) }],
  });
