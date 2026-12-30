// What a member states of words, for every act that takes any: their wording as it is kept, the blanks in it, and how a
// refusal names a template.
import { templateBlanks } from "@civicsmith/found-jurisdictions";
import { type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { ACTION_TEXT_MAX, type Wording } from "@civicsmith/slice-action";
import { TEMPLATE_ID } from "@civicsmith/slice-filing-templates";
import type * as C from "../contract.ts";
import { accept, blanksIn, refuse, wordsOf } from "./values.ts";

export const LONG = () => ({ most: ACTION_TEXT_MAX.long, in: "characters" }) as const;
/** A member's wording as it is kept, or why it is refused. */
export function wordingOf(value: Wording, field: string, bound: Parameters<typeof wordsOf>[2]) {
  const words = wordsOf(value.words, field, bound);
  return words.ok ? accept({ words: words.value, drafted: value.drafted }) : words;
}

/** A template a refusal is about: a team's by its id, and a starter one by the name its profile gives it. */
export function templateNamed(template: string): OffendingItems {
  const id = parseId(TEMPLATE_ID, template);
  return id.ok ? { items: [id.value] } : { facts: [{ name: "template", value: template }] };
}

/** The blanks in words that are none a text may hold, each named as the words have it. */
export function blanksRefused(
  words: string,
): Outcome<true, C.BlankUnknown, { readonly facts: readonly RefusalFact[] }> {
  const known: ReadonlySet<string> = new Set(templateBlanks);
  const facts = blanksIn(words).filter((name) => !known.has(name));
  return facts.length === 0
    ? accept(true)
    : refuse("blank_unknown", { facts: facts.map((value) => ({ name: "blank", value })) });
}
