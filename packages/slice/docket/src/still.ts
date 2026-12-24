// Section D: what still holds something removed; and the consumer that hears of it and of conflicts.
import type { HolderTold, InformationId } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import type { EntryDay } from "@civicsmith/slice-publication";
import { conflictsHeard } from "./owed.ts";
import { PHASE, type State } from "./state.ts";

/** What still holds something removed, told by the ground and the day alone: an edition or an entry of a case, or a
 *  document of the record with whom it is told to. `id` tells nothing. */
export type StillOpen = {
  readonly id: string;
  readonly ground: Exclude<ExpungeGround["ground"], "confidential">;
  readonly day: EntryDay;
  readonly at: Instant;
} & (
  | {
      readonly about: "published";
      readonly case: Id<"CASE">;
      readonly project: Id<string>;
      readonly of: { readonly edition: number } | { readonly entry: number };
    }
  | { readonly about: "document"; readonly document: InformationId; readonly tell: HolderTold }
);
/** What stands of these now that the call may be told of, in an order that stays. */
export const stillOpen = (_state: State, _ctx: CallContext): readonly StillOpen[] => {
  throw new Error("not built");
};

/** One feed read by the consumer: whether something of it waits, and the taking of a bounded batch, which answers
 *  whether it ended any. */
export type Feed = { readonly waits: (state: State) => boolean; readonly take: (state: State) => Promise<boolean> };
export const removalsHeard: Feed = { waits: () => false, take: async () => false };

const FEEDS: readonly Feed[] = [conflictsHeard, removalsHeard];
export const lateConsumer = (state: State): ConsumerSpec => {
  const waits = () => FEEDS.some((feed) => feed.waits(state));
  return {
    name: "docket-late",
    phase: PHASE,
    wake: (now) => (waits() ? now : null),
    due: () => (waits() ? "every_firing" : null),
    holdsItself: false,
    async run() {
      let endedRows = false;
      for (const feed of FEEDS) if (feed.waits(state)) endedRows = (await feed.take(state)) || endedRows;
      return { endedRows };
    },
  };
};
