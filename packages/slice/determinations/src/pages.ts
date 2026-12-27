// A page of a read, filled past what the call may not see, so that its length tells nothing of that; and its positions,
// sealed, so that none tells how much was passed over.
import { type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import { DETERMINATIONS_PAGE_MAX } from "./declare.ts";
import type { State } from "./state.ts";
import { accept, limitOf, refuse } from "./values.ts";

const crossed = (key: string, n: number): number => Number(BigInt(n) ^ BigInt(`0x${sha256(key).slice(0, 12)}`));
/** `list` names the read and everything it was asked by, so that a position of one is none of another. */
export function positionAt(state: State, list: string, n: number): string {
  const mark = state.sealed("position", list, String(n)).slice(0, 16);
  return `${mark}${crossed(state.sealed("crossed", mark), n).toString(16).padStart(12, "0")}`;
}
export function orderAfter(
  state: State,
  list: string,
  position: string | null,
  start: number,
): Outcome<number, C.PositionMalformed> {
  if (position === null) return accept(start);
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const n = crossed(state.sealed("crossed", position.slice(0, 16)), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}

const BATCH = 100;
/** Reads rows batch by batch, in the order of their number and from the position given, until the page is full of what
 *  the call sees. `batch` answers the next rows past a number, and `show` a row as the call sees it, or `null`. A page
 *  that costs more than its length says ends before one that `fits` refuses beside those it has; the first always fits. */
export function pageOf<Kept extends { readonly n: number }, T>(
  state: State,
  list: string,
  asked: { readonly after: string | null; readonly limit: number; readonly start: number },
  batch: (past: number, most: number) => readonly Kept[],
  show: (kept: Kept) => T | null,
  fits: (items: readonly T[], shown: T) => boolean = () => true,
): Outcome<C.DeterminationsPage<T>, C.PositionMalformed> {
  const from = orderAfter(state, list, asked.after, asked.start);
  if (!from.ok) return from;
  const limit = limitOf(asked.limit, DETERMINATIONS_PAGE_MAX);
  const items: T[] = [];
  let past = from.value;
  let last = past;
  for (;;) {
    const rows = batch(past, BATCH);
    for (const row of rows) {
      const shown = show(row);
      past = row.n;
      if (shown === null) continue;
      if (items.length === limit || (items.length > 0 && !fits(items, shown)))
        return accept({ items, next: positionAt(state, list, last) });
      items.push(shown);
      last = row.n;
    }
    if (rows.length < BATCH) return accept({ items, next: null });
  }
}
