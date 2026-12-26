// The one consumer, `action-holds`: each of its pieces of work says whether it has anything to do, and does a bounded
// batch, written before it is marked done, so that it may be stopped at any instant and run twice.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import { clear, toClear } from "./clearing.ts";
import { hasMovedOnDocket, takeMarks } from "./marked.ts";
import { hasRemovals, takeRemovals } from "./removed.ts";
import type { State } from "./state.ts";
import { must } from "./values.ts";

const BATCH = 20;
const NAME: C.LitigationHoldsConsumer = "action-holds";

/** One piece of work: when it next wants doing, `null` for never as things stand, and a batch of it, answering whether
 *  it did any. */
type Work = {
  readonly wanted: (state: State, now: Instant) => Instant | null;
  readonly batch: (state: State, most: number) => Promise<boolean> | boolean;
};
const RELEASED: Work = {
  wanted: (state, now) => (toClear(state, 1).length > 0 ? now : null),
  batch: (state, most) => {
    const all = toClear(state, most);
    for (const hold of all) clear(state, hold);
    return all.length > 0;
  },
};
const FILINGS: Work = {
  wanted: (state, now) => (hasMovedOnDocket(state) ? now : null),
  batch: takeMarks,
};
const REMOVALS: Work = {
  wanted: (state, now) => (hasRemovals(state) ? now : null),
  batch: takeRemovals,
};
const WORKS: readonly Work[] = Object.freeze([RELEASED, FILINGS, REMOVALS]);

// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
const wanted = (state: State, now: Instant): Instant | null =>
  WORKS.map((work) => work.wanted(state, now))
    .filter((at) => at !== null)
    .sort((a, b) => Date.parse(a) - Date.parse(b))[0] ?? null;

export const holdsConsumer = (state: State): ConsumerSpec => ({
  name: NAME,
  // After the packages whose feeds it reads.
  phase: must(parsePhase(8), "the phase"),
  wake: (now) => wanted(state, now),
  due: (now) => wanted(state, now),
  holdsItself: false,
  async run() {
    let endedRows = false;
    for (const work of WORKS) endedRows = (await work.batch(state, BATCH)) || endedRows;
    return { endedRows };
  },
});
