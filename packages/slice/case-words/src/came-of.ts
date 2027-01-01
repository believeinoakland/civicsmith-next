// What a case states that came of an act, where it tells of the act itself.

import type { CameOf } from "../contract.ts";

type Place = { readonly determination: number; readonly norm: number };
type Told = { readonly act: { readonly what: string; readonly office: string } };

/** Whether two determinations are of acts that the case tells alike, so that a reader can't tell them apart. */
const areAlike = (one: Told | undefined, other: Told | undefined): boolean =>
  one !== undefined && other !== undefined && one.act.what === other.act.what && one.act.office === other.act.office;

// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export const cameOf = <O extends { readonly is: string }>(
  outcomes: readonly O[],
  { determination, norm }: { readonly determination: number; readonly norm: number | null },
  determinations: readonly Told[],
): readonly CameOf<O>[] =>
  outcomes.flatMap((outcome, place) => {
    if (!("breach" in outcome)) return [];
    const breach = outcome.breach as Place;
    const isAlike = breach.determination !== determination;
    if (isAlike && !areAlike(determinations[determination], determinations[breach.determination])) return [];
    // An act undone is undone whichever of its rules the undoing was carried for.
    const isOfIt = norm === null || outcome.is === "undone" || (!isAlike && breach.norm === norm);
    return isOfIt ? [{ place, outcome: outcome as CameOf<O>["outcome"], isAlike }] : [];
  });
