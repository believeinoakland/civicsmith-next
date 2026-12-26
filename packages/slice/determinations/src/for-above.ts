// What the packages above are answered of a finding, a figure and a breach. Each names a record or a pin of theirs, and
// what applies no sight is shown to nobody by this package.
import type { Id } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import { cureStandsSeen } from "./cures.ts";
import { eyesOn, wholeEyes } from "./eyes.ts";
import { figureNow as figureOf, figurePin } from "./figures.ts";
import { findingNow, judgeFinding as judge } from "./findings.ts";
import { allAddressed, consequenceShown } from "./harm.ts";
import { determinationKept, lineOf, partsRecordedOn } from "./kept.ts";
import { sameNorm } from "./spelling.ts";
import { breachStandsOf, isBreach, standingOf } from "./standing.ts";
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

/** What shows each norm restored that a determination, or one after it in its line, found broken; and whether all that
 *  those breaches did was put right, by the sight of the whole record, wherever in the line a part is read. */
// canon:v2vz12 — Ending is a member's act, refused unless every pursued norm is shown complied with again and the consequences read addressed, or there was no breach
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export const breachEnded: typeof C.breachEnded = (handle, ctx, determination) => {
  const state = State.of(handle);
  const kept = determinationKept(state, determination);
  if (kept === null) return null;
  const line = lineOf(state, kept.line);
  const newest = line.at(-1) ?? kept;
  const found = line.filter(({ n }) => n >= kept.n).flatMap(({ norms }) => norms.filter(isBreach));
  const broken = found.filter((one, at) => found.findIndex((other) => sameNorm(one, other)) === at);
  const complies =
    standingOf(state, newest).is === "live" ? newest.norms.filter((one) => one.outcome === "compliant") : [];
  const restored = broken.map((one) => ({
    norm: one.norm,
    portion: one.portion,
    by: complies.some((other) => sameNorm(one, other))
      ? ("determination" as const)
      : cureStandsSeen(state, ctx, line, one)
        ? ("cure" as const)
        : null,
  }));
  const eyes = wholeEyes(state, kept.project);
  const parts = line
    .flatMap((one) => partsRecordedOn(state, one.determination))
    .filter((part) => broken.some((one) => sameNorm(one, part)))
    .map((part) => consequenceShown(eyes, part));
  return { restored, addressed: allAddressed(parts) };
};
