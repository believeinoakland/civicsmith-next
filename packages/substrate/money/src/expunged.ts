// What money does once a document is expunged, or stays while its file gives way, by the consumer that `kernel/passages`
// makes (`whenExpunged`). A fact read from it stays, since sets, acts and packages above name facts by id and only some
// can be asked; it keeps who recorded it, when and as what kind, and that document's id, by which nobody sees it. What
// else cites the document keeps the act without the passage. Of a file, that goes which was read up to when it gave way,
// hidden since then by the reads themselves (`standing` of `MoneyState`); what was read in the copy stays. A fact written
// from a table follows a document that only `substrate/datasets` knows, which calls for it here.
import { canonicalJson, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type DocumentWent,
  despiteHold,
  type ExpungedDocument,
  type FileWent,
  forgetsWords,
  whenExpunged,
} from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase, registerConsumer, type SchedulerHold } from "@civicsmith/kernel-scheduler";
import { expunge, joinTransaction, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type Uptake, type WordsForgetter, withoutFreeWords } from "@civicsmith/kernel-work";
import type {
  BindingKey,
  Money,
  MoneyExpungedDespiteHold,
  MoneyProposal,
  MoneyUnderHoldPosition,
  TableKey,
} from "../contract.ts";
import { MONEY_FREE_WORDS, PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { boundOf } from "./facts.ts";
import { nextPosition, positionAt } from "./feed.ts";
import { must } from "./outcome.ts";
import { keepPartyNotes } from "./removed.ts";
import { json, text, textOrNull } from "./shapes.ts";
import { MoneyState, runIn } from "./state.ts";
import { EXPUNGED, FACT, FUND_TYPE, GONE, PROPOSAL, STANDING_SAID, WITHDRAWAL } from "./tables.ts";

/** Before that of time and entities, beneath, and after that of every package that rests on money. */
const PHASE = 33;

/** What stands in place of a fact's period and of each party: a period that states none, and a party not stated. */
const NO_PERIOD = canonicalJson({ period: null, fiscal: null });
const NO_PARTY = canonicalJson({ stated: false });

type Went = DocumentWent | FileWent;

/** Up to when what was read of a document goes with what went, in the form in which a row says when it was made: `null`
 *  for all of it, with the document. A ledger's facts are more than a statement can be given, so each asks its rows. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const untilOf = (went: Went): string | null =>
  went.went === "document" ? null : instantAt(Date.parse(went.until), "millisecond");

/** Keeps with the facts of each table the document that its binding names now, where that is another, or wasn't kept as
 *  they were written: a table may be declared from another document once the first has gone. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
function keepTableDocuments(state: MoneyState, tx: Transaction, ctx: CallContext): void {
  for (const group of runIn(
    tx,
    sql`SELECT DISTINCT sight_table, sight_binding, table_document FROM ${FACT} WHERE sight_table IS NOT NULL`,
  )) {
    const document = boundOf(state, ctx, group)?.passage?.document ?? null;
    if (document === null || document === group.table_document) continue;
    runIn(
      tx,
      sql`UPDATE ${FACT} SET table_document = ${document} WHERE sight_table = ${text(group.sight_table)} AND sight_binding = ${text(group.sight_binding)} AND table_document IS ${textOrNull(group.table_document)}`,
    );
  }
}

/** Of what went, what money holds anything of. */
function heldOf(state: MoneyState, tx: Transaction, ctx: CallContext, asked: readonly Went[]): readonly Went[] {
  keepTableDocuments(state, tx, ctx);
  const named = canonicalJson(asked.map(({ document }) => document));
  // Each the document of what a row holds and when that was first read.
  const held = [
    sql`SELECT sight_document AS document, min(made_at) AS at FROM ${FACT} WHERE figure <> 'null' AND sight_document IN (SELECT value FROM json_each(${named})) GROUP BY 1`,
    ...[FACT, STANDING_SAID].map(
      (table) =>
        sql`SELECT json_extract(standing_passage, '$.document') AS document, min(made_at) AS at FROM ${table} WHERE json_type(standing_passage, '$.extent') IS NOT NULL AND json_extract(standing_passage, '$.document') IN (SELECT value FROM json_each(${named})) GROUP BY 1`,
    ),
    sql`SELECT json_extract(basis, '$.passage.document') AS document, min(made_at) AS at FROM ${FUND_TYPE} WHERE json_type(basis, '$.passage.extent') IS NOT NULL AND json_extract(basis, '$.passage.document') IN (SELECT value FROM json_each(${named})) GROUP BY 1`,
    sql`SELECT t.atom AS document, min(iif(t.fullkey LIKE '$[0]%', p.made_at, p.taken_at)) AS at FROM ${PROPOSAL} p JOIN json_tree(json_array(json(p.proposal), json(p.uptake))) t WHERE t.key = 'document' AND t.atom IN (SELECT value FROM json_each(${named})) GROUP BY 1`,
  ].flatMap((statement) => runIn(tx, statement));
  return asked.filter((went) => {
    const until = untilOf(went);
    return held.some((row) => row.document === went.document && (until === null || text(row.at) <= until));
  });
}

/** Moves the mark of what a pattern over facts may turn on, once for each fact that goes. One of a copy that gives way in
 *  its turn may have been counted with the facts of the file before, and is told by its own. */
// canon:tnxf4b — The removal of cited material is never silent
function tell(state: MoneyState, tx: Transaction, went: Went): void {
  const until = untilOf(went);
  const before = went.went === "document" ? null : positionAt(Date.parse(went.until));
  runIn(
    tx,
    sql`UPDATE ${FACT} SET withdrawn_position = ${nextPosition(state, tx)} WHERE sight_document = ${went.document} AND (${until} IS NULL OR made_at <= ${until}) AND figure <> 'null' AND (withdrawn_position IS NULL OR withdrawn_position < ${before}) AND id NOT IN (SELECT fact FROM ${WITHDRAWAL})`,
  );
}

/** Takes the words of what went, and where they stood, out of every row that was made while it stood. An act keeps who
 *  did it, when and the member's own reason. Of a proposal, what was proposed and what a member took up in its place each
 *  go where that cites what went, or a fact read from it: one not decided goes whole, and one decided keeps who decided
 *  it, when, and as what. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:44bnqh — A fund's type is held by the money dimension, set by a member's act
function takeWords(state: MoneyState, tx: Transaction, went: Went): void {
  const { document } = went;
  const until = untilOf(went);
  for (const table of [FACT, STANDING_SAID])
    runIn(
      tx,
      sql`UPDATE ${table} SET standing_words = NULL, standing_passage = json_object('document', ${document}) WHERE json_extract(standing_passage, '$.document') = ${document} AND (${until} IS NULL OR made_at <= ${until})`,
    );
  const citing = runIn(
    tx,
    sql`SELECT DISTINCT p.id, t.fullkey LIKE '$[0]%' AS proposed FROM ${PROPOSAL} p JOIN json_tree(json_array(json(p.proposal), json(p.uptake))) t WHERE (t.key = 'document' AND t.atom = ${document} AND (${until} IS NULL OR iif(t.fullkey LIKE '$[0]%', p.made_at, p.taken_at) <= ${until})) OR (t.key = 'fact' AND t.atom IN (SELECT id FROM ${FACT} WHERE sight_document = ${document} AND (${until} IS NULL OR made_at <= ${until})))`,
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
  keepPartyNotes(state, tx, document, until);
  runIn(
    tx,
    sql`UPDATE ${FACT} SET figure = 'null', in_text = NULL, currency = '', period = ${NO_PERIOD}, period_start = NULL, period_end = NULL, fiscal_label = NULL, fiscal_body = NULL, payer = ${NO_PARTY}, payee = ${NO_PARTY}, payer_entity = NULL, payer_fund = NULL, payer_account = NULL, payee_entity = NULL, payee_fund = NULL, payee_account = NULL, payer_matched = 0, payee_matched = 0, buys = NULL, source = iif(source_fact IS NULL, json_object('passage', json_object('document', ${document})), source), standing_words = NULL, standing_passage = iif(standing_passage IS NULL, NULL, json_object('document', json_extract(standing_passage, '$.document'))) WHERE sight_document = ${document} AND (${until} IS NULL OR made_at <= ${until})`,
  );
  runIn(
    tx,
    sql`UPDATE ${FUND_TYPE} SET basis = json_object('passage', json_object('document', ${document})) WHERE json_extract(basis, '$.passage.document') = ${document} AND (${until} IS NULL OR made_at <= ${until})`,
  );
}

export function registerMoneyExpunged(money: Money, scheduler: SchedulerHold): ReturnType<typeof registerConsumer> {
  return registerConsumer(scheduler, moneyExpunged(MoneyState.of(money)));
}

/** The consumer `money-expunged`. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
const moneyExpunged = (state: MoneyState): ConsumerSpec =>
  whenExpunged({
    store: state.store,
    record: state.record,
    clock: { now: () => state.nowMs() },
    producedBy: PRODUCED_BY,
    name: "money-expunged",
    phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
    files: true,
    tables: EXPUNGED,
    held: (tx, ctx, went) => heldOf(state, tx, ctx, went),
    marks: (tx, _ctx, went) => {
      for (const one of went) tell(state, tx, one);
    },
    remove: (tx, _ctx, went) => takeWords(state, tx, went),
    under: [],
    stays: () => [],
  });

/** Removes the words of what a run proposed, once something it had read is expunged: of one open, all of it where they are
 *  the proposal; of one decided, what a member didn't make their own, and why it was set aside. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const forgetMoneyWords = (state: MoneyState): WordsForgetter =>
  forgetsWords({
    store: state.store,
    producedBy: PRODUCED_BY,
    forget: (tx, { by, from }, rows) => {
      for (const row of runIn(
        tx,
        sql`SELECT * FROM ${PROPOSAL} WHERE machine = 1 AND proposer = ${by} AND made_at >= ${from}`,
      )) {
        const [key, held] = [{ id: text(row.id) }, json<MoneyProposal>(row.proposal)];
        const taken = row.uptake === null ? null : json<Uptake<MoneyProposal>>(row.uptake);
        const left = withoutFreeWords(MONEY_FREE_WORDS, held, taken);
        if (left === null && taken === null && row.aside_by === null) rows.take(PROPOSAL, key);
        else if (left !== held || row.aside_reason !== null)
          rows.put(PROPOSAL, key, row, { proposal: canonicalJson(left ?? {}), aside_reason: null });
      }
    },
  });

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const moneyExpungedUnderHold = (
  money: Money,
  after: MoneyUnderHoldPosition | null,
  limit: number,
): { readonly expunged: readonly MoneyExpungedDespiteHold[]; readonly next: MoneyUnderHoldPosition | null } =>
  despiteHold(MoneyState.of(money).serve().store, PACKAGE_NAME, [EXPUNGED.gaveWay, PROPOSAL], after, limit);

// Once let go of, a table's facts follow the sight of its document, as facts read from its text do, so that one rule holds
// for both from then on.
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:m6svhy — A money fact follows its source's visibility
export function expungeTableFacts(
  money: Money,
  tx: Transaction,
  { table, binding }: { readonly table: TableKey; readonly binding: BindingKey },
  expunged: ExpungedDocument | null,
): void {
  const state = MoneyState.of(money);
  const own = joinTransaction(tx, state.store);
  if (expunged === null) {
    runIn(
      own,
      sql`UPDATE ${FACT} SET withdrawn_position = ${nextPosition(state, own)} WHERE sight_table = ${table} AND sight_binding = ${binding} AND withdrawn_position IS NULL AND id NOT IN (SELECT fact FROM ${WITHDRAWAL})`,
    );
    return;
  }
  const { document, ground, by, hold } = expunged;
  const until = untilOf(expunged);
  // The words of a standing that stand in the fact's own row name no passage.
  runIn(
    own,
    sql`UPDATE ${STANDING_SAID} SET standing_words = NULL WHERE standing_passage IS NULL AND fact IN (SELECT id FROM ${FACT} WHERE sight_table = ${table} AND sight_binding = ${binding} AND (${until} IS NULL OR made_at <= ${until}))`,
  );
  runIn(
    own,
    sql`UPDATE ${FACT} SET sight_document = ${document}, sight_table = NULL, sight_binding = NULL, table_document = NULL, row_key = NULL WHERE sight_table = ${table} AND sight_binding = ${binding} AND (${until} IS NULL OR made_at <= ${until})`,
  );
  tell(state, own, expunged);
  takeWords(state, own, expunged);
  // A mark that stands leaves the tombstone as it goes.
  const [marks, key] =
    expunged.went === "file"
      ? ([EXPUNGED.gaveWay, { document, until: expunged.until }] as const)
      : ([GONE, { document }] as const);
  const marked =
    expunged.went === "file"
      ? sql`INSERT INTO ${EXPUNGED.gaveWay} (document, until, again_at, ground, expunged_by) VALUES (${document}, ${expunged.until}, ${state.now()}, ${canonicalJson(ground)}, ${by}) ON CONFLICT DO NOTHING RETURNING document`
      : sql`INSERT INTO ${GONE} (document, again_at) VALUES (${document}, ${state.now()}) ON CONFLICT DO NOTHING RETURNING document`;
  if (runIn(own, marked).length > 0)
    must(expunge(own, marks, key as Row, ground, by, hold), "an expunging of a table's facts");
}
