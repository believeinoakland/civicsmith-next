// A consumer of the scheduler's. What each has to do is found from the tables whenever it is asked, and each marks when
// it began before it does anything, so one that fails or is cut short waits its turn and never keeps the alarm firing.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { instantOf } from "./instants.ts";
import { type MarkName, mark, setMark } from "./marks.ts";
import { must } from "./outcome.ts";
import type { Running } from "./running.ts";

const PHASE = must(parsePhase(0), "the consumers' phase");

export const ranAt = (state: Running, name: MarkName): number | null => {
  const held = mark(state, name);
  return held === null ? null : Number(held);
};

/** A consumer that is due when it next has something to do. */
export function consumer<S extends Running>(
  state: S,
  name: string,
  ran: MarkName,
  next: (state: S, ran: number | null) => number | null,
  run: (state: S, ctx: CallContext) => Promise<void>,
): ConsumerSpec {
  const when = (now: Instant): Instant | null => {
    const at = next(state, ranAt(state, ran));
    return at === null ? null : instantOf(Math.max(at, Date.parse(now)));
  };
  return {
    name,
    phase: PHASE,
    wake: when,
    due: when,
    run: async (ctx) => {
      setMark(state, ran, String(state.nowMs()));
      await run(state, ctx);
      return { endedRows: false };
    },
    holdsItself: false,
  };
}
