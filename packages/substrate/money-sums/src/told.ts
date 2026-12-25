// What a refusal tells beyond its code, for whoever has to put right what was refused: which field, which limit, what is
// wrong with it. A field and a reason are codes, whose words stand at the edge with this package's others.
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { type PackageName, parsePackageName } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";
import { PROSE_MAX } from "./shapes.ts";

/** The packages whose own codes say what is wrong with a figure or a recipe, and with a date. */
const CALC: PackageName = must(parsePackageName("@civicsmith/found-calc"), "a package name");
const CIVIL_TIME: PackageName = must(parsePackageName("@civicsmith/found-civil-time"), "a package name");

/** A field of an act or a read here, by the code the edge has its words for. */
export type Field =
  | "check"
  | "denominator"
  | "derivation"
  | "label"
  | "member_word"
  | "period_asked"
  | "resolution"
  | "share"
  | "standing"
  | "state_chosen";

/** What this package itself finds wrong, where `found/calc` reads what was given. */
export type Fault = "input_unstated" | "not_a_share" | "output_no_share";

/** A refusal's detail of the facts given, in their order. */
export const tells = (...facts: readonly RefusalFact[]): OffendingItems => ({ facts });

export const field = (code: Field): RefusalFact => ({ name: "field", code });
export const fault = (code: Fault): RefusalFact => ({ name: "reason", code });
export const calcFault = (code: string): RefusalFact => ({ name: "reason", code, owner: CALC });
export const timeFault = (code: string): RefusalFact => ({ name: "reason", code, owner: CIVIL_TIME });

/** Which text is refused, and of one past its limit its size and the limit, never the text. A text is judged and sized
 *  without the spaces around it. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function textTold(code: Field, given: unknown, max = PROSE_MAX): OffendingItems {
  const size = typeof given === "string" ? given.trim().length : 0;
  if (size <= max) return tells(field(code));
  return tells(field(code), { name: "size", value: size }, { name: "bound", value: max });
}
