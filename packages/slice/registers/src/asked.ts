// A row asked for by its id: the row it names now, or that it was removed, or that no such row is held.
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type RowRow, rowOf } from "./moving.ts";
import { parsed, type State, textOrNull } from "./state.ts";
import { REMOVED, ROW } from "./tables.ts";
import { accept, coded, refuse, said } from "./values.ts";

/** What is left of a row that is removed, or that a member has begun to remove (`ended` is `null`). */
export type Removed = {
  readonly row: C.RowId;
  readonly ground: ExpungeGround;
  readonly at: string;
  readonly ended: string | null;
};
export function removedAs(state: State, id: string): Removed | null {
  const row = state.one(
    sql`SELECT r.* FROM ${REMOVED} o JOIN ${REMOVED} r ON r.row = coalesce(o.into_row, o.row) WHERE o.row = ${id}`,
  );
  return row === null
    ? null
    : {
        row: String(row.row) as C.RowId,
        ground: parsed(row.ground),
        at: String(row.at),
        ended: textOrNull(row.ended),
      };
}
/** The row that an id names, by whatever period its data is held under now. */
// canon:nnapet — The store is accretive
export function rowHeld(state: State, id: string): RowRow | null {
  const row = state.one(
    sql`SELECT r.* FROM ${ROW} o JOIN ${ROW} r ON r.n = coalesce(o.into_row, o.n) WHERE o.row = ${id}`,
  );
  return row === null ? null : rowOf(row);
}
export const removedAlready = ({ ground, at }: Pick<Removed, "ground" | "at">) =>
  refuse("row_removed", { facts: [coded("ground", ground.ground), said("at", at)] });
/** A row as every read and act but `removeRow` finds it. One whose removal was begun is told to nobody. */
export function rowAsked(state: State, id: string) {
  const row = rowHeld(state, id);
  if (row !== null) return accept(row);
  const removed = removedAs(state, id);
  return removed === null ? refuse("row_unknown") : removedAlready(removed);
}
