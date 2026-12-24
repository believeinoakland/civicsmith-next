// The three consumers. Each asks its wake and its due afresh from what is held, never remembers either, and may be stopped
// at any instant or run twice.
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
import type { Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { markOwed, nextOwed } from "./calibrating/index.ts";
import { partsWorkers } from "./parts/index.ts";
import { takeTurns, type Workers, wakeOf } from "./queue.ts";
import { readingWorkers } from "./reading/index.ts";
import { followUse, standingWorkers, useWaits } from "./standing/index.ts";
import { nothingReads } from "./standing.ts";
import type { State } from "./state.ts";
import { must } from "./values.ts";

/** Which section does each kind of work. */
export const WORKERS: Workers = { ...readingWorkers, ...partsWorkers, ...standingWorkers };

const consumer = (
  name: string,
  phase: number,
  wake: (now: Instant) => Instant | null,
  run: ConsumerSpec["run"],
): ConsumerSpec => ({ name, phase: must(parsePhase(phase), "the phase"), wake, due: wake, run, holdsItself: false });

/** In the order they run in one firing: what a reading ends is asked for next. Nothing rests on it. */
export const consumers = (state: State): readonly ConsumerSpec[] => [
  consumer(
    "text-reading",
    5,
    (now) => {
      if (nothingReads(state) !== null) return null;
      return useWaits(state) ? now : wakeOf(state, "reading", now);
    },
    async (ctx) => {
      if (nothingReads(state) !== null) return { endedRows: false };
      const hasFollowed = followUse(state, ctx);
      const { endedRows } = await takeTurns(state, ctx, "reading", WORKERS);
      return { endedRows: hasFollowed || endedRows };
    },
  ),
  consumer(
    "text-asked",
    6,
    (now) => wakeOf(state, "asked", now),
    (ctx) => takeTurns(state, ctx, "asked", WORKERS),
  ),
  consumer(
    "text-calibration",
    7,
    () => nextOwed(state),
    async () => {
      markOwed(state);
      return { endedRows: true };
    },
  ),
];
