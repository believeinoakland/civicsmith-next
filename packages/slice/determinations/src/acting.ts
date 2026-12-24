// Who may act on a record: a member with contribute, in their own session, who joined its project.
import type { CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type * as C from "../contract.ts";
import { type Consequence, consequenceHeld, type Determination, normKey, type Success, successHeld } from "./held.ts";
import { consequenceId, determinationId, successId } from "./ids.ts";
import { accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import type { Eyes } from "./sight.ts";
import { unsettledBy } from "./standing.ts";
import { actRefused, positionRefused } from "./state.ts";

export type Barred = NotASession | CapabilityMissing | PositionCode;

/** Why a member may not act in a project, `null` where they may. */
export function barredFrom({ state, ctx }: Eyes, project: string): Barred | null {
  return actRefused(state, ctx) ?? positionRefused(state, ctx, project);
}

/** A record a member acts on, or why they may not: nothing is told of one they may not see. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function actedOn<T extends { readonly project: string }, C extends string>(
  eyes: Eyes,
  held: T | null,
  unknown: C,
): Judged<T, Barred | C> {
  const refused = actRefused(eyes.state, eyes.ctx);
  if (refused !== null) return refuse(refused);
  if (held === null || eyes.sees(held.project) === null) return refuse(unknown);
  const position = positionRefused(eyes.state, eyes.ctx, held.project);
  return position === null ? accept(held) : refuse(position);
}
export function determinationActed(eyes: Eyes, id: unknown): Judged<Determination, Barred | C.DeterminationUnknown> {
  const read = determinationId(id);
  return actedOn(eyes, read === null ? null : eyes.determination(read), "determination_unknown");
}
export function consequenceActed(eyes: Eyes, id: unknown): Judged<Consequence, Barred | C.ConsequenceUnknown> {
  const read = consequenceId(id);
  return actedOn(eyes, read === null ? null : consequenceHeld(eyes.state, read), "consequence_unknown");
}
export function successActed(eyes: Eyes, id: unknown): Judged<Success, Barred | C.SuccessUnknown> {
  const read = successId(id);
  return actedOn(eyes, read === null ? null : successHeld(eyes.state, read), "success_unknown");
}

/** Refuses a determination another took the place of. */
export const superseded = ({ supersededBy }: Determination): Judged<true, C.DeterminationSuperseded> =>
  supersededBy === null ? accept(true) : refuseOf("determination_superseded", [supersededBy]);
/** Refuses a determination that is not live: superseded, or undetermined until a member looks again. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export function unlive(
  eyes: Eyes,
  held: Determination,
): Judged<true, C.DeterminationSuperseded | C.DeterminationUnsettled> {
  const taken = superseded(held);
  if (!taken.ok) return taken;
  return unsettledBy(eyes.state, held).length === 0 ? accept(true) : refuse("determination_unsettled");
}

/** What a determination found of a norm and portion named from outside, `null` for one it does not judge. */
export const judgedOf = ({ says }: Determination, norm: string, portion: string | null) =>
  says.norms.find((one) => normKey(one.norm, one.portion) === normKey(norm, portion?.trim() ?? null)) ?? null;
