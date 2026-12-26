// The opaque positions of the lists here. A position holds the order of the last thing answered, sealed under this
// copy's own secret, so that it tells nothing of what was passed over, and is good still once that thing is gone.
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { ImportPage, PositionMalformed } from "@civicsmith/slice-import-keeping";
import { PAGE_CHARS } from "./limits.ts";
import { accept, type Judged, refuse } from "./outcome.ts";
import type { ArrivalsState } from "./state.ts";

/** An order below 2 to the power of 48, hidden or shown again under a mark that no other order of the list has. */
const crossed = (secret: string, mark: string, order: number): number =>
  Number(BigInt(order) ^ BigInt(`0x${sha256(`${secret}\n${mark}`).slice(0, 12)}`));

/** The position of the row of that order in the list named, no other list's. */
// canon:m3nb22 — A count is a disclosure
export function positionAt(state: ArrivalsState, list: JsonValue, order: number): string {
  const secret = state.secret();
  const mark = sha256(`${secret}\n${canonicalJson(list)}\n${order}`).slice(0, 16);
  return `${mark}${crossed(secret, mark, order).toString(16).padStart(12, "0")}`;
}

/** The order a list is read on from: the one its position holds, the start where none is given, or a refusal of a text
 *  that is no position of the list. */
export function orderAfter(
  state: ArrivalsState,
  list: JsonValue,
  position: string | null,
  start: number,
): Judged<number, PositionMalformed> {
  if (position === null) return accept(start);
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const order = crossed(state.secret(), position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, order) === position ? accept(order) : refuse("position_malformed");
}

/** A page of what the rows of a list give, `null` for one the call may not see, which is passed over unsaid. It ends
 *  early, with at least one item, where more would be too large to answer. Each row names its order as `n`. */
// canon:m3nb22 — A count is a disclosure
export async function pageOf<T, R extends { readonly n?: unknown }>(
  state: ArrivalsState,
  list: JsonValue,
  rows: Iterable<R>,
  most: number,
  one: (row: R) => T | null | Promise<T | null>,
): Promise<ImportPage<T>> {
  const items: T[] = [];
  let last = 0;
  let chars = 0;
  for (const row of rows) {
    const made = await one(row);
    if (made === null) continue;
    chars += JSON.stringify(made).length;
    if (items.length === most || (items.length > 0 && chars > PAGE_CHARS))
      return { items, next: positionAt(state, list, last) };
    items.push(made);
    last = Number(row.n);
  }
  return { items, next: null };
}

/** The things of a list that never changes, each by its place in it from 1, past the last one answered. */
export function* placed<T>(all: Iterable<T>, last: number): Generator<{ readonly n: number; readonly is: T }> {
  let n = 0;
  for (const is of all) {
    n += 1;
    if (n > last) yield { n, is };
  }
}

/** Rows read a batch at a time, each batch after the last row of the one before, by their column `n`. */
export function* batches<R extends { readonly n?: unknown }>(
  from: number,
  read: (after: number) => readonly R[],
): Generator<R> {
  for (let after = from; ; ) {
    const rows = read(after);
    yield* rows;
    const last = rows.at(-1);
    if (last === undefined) return;
    after = Number(last.n);
  }
}
