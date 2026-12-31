// What a policy that some projects keep to themselves says of others counts for nothing in any other project, though its
// paper is open to all: nobody there may see that there is such a policy (`restrictedTo` of `declareNorm`). `src/kept.ts`
// of `slice/norm-answers` goes by the same, so that a leg and an outcome never say two things.
import type { CallContext } from "@civicsmith/kernel-ops";
import { adoptionsOf, type BindingTurnsOn } from "@civicsmith/substrate-norm-binding";
import { type NormId, normOf, overridesAt, relationsAt } from "@civicsmith/substrate-norms";
import type { State } from "./state.ts";

type IsKept = (norm: string) => boolean;
/** An override is listed by its owner whatever day is asked. */
const ANY_DAY = "2000-01-01";

/** Whether a norm that is held is kept from a project, by that one's own sight. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function keptFrom({ given }: State, own: CallContext): IsKept {
  const known = new Map<string, boolean>();
  return (norm) => {
    const isSeenBy = (sight: CallContext) => normOf(given.norms, sight, norm as NormId).ok;
    const is = known.get(norm) ?? (isSeenBy(given.whole()) && !isSeenBy(own));
    known.set(norm, is);
    return is;
  };
}
/** Of the norms that lead to one, the first of them, those that do so by none that is kept from the project. */
export function leadingHere(leads: readonly BindingTurnsOn[], isKept: IsKept): readonly BindingTurnsOn[] {
  const here = new Set(leads.slice(0, 1).map(({ norm }) => norm));
  // Those found on the way are gone through too: a set gives what is added to it while it is read.
  for (const one of here)
    for (const { norm: by } of leads.find(({ norm }) => norm === one)?.provisions ?? []) if (!isKept(by)) here.add(by);
  return leads.filter(({ norm }) => here.has(norm));
}
/** Of these norms, and of what is recorded of them, what is kept from the project: each such norm, and each relation,
 *  override and adoption that names one. One whose event alone it may not see isn't: by its own letter it still tells,
 *  though not when. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
export function keptOf({ given }: State, isKept: IsKept, norms: readonly NormId[]): ReadonlySet<string> {
  // Whatever names one is recorded of another of these, by which that one is found.
  if (!norms.some(isKept)) return new Set();
  const whole = given.whole();
  return new Set(
    [...new Set(norms)].flatMap((norm): readonly string[] => {
      const bounds = relationsAt(given.norms, whole, norm, "temporal");
      const over = overridesAt(given.norms, whole, { norm, path: null, date: ANY_DAY });
      const adopted = adoptionsOf(given.bindings, whole, norm);
      const named = [
        { id: norm, names: [norm] },
        ...(bounds.ok ? bounds.value : []).map(({ id, from, to }) => ({ id, names: [from.norm, to.norm] })),
        ...(over.ok ? over.value : []).map(({ override: { id, by } }) => ({ id, names: [norm, by.norm] })),
        ...(adopted.ok ? adopted.value : []).map(({ adoption: { id, act } }) => ({
          id,
          names: "norm" in act ? [norm, act.norm] : [norm],
        })),
      ];
      return named.filter(({ names }) => names.some(isKept)).map(({ id }) => id);
    }),
  );
}
