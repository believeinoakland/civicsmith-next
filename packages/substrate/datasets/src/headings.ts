// The columns of every table read from a document's file, for whoever judges what the file tells of people: the heading of
// each, and its cells only when asked. Which table a call sees is `tableSeen`'s to say, and what is kept inside the team
// `isTableKept`'s. An empty cell and one that couldn't be read are held alike, so which it is is told here alone.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { originalsOf } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CellUndetermined, Column } from "@civicsmith/substrate-dataset-forms";
import type { ColumnHeaded, Datasets, TableKey } from "../contract.ts";
import { isTableKept, tableSeen } from "./datasets.ts";
import { json, text } from "./shapes.ts";
import { DatasetsState } from "./state.ts";
import { DATA_TABLE, TABLE_ROW } from "./tables.ts";

/** Every cell of one column in the rows' order, "" for an empty one; `null` where one of them couldn't be read, or may be
 *  one that couldn't, since only the first of these are listed, or where not all rows are held. */
// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
function cellsOf(state: DatasetsState, row: Row, { name }: Column, place: number): readonly string[] | null {
  const cells = state
    .rows(
      sql`SELECT json_extract(cells, ${`$[${place}]`}) AS cell FROM ${TABLE_ROW} WHERE data_table = ${row.key ?? null} ORDER BY seq`,
    )
    .map(({ cell }) => (cell === null || cell === undefined ? null : text(cell)));
  if (cells.length !== Number(row.rows)) return null;
  const listed = json<readonly CellUndetermined[]>(row.undetermined);
  const isInDoubt =
    Number(row.undetermined_count) > listed.length ||
    listed.some(({ column, why }) => column === name && why === "unreadable");
  return isInDoubt && cells.includes(null) ? null : cells.map((cell) => cell ?? "");
}

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function headingsOf(datasets: Datasets, ctx: CallContext, document: Id<string>): readonly ColumnHeaded[] {
  const state = DatasetsState.of(datasets).serve();
  if (!state.sees(ctx, document)) return [];
  // Another document may have the very same file, and a table declared from it is in this one too.
  const { now } = originalsOf(state.record, document);
  const seen = new Map<string, Row>();
  for (const row of state.rows(
    sql`SELECT * FROM ${DATA_TABLE} WHERE document = ${document} OR (document IS NOT NULL AND capture = ${now}) ORDER BY seq`,
  ))
    if (!seen.has(text(row.key)) && tableSeen(state, ctx, row)) seen.set(text(row.key), row);
  return [...seen].flatMap(([key, row]) =>
    isTableKept(state, ctx, key)
      ? []
      : json<readonly Column[]>(row.columns).map((column, place) => ({
          ...{ table: key as TableKey, key: `${key} ${place}`, heading: column.name },
          values: async () => cellsOf(state, row, column, place),
        })),
  );
}
