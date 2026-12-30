// What the cases of a world state of its rules: what a test says they do, since no case is prepared or published there.
import { starter, type World } from "./world.ts";

/** One outcome that a case states (`RuleInCases` of `slice/action-keeping`), its ids as a test has them. */
type Stated = {
  readonly determination: string;
  readonly norm: string;
  readonly portion: string | null;
  readonly part: { readonly key: string; readonly speaksOf: string; readonly notLookedAt: readonly string[] } | null;
  readonly reads: "followed" | "not_followed" | "asked_nothing" | "undetermined" | "no_measure";
  readonly in: { readonly published: { readonly case: string; readonly edition: number } } | { readonly held: string };
};
/** The part of the rule on contracts that its list asks about, by which `oneOfEach` is judged. */
export const PART = {
  key: "approval",
  speaksOf: "the vote before the contract was signed",
  notLookedAt: ["whether the Town Clerk kept a copy of the contract"],
} as never;
const statedOf = starter("stated-cases", () => new Set<Stated>());
/** Has a case state a rule, that it was not followed and in a held one unless told otherwise; and returns what takes that
 *  back, as where the check of the case fell. */
export function stateInCase(w: World, of: Pick<Stated, "determination" | "norm"> & Partial<Stated>): () => void {
  const one: Stated = {
    ...{ portion: null, part: PART, reads: "not_followed", in: { held: "PREP-2026-aaaaaaaaaaaaaaaa" } },
    ...of,
  };
  statedOf(w).add(one);
  return () => void statedOf(w).delete(one);
}
/** What says so to whoever starts `slice/action-keeping` (`cases`). */
export function casesOf(w: World) {
  const stated = statedOf(w);
  return (_project: string, norm: string): readonly never[] =>
    [...stated].filter((one) => one.norm === norm) as unknown as readonly never[];
}
