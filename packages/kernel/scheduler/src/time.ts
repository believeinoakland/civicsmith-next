// Instants as the alarm counts them, and the one timer a firing waits on.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";

// The runtime's timers, present in Workers and in Node alike. The package compiles without either runtime's types,
// so the two functions it uses are declared here.
declare global {
  function setTimeout(callback: () => void, milliseconds: number): unknown;
  function clearTimeout(handle: unknown): void;
}

/** Milliseconds since the epoch of an instant; an instant is made only by grammar's parser or `instantAt`, so it
 *  always names a real moment. */
export const epochOf = (instant: Instant): number => Date.parse(instant);

/** The instant at milliseconds since the epoch, written to the millisecond. */
export const instantOf = (epochMilliseconds: number): Instant => instantAt(epochMilliseconds, "millisecond");

/** Settles with `true` when the promise settles within the milliseconds given, or with `false` when they pass first.
 *  The promise is left running either way; its outcome is read where it is kept. */
export async function settlesWithin(promise: Promise<unknown>, milliseconds: number): Promise<boolean> {
  let handle: unknown;
  const elapsed = new Promise<false>((resolve) => {
    handle = setTimeout(() => resolve(false), Math.max(0, milliseconds));
  });
  try {
    return await Promise.race([
      promise.then(
        () => true as const,
        () => true as const,
      ),
      elapsed,
    ]);
  } finally {
    clearTimeout(handle);
  }
}
