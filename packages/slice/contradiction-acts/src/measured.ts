// Whether the AI of a run has passed for a kind of work here, by what the package that runs the assistant tells of how
// it was measured.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { PairingKey } from "@civicsmith/slice-contradiction";
import type * as C from "../contract.ts";
import { MACHINE_INSTRUCTIONS } from "./instructions.ts";
import { FALSE_CONFLICTS_MAX, RESPECTS_NAMED_MIN } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { ActsState } from "./state.ts";

export function registerMeasured(
  acts: C.ContradictionActs,
  reader: C.MeasuredReader,
): Outcome<true, C.MeasuredRegistered> {
  const state = ActsState.of(acts);
  if (state.measured !== null) return refuse("measured_registered");
  state.measured = reader;
  return accept(true);
}

// canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
function passes(measured: C.Measured | null, work: C.Measured["work"]): boolean {
  if (measured === null || measured.work !== work) return false;
  if (measured.work === "judgment") {
    const { count, of } = measured.falseConflicts;
    return of > 0 && count / of <= FALSE_CONFLICTS_MAX;
  }
  const { count, of } = measured.named;
  return RESPECTS_NAMED_MIN !== null && of > 0 && count / of >= RESPECTS_NAMED_MIN;
}

/** Whether what a call sends of a kind of work may be held: a member's own always, and the assistant's where its AI was
 *  measured under the very text it is told and passed. A reader that fails tells nothing. */
export function isTested(
  state: ActsState,
  ctx: CallContext,
  work: C.Measured["work"],
  key: PairingKey | null,
): boolean {
  if (ctx.class !== "assistant") return true;
  if (ctx.run === null || state.measured === null) return false;
  try {
    return passes(state.measured(ctx.run.id, work, MACHINE_INSTRUCTIONS[work].digest, key), work);
  } catch {
    return false;
  }
}
