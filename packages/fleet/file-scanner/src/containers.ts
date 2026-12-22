// Asking a container: what it answers when it does what was asked, within the time it is given, and nothing else.

import type { ContainerFetch, Deps } from "./deps.ts";
import type { ReadOutcome } from "./store.ts";
import { isFields } from "./wire.ts";

const MINUTE = 60_000;
/** What a container is given to remove what it was sent. */
export const TIDY_MS = MINUTE;

/** The work's answer, or null once `ms` have passed: work that never ends holds nothing up. */
export const within = <T>(deps: Deps, ms: number, work: Promise<T>): Promise<T | null> =>
  Promise.race([work, deps.limit(ms).then(() => null)]);

/** Asks a container: its answer when it says it did what was asked, else null: out of reach, out of time, refusing and
 *  unreadable alike. */
export type Asking = <T extends { readonly ok: true }>(
  path: string,
  init?: Parameters<ContainerFetch>[1],
) => Promise<T | null>;

/** A container to be asked any number of things within `ms` together; past that nothing more is asked of it. */
export function asking(deps: Deps, container: ContainerFetch, ms: number): Asking {
  let late = false;
  const limit = deps.limit(ms).then(() => {
    late = true;
    return null;
  });
  const ask = async <T>(path: string, init: Parameters<ContainerFetch>[1]): Promise<T | null> => {
    try {
      const body: unknown = await (await container(path, init)).json();
      return isFields(body) && body.ok === true ? (body as unknown as T) : null;
    } catch {
      return null;
    }
  };
  return async <T>(path: string, init?: Parameters<ContainerFetch>[1]): Promise<T | null> => {
    if (late) {
      await init?.body?.cancel().catch(() => {});
      return null;
    }
    return Promise.race([ask<T>(path, init), limit]);
  };
}

/** How reading a target ended, asked once its reader has answered: an answer that came before the file was read whole
 *  leaves it undecided, and that is said at once rather than waited on. */
export const endedBy = (outcome: Promise<ReadOutcome>, deps: Deps): Promise<ReadOutcome | "unread"> =>
  Promise.race([outcome, deps.wait(0).then(() => "unread" as const)]);
