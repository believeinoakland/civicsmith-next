// Whether evidence is separate: what the grounds of a basis share upstream, and which legs are independent evidence.
// The two questions read two lists, and neither answers for the other.

import type { EvidenceSources, Independence, Origin, Origins } from "../contract.ts";

const keyOf = (one: { readonly kind: string; readonly ref: string }): string => JSON.stringify([one.kind, one.ref]);

// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
export function independenceOf(
  legs: readonly { readonly ground: string | null; readonly origins: Origins }[],
): Independence {
  const grounds = new Map<string, Map<string, Origin>>();
  let complete = true;
  for (const { ground, origins } of legs) {
    if (ground === null) continue;
    const held = grounds.get(ground) ?? new Map<string, Origin>();
    grounds.set(ground, held);
    complete &&= origins.complete;
    for (const { kind, ref, undetermined } of origins.found) {
      const key = keyOf({ kind, ref });
      // A ground comes from it for certain when any one of its legs does.
      const certain = !undetermined || held.get(key)?.undetermined === false;
      held.set(key, { kind, ref, undetermined: !certain });
    }
  }
  if (grounds.size < 2) return { state: "not_asked", shared: [] };

  const shared: Independence["shared"][number][] = [];
  const listed = [...grounds];
  for (const [place, [first, held]] of listed.entries())
    for (const [second, other] of listed.slice(place + 1)) {
      const through: Origin[] = [];
      for (const [key, origin] of held) {
        const match = other.get(key);
        if (match !== undefined) through.push({ ...origin, undetermined: origin.undetermined || match.undetermined });
      }
      if (through.length > 0) shared.push({ first, second, through });
    }
  if (shared.some((pair) => pair.through.some((origin) => !origin.undetermined))) return { state: "shared", shared };
  return { state: shared.length > 0 || !complete ? "undetermined" : "independent", shared };
}

// canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
// canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
export function independentLegs(legs: readonly EvidenceSources[]): readonly (readonly number[])[] {
  const sources = legs.map((leg) => (leg.complete ? new Set(leg.found.map(keyOf)) : null));
  return sources.map((own, place) => {
    const beside: number[] = [];
    if (own === null) return beside;
    for (const [other, theirs] of sources.entries())
      if (other !== place && theirs !== null && ![...own].some((key) => theirs.has(key))) beside.push(other);
    return beside;
  });
}
