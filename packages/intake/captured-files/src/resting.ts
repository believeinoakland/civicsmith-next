// What both consumers keep alike: one run at a time, by a claim, and a rest while another run has it or the files can't
// be reached. The rest is kept with the rows, so that wakes and dues asked afresh tell it.
import { compareInstants, type Instant } from "@civicsmith/kernel-grammar";
import { acquireClaim, releaseClaim } from "@civicsmith/kernel-store";
import { ITSELF, keep, type State } from "./state.ts";
import { must, REST, TERM } from "./values.ts";

/** Why a run stopped: it did what it could, or the files could not be reached. */
export type Ended = { readonly endedRows: boolean; readonly isReachable: boolean };

/** Until when a consumer rests, where that is still to come. */
export function restsUntil(state: State, name: string, now: Instant): Instant | null {
  const until = state.kept(`${name} rests`);
  return until !== null && compareInstants(until as Instant, now) > 0 ? (until as Instant) : null;
}
/** The later of when a consumer wants to run and the end of its rest. */
export function afterRest(state: State, name: string, now: Instant, wants: Instant | null): Instant | null {
  const rest = restsUntil(state, name, now);
  return wants === null || rest === null || compareInstants(wants, rest) > 0 ? wants : rest;
}

// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
/** Does a consumer's work under its claim. A run that finds the claim taken yields, and rests until it expires. */
export async function claimed(state: State, name: string, work: () => Promise<Ended>): Promise<boolean> {
  const claim = acquireClaim(state.given.store, name, ITSELF, TERM);
  if (!claim.ok) {
    if (claim.code !== "claim_held") must(claim, "a consumer's claim");
    const { until } = claim;
    state.write((tx) => keep(tx, `${name} rests`, until ?? state.instant(TERM)));
    return false;
  }
  try {
    const { endedRows, isReachable } = await work();
    if (!isReachable) state.write((tx) => keep(tx, `${name} rests`, state.instant(REST)));
    return endedRows;
  } finally {
    releaseClaim(state.given.store, claim.value);
  }
}
