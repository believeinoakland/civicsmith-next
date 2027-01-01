// The consumer `action-holds`: each of its pieces of work says whether it has anything to do, and does a bounded
// batch, written before it is marked done, so that it may be stopped at any instant and run twice.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import { clear, toClear } from "./clearing.ts";
import { hasMovedOnDocket, takeMarks } from "./marked.ts";
import { hasRemovals, takeRemovals } from "./removed.ts";
import type { State } from "./state.ts";
import { answersUntil, forgetAnswers } from "./told.ts";
import { accept, eachInTurn, must } from "./values.ts";

const BATCH = 20;
const NAME: C.LitigationHoldsConsumer = "action-holds";

/** One piece of work: whether it wants doing as things stand, and a batch of it, answering whether it did any. One that
 *  fails stops no other. */
type Work = {
  readonly wanted: (state: State) => boolean;
  readonly batch: (state: State, most: number) => boolean;
};
const RELEASED: Work = {
  wanted: (state) => toClear(state, 1).length > 0,
  batch: (state, most) => {
    const all = toClear(state, most);
    for (const hold of all) clear(state, hold);
    return all.length > 0;
  },
};
const FILINGS: Work = { wanted: hasMovedOnDocket, batch: takeMarks };
const REMOVALS: Work = { wanted: hasRemovals, batch: takeRemovals };
const WORKS: readonly Work[] = Object.freeze([RELEASED, FILINGS, REMOVALS]);

// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
const wanted = (state: State, now: Instant): Instant | null =>
  eachInTurn(WORKS, (work) => work.wanted(state)) ? now : null;

export const holdsConsumer = (state: State): ConsumerSpec => ({
  name: NAME,
  // After the packages whose feeds it reads.
  phase: must(parsePhase(8), "the phase"),
  wake: (now) => wanted(state, now),
  // What members said of their own things goes after a day, on a firing that comes anyway.
  due: (now) => wanted(state, now) ?? answersUntil(state),
  holdsItself: false,
  async run() {
    if (answersUntil(state) !== null)
      state.transact(null, (tx) => {
        forgetAnswers(state, tx);
        return accept(true);
      });
    return { endedRows: eachInTurn(WORKS, (work) => work.batch(state, BATCH)) };
  },
});
