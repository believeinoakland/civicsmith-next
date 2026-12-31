// By what a thing is noted here, so that it is found again: a table by its stand-in, since its key is a digest of its
// cells and may not stay once it is expunged; anything else by its own key or id.
import { sql } from "@civicsmith/kernel-store";
import { type TableKey, tableStandIn } from "@civicsmith/substrate-datasets";
import { shaKey, text } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { BEHIND, CALC_INPUT } from "./tables.ts";

// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const notedBy = (state: AnalysisState, ref: string): string =>
  shaKey(ref) === null ? ref : (tableStandIn(state.datasets, ref as TableKey) ?? ref);

/** Whether the table now held under a key that a calculation names is the one it was made of: one that came in again
 *  after that was expunged, cell for cell the same, is another. */
export const isTableThen = (state: AnalysisState, holder: string, table: string): boolean =>
  state.rows(
    sql`SELECT 1 AS noted FROM ${CALC_INPUT} WHERE calculation = ${holder} AND ref IN (${notedBy(state, table)}, ${table}) UNION ALL SELECT 1 FROM ${BEHIND} WHERE holder = ${holder} AND ref IN (${notedBy(state, table)}, ${table}) LIMIT 1`,
  ).length > 0;

/** The holder under which the documents are noted that a calculation names, or whose tables do, though they had gone before
 *  it was made. */
export const goneBefore = (calculation: string): string => `before ${calculation}`;

/** The documents behind a calculation that had gone before it was made. */
export const goneBehind = (state: AnalysisState, calculation: string): readonly string[] =>
  state
    .rows(sql`SELECT ref FROM ${BEHIND} WHERE holder = ${goneBefore(calculation)} AND ref <> ''`)
    .map(({ ref }) => text(ref));
