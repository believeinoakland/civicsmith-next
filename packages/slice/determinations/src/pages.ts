// Pages of lists that some reader may not see all of.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { Row } from "@civicsmith/kernel-store";
import type { DeterminationsPage } from "../contract.ts";
import { positionAt } from "./positions.ts";
import type { DeterminationsState } from "./state.ts";

/** A page of what the rows of a list give, `null` for a row the call may not see, which is passed over unsaid. */
// canon:m3nb22 — A count is a disclosure
export async function pageOf<T>(
  state: DeterminationsState,
  list: JsonValue,
  rows: Iterable<Row>,
  most: number,
  one: (row: Row) => T | null | Promise<T | null>,
): Promise<DeterminationsPage<T>> {
  const items: T[] = [];
  let last = 0;
  for (const row of rows) {
    const made = await one(row);
    if (made === null) continue;
    if (items.length === most) return { items, next: positionAt(state, list, last) };
    items.push(made);
    last = Number(row.n);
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
