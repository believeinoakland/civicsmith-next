// A norm read with its portions, its forces, whom it binds, the days it was recorded as known in force and who read its
// target's limit.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import {
  type ArgumentsMalformed,
  forcesOf,
  knownThroughOf,
  limitReadsOf,
  type NormId,
  type NormUnknown,
  overridesAt,
  type ProvisionForce,
  portionsOf,
  withNewerCaptures,
} from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { whomOf } from "./binding.ts";
import { parseNormArgs } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { type BindingState, isMember } from "./state.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** A norm with its portions that stand, and to a member's own call those that were withdrawn beside them, its provisions'
 *  forces (withdrawn ones marked), its standing overrides, whom it binds, and the days through which it was recorded as
 *  known in force, with the members who read its target's limit. The norm is waited for; the rest is read in the turn
 *  that answers. */
// canon:rf0twj — Every read of a norm carries who declared it and when
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:qczjb6 — What members read of a norm
export async function readNormRun(
  state: BindingState,
  ctx: CallContext,
  given: unknown,
): Answer<C.NormRead, ArgumentsMalformed | NormUnknown> {
  const args = parseNormArgs(given);
  if (!args.ok) return args;
  const { norms } = state.given;
  const id = args.value.norm as NormId;
  const norm = await withNewerCaptures(norms, ctx, id);
  if (!norm.ok) return norm;
  const portions = portionsOf(norms, ctx, id);
  if (!portions.ok) return portions;
  const forces = forcesOf(norms, ctx, id);
  if (!forces.ok) return forces;
  // Which stand is the same on every day: the day asked about bears only on what each does then.
  const overrides = overridesAt(norms, ctx, { norm: id, path: null, date: state.now().slice(0, 10) });
  if (!overrides.ok) {
    if (overrides.code === "norm_unknown") return refuse(overrides.code);
    throw new TypeError(`norm-binding: norms refused to tell a norm's overrides today (${overrides.code})`);
  }
  const gone = isMember(ctx) ? portions.value.filter(({ withdrawn }) => withdrawn !== undefined) : [];
  // The force that went with a portion is told to whom that is.
  const wentWith = ({ path, withdrawn: its }: ProvisionForce): boolean =>
    portions.value.some(
      ({ path: of, withdrawn }) =>
        of === path &&
        its !== null &&
        withdrawn?.at === its.at &&
        withdrawn.by === its.by &&
        withdrawn.reason === its.reason,
    );
  const knownThrough = knownThroughOf(norms, ctx, id);
  if (!knownThrough.ok) return knownThrough;
  const limitReads = limitReadsOf(norms, ctx, id);
  if (!limitReads.ok) return limitReads;
  return accept({
    norm: norm.value,
    portions: portions.value.filter(({ withdrawn }) => withdrawn === undefined),
    ...(gone.length > 0 && { withdrawnPortions: gone }),
    forces: isMember(ctx) ? forces.value : forces.value.filter((force) => !wentWith(force)),
    overrides: overrides.value.map(({ override }) => override),
    whom: whomOf(state, ctx, id),
    knownThrough: knownThrough.value,
    ...(limitReads.value.length > 0 && { limitReads: limitReads.value }),
  });
}
