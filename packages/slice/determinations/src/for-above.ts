// What the packages above are answered of a finding, a figure and a breach. Each names a record or a pin of theirs, and
// what applies no sight is shown to nobody by this package.
import type { Id } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import { eyesOn } from "./eyes.ts";
import { figureNow as figureOf, figurePin } from "./figures.ts";
import { findingNow, judgeFinding as judge } from "./findings.ts";
import { determinationKept } from "./kept.ts";
import { breachStandsOf } from "./standing.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const judgeFinding: typeof C.judgeFinding = async (handle, ctx, project, asked) => {
  const judged = await judge(State.of(handle), ctx, project, asked);
  return judged.ok ? accept({ rests: judged.value.rests, pin: judged.value.pin }) : judged;
};
export const findingStands: typeof C.findingStands = (handle, pin) => {
  const { rests, because } = findingNow(State.of(handle), pin);
  return { rests, because };
};
/** To a call that may not read the project's work, a figure of it reads as one it may not see. */
export const figureNow: typeof C.figureNow = (handle, ctx, project, from, stood) => {
  const state = State.of(handle);
  const eyes = eyesOn(state, ctx, project);
  if (eyes !== null) return figureOf(eyes, from, stood);
  if (stood === null) return refuse("calculation" in from ? "calculation_unknown" : "fact_unknown");
  return accept({ figure: { from: null, value: null, grade: null }, moved: false, pin: figurePin(state, from) });
};
export const breachStands: typeof C.breachStands = (handle, determination: Id<string>) => {
  const state = State.of(handle);
  const kept = determinationKept(state, determination);
  return kept === null ? null : breachStandsOf(state, kept);
};
