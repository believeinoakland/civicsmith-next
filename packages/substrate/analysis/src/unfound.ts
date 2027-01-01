// Whether a calculation counts a figure whose own passage was found not to have its amount, or its year or day, so that
// it says nothing of whether a duty was met (`occurrenceEvidence`).
import type { CallContext } from "@civicsmith/kernel-ops";
import { factOf, type MoneyFactId } from "@civicsmith/substrate-money";
import { inputsHeld } from "./inputs.ts";
import { factsCounted } from "./kept.ts";
import type { AnalysisState } from "./state.ts";

/** Whether a money fact, or the fact that it was read from, has an amount or a period that its passage was found not to
 *  have. */
function isUnfound(state: AnalysisState, ctx: CallContext, id: MoneyFactId): boolean {
  const fact = factOf(state.money, ctx, id, "all");
  if (!fact.ok) return false;
  const { inText, source } = fact.value;
  return (
    inText?.amount === false || inText?.period === false || ("fact" in source && isUnfound(state, ctx, source.fact))
  );
}

/** Whether a calculation that the call sees whole counts such a figure, itself or through a calculation it takes as an
 *  input, each asked once. Whoever sees it whole sees each figure it counts, so nothing hidden is told by this. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:8ghvb1 — Undetermined is a first-class answer
export function countsUnfound(state: AnalysisState, ctx: CallContext, calculation: string): boolean {
  const under = new Set([calculation]);
  // A set goes on over what is added to it as it is gone through.
  for (const id of under)
    for (const input of inputsHeld(state, id)) {
      if ("calculation" in input.ref) under.add(input.ref.calculation);
      else if ("moneyFacts" in input.ref && factsCounted(state, id, input).some((fact) => isUnfound(state, ctx, fact)))
        return true;
    }
  return false;
}
