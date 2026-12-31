// Every word that this package tells an AI: the form of an answer, and what goes back with one that falls short. How they are
// worded was tried (items 1315 to 1332), so that a change of one is a change of what was tested, and of `EXCHANGE_VERSION`.
// The rules, the question and the more exact words for a fault are the job's.

import type { CodeName, Element, Finding, Way } from "../contract.ts";
import { inLine } from "./text.ts";

/** The field of a reply, beside the answers, that says of an element what the sources leave open. */
export const LEFT_OPEN = "left_open";
/** The field that says of an answer given again which sentence shows it. */
export const KEPT = "kept";

export const STANDS = "This of it stands, and is kept:";
export const OTHERS_STAND = "Your answers to all other items stand, and are kept.";
export const HOLD = "If your answer is right as it stands, give it again and say which sentence shows it.";
/** After what was found. */
export const AGAIN =
  "Answer this item again, as far as the sources go. If they leave something open, say what, beside your answer and not in its place.";

const ADD = "Give only that, and leave the rest as it is.";
const CHANGE = "Change only that, and leave the rest as it is.";
/** What the AI is told of a flaw: what was found, without a judgment of it, and the smallest change. The names in braces are
 *  filled in; where one can't be, or `exact` is `null`, the general line stands. `held`: whether the AI may hold to its answer
 *  by a sentence that it names: by any, by one that has the words in question, or not, since no sentence can show it. */
type Told = {
  readonly exact: string | null;
  readonly general: string;
  readonly change: string;
  readonly held: "by_any" | "by_its_words" | "never";
};
// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
export const TOLD: { readonly [C in CodeName]?: Told } = {
  unclear: {
    exact: null,
    general: "It can be read in two ways: {one} or {two}.",
    change: "Say which of the two it is, and leave the rest as it is.",
    held: "never",
  },
  not_offered: {
    exact: "You gave '{words}', and this can only have one of the answers named below.",
    general: "You gave no answer to this item.",
    change: ADD,
    held: "never",
  },
  left_out: { exact: null, general: "You gave no answer to this item.", change: ADD, held: "never" },
  contradicts_itself: {
    exact: 'You gave {value} here, and {otherValue} for "{other}". The two don\'t go together.',
    general: 'It doesn\'t agree with your answer to "{other}".',
    change: CHANGE,
    held: "by_any",
  },
  source_unknown: {
    exact: "You named the sentence '{words}', and this item has none of that number.",
    general: "This figure, day or name isn't in the source you gave: '{words}'.",
    change: CHANGE,
    held: "never",
  },
  figure_not_read: {
    exact: null,
    general: "This figure, day or name isn't in the source you gave: '{words}'.",
    change: CHANGE,
    held: "by_its_words",
  },
};

/** What was found, in the most exact words that there are for it. `answers`: this answer and the other, as they were given. */
export function toldOf(finding: Finding, answers: { readonly value?: string; readonly otherValue?: string }): string {
  if (finding.says !== undefined) return finding.says;
  const told = TOLD[finding.code];
  if (told === undefined) throw new Error(`nothing goes back for ${finding.code}`);
  const [one, two] = finding.ways ?? [];
  const words = inLine(finding.words ?? "").replace(/\.$/, "") || undefined;
  const known: { readonly [name: string]: string | undefined } = { ...answers, words, other: finding.other, one, two };
  const names = [...(told.exact ?? "").matchAll(/\{(\w+)\}/g)].map(([, name = ""]) => name);
  const line = told.exact !== null && names.every((name) => known[name] !== undefined) ? told.exact : told.general;
  return line.replace(/\{(\w+)\}/g, (_, name: string) => known[name] ?? "");
}

/** The form of an answer to these elements, those with the same form told of together. */
export function formOf(elements: readonly Element[], way: Way | "first"): string {
  const forms = new Map<string, string[]>();
  for (const { id, form } of elements) forms.set(form, [...(forms.get(form) ?? []), `"${id}"`]);
  const lines = [...forms].map(([form, ids]) => `- ${ids.join(", ")}: ${form}`);
  const open = `- "${LEFT_OPEN}": {}, or with what the sources leave open of any of these, under its name`;
  const kept = `- "${KEPT}": {}, or for each of these that you give again as it stands, the number of the sentence that shows it, under its name`;
  // Asked afresh, the AI isn't shown its former answer.
  const beside = way === "first" ? [] : way === "afresh" ? [open] : [open, kept];
  return `Answer with one JSON object and nothing else, with exactly these fields:\n${[...lines, ...beside].join("\n")}`;
}
