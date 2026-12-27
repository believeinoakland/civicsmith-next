// What is shown of a determination that an action rests on, or is to rest on: whether it finds a breach now, as far as the
// call may be told, and what went of what it was worked out from.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { BreachStands, DeterminationHeld } from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { judgedSeen, judgedWhole } from "./once.ts";
import type { State } from "./state.ts";

/** Whether a determination that a call sees leaves a norm out whole. Nothing of it tells that but that something is
 *  withheld, so its norms are counted against those there are. */
export function leavesNormsOut(state: State, ctx: CallContext, judged: DeterminationHeld): boolean {
  if (!judged.withheld) return false;
  const [whole] = judgedWhole(state, ctx, [judged.determination]);
  return whole?.norms.length !== judged.norms.length;
}
/** Whether it finds a breach now, `null` where that turns on something that is withheld from the call. That it is
 *  undetermined, or that another took its place, is told as its own page tells it: neither turns on how a norm reads. */
export function breachShown(judged: DeterminationHeld, isToldWhole: () => boolean): BreachStands | null {
  const { is } = judged.standing;
  if (is !== "live") return { is };
  if (!isToldWhole()) return null;
  const norms = judged.norms.flatMap(({ norm, portion, reads }) =>
    reads === "not_followed" ? [{ norm, portion }] : [],
  );
  return norms.length === 0 ? { is: "no_breach" } : { is, norms };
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
    breach: breachShown(judged, isToldWhole),
    removed: removedOf(judged, () => false),
  };
}
