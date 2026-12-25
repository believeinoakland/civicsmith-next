// A norm read with its portions, its forces, whom it binds and the days it was recorded as known in force.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import {
  type ArgumentsMalformed,
  forcesOf,
  knownThroughOf,
  type NormId,
  type NormUnknown,
  portionsOf,
  withNewerCaptures,
} from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { whomOf } from "./binding.ts";
import { parseNormArgs } from "./declare.ts";
import { accept } from "./outcome.ts";
import type { BindingState } from "./state.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** A norm with its portions, its provisions' forces (withdrawn ones marked), whom it binds, and the days through which
 *  it was recorded as known in force. The norm is waited for; the rest is read in the turn that answers. */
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
  const knownThrough = knownThroughOf(norms, ctx, id);
  if (!knownThrough.ok) return knownThrough;
  return accept({
    norm: norm.value,
    portions: portions.value,
    forces: forces.value,
    whom: whomOf(state, ctx, id),
    knownThrough: knownThrough.value,
  });
}
