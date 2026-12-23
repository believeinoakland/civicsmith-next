// A row of work claimed for one run: its due time is moved past the longest the work may take, under a mark, so that a
// run cut short leaves work that is taken up again, and one that overlaps it takes other work.
import { type Row, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import { runIn, type SafetyState } from "./state.ts";
import { CLAIM_MS } from "./values.ts";

/** A row claimed, the mark of its claim, and the name its work goes under. */
export type Claimed = { readonly row: Row; readonly mark: string; readonly name: string };

const KEYS = { view: "view_no", deeper: "deeper_no", copy: "copy_no" } as const;

/** Claims the row that has waited longest of those due, in the state given where one is; or `null` where none is. One
 *  whose work still goes on here past its claim keeps the mark it was begun under, so that what comes of it is taken. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
export function claimDue(
  state: SafetyState,
  table: TableDeclaration,
  work: keyof typeof KEYS,
  of: string | null = null,
): Claimed | null {
  const now = state.now();
  const row = state.row(
    sql`SELECT * FROM ${table} WHERE due <= ${now} AND (${of} IS NULL OR state = ${of}) ORDER BY due LIMIT 1`,
  );
  if (row === null) return null;
  const no = Number(row[KEYS[work]]);
  const name = `${work} ${no}`;
  const mark = state.isGoing(name) && row.claim !== null ? String(row.claim) : state.drawn("claim");
  const until = now + CLAIM_MS;
  // The name of the key is one of this package's own; a value could not stand for it in a statement.
  const claim = {
    view: sql`UPDATE ${table} SET due = ${until}, claim = ${mark} WHERE view_no = ${no}`,
    deeper: sql`UPDATE ${table} SET due = ${until}, claim = ${mark} WHERE deeper_no = ${no}`,
    copy: sql`UPDATE ${table} SET due = ${until}, claim = ${mark} WHERE copy_no = ${no}`,
  }[work];
  state.write(null, (tx: Transaction) => runIn(tx, claim));
  return { row, mark, name };
}
