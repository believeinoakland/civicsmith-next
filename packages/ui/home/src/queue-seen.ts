// What a member's queue reads and remembers.

import type { ItemClass } from "@civicsmith/kernel-notice";
import { type Address, type Ask, each, look, type Reading, refreshed, type ScreenView } from "@civicsmith/ui-shell";
import { type ActsMemory, type ActsReads, asksForActs } from "./acting.ts";
import { type Answer, OPS } from "./ops.ts";
import { pageAt, type Turned } from "./parts.ts";

/** How many items, and how many answers, a page of the lists holds. */
const [ITEMS, ANSWERS] = [60, 30];

export type Reads = ActsReads & {
  readonly feed: Answer<"readFeed">;
  readonly open: Answer<"openItems">;
  readonly quieted: Answer<"whatIQuieted">;
  readonly answered: Answer<"whatIAnswered">;
  readonly resolved: Answer<"recentlyResolved">;
  /** What was left for later or set aside for the whole team, with what each duty among them is called. */
  readonly putOff: {
    readonly given: Answer<"noticedFindings">;
    readonly each: readonly Reading<Answer<"namesOfObligations">>[];
  };
  /** The member's own projects, by which one that something was set aside for is named. */
  readonly projects: Answer<"ownProjects">;
};
export type Order = "usual" | "raised" | "due" | "case" | "kind";
export type Memory = ActsMemory & {
  /** What waits, or what the member answered. */
  readonly shows: "waiting" | "answered";
  readonly order: Order;
  readonly only: ItemClass | null;
  readonly turned: Turned;
  /** Whether the page's items are being chosen, several to be acted on together. */
  readonly choosing: boolean;
  readonly answersTurned: Turned;
  /** The pages turned of what was put off for the whole team. */
  readonly putOffTurned: Turned;
  /** The headings whose items the member folded away. */
  readonly folded: readonly string[];
};
export type QueueView = ScreenView<Reads, Memory>;

export function asks(_: Address, memory: Memory, now: () => number): { readonly [K in keyof Reads]?: Ask<Reads[K]> } {
  const { shows, order, only, turned, answersTurned, putOffTurned } = memory;
  if (shows === "answered")
    return {
      answered: look(OPS.whatIAnswered, { after: pageAt(answersTurned), limit: ANSWERS }),
      putOff: each(
        look(OPS.noticedFindings, {
          project: null,
          states: ["deferred", "set_aside"],
          after: pageAt(putOffTurned),
          limit: ANSWERS,
        }),
        ({ items }) => {
          const ids = items.flatMap(({ check, source }) => (source === "overdue_obligation" ? [check] : []));
          return ids.length === 0 ? [] : [look(OPS.namesOfObligations, { ids })];
        },
      ),
      resolved: refreshed(look(OPS.recentlyResolved, {})),
      projects: look(OPS.ownProjects, {}),
      court: look(OPS.courtNotice, {}),
    };
  const feed = look(OPS.readFeed, { order, class: only, after: pageAt(turned), limit: ITEMS });
  return {
    // A later page lapses once the list has changed, so it is left as it is while the member reads it.
    feed: turned.length === 0 ? refreshed(feed) : feed,
    open: refreshed(look(OPS.openItems, {})),
    quieted: look(OPS.whatIQuieted, {}),
    ...asksForActs(memory, now),
  };
}
