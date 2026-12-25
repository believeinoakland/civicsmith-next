// A norm read with its portions, its forces, whom it binds and the days it was recorded as known in force.
import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage, PositionMalformed } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { whomOf } from "./binding.ts";
import { parseNormArgs, parseNormsIn, parseVersionsOf } from "./declare.ts";
import { forceFrom, knownFrom } from "./facts.ts";
import { inForceOf, versionRows } from "./inforce.ts";
import {
  forceSeen,
  heldText,
  normFrom,
  portionFrom,
  portionRow,
  portionSeen,
  textReadable,
  withNewer,
} from "./norms.ts";
import { accept, refuse } from "./outcome.ts";
import { calendarDate, json, text, within } from "./shapes.ts";
import { NormsState } from "./state.ts";
import { FORCE, KNOWN, PORTION } from "./tables.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** A norm with its portions, its provisions' forces (withdrawn ones marked), whom it binds, and the days through which
 *  it was recorded as known in force. */
// canon:rf0twj — Every read of a norm carries who declared it and when
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:qczjb6 — What members read of a norm
export async function readNormRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.NormRead, C.ArgumentsMalformed | C.NormUnknown> {
  const args = parseNormArgs(given);
  if (!args.ok) return args;
  const row = state.normRow(ctx, args.value.norm);
  if (row === null) return refuse("norm_unknown");
  const norm = await withNewer(state, ctx, row, normFrom(state, ctx, row));
  return accept({
    norm,
    portions: portionsOf(state, ctx, row),
    forces: forcesFrom(state, ctx, row),
    whom: whomOf(state, ctx, row),
    knownThrough: knownOf(state, ctx, row),
  });
}
