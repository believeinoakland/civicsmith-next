// What is offered to the package that computes: a table, a set or a draw whole; what is told of one without its rows;
// what superseded a table; and a proposal of a table taken up in one transaction with the proposal's own mark.
import {
  canonicalJson,
  type Id,
  type JsonValue,
  type Outcome,
  type Sha256Hex,
  sha256,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { DocumentId } from "@civicsmith/substrate-entities";
import type {
  CountedFacts,
  CountedRef,
  Datasets,
  DrawKey,
  DrawWhole,
  FrozenSet,
  SetKey,
  SetUnknown,
  SupersessionId,
  TableKey,
  TablePapers,
  TableTaking,
  TableUnknown,
  TableWhole,
} from "../contract.ts";
import {
  declarationsOf,
  isReadSeen,
  isSupersessionSeen,
  isTableKept,
  rowsOf,
  supersessionsIn,
  tableGrade,
  tableOf,
  tableRow,
  takeUpRun,
} from "./datasets.ts";
import { accountOf, drawRow, drawSeen, sampleOf, setRow, standingsOf, UNDETERMINED_CAPTURE } from "./drawing.ts";
import { accept, refuse } from "./outcome.ts";
import { standsBy } from "./said.ts";
import { drawOf, setOf } from "./sets.ts";
import { text } from "./shapes.ts";
import { DatasetsState } from "./state.ts";
import { DATA_TABLE, DRAW } from "./tables.ts";

export function tableWhole(datasets: Datasets, ctx: CallContext, table: TableKey): Outcome<TableWhole, TableUnknown> {
  const state = DatasetsState.of(datasets).serve();
  const row = tableRow(state, ctx, table);
  if (row === null) return refuse("table_unknown");
  const kept = isTableKept(state, ctx, table) ? { membersOnly: true as const } : {};
  return accept({ table: tableOf(state, ctx, row), rows: () => rowsOf(state, table), ...kept });
}

export function setWhole(datasets: Datasets, ctx: CallContext, set: SetKey): Outcome<FrozenSet, SetUnknown> {
  const state = DatasetsState.of(datasets).serve();
  const row = setRow(state, ctx, set);
  return row === null ? refuse("set_unknown") : accept(setOf(state, ctx, row));
}

// canon:rg0c19 — A draw may carry the question each drawn item is judged by
export function drawWhole(datasets: Datasets, ctx: CallContext, draw: DrawKey): Outcome<DrawWhole, SetUnknown> {
  const state = DatasetsState.of(datasets).serve();
  const row = drawRow(state, ctx, draw);
  if (row === null) return refuse("set_unknown");
  const drawn = drawOf(state, ctx, row);
  return accept({ draw: drawn, standings: drawn.question === null ? null : standingsOf(state, row, drawn.sample) });
}

/** What is told of a set, or of a draw that says nothing by its visits: its key, and no grade. */
const ungraded = (key: string): CountedFacts => ({
  fingerprint: key as Sha256Hex,
  grade: UNDETERMINED_CAPTURE,
  why: "no_capture",
  document: null,
});

/** A table, by a declaration that the call may see but for the events that its rows name, or a draw from one. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function countedLost(datasets: Datasets, ctx: CallContext, counted: CountedRef): boolean {
  const state = DatasetsState.of(datasets).serve();
  const isSeen = (table: string): boolean =>
    declarationsOf(state, table).some((row) => state.open(ctx, row.focus) && isReadSeen(state, ctx, row, []));
  if ("table" in counted) return isSeen(counted.table);
  if ("set" in counted) return false;
  const [draw] = state.rows(sql`SELECT * FROM ${DRAW} WHERE key = ${counted.draw}`);
  return draw !== undefined && drawSeen(state, ctx, draw) && isSeen(text(draw.frame));
}

// canon:h3d8hy — Each input states the fingerprint of the bytes it was computed over
// canon:bqt7qs — Each input carries its capture grade, capped by derivation, and the calculation's grade is its weakest input's
export function countedOf(
  datasets: Datasets,
  ctx: CallContext,
  counted: CountedRef,
): Outcome<CountedFacts, TableUnknown | SetUnknown> {
  const state = DatasetsState.of(datasets).serve();
  if ("table" in counted) {
    const row = tableRow(state, ctx, counted.table);
    if (row === null) return refuse("table_unknown");
    const document = row.document === null ? null : (text(row.document) as DocumentId);
    return accept({ fingerprint: text(row.key) as Sha256Hex, ...tableGrade(row), document });
  }
  if ("set" in counted)
    return setRow(state, ctx, counted.set) === null ? refuse("set_unknown") : accept(ungraded(counted.set));
  const row = drawRow(state, ctx, counted.draw);
  if (row === null) return refuse("set_unknown");
  if (row.question === null) return accept(ungraded(counted.draw));
  const standings = standingsOf(state, row, sampleOf(state, row));
  const fingerprint = sha256(canonicalJson(standings.map(({ item, standing }): JsonValue => [item, standing])));
  const account = accountOf(state, row, () => true);
  return accept(
    account === null
      ? { ...ungraded(counted.draw), fingerprint }
      : { fingerprint, grade: account, why: "testimony", document: null },
  );
}

export const supersessionsOf = (datasets: Datasets, ctx: CallContext, table: TableKey): readonly SupersessionId[] =>
  supersessionsIn(DatasetsState.of(datasets).serve(), ctx, table);

export const supersessionSeen = (datasets: Datasets, ctx: CallContext, supersession: SupersessionId): boolean =>
  isSupersessionSeen(DatasetsState.of(datasets).serve(), ctx, supersession);

/** What `papersOfTable` answers: the documents and the projects by which declarations of a table are seen or not. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export function papersOfTable(datasets: Datasets, table: TableKey): TablePapers {
  const state = DatasetsState.of(datasets).serve();
  const rows = state.rows(
    sql`SELECT DISTINCT o.seq, o.document, o.focus FROM ${DATA_TABLE} o WHERE o.key = ${table} OR EXISTS (SELECT 1 FROM ${DATA_TABLE} t WHERE t.key = ${table} AND t.vintage_key = o.vintage_key AND t.vintage = o.vintage) ORDER BY o.seq`,
  );
  const said = rows.flatMap(({ seq }) => standsBy(state, Number(seq)));
  const named = (ids: readonly unknown[]) => [...new Set(ids.flatMap((id) => (typeof id === "string" ? [id] : [])))];
  return {
    documents: named([...rows.map(({ document }) => document), ...said]) as DocumentId[],
    projects: named(rows.map(({ focus }) => focus)) as Id<string>[],
  };
}

export const takeUpTable = <C extends string>(datasets: Datasets, ctx: CallContext, taking: TableTaking<C>) =>
  takeUpRun(DatasetsState.of(datasets).serve(), ctx, taking);
