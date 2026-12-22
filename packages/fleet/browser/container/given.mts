// The clock and the randomness the container's program works with, handed to it where it is started.

import { randomBytes } from "node:crypto";

export type Given = {
  /** The time, in milliseconds since 1970, which never goes back. */
  readonly now: () => number;
  /** Does something once so long has passed, unless what this answers is called before. It keeps no program alive that
   *  has nothing else to do. */
  readonly after: (ms: number, work: () => void) => () => void;
  readonly random: (length: number) => Uint8Array<ArrayBuffer>;
};

/** The machine's own. */
export const machines: Given = {
  now: () => performance.timeOrigin + performance.now(),
  after: (ms, work) => {
    const timer = setTimeout(work, ms).unref();
    return () => clearTimeout(timer);
  },
  random: (length) => new Uint8Array(randomBytes(length)),
};

/** Waits so long. */
export const sleep = ({ after }: Given, ms: number): Promise<void> => new Promise((resolve) => void after(ms, resolve));

/** What some work comes to, or `null` where it has come to nothing within the time given. The work itself goes on. */
export const within = <T,>(given: Given, ms: number, work: Promise<T>): Promise<T | null> =>
  Promise.race([work, sleep(given, ms).then(() => null)]);
