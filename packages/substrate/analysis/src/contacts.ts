// What may not be quoted from a source, whichever of its words it stands in: a telephone number or a street address.
import { contactFinder } from "@civicsmith/found-jurisdictions";
import type { Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import type { ContactInText } from "@civicsmith/substrate-money";
import type { RefusedPart } from "../contract.ts";
import type { InputGiven } from "./inputs.ts";
import { refuse } from "./outcome.ts";
import { inputNamed, part } from "./refusals.ts";
import type { AnalysisState } from "./state.ts";

/** Words quoted from a source: which they are, and the input whose figure they are of, or `null` for a table's. */
type Quoted = {
  readonly field: Extract<RefusedPart, "measures" | "words">;
  readonly words: string;
  readonly input: string | null;
};

/** Refuses the first of the quoted words that holds a telephone number or a street address, naming which they are and
 *  the input; `null` where none does. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export function contactRefused(
  state: AnalysisState,
  quoted: readonly Quoted[],
): Refused<ContactInText, OffendingItems> | null {
  if (quoted.length === 0) return null;
  const finder = contactFinder(state.jurisdiction().view);
  for (const { field, words, input } of quoted) {
    const [contact] = finder.in(words);
    if (contact !== undefined)
      return refuse<ContactInText, OffendingItems>(`${contact.is}_in_text`, {
        facts: [part("field", field), ...(input === null ? [] : [inputNamed(input)])],
      });
  }
  return null;
}

/** The same of what is quoted with the figures that inputs cite: what each measures, and how settled it is called. */
export const figuresRefused = (
  state: AnalysisState,
  inputs: readonly InputGiven[],
): Refused<ContactInText, OffendingItems> | null =>
  contactRefused(
    state,
    inputs.flatMap(({ name: input, ref }): readonly Quoted[] => {
      const says = "figure" in ref ? ref.says : null;
      if (!says) return [];
      const { measures, standing } = says;
      return [
        ...(measures === null ? [] : [{ field: "measures", words: measures, input } as const]),
        ...("words" in standing ? [{ field: "words", words: standing.words, input } as const] : []),
      ];
    }),
  );
