// A page of a read's answer: filled past what the call may not see, bounded for whoever asks, and read on by a sealed
// position.
// canon:m3nb22 — A count is a disclosure
import type { PositionMalformed } from "@civicsmith/intake-capture";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { type List, type Order, orderAfter, positionAt } from "./positions.ts";
import type { State } from "./state.ts";
import { ANSWER_BYTES, ASSISTANT_READS, accept, bytesIn, limitOf, PASSED_MAX } from "./values.ts";

/** A row of a list as it is walked: its order, and its item, `null` where the call may not see it or it doesn't match,
 *  which is passed over and told by nothing. `isSeen` says of a row passed over that the call may see what it is of. */
export type Walked<T> = { readonly order: Order; readonly item: T | null; readonly isSeen?: boolean };
/** Reads rows after a place in the list's order (`null` for the start), at most so many, in that order; fewer than asked
 *  only where the list ends. */
export type RowsAfter<R> = (after: Order | null, most: number) => readonly R[];

export type PageAsked<T> = {
  /** The list a position is good in: the op, the document, and whatever else it was asked by. */
  readonly list: List;
  readonly after: string | null;
  readonly limit: number;
  /** The most items an answer to the assistant holds. */
  readonly assistant?: number;
  /** What of an item is the document's own words, for the bound on characters; none by default, for an item that holds
   *  only what this program says. */
  readonly says?: (item: T) => string;
  /** Of a document with pages, which page an item is on: an answer to the assistant then ends by pages and not by
   *  items. */
  readonly onPage?: (item: T) => number | null;
  /** How much of what one answer holds is taken by what is given beside the items: characters or bytes, as `roomOf` has
   *  them. */
  readonly taken?: number;
  /** How many rows are read at once: few where one may be long. */
  readonly atOnce?: number;
};

/** How much of a document's words one answer holds: to the assistant so many characters, and to anyone else so many bytes
 *  of text. For an answer that isn't filled by `pageOf`: the facts of a document whole, and cells. */
export const roomOf = (ctx: CallContext): { readonly characters: number | null; readonly bytes: number | null } =>
  ctx.class === "assistant"
    ? { characters: ASSISTANT_READS.characters, bytes: null }
    : { characters: null, bytes: ANSWER_BYTES };

/** Answers a page. An answer holds one item at least where there is one, and ends early where the next would carry it
 *  past what one answer holds: to the assistant `ASSISTANT_READS`, and to a member `ANSWER_BYTES` of text. A walk that
 *  passes over `PASSED_MAX` rows of what the call may see stops there and gives the position to go on from, with fewer
 *  items than asked. What it may not see is never counted, since stopping for it would tell that it is there. */
export function pageOf<R, T>(
  state: State,
  ctx: CallContext,
  asked: PageAsked<T>,
  rowsAfter: RowsAfter<R>,
  walk: (row: R) => Walked<T>,
): Outcome<C.AcquisitionPage<T>, PositionMalformed> {
  const { atOnce = 64 } = asked;
  const from = orderAfter(state, asked.list, asked.after);
  if (!from.ok) return from;
  const isAssistant = ctx.class === "assistant";
  const limit = limitOf(asked.limit);
  const isByPage = isAssistant && asked.onPage !== undefined;
  const most = isAssistant && !isByPage ? Math.min(limit, asked.assistant ?? ASSISTANT_READS.items) : limit;
  const pages = new Set<number>();
  /** Whether an item begins a page more than an answer to the assistant holds. */
  const isPageOver = (item: T): boolean => {
    const page = isByPage ? (asked.onPage?.(item) ?? null) : null;
    if (page === null) return false;
    pages.add(page);
    return pages.size > ASSISTANT_READS.pages;
  };
  const says = (item: T): string => asked.says?.(item) ?? "";
  const { characters, bytes } = roomOf(ctx);
  const sizeOf = (item: T): number => (characters === null ? bytesIn(says(item)) : [...says(item)].length);
  const room = characters ?? bytes ?? Number.POSITIVE_INFINITY;
  const items: T[] = [];
  let used = asked.taken ?? 0;
  let passed = 0;
  let last: Order | null = from.value;
  /** Where the next page begins: after the last item given, so that it tells of nothing passed over since. */
  let given: Order | null = from.value;
  const next = (order: Order | null): string | null => (order === null ? null : positionAt(state, asked.list, order));
  for (;;) {
    const rows = rowsAfter(last, atOnce);
    for (const row of rows) {
      const { order, item, isSeen = false } = walk(row);
      if (item !== null) {
        const size = sizeOf(item);
        const isOver = isPageOver(item) || items.length >= most || used + size > room;
        if (items.length > 0 && isOver) return accept({ items, next: next(given) });
        items.push(item);
        used += size;
        given = order;
      } else if (isSeen) passed += 1;
      last = order;
      if (passed >= PASSED_MAX) return accept({ items, next: next(last) });
    }
    if (rows.length < atOnce) return accept({ items, next: null });
  }
}
