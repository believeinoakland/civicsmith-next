// Pages of a read: items in an order of their own, each named by a key the call was shown, so that a position tells
// nothing of what was passed over.
import { CAPTURE_PAGE_MAX, type CapturePage, type PositionMalformed } from "@civicsmith/intake-capture";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { accept, refuse } from "./outcome.ts";
import { pageLimit } from "./values.ts";

/** A page of what a call sees, after the item of the key given. */
// canon:m3nb22 — A count is a disclosure
export function pageAfter<T>(
  seen: readonly { readonly key: string; readonly item: T }[],
  after: string | null,
  limit: number,
): Outcome<CapturePage<T>, PositionMalformed> {
  const from = after === null ? 0 : seen.findIndex(({ key }) => key === after) + 1;
  if (after !== null && from === 0) return refuse("position_malformed");
  return accept(pageFrom(seen.slice(from), limit));
}

/** The first page of items in order, with the key of its last where another follows. */
export function pageFrom<T>(seen: Iterable<{ readonly key: string; readonly item: T }>, limit: number): CapturePage<T> {
  const most = pageLimit(limit, CAPTURE_PAGE_MAX);
  const items: T[] = [];
  let last: string | null = null;
  for (const { key, item } of seen) {
    if (items.length === most) return { items, next: last };
    items.push(item);
    last = key;
  }
  return { items, next: null };
}
