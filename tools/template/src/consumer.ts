// The consumer that removes the words written on a document expunged. It reads the feed of `intake/withholding` by a position
// of its own, does a piece before it marks it done, and may be stopped at any instant or run twice.
import type { CaptureFeedPosition } from "@civicsmith/intake-capture";
import { documentsGone } from "@civicsmith/intake-withholding";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { askHold, sql } from "@civicsmith/kernel-store";
import { removeWords } from "./acts.ts";
import { keep, type State } from "./state.ts";
import { NOTE } from "./tables.ts";
import { accept, must } from "./values.ts";

const FEED = "documents gone";
const BATCH = 20;

const after = (state: State): CaptureFeedPosition | null => {
  const held = state.kept(FEED);
  return held === null ? null : (Number(held) as CaptureFeedPosition);
};
const isOwed = (state: State): boolean => documentsGone(state.given.withholding, after(state), 1).gone.length > 0;

export const goneConsumer = (state: State): ConsumerSpec => ({
  name: "notes-gone",
  // After the packages whose feeds it reads: intake's consumers come before it.
  phase: must(parsePhase(6), "the phase"),
  // Both are asked afresh from what is held, never remembered; with nothing owed it wants no alarm.
  wake: (now: Instant) => (isOwed(state) ? now : null),
  due: () => (isOwed(state) ? "every_firing" : null),
  holdsItself: false,
  async run() {
    const { gone } = documentsGone(state.given.withholding, after(state), BATCH);
    for (const one of gone) {
      const over = { form: "bundle", bundle: one.document } as const;
      const done = await askHold(state.given.store, over, (hold) =>
        state.transact(null, (tx) => {
          for (const { note } of state.rows(sql`SELECT note FROM ${NOTE} WHERE document = ${one.document}`)) {
            const removed = removeWords(state, tx, String(note), one.ground, one.by, hold);
            if (!removed.ok) return removed;
          }
          keep(tx, FEED, one.position);
          return accept(true);
        }),
      );
      // One that a hold stops waits for its end: it isn't marked, so nothing after it is read, and a later run tries it.
      if (!done.ok) return { endedRows: false };
    }
    return { endedRows: gone.length > 0 };
  },
});
