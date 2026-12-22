// A row of work claimed for one run: its due time is moved past the longest the work may take, under a mark, so that a
// run cut short leaves work that is taken up again, and one that overlaps it takes other work.
import { type Row, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import { runIn, type SafetyState } from "./state.ts";
import { CLAIM_MS } from "./values.ts";

export type Claimed = { readonly row: Row; readonly mark: string };

/** Claims the row that has waited longest of those due, in the state given where one is; or `null` where none is. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
export function claimDue(
  state: SafetyState,
  table: TableDeclaration,
  key: "view_no" | "deeper_no" | "copy_no",
  of: string | null = null,
): Claimed | null {
  const now = state.now();
  const row = state.row(
    sql`SELECT * FROM ${table} WHERE due <= ${now} AND (${of} IS NULL OR state = ${of}) ORDER BY due LIMIT 1`,
  );
  if (row === null) return null;
  const mark = state.drawn("claim");
  const no = Number(row[key]);
  // The name of the key is one of this package's own; a value could not stand for it in a statement.
  const claim = {
    view_no: sql`UPDATE ${table} SET due = ${now + CLAIM_MS}, claim = ${mark} WHERE view_no = ${no}`,
    deeper_no: sql`UPDATE ${table} SET due = ${now + CLAIM_MS}, claim = ${mark} WHERE deeper_no = ${no}`,
    copy_no: sql`UPDATE ${table} SET due = ${now + CLAIM_MS}, claim = ${mark} WHERE copy_no = ${no}`,
  }[key];
  state.write(null, (tx: Transaction) => runIn(tx, claim));
  return { row, mark };
}
