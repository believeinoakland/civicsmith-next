// The two consumers. Each is a list of kinds of work, and each kind says by itself, from the rows as they are, when the
// first of it is due; so a consumer wakes at the earliest, and with nothing owed wants no alarm.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { soundArchives } from "./archives.ts";
import { partsToCome } from "./bringing.ts";
import { owedLooks } from "./looked.ts";
import { unreadPages } from "./reading.ts";
import type { State } from "./state.ts";
import { openArchives } from "./unpack.ts";
import { staleUploads } from "./uploads.ts";
import { must } from "./values.ts";
import { passing, turns } from "./working.ts";

/** A kind of work: when the first piece of it is due, in milliseconds, `null` for none; and a batch of it, what has
 *  waited longest first, answering whether it ended any. */
export type Work = {
  readonly wake: (state: State) => number | null;
  readonly run: (state: State, ctx: CallContext) => Promise<boolean>;
};
/** What each consumer does, in the order it does it. */
const CONTINUE: readonly Work[] = [passing, unreadPages, turns, partsToCome, owedLooks, staleUploads];
const UNPACK: readonly Work[] = [soundArchives, openArchives];

// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
const consumer = (state: State, name: string, works: readonly Work[]): ConsumerSpec => {
  const first = (): Instant | null => {
    const wakes = works.map((work) => work.wake(state)).filter((at) => at !== null);
    return wakes.length === 0 ? null : instantAt(Math.min(...wakes), "millisecond");
  };
  return {
    name,
    // After the packages beneath, whose work it goes on from.
    phase: must(parsePhase(3), "the phase"),
    wake: first,
    due: first,
    holdsItself: false,
    async run(ctx) {
      let endedRows = false;
      for (const work of works) {
        const at = work.wake(state);
        if (at !== null && at <= state.now()) endedRows = (await work.run(state, ctx)) || endedRows;
      }
      return { endedRows };
    },
  };
};
export const consumersOf = (state: State): readonly ConsumerSpec[] => [
  consumer(state, "capture-continue", CONTINUE),
  consumer(state, "capture-unpack", UNPACK),
];
