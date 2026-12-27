// What a member's queue reads and remembers.

import type { ItemClass } from "@civicsmith/kernel-notice";
import { type Address, look, refreshed, type ScreenView } from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { pageAt, type Turned } from "./parts.ts";

/** How many items, and how many answers, a page of the lists holds. */
const [ITEMS, ANSWERS] = [60, 30];

export type Reads = {
  readonly feed: Answer<"readFeed">;
  readonly open: Answer<"openItems">;
  readonly quieted: Answer<"whatIQuieted">;
  readonly answered: Answer<"whatIAnswered">;
  readonly resolved: Answer<"recentlyResolved">;
};
export type Order = "usual" | "raised" | "due" | "case" | "kind";
export type Memory = {
  /** What waits, or what the member answered. */
  readonly shows: "waiting" | "answered";
  readonly order: Order;
  readonly only: ItemClass | null;
  readonly turned: Turned;
  readonly answersTurned: Turned;
};
export type QueueView = ScreenView<Reads, Memory>;

export function asks(_: Address, { shows, order, only, turned, answersTurned }: Memory) {
  if (shows === "answered")
    return {
      answered: look(OPS.whatIAnswered, { after: pageAt(answersTurned), limit: ANSWERS }),
      resolved: refreshed(look(OPS.recentlyResolved, {})),
    };
  const feed = look(OPS.readFeed, { order, class: only, after: pageAt(turned), limit: ITEMS });
  return {
    // A later page lapses once the list has changed, so it is left as it is while the member reads it.
    feed: turned.length === 0 ? refreshed(feed) : feed,
    open: refreshed(look(OPS.openItems, {})),
    quieted: look(OPS.whatIQuieted, {}),
  };
}
