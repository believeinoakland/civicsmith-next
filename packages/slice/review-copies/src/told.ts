// What a refusal tells beyond its code, for whoever has to put right what they sent or what the copy lacks.
import type { RefusalFact, RefusedWhy } from "@civicsmith/kernel-ops";
import { CASE_DRAFTS_PACKAGE, textKept } from "@civicsmith/slice-case-drafts";
import type { Drawn } from "../contract.ts";
import { refuse } from "./outcome.ts";
import type { CopiesState } from "./state.ts";

/** A refusal's detail, of facts alone. */
export type Told = Pick<RefusedWhy, "facts">;

/** A refusal's detail of the facts given, in their order. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export const tells = (...facts: readonly RefusalFact[]): Told => ({ facts });

export const boundTold = (value: number): RefusalFact => ({ name: "bound", value });
/** Which of the places given it is, from 0. */
export const placeTold = (value: number): RefusalFact => ({ name: "place", value });
/** Why no evidence stands in the copy. */
export const whyTold = (code: Extract<Drawn, { readonly drawn: false }>["why"]): RefusalFact => ({ name: "why", code });
/** A part of the evidence that could not be composed. */
export const undrawnTold = (code: "bar" | "stakes"): RefusalFact => ({ name: "undrawn", code });

/** What `slice/case-drafts` told as it refused, its codes said to be its own; and each place it names among those it was
 *  given, by its place among the member's. */
export const passedOn = ({ facts = [] }: Told, places: readonly number[] = []): Told =>
  tells(
    ...facts.map((fact): RefusalFact => {
      if (fact.code !== undefined) return { owner: CASE_DRAFTS_PACKAGE.name, ...fact };
      return fact.name === "place" ? placeTold(places[Number(fact.value)] ?? Number(fact.value)) : fact;
    }),
  );

/** A text as it is kept, or the refusal of it, by `slice/case-drafts`: a reader's name, or what somebody says. */
export function kept({ given: { drafts } }: CopiesState, text: string, as: "name" | "words") {
  const judged = textKept(drafts, text, as);
  return judged.ok ? judged : refuse(judged.code, passedOn(judged));
}
