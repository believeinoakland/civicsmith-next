// How a step is tried whose failure may pass, how long a run has a document, and how long it goes on. Nothing else in
// the package holds a figure of these.
import type { StepFailed } from "@civicsmith/found-reading";
import { STEP_TRIES } from "./declare.ts";

const MINUTE = 60_000;
/** The platform lets a call by an alarm run for a quarter of an hour, so a run whose claim is over is over itself. Three
 *  such ends are within the hour in which a step is tried. */
// canon:amzw46 — A claim carries its time and expires by itself
export const CLAIM = 20 * MINUTE;
/** How long after its first failure, and its second, a step is tried again. */
const WAITS: readonly number[] = [2 * MINUTE, 15 * MINUTE];
export const waitAfter = (tries: number): number => WAITS[tries - 1] ?? 0;
/** How soon an end is tried again that could not be written though its kind's reader was left out. */
export const DAY = 24 * 60 * MINUTE;
/** How soon it is asked again whether a file's bytes are those captured, while they are being read. */
export const JUDGING = 5 * MINUTE;
/** What a document stands still by while file safety judges its bytes. */
export const UNDER_WAY = "under_way";
/** A run takes up no further step once it has gone on so long: other consumers wait for the same firing. */
export const RUN = 20_000;

/** The code of a step in which the platform ended the program: nothing of it is left to say more. */
export const ENDED = "reader-ended";
/** The code of a step in which this program failed by itself. */
export const THREW = "program_failed";

export const isGivenUp = (tries: number): boolean => tries > STEP_TRIES;
export const mayTryAgain = (tries: number): boolean => tries < STEP_TRIES;
/** What the ladder is told of a step that was tried as often as it is, by what the last try left. That this program was
 *  ended as it waited for a worker says nothing of what the worker was asked. */
export const givenUp = (stalled: string | null, isWorkers: boolean): StepFailed => ({
  ok: false,
  code: stalled ?? ENDED,
  again: false,
  ended: !isWorkers && (stalled === null || stalled === ENDED),
});
