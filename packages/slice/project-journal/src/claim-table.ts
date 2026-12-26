// Whether anybody has looked for what a claim says, as one table by which every read of one goes. Pure: which steps are
// shown is found by `accounts.ts`.
import type { StepState } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";

type Looked = Extract<C.RecalledClaim["stands"], { readonly is: "as_recalled" }>["looked"];
/** The steps taken for a claim that the reader is shown, by their states, and whether another is withheld. One deleted
 *  since is neither: it is there no longer. */
export type Looking = { readonly shown: readonly StepState[]; readonly withheld: boolean };

/** The first line that fits answers. */
// canon:2gckj4 — In an answer, each baseline names what it rests on, and whether anyone has looked
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
const LOOKED: readonly (readonly [looked: Looked, fits: (of: Looking) => boolean])[] = [
  ["looking", ({ shown }) => shown.some((state) => state === "planned" || state === "under_way")],
  ["undetermined", ({ withheld }) => withheld],
  ["not_yet", ({ shown }) => shown.length === 0],
  ["looked_not_found", () => true],
];
export const lookedFor = (of: Looking): Looked => LOOKED.find(([, fits]) => fits(of))?.[0] ?? "undetermined";
