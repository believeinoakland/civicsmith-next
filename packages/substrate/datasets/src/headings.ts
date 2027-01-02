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
function cellsOf(
  state: DatasetsState,
  rows: readonly Row[],
  { name }: Column,
  place: number,
): readonly string[] | null {
  const [row] = rows;
  if (row === undefined) return null;
  const cells = state
    .rows(
      sql`SELECT json_extract(cells, ${`$[${place}]`}) AS cell FROM ${TABLE_ROW} WHERE data_table = ${row.key ?? null} ORDER BY seq`,
    )
    .map(({ cell }) => (cell === null || cell === undefined ? null : text(cell)));
  if (cells.length !== Number(row.rows)) return null;
  // One table may be declared from two places of a file, and a cell be empty in one that couldn't be read in the other.
  const listed = rows.map((one) => json<readonly CellUndetermined[]>(one.undetermined));
  const isUnread = listed.flat().some(({ column, why }) => column === name && why === "unreadable");
  const isInDoubt = rows.some((one, at) => Number(one.undetermined_count) > (listed[at]?.length ?? 0));
  return isUnread || (isInDoubt && cells.includes(null)) ? null : cells.map((cell) => cell ?? "");
}

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function headingsOf(datasets: Datasets, ctx: CallContext, document: Id<string>): readonly ColumnHeaded[] {
  const state = DatasetsState.of(datasets).serve();
  if (!state.sees(ctx, document)) return [];
  // Another document may have the very same file, and a table declared from it is in this one too.
  const { now } = originalsOf(state.record, document);
  const seen = new Map<string, Row[]>();
  for (const row of state.rows(
    sql`SELECT * FROM ${DATA_TABLE} WHERE document = ${document} OR (document IS NOT NULL AND capture = ${now}) ORDER BY seq`,
  ))
    if (tableSeen(state, ctx, row)) seen.set(text(row.key), [...(seen.get(text(row.key)) ?? []), row]);
  return [...seen].flatMap(([key, rows]) =>
    isTableKept(state, ctx, key)
      ? []
      : json<readonly Column[]>(rows[0]?.columns).map((column, place) => ({
          ...{ table: key as TableKey, key: `${key} ${place}`, heading: column.name },
          values: async () => cellsOf(state, rows, column, place),
        })),
  );
}
