// What a refusal tells beyond its code, for whoever has to put right what they sent or what the copy lacks.
import type { RefusalFact, RefusedWhy } from "@civicsmith/kernel-ops";
import type { Drawn } from "../contract.ts";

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

/** What a package beneath told, each place it names among those it was given said by its place among the member's. */
export const placedAs = ({ facts = [] }: Told, places: readonly number[]): Told =>
  tells(
    ...facts.map((fact) =>
      fact.name === "place" && typeof fact.value === "number" ? placeTold(places[fact.value] ?? fact.value) : fact,
    ),
  );
