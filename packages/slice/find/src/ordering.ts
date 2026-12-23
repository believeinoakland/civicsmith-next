// Rows of the index in one order, some at a time, with what the index has not caught up with put in its place among
// them.
import type { SqlValue } from "@civicsmith/kernel-store";
import { type Fragment, fragment } from "./gate.ts";
import { byText } from "./values.ts";

/** A row's place in an order: what it is ordered by, `null` for nothing, which comes last whichever way the order
 *  runs; and its id, by which rows equal in that are put. */
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
export type At = readonly [by: string | number | null, id: string];

/** Whether one place comes before another, as a negative number. */
export function inOrder([a, id]: At, [b, other]: At, descending: boolean): number {
  if (a === null || b === null) return a === b ? byText(id, other) : a === null ? 1 : -1;
  // The engine puts every number before every text.
  const by =
    typeof a === "number" && typeof b === "number"
      ? a - b
      : typeof a === "string" && typeof b === "string"
        ? byText(a, b)
        : typeof a === "number"
          ? -1
          : 1;
  return by === 0 ? byText(id, other) : descending ? -by : by;
}

/** The condition that a row stands after a place, and the order itself, over the column or expression it is ordered by
 *  and the column of its id. */
export function keyset(
  by: Fragment,
  id: Fragment,
  descending: boolean,
  after: At | null,
): { readonly past: Fragment; readonly order: Fragment } {
  const order = descending ? fragment`(${by}) IS NULL, (${by}) DESC, ${id}` : fragment`(${by}) IS NULL, (${by}), ${id}`;
  if (after === null) return { past: fragment`1 = 1`, order };
  const [value, last] = after;
  if (value === null) return { past: fragment`((${by}) IS NULL AND ${id} > ${last})`, order };
  const beyond = descending ? fragment`(${by}) < ${value as SqlValue}` : fragment`(${by}) > ${value as SqlValue}`;
  return {
    past: fragment`((${by}) IS NULL OR ${beyond} OR ((${by}) = ${value as SqlValue} AND ${id} > ${last}))`,
    order,
  };
}

/** Rows in an order after a place, read so many at a time, with others put among them. */
export function* merged<T>(
  read: (after: At | null, limit: number) => readonly T[],
  others: readonly T[],
  at: (row: T) => At,
  descending: boolean,
  after: At | null,
  most: number,
): Generator<T> {
  const beside = others
    .filter((row) => after === null || inOrder(at(row), after, descending) > 0)
    .sort((a, b) => inOrder(at(a), at(b), descending));
  let next = 0;
  let from = after;
  for (;;) {
    const rows = read(from, most);
    for (const row of rows) {
      for (let one = beside[next]; one !== undefined && inOrder(at(one), at(row), descending) < 0; one = beside[++next])
        yield one;
      yield row;
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < most) break;
    from = at(last);
  }
  yield* beside.slice(next);
}
