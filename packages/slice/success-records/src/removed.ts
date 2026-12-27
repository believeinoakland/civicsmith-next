// What whoever prepares a case is told went of what the norms of a determination rest on: a passage of a letter having been
// removed, "in force" or "binds" may be what is left. It is that call's alone: no case states it, and nothing here keeps
// it.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { consequenceOf, cureOf } from "@civicsmith/slice-breach-effects";
import { type DeterminationHeld, determinationOf } from "@civicsmith/slice-determinations";
import type { Carried } from "./outcomes.ts";
import type { State } from "./state.ts";

/** One note for each letter, by its id, with the last day. */
function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) {
    const held = last.get(note.document);
    if (held === undefined || held.on < note.on) last.set(note.document, note);
  }
  return [...last.values()].sort((one, other) => (one.document < other.document ? -1 : 1));
}
type Judged = { readonly [K in "norm" | "portion"]: DeterminationHeld["norms"][number][K] | null };
/** What the call is told went of when the act of a determination was and of what its norms rest on; of the one norm
 *  named, where one is. */
// canon:tnxf4b — The removal of cited material is never silent
export function removedUnder(
  { given: { determinations } }: State,
  ctx: CallContext,
  id: string,
  of: Judged | null = null,
): readonly RemovedNote[] {
  const held = determinationOf(determinations, ctx, id);
  if (!held.ok) return [];
  const { act, norms } = held.value;
  const asked = norms.filter(({ norm, portion }) => of === null || (norm === of.norm && portion === of.portion));
  return oneEach([
    ...act.removed,
    ...asked.flatMap(({ inForce, binds, rows }) => [
      ...(inForce?.removed ?? []),
      ...(binds?.removed ?? []),
      ...rows.flatMap(({ removed }) => removed),
    ]),
  ]);
}
/** The same of an outcome: of the breach whose harm was put right, or that was cured, and of what cured it. A success
 *  rests on what shows it, and on no norm. */
// canon:tnxf4b — The removal of cited material is never silent
export function removedBeneath(state: State, ctx: CallContext, { of }: Carried): readonly RemovedNote[] {
  const { effects } = state.given;
  if (of.kind === "success") return [];
  if (of.kind === "addressed") {
    const part = consequenceOf(effects, ctx, of.id);
    return part.ok ? removedUnder(state, ctx, part.value.determination, part.value) : [];
  }
  const cure = cureOf(effects, ctx, of.id);
  if (!cure.ok) return [];
  const { breach, by } = cure.value;
  return oneEach(
    ("undone" in by ? [breach] : [breach, by.followed]).flatMap((id) => removedUnder(state, ctx, id, cure.value)),
  );
}
