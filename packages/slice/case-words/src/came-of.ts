// What a case states that came of an act, where it tells of the act itself.

import type { CameOf } from "../contract.ts";

type Place = { readonly determination: number; readonly norm: number };

// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export const cameOf = <O extends { readonly is: string }>(
  outcomes: readonly O[],
  { determination, norm }: { readonly determination: number; readonly norm: number | null },
): readonly CameOf<O>[] =>
  outcomes.flatMap((outcome, place) => {
    if (!("breach" in outcome)) return [];
    const breach = outcome.breach as Place;
    // An act undone is undone whichever of its rules the undoing was carried for.
    const isOfIt =
      breach.determination === determination && (norm === null || breach.norm === norm || outcome.is === "undone");
    return isOfIt ? [{ place, outcome: outcome as CameOf<O>["outcome"] }] : [];
  });
