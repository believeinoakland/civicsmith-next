// What a refusal tells beyond its code, for whoever has to put right what was refused: which text, and its limit. A
// text is named by a code, whose words stand at the edge with this package's others.
import type { OffendingItems } from "@civicsmith/kernel-ops";
import { PROSE_MAX } from "./shapes.ts";

/** A text a member gives an act of ties, by the code the edge has its words for. */
export type Text = "basis" | "reason" | "theme_name" | "theme_note" | "theme_test";

/** Which text is refused, and of one past its limit its size and the limit, never the text. A text is judged and sized
 *  without the spaces around it. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function textTold(code: Text, given: string, max = PROSE_MAX): OffendingItems {
  const size = given.trim().length;
  if (size <= max) return { facts: [{ name: "field", code }] };
  return {
    facts: [
      { name: "field", code },
      { name: "size", value: size },
      { name: "bound", value: max },
    ],
  };
}
