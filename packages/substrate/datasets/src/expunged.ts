// What datasets does once a document is expunged, by the consumer that `kernel/passages` makes (`whenExpunged`). A
// declaration of a table read from it stays, since calculations, draws, bindings and what supersedes what name one, with
// the table's key, who declared it and when; what was read of the document goes. Two documents of the same bytes share
// one table's rows, so these go with the last of them. A frozen table of uses was read of the documents that state what
// its rows tell, so it goes with one of them once nobody could be told it whole.
import { canonicalJson, type Id, type JsonValue, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { despiteHold, type ExpungedDocument, whenExpunged } from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { append, expunge, type Row, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import { expungeTableFacts } from "@civicsmith/substrate-money";
import { dutiesOutside, OBLIGATION_ID, obligationRests } from "@civicsmith/substrate-obligations";
import type { BindingKey, Column, ColumnRole, Datasets, DatasetsUnderHold, TableKey } from "../contract.ts";
import { declarationsOf, isReadSeen, usesOf } from "./datasets.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { crosswalksOf, type Roles } from "./ingest.ts";
import { heldList, holdList, listOf } from "./lists.ts";
import { must } from "./outcome.ts";
import { emptied, saysOf } from "./said.ts";
import { json, text } from "./shapes.ts";
import { DatasetsState, runIn } from "./state.ts";
import {
  DATA_TABLE,
  DRAW,
  EXPUNGED,
  HELD_LIST,
  INGEST,
  INGEST_OUTCOME,
  MONEY_BINDING,
  ROSTER_MATCH,
  TABLE_ROW,
  TABLE_SAID,
} from "./tables.ts";

/** Before that of obligations, calendar, money, organisations, time and entities, beneath, and after that of analysis,
 *  which rests on what is counted here. */
const PHASE = 28;

// ---- what was read of a document ----

/** Whether any of the documents states something of a frozen table of uses: as what a value told rests on, or as what a
 *  power that is answered to nobody any more was adopted from. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function statedIn(state: DatasetsState, ctx: CallContext, row: Row, documents: readonly Id<string>[]): boolean {
  const ids = [...new Set(usesOf(state, row).rests.flat(2))];
  if (ids.some((id) => (documents as readonly string[]).includes(id))) return true;
  const stands = dutiesOutside(state.obligations, () => ctx)({ documents, within: [], projects: [] });
  return ids.some((id) => {
    if (!parseId(OBLIGATION_ID, id).ok || obligationRests(state.obligations, ctx, id).ok) return false;
    const now = stands(id as Id<string>);
    return now === "goes" || now === null;
  });
}

/** The declarations read of any of the documents: from its file; or frozen from uses that it states something of, once a
 *  sight of everything is answered them no more. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function readOf(state: DatasetsState, ctx: CallContext, documents: readonly Id<string>[]): readonly Row[] {
  const asked = canonicalJson(documents);
  const own = state.rows(sql`SELECT * FROM ${DATA_TABLE} WHERE document IN (SELECT value FROM json_each(${asked}))`);
  const went = documents.flatMap((document) => heldList<number>(state, listOf.went(document)));
  const uses = state
    .rows(sql`SELECT * FROM ${DATA_TABLE} WHERE document IS NULL ORDER BY seq`)
    .filter(
      (row) => went.includes(Number(row.seq)) || (!isReadSeen(state, ctx, row) && statedIn(state, ctx, row, documents)),
    );
  return [...own, ...uses];
}

/** What a declaration holds of what was read, or nothing once it was let go of. */
const isWhole = (row: Row): boolean => row.columns !== "[]";

/** Of a table's declarations those that its rows are held for, whichever document is asked of: one whose document the
 *  record holds; and, where `waiting` says so, one whose own removal is still to be done. */
function standing(state: DatasetsState, ctx: CallContext, key: string, waiting: boolean) {
  const marked = new Set(
    waiting ? state.rows(sql`SELECT document FROM ${EXPUNGED.gone}`).map((row) => text(row.document)) : [],
  );
  return declarationsOf(state, key).filter(
    (row) => isReadSeen(state, ctx, row) || (row.document !== null && marked.has(text(row.document))),
  );
}

/** Of the documents named, those that datasets holds anything of. Which frozen tables of uses go with each is kept as it
 *  is first found. */
function heldOf(
  state: DatasetsState,
  tx: Transaction,
  ctx: CallContext,
  documents: readonly Id<string>[],
): readonly Id<string>[] {
  return documents.filter((document) => {
    const read = readOf(state, ctx, [document]);
    const uses = read.filter((row) => row.document === null).map((row) => Number(row.seq));
    if (heldList(state, listOf.went(document)).length === 0) holdList(tx, listOf.went(document), uses);
    return read.some(isWhole) || saysOf(state, { document }).length > 0;
  });
}

/** A binding of a table's columns to money, as money's facts written by it name it. */
type Bound = { readonly table: TableKey; readonly binding: BindingKey };

/** The bindings by which facts were written that nobody is shown any more once the documents are gone: no adoption over a
 *  declaration that stands is left, or a crosswalk that a party is read through stands no more. */
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
function loosed(
  state: DatasetsState,
  ctx: CallContext,
  gone: readonly Id<string>[],
  waiting: boolean,
): readonly Bound[] {
  const keys = new Set(readOf(state, ctx, gone).map((row) => text(row.key)));
  if (keys.size === 0) return [];
  const left = (key: string) =>
    standing(state, ctx, key, waiting).filter(
      ({ document }) => document === null || !(gone as readonly string[]).includes(text(document)),
    );
  const lost = new Set([...keys].filter((key) => left(key).length === 0));
  // A fact is written by an ingest alone, so these name every binding that wrote one.
  return state
    .rows(
      sql`SELECT DISTINCT d.key, i.binding FROM ${INGEST} i JOIN ${DATA_TABLE} d ON d.seq = i.adopted WHERE i.total > 0`,
    )
    .filter(({ key, binding }) => {
      const adopted = state.rows(sql`SELECT declaration, roles FROM ${MONEY_BINDING} WHERE key = ${text(binding)}`);
      const by = left(text(key)).flatMap((row) => {
        const one = adopted.find(({ declaration }) => declaration === row.seq);
        return one === undefined ? [] : [crosswalksOf(json<Roles>(one.roles), json<readonly Column[]>(row.columns))];
      });
      return keys.has(text(key)) && by.length === 0 ? true : by.some((through) => through.some((one) => lost.has(one)));
    })
    .map(({ key, binding }) => ({ table: text(key) as TableKey, binding: text(binding) as BindingKey }));
}

// ---- what goes by the hold's answer for the whole store ----

const took = (tx: Transaction, table: TableDeclaration, key: Row, { ground, by, hold }: ExpungedDocument): void => {
  must(expunge(tx, table, key, ground, by, hold), `an expunging of rows of ${table.name}`);
};

/** The roles of a roster by which its rows' matches are held. */
const MATCHED: readonly ColumnRole[] = ["roster_organisation", "roster_person"];

/** What of a document lies in rows that belong to no document, or to more than one: the tables whose rows go, what was
 *  said of a table's data, and each declaration whose rows were matched there or by a crosswalk of it, with the roles so
 *  matched. */
function apartOf(state: DatasetsState, ctx: CallContext, document: Id<string>) {
  const own = readOf(state, ctx, [document]);
  const lost = [...new Set(own.map((row) => text(row.key)))].filter((key) =>
    standing(state, ctx, key, true).every((row) => row.document !== null && text(row.document) === document),
  );
  const through = state
    .rows(
      sql`SELECT DISTINCT d.seq, d.columns FROM ${DATA_TABLE} d JOIN json_tree(d.columns) t WHERE t.key = 'crosswalk' AND t.atom IN (SELECT value FROM json_each(${canonicalJson(lost)}))`,
    )
    .map((row) => ({
      declaration: Number(row.seq),
      roles: json<readonly Column[]>(row.columns).flatMap(({ role, resolves }) =>
        role !== null && resolves !== null && "crosswalk" in resolves && lost.includes(resolves.crosswalk)
          ? [role]
          : [],
      ),
    }));
  const matched = [...own.map((row) => ({ declaration: Number(row.seq), roles: MATCHED })), ...through].filter(
    ({ declaration, roles }) =>
      roles.some(
        (role) =>
          state.rows(
            sql`SELECT 1 AS held FROM ${ROSTER_MATCH} WHERE declaration = ${declaration} AND json_type(resolved, ${`$.${role}`}) IS NOT NULL LIMIT 1`,
          ).length > 0,
      ),
  );
  const said = saysOf(state, { document, declarations: own.map((row) => Number(row.seq)) });
  return { own: own.map((row) => Number(row.seq)), lost, said, matched };
}

/** The rows of a table by what they are expunged by: the declaration that wrote them, or, held before that was kept, the
 *  table. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
const rowsBy = (tx: Transaction, key: string): readonly Row[] =>
  runIn(tx, sql`SELECT DISTINCT declaration FROM ${TABLE_ROW} WHERE data_table = ${key}`).map(({ declaration }) =>
    declaration == null ? { data_table: key } : { declaration },
  );

/** Takes a list whole, where it is held. */
function tookList(tx: Transaction, list: string, gone: ExpungedDocument): void {
  if (runIn(tx, sql`SELECT 1 AS held FROM ${HELD_LIST} WHERE list = ${list} LIMIT 1`).length > 0)
    took(tx, HELD_LIST, { list }, gone);
}

/** Takes what tells where in a table's sheet something stood, and how much there was: the numbers of the rows that money
 *  facts were asked from and that a draw drew, and what a draw was drawn from. */
function takePlaces(
  tx: Transaction,
  { own, lost }: Pick<ReturnType<typeof apartOf>, "own" | "lost">,
  gone: ExpungedDocument,
): void {
  const asks = runIn(
    tx,
    sql`UPDATE ${INGEST} SET done = 1 WHERE adopted IN (SELECT value FROM json_each(${canonicalJson(own)})) OR declaration IN (SELECT value FROM json_each(${canonicalJson(own)})) RETURNING key`,
  );
  for (const { key } of asks) tookList(tx, listOf.asked(text(key)), gone);
  const draws = runIn(
    tx,
    sql`SELECT * FROM ${DRAW} WHERE frame_hash <> '' AND frame IN (SELECT value FROM json_each(${canonicalJson(lost)})) ORDER BY write_order`,
  );
  for (const { write_order: _, ...row } of draws) {
    tookList(tx, listOf.drawn(text(row.key)), gone);
    took(tx, DRAW, { key: row.key ?? null }, gone);
    must(append(tx, DRAW, { ...row, frame_hash: "", frame_size: 0 } as Row), "a draw without what it drew");
  }
}

/** Takes the adoptions over the declarations named, and the outcomes of what was written from them, that were held before
 *  each kept its document. */
function takeUndocumented(tx: Transaction, own: readonly number[], gone: ExpungedDocument): void {
  const seqs = canonicalJson(own);
  const adopted = runIn(
    tx,
    sql`SELECT * FROM ${MONEY_BINDING} WHERE document IS NULL AND roles <> '{}' AND declaration IN (SELECT value FROM json_each(${seqs})) ORDER BY write_order`,
  );
  for (const declaration of new Set(adopted.map((row) => Number(row.declaration))))
    took(tx, MONEY_BINDING, { declaration }, gone);
  for (const { write_order: _, ...row } of adopted)
    must(append(tx, MONEY_BINDING, { ...row, roles: "{}" } as Row), "an adoption without its roles");
  const outcomes = runIn(
    tx,
    sql`SELECT DISTINCT ingest FROM ${INGEST_OUTCOME} WHERE document IS NULL AND ingest IN (SELECT key FROM ${INGEST} WHERE declaration IN (SELECT value FROM json_each(${seqs})))`,
  );
  for (const { ingest = null } of outcomes) took(tx, INGEST_OUTCOME, { ingest }, gone);
}

/** Removes that. A table's rows go in one statement, as they were written in one turn. What was said keeps who said it,
 *  when and a reason of their own, and is written anew under its own key. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function takeApart(state: DatasetsState, tx: Transaction, ctx: CallContext, gone: ExpungedDocument): void {
  const { own, lost, said, matched } = apartOf(state, ctx, gone.document);
  for (const by of lost.flatMap((key) => rowsBy(tx, key))) took(tx, TABLE_ROW, by, gone);
  takePlaces(tx, { own, lost }, gone);
  takeUndocumented(tx, own, gone);
  for (const { write_order: _, ...row } of said) {
    took(tx, TABLE_SAID, { declaration: row.declaration ?? null, seq: row.seq ?? null }, gone);
    must(append(tx, TABLE_SAID, { ...row, said: JSON.stringify(emptied(row)) } as Row), "what was said of a table");
  }
  for (const { declaration, roles } of matched) {
    const held = runIn(
      tx,
      sql`SELECT seq, resolved FROM ${ROSTER_MATCH} WHERE declaration = ${declaration} ORDER BY seq`,
    );
    took(tx, ROSTER_MATCH, { declaration }, gone);
    for (const { seq, resolved } of held) {
      const left = Object.entries(json<Record<string, string>>(resolved)).filter(
        ([role]) => !roles.includes(role as ColumnRole),
      );
      if (left.length > 0)
        must(
          append(tx, ROSTER_MATCH, {
            ...{ declaration, seq: Number(seq) },
            resolved: JSON.stringify(Object.fromEntries(left)),
          }),
          "a roster's match without what a crosswalk said",
        );
    }
  }
}

// ---- what goes by the hold's answer for the document ----

/** Lets go of the money facts, stops what was still to be written, and takes what was read of the document out of its
 *  declarations and out of the adoptions made over them, whose roles name its columns. */
// canon:2fvj3r — Expunging
function takeWords(state: DatasetsState, tx: Transaction, ctx: CallContext, gone: ExpungedDocument): void {
  const { document } = gone;
  for (const { table, binding } of loosed(state, ctx, [document], true)) {
    expungeTableFacts(state.money, tx, { table, binding }, gone);
    runIn(tx, sql`UPDATE ${INGEST} SET done = 1, next = 0, total = 0 WHERE binding = ${binding}`);
  }
  const own = canonicalJson(readOf(state, ctx, [document]).map((row) => Number(row.seq)) as JsonValue);
  runIn(
    tx,
    sql`UPDATE ${INGEST} SET done = 1 WHERE adopted IN (SELECT value FROM json_each(${own})) OR declaration IN (SELECT value FROM json_each(${own}))`,
  );
  const adopted = runIn(tx, sql`SELECT * FROM ${MONEY_BINDING} WHERE document = ${document} AND roles <> '{}'`);
  if (adopted.length > 0) took(tx, MONEY_BINDING, { document }, gone);
  for (const { write_order: _, ...row } of adopted)
    must(append(tx, MONEY_BINDING, { ...row, roles: "{}" } as Row), "an adoption without its roles");
  runIn(
    tx,
    sql`UPDATE ${DATA_TABLE} SET capture = '', extent = '{"whole":"file"}', columns = '[]', header = '[]', rows = 0, bytes = 0, undetermined_count = 0, undetermined = '[]', left_out = NULL, vintage_key = NULL, vintage = NULL WHERE seq IN (SELECT value FROM json_each(${own}))`,
  );
}

/** The consumer `datasets-expunged`. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const datasetsExpunged = (state: DatasetsState): ConsumerSpec =>
  whenExpunged({
    store: state.store,
    record: state.record,
    clock: { now: () => Date.parse(state.now()) },
    producedBy: PRODUCED_BY,
    name: "datasets-expunged",
    phase: must(parsePhase(PHASE), "the phase of what follows an expunging"),
    tables: EXPUNGED,
    held: (tx, ctx, documents) => heldOf(state, tx, ctx, documents),
    // canon:tnxf4b — The removal of cited material is never silent
    marks: (tx, ctx, documents) => {
      for (const bound of loosed(state, ctx, documents, false)) expungeTableFacts(state.money, tx, bound, null);
    },
    remove: (tx, ctx, gone) => takeWords(state, tx, ctx, gone),
    under: [INGEST_OUTCOME],
    // A table's rows, what was said of its data and whom its rows name rest on more than one document, or belong to none.
    elsewhere: () => [{ over: { form: "whole" }, remove: (tx, ctx, gone) => takeApart(state, tx, ctx, gone) }],
  });

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const datasetsExpungedUnderHold = (
  datasets: Datasets,
  after: DatasetsUnderHold | null,
  limit: number,
): ReturnType<typeof despiteHold<DatasetsUnderHold>> =>
  despiteHold(
    DatasetsState.of(datasets).serve().store,
    PACKAGE_NAME,
    [TABLE_ROW, TABLE_SAID, ROSTER_MATCH, HELD_LIST, DRAW],
    after,
    limit,
  );
