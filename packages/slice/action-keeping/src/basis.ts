// What is shown of a determination that an action rests on, or is to rest on: whether it finds a breach now, as far as the
// call may be told, and what went of what it was worked out from.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { DeterminationHeld, NormShown } from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { judgedSeen, judgedWhole } from "./once.ts";
import type { State } from "./state.ts";

/** A norm whose outcome is told, with the part of it that this speaks of. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export const toldOf = ({ norm, portion, shows }: NormShown): C.NormTold => ({
  ...{ norm, portion },
  part: "by" in shows ? shows.part : null,
});
/** Whether a determination that a call sees leaves a norm out whole. Nothing of it tells that but that something is
 *  withheld, so its norms are counted against those there are. */
export function leavesNormsOut(state: State, ctx: CallContext, judged: DeterminationHeld): boolean {
  if (!judged.withheld) return false;
  const [whole] = judgedWhole(state, ctx, [judged.determination]);
  return whole?.norms.length !== judged.norms.length;
}
/** Whether it finds a breach now, by the norms of which the call is told that; `null` where none is and that turns on
 *  something that is withheld from it. That it is undetermined, or that another took its place, is told as its own page
 *  tells it: neither turns on how a norm reads. */
export function breachShown(
  judged: DeterminationHeld,
  isTold: (one: NormShown) => boolean,
  isToldWhole: () => boolean,
): C.BreachShown | null {
  const { is } = judged.standing;
  if (is !== "live") return { is };
  // Asked first, since it says that something is withheld.
  const isWhole = isToldWhole();
  const norms = judged.norms.flatMap((one) => (one.reads === "not_followed" && isTold(one) ? [toldOf(one)] : []));
  if (norms.length > 0) return { is, norms };
  return isWhole ? { is: "no_breach" } : null;
}
/** What the call is told went of when the act was, of whether each norm applied and of what was done: of each letter once,
 *  the last day; and of none that would tell of a source. */
// canon:tnxf4b — The removal of cited material is never silent
export function removedOf(
  { act, norms }: DeterminationHeld,
  tells: (document: Id<string>) => boolean,
): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  const notes = [
    ...act.removed,
    ...norms.flatMap(({ inForce, binds, rows }) => [
      ...(inForce?.removed ?? []),
      ...(binds?.removed ?? []),
      ...rows.flatMap(({ removed }) => removed),
    ]),
  ];
  for (const note of notes)
    if ((last.get(note.document)?.on ?? "") < note.on && !tells(note.document)) last.set(note.document, note);
  return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
}
/** One that no action rests on yet, to a call that takes part: `slice/determinations` leaves out what it may not see. */
export function determinationShown(
  state: State,
  ctx: CallContext,
  id: unknown,
): ReturnType<typeof C.determinationShown> {
  const [judged = null] = typeof id === "string" ? judgedSeen(state, ctx, [id as never]) : [];
  if (judged === null) return null;
  const isToldWhole = () => !judged.norms.some(({ withheld }) => withheld) && !leavesNormsOut(state, ctx, judged);
  return {
    determination: judged.determination,
    breach: breachShown(judged, ({ withheld }) => !withheld, isToldWhole),
    removed: removedOf(judged, () => false),
  };
}
