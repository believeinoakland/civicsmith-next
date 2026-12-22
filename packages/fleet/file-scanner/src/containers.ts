// Asking a container: what it answers when it does what was asked, and nothing else.

import type { ContainerFetch, Deps } from "./deps.ts";
import type { ReadOutcome } from "./store.ts";
import { isFields } from "./wire.ts";

/** A container's answer when it says it did what was asked, else null: out of reach, refusing and unreadable alike. */
export async function askContainer<T extends { readonly ok: true }>(
  container: ContainerFetch,
  path: string,
  init?: Parameters<ContainerFetch>[1],
): Promise<T | null> {
  try {
    const body: unknown = await (await container(path, init)).json();
    return isFields(body) && body.ok === true ? (body as unknown as T) : null;
  } catch {
    return null;
  }
}

/** How reading a target ended, asked once its reader has answered: an answer that came before the file was read whole
 *  leaves it undecided, and that is said at once rather than waited on. */
export const endedBy = (outcome: Promise<ReadOutcome>, deps: Deps): Promise<ReadOutcome | "unread"> =>
  Promise.race([outcome, deps.wait(0).then(() => "unread" as const)]);
