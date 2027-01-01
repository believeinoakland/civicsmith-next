// Whether a calculation rests on an event of which what the call saw was withdrawn, so that it says nothing any more of
// whether a duty was met (`occurrenceEvidence`).
import type { CallContext } from "@civicsmith/kernel-ops";
import { countedThrough } from "@civicsmith/substrate-datasets";
import { eventWithdrawn } from "@civicsmith/substrate-time";
import { heldAs, heldOrNone } from "./held.ts";
import { inputsHeld } from "./inputs.ts";
import type { EvaluationRead } from "./settings.ts";
import { shaKey } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";

/** Whether what the call saw was withdrawn of an event by which the norm that a calculation is measured by binds or stood,
 *  or that a table, a set or a draw it counts was made from, itself or through a calculation it takes as an input. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function restsOnWithdrawn(state: AnalysisState, ctx: CallContext, calculation: string): boolean {
  const under = new Set<string>();
  const take = (ids: readonly string[]): void => {
    for (const id of ids) under.add(id);
  };
  const ofCalculation = (id: string): void => {
    for (const { ref } of inputsHeld(state, id)) {
      if ("calculation" in ref) calculations.add(ref.calculation);
      else if ("table" in ref) take([ref.table]);
      else if ("set" in ref) take([ref.set]);
      else if ("draw" in ref) take([ref.draw]);
    }
    take(heldOrNone<EvaluationRead>(state, heldAs.read(id))?.binding?.flat(2) ?? []);
  };
  const calculations = new Set([calculation]);
  // A set goes on over what is added to it as it is gone through.
  for (const id of calculations) ofCalculation(id);
  for (const id of under) {
    if (id.startsWith("EVT-") && eventWithdrawn(state.time, ctx, id).length > 0) return true;
    const key = shaKey(id);
    if (key === null) continue;
    for (const { ids, stated } of countedThrough(state.datasets, key as Parameters<typeof countedThrough>[1]).flat())
      take([...ids, ...stated.flat(2)]);
  }
  return false;
}
