// The opaque positions of lists worked out anew at each reading: which list, and the last thing the page before gave, with
// its place, by which the next page is found where that thing is gone since.
import type { Id } from "@civicsmith/kernel-grammar";
import type { PositionMalformed } from "../contract.ts";
import { PROJECTS_PAGE_MAX } from "./limits.ts";
import { accept, type Judged, refuse } from "./outcome.ts";
import { limitOf, nameOf } from "./values.ts";

const FORM = /^([0-9a-f]{8})-([0-9a-f]{24})-([1-9a-z][0-9a-z]{0,7})$/;

export type Part<T> = { readonly items: readonly T[]; readonly next: string | null };

/** The page of a list after a position. `named` gives what tells one item from every other of the list. */
// canon:m3nb22 — A count is a disclosure
export function pageOf<T>(
  list: readonly string[],
  all: readonly T[],
  named: (item: T) => unknown,
  after: string | null,
  limit: number,
): Judged<Part<T>, PositionMalformed> {
  const mark = nameOf(list).slice(0, 8);
  let from = 0;
  if (after !== null) {
    const [, of, last, place = ""] = FORM.exec(after) ?? [];
    if (of !== mark) return refuse("position_malformed");
    const found = all.findIndex((item) => nameOf(named(item)) === last);
    from = found < 0 ? Math.min(all.length, Number.parseInt(place, 36) - 1) : found + 1;
  }
  const most = limitOf(limit, PROJECTS_PAGE_MAX);
  const items = all.slice(from, from + most);
  const last = items.at(-1);
  const isMore = from + items.length < all.length && last !== undefined;
  return accept({
    items,
    next: isMore ? `${mark}-${nameOf(named(last))}-${(from + items.length).toString(36)}` : null,
  });
}

export const asItems = (texts: readonly string[]): readonly Id<string>[] => texts as readonly Id<string>[];
