// The shared cache, asked with patience before anything runs: a lookup that wasn't answered says nothing of whether a
// test has passed, so it is made again, and where the cache can't be reached whoever asks is told so (`gaveUp`) and
// decides. Once given up it is asked nothing more, so that an outage costs a run one wait and not one for each lookup.

import { READ_MS, type Store, whyOf } from "./stores.ts";

export type Patient = Store & {
  /** Why it was given up, or null while every lookup was answered. */
  readonly gaveUp: () => string | null;
};
export type Limits = {
  /** For how long lookups may fail without one answer between. */
  readonly quietMs: number;
  /** For how long after the first failure lookups may go on failing at all. */
  readonly mostMs: number;
};

/** The longest pause before a lookup is made again; the first is a second. */
const PAUSE_MS = 10_000;

/** `say` is told once that lookups fail and are made again. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
export function patiently(
  store: Store,
  { quietMs, mostMs }: Limits,
  say: (line: string) => void,
  now: () => number = Date.now,
  wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms)),
): Patient {
  let first: number | null = null;
  let failing: number | null = null;
  let hasSaid = false;
  let gaveUp: string | null = null;
  return {
    name: store.name,
    keep: (hash, body, within) => store.keep(hash, body, within),
    gaveUp: () => gaveUp,
    async read(hash) {
      for (let round = 1; ; round++) {
        if (gaveUp !== null) throw new Error(gaveUp);
        const asked = now();
        try {
          const answer = await store.read(hash, round === 1 ? READ_MS : 2 * READ_MS);
          failing = null;
          return answer;
        } catch (error) {
          first ??= asked;
          failing ??= asked;
          if (now() - failing >= quietMs || now() - first >= mostMs) gaveUp ??= whyOf(error);
          else if (!hasSaid) {
            hasSaid = true;
            say(`The record of passes didn't answer (${whyOf(error)}): asking again.`);
          }
        }
        if (gaveUp === null) await wait(Math.min(1000 * 2 ** (round - 1), PAUSE_MS));
      }
    },
  };
}
