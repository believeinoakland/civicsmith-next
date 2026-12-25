// What a refusal tells beyond its code, for whoever has to put right what was refused: which field, which limit, why the
// one named can't owe it. A field and a reason are codes, whose words stand at the edge with this package's others.
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { type PackageName, parsePackageName } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";
import { type AmountKey, PROSE_MAX } from "./shapes.ts";

/** The package whose own codes say what is wrong with a recurrence. */
const CIVIL_TIME: PackageName = must(parsePackageName("@civicsmith/found-civil-time"), "a package name");

/** A field of an act of obligations', or a key that names an amount, by the code the edge has its words for. */
export type Field =
  | AmountKey
  | "act"
  | "basis_kind"
  | "clause_named"
  | "due_why"
  | "event_kind"
  | "exception_words"
  | "modality"
  | "place"
  | "practice_statement"
  | "reason"
  | "source_kind"
  | "source_why"
  | "trigger_kind";

/** Why the one named may not owe the obligation. */
export type ObligorFault =
  | "acting_for_not_public"
  | "acting_for_unnamed"
  | "no_tie_seen"
  | "not_office_or_body"
  | "own_policy"
  | "person_not_bound"
  | "person_without_law";

/** A refusal's detail of the facts given, in their order. */
export const tells = (...facts: readonly RefusalFact[]): OffendingItems => ({ facts });

export const field = (code: Field): RefusalFact => ({ name: "field", code });
export const fault = (code: ObligorFault): RefusalFact => ({ name: "reason", code });
export const timeFault = (code: string): RefusalFact => ({ name: "reason", code, owner: CIVIL_TIME });

/** Which text is refused, and of one past its limit its size and the limit, never the text. A text is judged and sized
 *  without the spaces around it. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function textTold(code: Field, given: unknown): OffendingItems {
  const size = typeof given === "string" ? given.trim().length : 0;
  if (size <= PROSE_MAX) return tells(field(code));
  return tells(field(code), { name: "size", value: size }, { name: "bound", value: PROSE_MAX });
}
