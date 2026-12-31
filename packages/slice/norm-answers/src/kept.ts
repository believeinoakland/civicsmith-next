// What a policy that some projects keep to themselves says of others counts for nothing in any other project, though its
// paper is open to all: nobody there may see that there is such a policy (`restrictedTo` of `declareNorm`). `src/bound.ts`
// of `slice/case-checks` goes by the same, so that a leg and an outcome never say two things.
import type { NormId } from "@civicsmith/substrate-norms";
import { ownSight } from "./counts.ts";
import { onceHeld } from "./once.ts";
import { ANY_DAY, adoptionsHeld, boundsHeld, normHeld, overridesHeld, seenAs } from "./recorded.ts";
import type { State } from "./state.ts";

/** Whether a norm that is held is kept from a project. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const isKeptFrom = (state: State, project: string, norm: string): boolean =>
  onceHeld(
    state,
    `kept ${project} ${norm}`,
    () => normHeld(state, norm as NormId).ok && !seenAs(state, ownSight(state, project), norm as NormId),
  );

/** Of these norms, and of what is recorded of them, what is kept from a project: each such norm, and each relation, override
 *  and adoption that names one. One whose event alone it may not see isn't: by its own letter it still tells, though not
 *  when. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
export function keptOf(state: State, project: string, norms: readonly NormId[]): ReadonlySet<string> {
  const isKept = (norm: string) => isKeptFrom(state, project, norm);
  // Whoever asks names both ends of all that may bear, so where none of these is kept nothing is.
  if (!norms.some(isKept)) return new Set();
  return new Set(
    norms.flatMap((norm): readonly string[] => {
      const [bounds, over] = [boundsHeld(state, norm), overridesHeld(state, { norm, path: null, date: ANY_DAY })];
      const named = [
        { id: norm, names: [norm] },
        ...(bounds.ok ? bounds.value : []).map(({ id, from, to }) => ({ id, names: [from.norm, to.norm] })),
        ...(over.ok ? over.value : []).map(({ override: { id, by } }) => ({ id, names: [norm, by.norm] })),
        ...adoptionsHeld(state, norm).map(({ id, act }) => ({ id, names: "norm" in act ? [norm, act.norm] : [norm] })),
      ];
      return named.filter(({ names }) => names.some(isKept)).map(({ id }) => id);
    }),
  );
}
