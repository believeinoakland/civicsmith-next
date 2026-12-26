// What stands behind what is kept here: noted with it as it is made, since the rows beneath can't be asked once a
// document is deleted; found again by a document that is expunged; and whom the removal of one may be told to.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type TableKey, tableSources } from "@civicsmith/substrate-datasets";
import { type LimitedTo, limitedTo, seenOrGone } from "@civicsmith/substrate-time";
import { behindCalculation, MORE } from "./documents.ts";
import { json, shaKey, text } from "./shapes.ts";
import { type AnalysisState, runIn } from "./state.ts";
import { CALC_BEHIND, CALCULATION, PROPOSAL } from "./tables.ts";

/** Notes what stands behind a calculation as it is made, and again as a workbook is bound to one source more. */
export function keepBehind(state: AnalysisState, tx: Transaction, ctx: CallContext, calculation: string): void {
  const [row] = runIn(tx, sql`SELECT * FROM ${CALCULATION} WHERE id = ${calculation}`);
  if (row === undefined) throw new TypeError("analysis: a calculation written a moment ago is not held");
  for (const ref of behindCalculation(state, ctx, row))
    runIn(
      tx,
      sql`INSERT INTO ${CALC_BEHIND} (calculation, ref) VALUES (${calculation}, ${ref}) ON CONFLICT DO NOTHING`,
    );
}

/** By what a document may stand behind something: itself, and each table that was read from it, whoever may see that. */
export function namesOf(state: AnalysisState, document: string): readonly string[] {
  const tables = state
    .rows(
      sql`SELECT ref FROM ${CALC_BEHIND} UNION SELECT b.value FROM ${PROPOSAL} p JOIN json_each(coalesce(p.behind, '[]')) b UNION SELECT b.value FROM ${PROPOSAL} p JOIN json_each(coalesce(p.taken_behind, '[]')) b`,
    )
    .map(({ ref }) => shaKey(ref))
    .filter((key) => key !== null);
  const from = tableSources(state.datasets);
  return [
    document,
    ...tables.filter((key) => from(null, key as TableKey).some(({ passage }) => passage.document === document)),
  ];
}

/** Keeps, with each calculation that a deleted document stands behind, whom that was limited to. */
export function keepLimits(state: AnalysisState, tx: Transaction, document: Id<string>): void {
  const to = canonicalJson(limitedTo(state.time, document) as never);
  runIn(tx, sql`UPDATE ${CALC_BEHIND} SET limited_to = ${to} WHERE ref = ${document} AND limited_to IS NULL`);
}

/** The staling that tells that a calculation went with an expunged document, or `null`. */
export function wentBy(state: AnalysisState, calculation: string): string | null {
  const [row] = state.rows(sql`SELECT gone FROM ${CALCULATION} WHERE id = ${calculation}`);
  return row === undefined || row.gone === null || row.gone === "" ? null : text(row.gone);
}

/** Whether the call may be told that a calculation went: one that could see all that stood behind it, and only the
 *  scheduler's own where that can't be told whole. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:m3nb22 — A count is a disclosure
export function couldSee(state: AnalysisState, ctx: CallContext, calculation: string): boolean {
  const [row] = state.rows(sql`SELECT focus FROM ${CALCULATION} WHERE id = ${calculation}`);
  if (row === undefined || !state.open(ctx, row.focus)) return false;
  if (ctx.class === "scheduler") return true;
  return state
    .rows(sql`SELECT ref, limited_to FROM ${CALC_BEHIND} WHERE calculation = ${calculation}`)
    .every(({ ref, limited_to: to }) => {
      if (ref === MORE) return false;
      if (shaKey(ref) !== null) return true;
      const document = text(ref) as Id<string>;
      return state.sees(ctx, document) || (to !== null && seenOrGone(state.time, ctx, document, json<LimitedTo>(to)));
    });
}
