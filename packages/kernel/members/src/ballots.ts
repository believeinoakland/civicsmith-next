// How a ballot stands, on who administers the team as on who owns a project, and the order in which what waits is told.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type { BallotTally } from "../contract.ts";

/** How a ballot stands among those who have a part in it, of whom `able` says who can act now. One that has all it needs
 *  waits for any of these: it carries only at an act, and whoever had yet to act has gone. */
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
export function tallyOf(
  parties: readonly Actor[],
  voters: readonly string[],
  needed: number,
  able: (handle: Actor) => boolean,
): BallotTally {
  const acted = parties.filter((handle) => voters.includes(handle));
  const ready = parties.filter(able);
  const yetToAct = ready.filter((handle) => !voters.includes(handle));
  return {
    acted,
    awaited: acted.length >= needed ? ready : yetToAct,
    needed,
    eligible: acted.length + yetToAct.length,
  };
}

/** Orders what waits, the oldest first; what began at one instant keeps its order. */
export const oldestFirst = (a: { readonly at: Instant }, b: { readonly at: Instant }): number =>
  a.at === b.at ? 0 : a.at < b.at ? -1 : 1;
