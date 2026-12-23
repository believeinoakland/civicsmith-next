// Pages of lists that some reader may not see all of. A page's position is the mark of the last thing it answered,
// which its reader has seen, so it tells nothing of what was passed over.
import type { Row } from "@civicsmith/kernel-store";
import type { StepsPage } from "../contract.ts";

/** A page of what rows give, `null` for a row the call may not see, which is passed over unsaid. */
// canon:m3nb22 — A count is a disclosure
export async function pageOf<T>(
  rows: Iterable<Row>,
  most: number,
  markOf: (row: Row) => unknown,
  one: (row: Row) => T | null | Promise<T | null>,
): Promise<StepsPage<T>> {
  const items: T[] = [];
  let last = "";
  for (const row of rows) {
    const made = await one(row);
    if (made === null) continue;
    if (items.length === most) return { items, next: last };
    items.push(made);
    last = String(markOf(row));
  }
  return { items, next: null };
}

/** Rows read a batch at a time, each batch after the last row of the one before, by their column `n`. */
export function* batches(from: number, read: (after: number) => readonly Row[]): Generator<Row> {
  for (let after = from; ; ) {
    const rows = read(after);
    yield* rows;
    const last = rows.at(-1);
    if (last === undefined) return;
    after = Number(last.n);
  }
}
