// What a refusal of a form tells beyond its code: which text or list it is of, and which limit. A field is a code, whose
// words stand at the edge with those of `substrate/obligations`.
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { TEXT_MAX } from "./shapes.ts";

/** A text or a list of an obligation's fields, by the code the edge has its words for. */
export type Field =
  | "act"
  | "basis_kind"
  | "due_why"
  | "event_kind"
  | "exception_words"
  | "modality"
  | "practice_statement"
  | "source_kind"
  | "source_why"
  | "trigger_kind";

/** A refusal's detail of the facts given, in their order. */
export const tells = (...facts: readonly RefusalFact[]): OffendingItems => ({ facts });

export const field = (code: Field): RefusalFact => ({ name: "field", code });

/** Which text is refused, and of one past its limit its size and the limit, never the text. A text is judged and sized
 *  without the spaces around it. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function textTold(code: Field, given: unknown): OffendingItems {
  const size = typeof given === "string" ? given.trim().length : 0;
  if (size <= TEXT_MAX) return tells(field(code));
  return tells(field(code), { name: "size", value: size }, { name: "bound", value: TEXT_MAX });
}
