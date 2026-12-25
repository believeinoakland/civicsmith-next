// A view claimed for one run: its due time is moved past the longest its making may take, under a mark, so that a run
// cut short leaves a view that is taken up again, and one that overlaps it takes another.
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { runIn, type ViewsState } from "./state.ts";
import { VIEW } from "./tables.ts";
import { CLAIM_MS } from "./values.ts";

/** A view's row as it was claimed, the mark of its claim, and the name its work goes under. */
export type Claimed = { readonly row: Row; readonly mark: string; readonly name: string };

/** Claims the view that has waited longest of those due, or answers `null` where none is. One whose work still goes on
 *  here past its claim keeps the mark it was begun under, so that what comes of it is taken. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
export function claimDue(state: ViewsState): Claimed | null {
  const now = state.now();
  const row = state.row(sql`SELECT * FROM ${VIEW} WHERE due <= ${now} ORDER BY due LIMIT 1`);
  if (row === null) return null;
  const no = Number(row.view_no);
  const name = `view ${no}`;
  const mark = state.isGoing(name) && row.claim !== null ? String(row.claim) : state.drawn();
  state.write((tx) =>
    runIn(tx, sql`UPDATE ${VIEW} SET due = ${now + CLAIM_MS}, claim = ${mark} WHERE view_no = ${no}`),
  );
  return { row, mark, name };
}

/** Does work on a claimed view in one transaction, where the claim is still its own, and answers whether it was. */
export function ifMine(
  state: ViewsState,
  { row, mark }: Claimed,
  work: (tx: Transaction, no: number) => void,
): boolean {
  const no = Number(row.view_no);
  let isMine = false;
  state.write((tx) => {
    isMine = runIn(tx, sql`SELECT 1 AS mine FROM ${VIEW} WHERE view_no = ${no} AND claim = ${mark}`).length > 0;
    if (isMine) work(tx, no);
  });
  return isMine;
}
