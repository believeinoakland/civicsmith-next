// What a refusal tells beyond its code, for whoever has to put right what was refused: which text and its limit, which
// of the norms named, what is wrong with the part named. Each is a code, whose words stand at the edge with this
// package's others.
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";

/** What an act or a read of judgments is given, by the code the edge has its words for: a text; or the norm a link
 *  starts from, the earlier decision of a treatment and the later, or the one decision asked of. */
export type Field =
  | "cited_text"
  | "decision"
  | "description"
  | "earlier_decision"
  | "later_decision"
  | "link_source"
  | "number"
  | "reason";

/** Why the path given on the earlier decision, or its want, doesn't fit the treatment. */
export type PathFault = "path_given" | "path_missing";

export const field = (code: Field): RefusalFact => ({ name: "field", code });

/** A refusal's detail of the facts given, in their order. */
export const tells = (...facts: readonly RefusalFact[]): OffendingItems => ({ facts });

export const pathFault = (code: PathFault): OffendingItems => tells({ name: "reason", code });

/** Which text is refused, and of one past its limit its size and the limit, both in characters, never the text. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function textTold(code: Field, given: string, max: number): OffendingItems {
  // Counted one at a time, since a text far past its limit would take much memory if it were spread.
  let size = 0;
  for (const _ of given) size += 1;
  if (size <= max) return tells(field(code));
  return tells(field(code), { name: "size", value: size }, { name: "bound", value: max });
}
