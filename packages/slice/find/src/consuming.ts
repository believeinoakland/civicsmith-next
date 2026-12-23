// Find's consumers: the one that keeps the index up to what the record and acquisition hold, and the one that lets
// selections go.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, type Phase, parsePhase } from "@civicsmith/kernel-scheduler";
import type { FindConsumer } from "../contract.ts";
import { must } from "./outcome.ts";
import { isBehind, takeIn } from "./projecting.ts";
import { nextEnd, sweep } from "./selections.ts";
import type { FindState } from "./state.ts";
import { bringTexts, owesText } from "./text-index.ts";
import { at } from "./values.ts";

/** The index is brought up after what a firing captured, read and wrote. */
const PROJECTING: Phase = must(parsePhase(6), "the phase of the index");
const SWEEPING: Phase = must(parsePhase(8), "the phase of the selections");
/** How many steps one run takes before it leaves the rest to the next: pages of what changed, and documents whose text
 *  is brought up. The platform's clock stands still while a program works, so that no run can tell its own length. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
const RUN_STEPS = 60;

/** Says whether another step may be taken, so many times. */
const stepsOf = (most: number): (() => boolean) => {
  let taken = 0;
  return () => taken++ < most;
};

/** Brings the index up by one run's work, answering whether anything was done. */
export function bringUp(state: FindState): boolean {
  const isTime = stepsOf(RUN_STEPS);
  const [took, brought] = [takeIn(state, isTime), bringTexts(state, isTime)];
  return took || brought;
}
export const isOwed = (state: FindState): boolean => owesText(state) || isBehind(state);

const consumer = (name: FindConsumer, phase: Phase, due: () => Instant | null, run: () => boolean): ConsumerSpec => ({
  name,
  phase,
  holdsItself: false,
  wake: due,
  due,
  run: async () => ({ endedRows: run() }),
});

// canon:m7q03v — What hangs on the alarm
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const consumers = (state: FindState): readonly ConsumerSpec[] => [
  consumer(
    "find-projection",
    PROJECTING,
    () => (isOwed(state) ? state.instant() : null),
    () => bringUp(state),
  ),
  consumer(
    "selection-sweep",
    SWEEPING,
    () => {
      const end = nextEnd(state);
      return end === null ? null : at(end);
    },
    () => sweep(state),
  ),
];
