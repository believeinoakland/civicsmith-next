// What came out of a table's recipe in the caller's own ids and the caller's own writing of a cell.

import type { CameOut, TableRow } from "../contract.ts";
import type { Recipe, Worked } from "./carried-out.ts";
import type { Table } from "./table.ts";

/** `written`: the rows that the table was read from, in its order. */
export function asWritten({ columns, rows }: Table, written: readonly TableRow[]) {
  const inputOf = new Map(rows.map(({ id }, n) => [id, written[n]] as const));
  const callerOf = (row: string): string => inputOf.get(row)?.id ?? row;
  const writtenAt = (row: string, letter: string): string =>
    inputOf.get(row)?.cells[columns.findIndex((one) => one.letter === letter)] ?? "";
  function cameOf({ is, isWhole, lines }: NonNullable<Worked["came"]>, { group, of }: Recipe): CameOut {
    if (is === "figure") return { is, isWhole, figure: lines[0]?.figure ?? "" };
    if (is === "rows") return { is, isWhole, rows: lines.map(({ row }) => callerOf(row)) };
    if (is === "names")
      return { is, isWhole, names: lines.map(({ row, rows }) => ({ cell: writtenAt(row, of), rows: rows.length })) };
    return {
      ...{ is, isWhole },
      groups: lines.map(({ row, figure }) => ({ cell: writtenAt(row, group), figure: figure ?? "" })),
    };
  }
  return { callerOf, writtenAt, cameOf };
}
