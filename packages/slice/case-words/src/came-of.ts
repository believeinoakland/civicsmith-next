// What a case states that came of an act, where it tells of the act itself.

import { compare, type DateTime } from "@civicsmith/found-civil-time";
import type { CameOf } from "../contract.ts";

type Place = { readonly determination: number; readonly norm: number };
type Told = { readonly act: { readonly what: string; readonly office: string; readonly when: DateTime | null } };

/** Whether two determinations are of acts that the case tells alike, so that a reader can't tell them apart: in the same
 *  words, with no dates that show one to be the later. */
function areAlike(one: Told | undefined, other: Told | undefined): boolean {
  if (one === undefined || other === undefined) return false;
  const [first, second] = [one.act, other.act];
  if (first.what !== second.what || first.office !== second.office) return false;
  const stands = first.when && second.when && compare(first.when, second.when);
  return stands !== "before" && stands !== "after";
}
/** Whether the case says that one of two determinations' acts cured the other, which is then another act. */
const isCureOf = (outcomes: readonly { readonly is: string }[], one: number, other: number): boolean =>
  outcomes.some((outcome) => {
    if (outcome.is !== "cure") return false;
    const { breach, curedBy } = outcome as unknown as { readonly breach: Place; readonly curedBy: Place };
    const [broke, cured] = [breach.determination, curedBy.determination];
    return (broke === one && cured === other) || (broke === other && cured === one);
  });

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
    if (
      isAlike &&
      (!areAlike(determinations[determination], determinations[breach.determination]) ||
        isCureOf(outcomes, determination, breach.determination))
    )
      return [];
    // An act undone is undone whichever of its rules the undoing was carried for.
    const isOfIt = norm === null || outcome.is === "undone" || (!isAlike && breach.norm === norm);
    return isOfIt ? [{ place, outcome: outcome as CameOf<O>["outcome"], isAlike }] : [];
  });
