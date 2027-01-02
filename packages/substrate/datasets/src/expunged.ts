// What datasets does once a document is expunged, or stays while its file gives way, by the consumer that
// `kernel/passages` makes (`whenExpunged`). A declaration of a table read from it stays, since calculations, draws,
// bindings and what supersedes what name one, with the table, who declared it and when; what was read of the document,
// or of the file, goes. Two documents of the same bytes, or a letter's old file and its copy, share one table's rows, so
// these go with the last declaration that has a claim on them. The table's key, a digest of its cells, goes with its
// rows, and the table's stand-in takes its place (`stand-in.ts`), by which whoever above keeps something said of the
// table names it. A frozen table of acts was read of the documents that state what its rows tell, so it goes with one of
// them once nobody could be told it whole. Of a file, all that goes was read up to when it gave way; an adoption, an
// ingest and its outcomes go by when the declaration was made that they are of.
import { canonicalJson, type Id, type JsonValue, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type DocumentWent,
  despiteHold,
  type ExpungedDocument,
  type FileWent,
  whenExpunged,
} from "@civicsmith/kernel-passages";
import { originalsGone } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { append, expunge, type Row, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import { expungeTableFacts } from "@civicsmith/substrate-money";
import { dutiesOutside, OBLIGATION_ID, obligationRests } from "@civicsmith/substrate-obligations";
import type { BindingKey, Column, ColumnRole, Datasets, DatasetsUnderHold, TableKey } from "../contract.ts";
import { declarationsOf, isRead, isReadSeen, usesOf } from "./datasets.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { keepEditionMarks } from "./editions.ts";
import { crosswalksOf, type Roles } from "./ingest.ts";
import { heldList, holdList, listOf } from "./lists.ts";
import { must } from "./outcome.ts";
import { keepRosterNotes } from "./rosters.ts";
import { emptied, saysOf } from "./said.ts";
import { json, text } from "./shapes.ts";
import { holdStandIn, standInOf } from "./stand-in.ts";
import { DatasetsState, runIn } from "./state.ts";
import { idsOfRests, UNSEEN } from "./stated.ts";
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

/** What went: a document, or a file of one that stays. */
type Went = DocumentWent | FileWent;

// ---- what was read of what went ----

/** Whether what was read of the document at that instant goes with what went: all of it with the document; with a file,
 *  what was read up to when it gave way. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const goesWith = (went: Went, at: unknown): boolean =>
  went.went === "document" || Date.parse(text(at)) <= Date.parse(went.until);

/** The declarations of a table read of what went itself: from the document's file, or from the one that gave way. */
const readFrom = (state: DatasetsState, went: Went): readonly Row[] =>
  state
    .rows(sql`SELECT * FROM ${DATA_TABLE} WHERE document = ${went.document} ORDER BY seq`)
    .filter((row) => goesWith(went, row.made_at));

/** The frozen tables of acts found to have gone with what went, or with an earlier file of the document. */
const wentUses = (state: DatasetsState, went: Went): readonly number[] => {
  const { document } = went;
  const files = originalsGone(state.record, document).filter(({ at }) => goesWith(went, at));
  const lists = [...(went.went === "document" ? [null] : []), ...files.map(({ at }) => at)];
  return lists.flatMap((until) => heldList<number>(state, listOf.went(document, until)));
};

/** Whether any of the documents, as they were read when a frozen table of acts was made, states something of it: as what
 *  a value told rests on, or as what a power that is answered to nobody any more was adopted from. A calculation or a
 *  money fact that is answered to nobody any more went with what it was read of, which only its own package knows: the
 *  table is shown to nobody again, so it goes too. One that had gone before the table was made states nothing of it; nor does
 *  one by which only whoever sees something passed over must see its day, since whoever lacks that is told the table still. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function statedIn(state: DatasetsState, ctx: CallContext, row: Row, went: readonly Id<string>[]): boolean {
  const { rests, gone } = usesOf(state, row);
  const documents = went.filter((one) => !gone.includes(one));
  if (documents.length === 0) return false;
  const toldToAll = rests.filter((statements) => !statements.some((ids) => ids.some((id) => id.startsWith(UNSEEN))));
  const ids = [...new Set(idsOfRests(toldToAll))];
  if (ids.some((id) => (documents as readonly string[]).includes(id))) return true;
  const stands = dutiesOutside(state.obligations, () => ctx)({ documents, within: [], projects: [] });
  return ids.some((id) => {
    if (!parseId(OBLIGATION_ID, id).ok) return state.isRow(id) && !id.startsWith("EVT-") && !state.sees(ctx, id);
    if (obligationRests(state.obligations, ctx, id).ok) return false;
    const now = stands(id as Id<string>);
    return now === "goes" || now === null;
  });
}

/** The declarations read of any of what went: from its file; or frozen from acts that it states something of, once a
 *  sight of everything is answered them no more. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function readOf(state: DatasetsState, ctx: CallContext, asked: readonly Went[]): readonly Row[] {
  const own = new Map(asked.flatMap((went) => readFrom(state, went)).map((row) => [Number(row.seq), row]));
  const found = asked.flatMap((went) => wentUses(state, went));
  const uses = state.rows(sql`SELECT * FROM ${DATA_TABLE} WHERE document IS NULL ORDER BY seq`).filter((row) => {
    if (found.includes(Number(row.seq))) return true;
    const documents = asked.filter((went) => goesWith(went, row.made_at)).map(({ document }) => document);
    return documents.length > 0 && !isReadSeen(state, ctx, row) && statedIn(state, ctx, row, documents);
  });
  return [...own.values(), ...uses];
}

const numbersOf = (rows: readonly Row[]): ReadonlySet<number> => new Set(rows.map((row) => Number(row.seq)));

/** What a declaration holds of what was read, or nothing once it was let go of. */
const isWhole = (row: Row): boolean => row.columns !== "[]";

/** Of a table's declarations those that its rows are held for, whatever is asked of: one that is as it was read; and,
 *  where `waiting` says so, one whose own removal, with its document or with the file it was read in, is still to be
 *  done. */
function standing(state: DatasetsState, ctx: CallContext, key: string, waiting: boolean) {
  const marked = waiting
    ? state.rows(
        sql`SELECT document, NULL AS until FROM ${EXPUNGED.gone} UNION ALL SELECT document, until FROM ${EXPUNGED.gaveWay}`,
      )
    : [];
  const waits = ({ document, made_at: at }: Row): boolean =>
    marked.some(
      (mark) =>
        mark.document === document && (mark.until === null || Date.parse(text(at)) <= Date.parse(text(mark.until))),
    );
  return declarationsOf(state, key).filter((row) => isReadSeen(state, ctx, row) || waits(row));
}

/** Of what went, what datasets holds anything of: what was read there in a declaration, or what a hold on the whole store
 *  kept when that had gone. Which frozen tables of acts go with each is kept as it is first found. */
function heldOf(state: DatasetsState, tx: Transaction, ctx: CallContext, asked: readonly Went[]): readonly Went[] {
  return asked.filter((went) => {
    const read = readOf(state, ctx, [went]);
    const uses = read.filter((row) => row.document === null).map((row) => Number(row.seq));
    const list = listOf.went(went.document, went.went === "file" ? went.until : null);
    if (heldList(state, list).length === 0) holdList(tx, list, uses);
    return read.some(isWhole) || isLeft(state, ctx, went);
  });
}

/** A binding of a table's columns to money, as money's facts written by it name it. */
type Bound = { readonly table: TableKey; readonly binding: BindingKey };

/** The bindings by which facts were written that nobody is shown any more once that went: no adoption over a declaration
 *  that stands is left, or a crosswalk that a party is read through stands no more. */
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
function loosed(state: DatasetsState, ctx: CallContext, asked: readonly Went[], waiting: boolean): readonly Bound[] {
  const read = readOf(state, ctx, asked);
  const own = numbersOf(read);
  const keys = new Set(read.map((row) => text(row.key)));
  if (keys.size === 0) return [];
  const left = (key: string) => standing(state, ctx, key, waiting).filter(({ seq }) => !own.has(Number(seq)));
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

/** The bindings by which facts were written from what a file said, though the same columns are adopted again over the copy
 *  and over nothing else: what was written from the file goes all the same, and what is written from the copy stays. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
function readAgain(state: DatasetsState, ctx: CallContext, went: Went): readonly Bound[] {
  if (went.went !== "file") return [];
  const wrote = sql`SELECT DISTINCT d.key, i.binding, i.adopted FROM ${INGEST} i JOIN ${DATA_TABLE} d ON d.seq = i.adopted WHERE i.total > 0 AND d.document = ${went.document}`;
  const own = numbersOf(readFrom(state, went));
  return state.rows(wrote).flatMap(({ key, binding, adopted }) => {
    if (!own.has(Number(adopted))) return [];
    const over = state
      .rows(sql`SELECT declaration FROM ${MONEY_BINDING} WHERE key = ${text(binding)}`)
      .map((row) => Number(row.declaration));
    const left = standing(state, ctx, text(key), true).filter(
      ({ seq }) => !own.has(Number(seq)) && over.includes(Number(seq)),
    );
    const isOfCopy = left.length > 0 && left.every(({ document }) => document === went.document);
    return isOfCopy ? [{ table: text(key) as TableKey, binding: text(binding) as BindingKey }] : [];
  });
}

// ---- what goes by the hold's answer for the whole store ----

const took = (tx: Transaction, table: TableDeclaration, key: Row, { ground, by, hold }: ExpungedDocument): void => {
  must(expunge(tx, table, key, ground, by, hold), `an expunging of rows of ${table.name}`);
};

/** The roles of a roster by which its rows' matches are held. */
const MATCHED: readonly ColumnRole[] = ["roster_organisation", "roster_person"];

/** What of what went lies in rows that belong to no document, or to more than one: the tables whose rows go, what was
 *  said of a table's data, and each declaration whose rows were matched there or by a crosswalk of it, with the roles so
 *  matched. */
function apartOf(state: DatasetsState, ctx: CallContext, went: Went) {
  const own = readOf(state, ctx, [went]);
  const seqs = numbersOf(own);
  const lost = [...new Set(own.map((row) => text(row.key)))].filter((key) =>
    standing(state, ctx, key, true).every((row) => seqs.has(Number(row.seq))),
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
  const said = saysOf(state, { document: went.document, declarations: [...seqs] }).filter(
    (row) => seqs.has(Number(row.declaration)) || goesWith(went, row.made_at),
  );
  return { own: [...seqs], lost, said, matched };
}

/** Whether any of that is held still. */
function isLeft(state: DatasetsState, ctx: CallContext, went: Went): boolean {
  const { own, lost, said, matched } = apartOf(state, ctx, went);
  const asked = state.rows(
    sql`SELECT 1 AS held FROM ${INGEST} i JOIN ${HELD_LIST} l ON l.list = ${listOf.asked("")} || i.key WHERE i.adopted IN (SELECT value FROM json_each(${canonicalJson(own)})) OR i.declaration IN (SELECT value FROM json_each(${canonicalJson(own)})) LIMIT 1`,
  );
  const isHeld = (key: string): boolean => isRead(state, key) || standInOf(state, key) !== key;
  return said.length > 0 || matched.length > 0 || asked.length > 0 || lost.some(isHeld);
}

/** Takes the rows of the tables lost, each by the declaration that wrote it, never by the table's key, which the tombstone
 *  would keep. Those held before that number was kept go all together, and any that is of another table is written anew
 *  with the number of its first declaration. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function takeRows(tx: Transaction, lost: readonly string[], gone: ExpungedDocument): void {
  const keys = canonicalJson(lost);
  const of = sql`SELECT DISTINCT declaration FROM ${TABLE_ROW} WHERE data_table IN (SELECT value FROM json_each(${keys}))`;
  const by = runIn(tx, of).map(({ declaration = null }) => declaration);
  if (by.includes(null)) {
    const others = runIn(
      tx,
      sql`SELECT r.*, (SELECT min(d.seq) FROM ${DATA_TABLE} d WHERE d.key = r.data_table) AS first FROM ${TABLE_ROW} r WHERE r.declaration IS NULL AND r.data_table NOT IN (SELECT value FROM json_each(${keys})) ORDER BY r.write_order`,
    );
    took(tx, TABLE_ROW, { declaration: null }, gone);
    for (const { write_order: _, first = null, ...row } of others)
      must(append(tx, TABLE_ROW, { ...row, declaration: first } as Row), "a table's row with its declaration");
  }
  for (const declaration of by) if (declaration !== null) took(tx, TABLE_ROW, { declaration }, gone);
}

/** Puts each table's stand-in in the place of its key wherever the key is held: in its declarations, in the columns of
 *  the tables read through it as a crosswalk, and in the adoptions over it. The draws from it have it already. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function takeKeys(state: DatasetsState, tx: Transaction, lost: readonly string[], gone: ExpungedDocument): void {
  for (const key of lost) {
    const standIn = holdStandIn(state, tx, key);
    if (standIn === key) continue;
    const adopted = runIn(tx, sql`SELECT * FROM ${MONEY_BINDING} WHERE data_table = ${key} ORDER BY write_order`);
    for (const declaration of new Set(adopted.map((row) => Number(row.declaration))))
      took(tx, MONEY_BINDING, { declaration }, gone);
    for (const { write_order: _, ...row } of adopted)
      must(append(tx, MONEY_BINDING, { ...row, data_table: standIn } as Row), "an adoption by its table's stand-in");
    runIn(
      tx,
      sql`UPDATE ${DATA_TABLE} SET columns = replace(columns, ${key}, ${standIn}) WHERE instr(columns, ${key}) > 0`,
    );
    runIn(
      tx,
      sql`UPDATE ${DATA_TABLE} SET frozen = replace(frozen, ${key}, ${standIn}) WHERE instr(frozen, ${key}) > 0`,
    );
    runIn(tx, sql`UPDATE ${DATA_TABLE} SET key = ${standIn} WHERE key = ${key}`);
  }
}

/** Takes a list whole, where it is held. */
function tookList(tx: Transaction, list: string, gone: ExpungedDocument): void {
  if (runIn(tx, sql`SELECT 1 AS held FROM ${HELD_LIST} WHERE list = ${list} LIMIT 1`).length > 0)
    took(tx, HELD_LIST, { list }, gone);
}

/** Takes what tells where in a table's sheet something stood, and how much there was: the numbers of the rows that money
 *  facts were asked from and that a draw drew, and what a draw was drawn from, but for the table's stand-in. */
function takePlaces(
  state: DatasetsState,
  tx: Transaction,
  { own, lost }: Pick<ReturnType<typeof apartOf>, "own" | "lost">,
  gone: ExpungedDocument,
): void {
  const asks = runIn(
    tx,
    sql`UPDATE ${INGEST} SET done = 1 WHERE adopted IN (SELECT value FROM json_each(${canonicalJson(own)})) OR declaration IN (SELECT value FROM json_each(${canonicalJson(own)})) RETURNING key`,
  );
  for (const { key } of asks) tookList(tx, listOf.asked(text(key)), gone);
  for (const declaration of own) tookList(tx, listOf.places(declaration), gone);
  const draws = runIn(
    tx,
    sql`SELECT * FROM ${DRAW} WHERE frame_hash <> '' AND frame IN (SELECT value FROM json_each(${canonicalJson(lost)})) ORDER BY write_order`,
  );
  for (const { write_order: _, ...row } of draws) {
    tookList(tx, listOf.drawn(text(row.key)), gone);
    took(tx, DRAW, { key: row.key ?? null }, gone);
    must(
      append(tx, DRAW, {
        ...row,
        frame: holdStandIn(state, tx, text(row.frame)),
        frame_hash: "",
        frame_size: 0,
      } as Row),
      "a draw without what it drew",
    );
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

/** Lets go of the money facts written by a binding that nobody is shown any more, and of those written from a file whose
 *  copy has the same (`readAgain`), by either hold's answer: one asked of the whole store covers the document too. */
function takeFacts(state: DatasetsState, tx: Transaction, ctx: CallContext, gone: ExpungedDocument): void {
  for (const { table, binding } of loosed(state, ctx, [gone], true)) {
    expungeTableFacts(state.money, tx, { table, binding }, gone);
    runIn(tx, sql`UPDATE ${INGEST} SET done = 1, next = 0, total = 0 WHERE binding = ${binding}`);
  }
  for (const bound of readAgain(state, ctx, gone)) expungeTableFacts(state.money, tx, bound, gone);
}

/** Removes that. A table's rows go in one statement, as they were written in one turn. What was said keeps who said it,
 *  when and a reason of their own, and is written anew under its own key. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function takeApart(state: DatasetsState, tx: Transaction, ctx: CallContext, gone: ExpungedDocument): void {
  const { own, lost, said, matched } = apartOf(state, ctx, gone);
  keepRosterNotes(
    state,
    tx,
    matched.map(({ declaration }) => declaration),
  );
  // Money knows a table's facts by the key, so they go before it does.
  takeFacts(state, tx, ctx, gone);
  takeRows(tx, lost, gone);
  takePlaces(state, tx, { own, lost }, gone);
  takeUndocumented(tx, own, gone);
  takeKeys(state, tx, lost, gone);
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

/** Lets go of the money facts, stops what was still to be written, and takes what was read of what went out of its
 *  declarations and out of the adoptions made over them, whose roles name its columns. */
// canon:2fvj3r — Expunging
function takeWords(state: DatasetsState, tx: Transaction, ctx: CallContext, gone: ExpungedDocument): void {
  const { document } = gone;
  takeFacts(state, tx, ctx, gone);
  const declarations = readOf(state, ctx, [gone]).map((row) => Number(row.seq));
  const own = canonicalJson(declarations as JsonValue);
  runIn(
    tx,
    sql`UPDATE ${INGEST} SET done = 1 WHERE adopted IN (SELECT value FROM json_each(${own})) OR declaration IN (SELECT value FROM json_each(${own}))`,
  );
  const adopted = runIn(
    tx,
    sql`SELECT * FROM ${MONEY_BINDING} WHERE document = ${document} AND roles <> '{}' AND declaration IN (SELECT value FROM json_each(${own})) ORDER BY write_order`,
  );
  for (const declaration of new Set(adopted.map((row) => Number(row.declaration))))
    took(tx, MONEY_BINDING, { document, declaration }, gone);
  for (const { write_order: _, ...row } of adopted)
    must(append(tx, MONEY_BINDING, { ...row, roles: "{}" } as Row), "an adoption without its roles");
  keepEditionMarks(state, tx, declarations);
  keepRosterNotes(state, tx, declarations);
  runIn(
    tx,
    sql`UPDATE ${DATA_TABLE} SET capture = '', extent = '{"whole":"file"}', columns = '[]', header = '[]', rows = 0, bytes = 0, undetermined_count = 0, undetermined = '[]', left_out = NULL, frozen = NULL, vintage_key = NULL, vintage = NULL WHERE seq IN (SELECT value FROM json_each(${own}))`,
  );
}

/** The outcomes of what was written from a declaration of the document that wasn't read in the file that went. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const outcomesLeft = (state: DatasetsState, tx: Transaction, went: FileWent): readonly Row[] =>
  runIn(
    tx,
    sql`SELECT * FROM ${INGEST_OUTCOME} WHERE document = ${went.document} AND ingest NOT IN (SELECT key FROM ${INGEST} WHERE declaration IN (SELECT value FROM json_each(${canonicalJson(readFrom(state, went).map((row) => Number(row.seq)))}))) ORDER BY write_order`,
  );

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
    files: true,
    tables: EXPUNGED,
    held: (tx, ctx, went) => heldOf(state, tx, ctx, went),
    // canon:tnxf4b — The removal of cited material is never silent
    marks: (tx, ctx, went) => {
      for (const bound of loosed(state, ctx, went, false)) expungeTableFacts(state.money, tx, bound, null);
    },
    remove: (tx, ctx, gone) => takeWords(state, tx, ctx, gone),
    under: [INGEST_OUTCOME],
    stays: (tx, _table, went) => outcomesLeft(state, tx, went),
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
    [TABLE_ROW, TABLE_SAID, ROSTER_MATCH, HELD_LIST, DRAW, EXPUNGED.gaveWay],
    after,
    limit,
  );
