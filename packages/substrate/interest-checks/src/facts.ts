// What a refusal tells beyond its code, for whoever has to put right what was refused: which text and its limit, and
// which word of a check's condition is off its list. Each is a code, whose words stand at the edge with this package's
// others.
import type { OffendingItems } from "@civicsmith/kernel-ops";
import { PROSE_MAX } from "./shapes.ts";

/** Which of a condition's two ends a word stands in. */
export type EndName = "from" | "to";
/** A word of one end of a condition. */
export type EndWord = "event_role" | "line" | "money" | "sector" | "side";

/** A text of a check, or a word of its condition, by the code the edge has its words for. */
export type Field = "denominator" | "join" | "name" | "reason" | `${EndName}_${EndWord}`;

export const fieldTold = (code: Field): OffendingItems => ({ facts: [{ name: "field", code }] });

/** Which text is refused, and of one past its limit its size and the limit, never the text. A text is judged and sized
 *  without the spaces around it. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function textTold(code: Field, given: string, max = PROSE_MAX): OffendingItems {
  const size = given.trim().length;
  if (size <= max) return fieldTold(code);
  return {
    facts: [
      { name: "field", code },
      { name: "size", value: size },
      { name: "bound", value: max },
    ],
  };
}
