// The requests for capture that a sweep's orders made, as `intake/gathering` keeps them.
import type { CaptureRequest, StandingOrder } from "@civicsmith/intake-gathering";
import { requestsUnder } from "@civicsmith/intake-gathering";
import { type ActId, addressKey } from "@civicsmith/slice-standing-acts";
import type { SweepsState } from "./state.ts";
import { msOf } from "./values.ts";

export const directing = (sweep: ActId): StandingOrder["directedBy"] => ({
  directed: "act",
  kind: "sweep",
  act: sweep,
});

/** Every request of a sweep, the newest first. */
function* requestsOf(state: SweepsState, sweep: ActId): Generator<CaptureRequest> {
  for (let after: string | null = null; ; ) {
    const page = requestsUnder(state.given.gathering, directing(sweep), after, 200);
    if (!page.ok) return;
    yield* page.value.items;
    if (page.value.next === null) return;
    after = page.value.next;
  }
}

/** The request a sweep made for an address since an instant, where a run was stopped before it could note it. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function requestSince(state: SweepsState, sweep: ActId, address: string, since: number): CaptureRequest | null {
  const key = addressKey(address);
  for (const one of requestsOf(state, sweep)) {
    if (msOf(one.asked) < since) return null;
    if (addressKey(one.address) === key) return one;
  }
  return null;
}

/** A request a sweep made, by its id. */
export function requestOf(state: SweepsState, sweep: ActId, request: string): CaptureRequest | null {
  for (const one of requestsOf(state, sweep)) if (one.request === request) return one;
  return null;
}
