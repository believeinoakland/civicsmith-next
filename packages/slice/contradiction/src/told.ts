// What a refusal tells that is a code of this package's. Each says whose it is, since the acts of
// `slice/contradiction-acts` pass on what is refused here.
import type { Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import type { Respect, SideName } from "../contract.ts";
import { PACKAGE_NAME } from "./names.ts";
import { refuse } from "./outcome.ts";

// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export const respectTold = (respect: Respect): RefusalFact => ({ name: "respect", code: respect, owner: PACKAGE_NAME });

/** A refusal that tells which of the two sides it is about, in the order the caller gave them. */
export const refuseSides = <C extends string>(code: C, sides: readonly SideName[]): Refused<C, OffendingItems> =>
  refuse(code, { facts: sides.map((side) => ({ name: "side", code: side, owner: PACKAGE_NAME })) });
