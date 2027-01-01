// The mark of how a calculation stands, for a package above that keeps what it was told of one.
import { sha256 } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CalculationId } from "../contract.ts";
import type { AnalysisState } from "./state.ts";
import { CALCULATION, RECOMPUTE, STALED, WORKBOOK_BINDING, WORKBOOK_NOTE } from "./tables.ts";

/** A digest of which notes, checks, recomputes, bindings and stalings are held of the calculation, and which of the last
 *  two no longer stand. Nothing of these is ever taken out or changed otherwise, so no change is undone in it. A note
 *  against lint is none of them, and an acceptance moves it only by the recompute kept with it. The stalings are left out
 *  with `besideInputs`: they are marked whoever may see their cause. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function standingMarkOf(state: AnalysisState, calculation: CalculationId, besideInputs: boolean): string | null {
  if (state.rows(sql`SELECT 1 AS held FROM ${CALCULATION} WHERE id = ${calculation}`).length === 0) return null;
  const listed = (rows: readonly Row[]) => rows.map((row) => Object.values(row));
  const held = [
    sql`SELECT seq FROM ${WORKBOOK_NOTE} WHERE calculation = ${calculation} AND what <> ${"lint"} ORDER BY seq`,
    sql`SELECT seq FROM ${RECOMPUTE} WHERE calculation = ${calculation} ORDER BY seq`,
    sql`SELECT id, withdrawn IS NULL AS stands FROM ${WORKBOOK_BINDING} WHERE calculation = ${calculation} ORDER BY id`,
    ...(besideInputs
      ? []
      : [sql`SELECT id, lapsed IS NULL AS stands FROM ${STALED} WHERE calculation = ${calculation} ORDER BY id`]),
  ].map((statement) => listed(state.rows(statement)));
  return sha256(JSON.stringify([calculation, held]));
}
