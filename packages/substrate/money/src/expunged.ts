// What money does once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`). A fact read
// from it stays, since sets, acts and packages above name facts by id and only some can be asked; it keeps who recorded
// it, when and as what kind, and that document's id, by which nobody sees it. What else cites the document keeps the act
// without the passage. A fact written from a table follows a document that only `substrate/datasets` knows, which calls
// for it here.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import { type ExpungedDocument, whenExpunged } from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase, registerConsumer, type SchedulerHold } from "@civicsmith/kernel-scheduler";
import { expunge, joinTransaction, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { BindingKey, Money, TableKey } from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { nextPosition } from "./feed.ts";
import { must } from "./outcome.ts";
import { text } from "./shapes.ts";
import { MoneyState, runIn } from "./state.ts";
import { EXPUNGED, FACT, FUND_TYPE, GONE, PROPOSAL, STANDING_SAID, WITHDRAWAL } from "./tables.ts";

/** Before that of time and entities, beneath, and after that of every package that rests on money. */
const PHASE = 33;

/** What stands in place of a fact's period and of each party: a period that states none, and a party not stated. */
const NO_PERIOD = canonicalJson({ period: null, fiscal: null });
const NO_PARTY = canonicalJson({ stated: false });

/** Of the documents named, those that money holds anything of. */
function heldOf(tx: Transaction, documents: readonly Id<string>[]): readonly Id<string>[] {
  return runIn(
    tx,
    sql`SELECT d.value AS document FROM json_each(${canonicalJson(documents)}) d WHERE EXISTS (SELECT 1 FROM ${FACT} f WHERE f.sight_document = d.value AND f.figure <> 'null') OR d.value IN (SELECT json_extract(standing_passage, '$.document') FROM ${FACT} WHERE json_type(standing_passage, '$.extent') IS NOT NULL) OR d.value IN (SELECT json_extract(standing_passage, '$.document') FROM ${STANDING_SAID} WHERE json_type(standing_passage, '$.extent') IS NOT NULL) OR d.value IN (SELECT json_extract(basis, '$.passage.document') FROM ${FUND_TYPE} WHERE json_type(basis, '$.passage.extent') IS NOT NULL) OR d.value IN (SELECT t.atom FROM ${PROPOSAL} p JOIN json_tree(json_array(json(p.proposal), json(p.uptake))) t WHERE t.key = 'document')`,
  ).map((row) => text(row.document) as Id<string>);
}

/** Moves the mark of what a pattern over facts may turn on, once for each fact that goes with the documents. */
// canon:tnxf4b — The removal of cited material is never silent
function tell(state: MoneyState, tx: Transaction, documents: readonly Id<string>[]): void {
  runIn(
    tx,
    sql`UPDATE ${FACT} SET withdrawn_position = ${nextPosition(state, tx)} WHERE sight_document IN (SELECT value FROM json_each(${canonicalJson(documents)})) AND figure <> 'null' AND withdrawn_position IS NULL AND id NOT IN (SELECT fact FROM ${WITHDRAWAL})`,
  );
}

/** Takes the document's words, and where they stood, out of every row. An act keeps who did it, when and the member's own
 *  reason. Of a proposal, what was proposed and what a member took up in its place each go where that cites the document,
 *  or a fact read from it: one not decided goes whole, and one decided keeps who decided it, when, and as what. */
// canon:2fvj3r — Expunging
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:44bnqh — A fund's type is held by the money dimension, set by a member's act
function takeWords(tx: Transaction, document: string): void {
  for (const table of [FACT, STANDING_SAID])
    runIn(
      tx,
      sql`UPDATE ${table} SET standing_words = NULL, standing_passage = json_object('document', ${document}) WHERE json_extract(standing_passage, '$.document') = ${document}`,
    );
  const citing = runIn(
    tx,
    sql`SELECT DISTINCT p.id, t.fullkey LIKE '$[0]%' AS proposed FROM ${PROPOSAL} p JOIN json_tree(json_array(json(p.proposal), json(p.uptake))) t WHERE (t.key = 'document' AND t.atom = ${document}) OR (t.key = 'fact' AND t.atom IN (SELECT id FROM ${FACT} WHERE sight_document = ${document}))`,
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
  runIn(
    tx,
    sql`UPDATE ${FACT} SET figure = 'null', currency = '', period = ${NO_PERIOD}, period_start = NULL, period_end = NULL, fiscal_label = NULL, fiscal_body = NULL, payer = ${NO_PARTY}, payee = ${NO_PARTY}, payer_entity = NULL, payer_fund = NULL, payer_account = NULL, payee_entity = NULL, payee_fund = NULL, payee_account = NULL, payer_matched = 0, payee_matched = 0, buys = NULL, source = iif(source_fact IS NULL, json_object('passage', json_object('document', ${document})), source), standing_words = NULL, standing_passage = iif(standing_passage IS NULL, NULL, json_object('document', json_extract(standing_passage, '$.document'))) WHERE sight_document = ${document}`,
  );
  runIn(
    tx,
    sql`UPDATE ${FUND_TYPE} SET basis = json_object('passage', json_object('document', ${document})) WHERE json_extract(basis, '$.passage.document') = ${document}`,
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
    files: false,
    tables: EXPUNGED,
    held: (tx, _ctx, documents) => heldOf(tx, documents),
    marks: (tx, _ctx, documents) => tell(state, tx, documents),
    remove: (tx, _ctx, { document }) => takeWords(tx, document),
    under: [],
  });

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
  // The words of a standing that stand in the fact's own row name no passage.
  runIn(
    own,
    sql`UPDATE ${STANDING_SAID} SET standing_words = NULL WHERE standing_passage IS NULL AND fact IN (SELECT id FROM ${FACT} WHERE sight_table = ${table} AND sight_binding = ${binding})`,
  );
  runIn(
    own,
    sql`UPDATE ${FACT} SET sight_document = ${document}, sight_table = NULL, sight_binding = NULL, row_key = NULL WHERE sight_table = ${table} AND sight_binding = ${binding}`,
  );
  tell(state, own, [document]);
  takeWords(own, document);
  // A mark that stands leaves the tombstone as it goes.
  const [marked] = runIn(
    own,
    sql`INSERT INTO ${GONE} (document, again_at) VALUES (${document}, ${state.now()}) ON CONFLICT DO NOTHING RETURNING document`,
  );
  if (marked !== undefined)
    must(expunge(own, GONE, { document } as Row, ground, by, hold), "an expunging of a table's facts");
}
