// An answer: one JSON object holding exactly the fields its item asks for. The fields are told to the AI in words, and
// read strictly, so that an adapter with structured output and one without are held to the same.

import type { AnswerField } from "../contract.ts";

export const INTERVIEW_TOPICS = ["happened", "body", "since", "promised", "have", "want"] as const;

export type Quote = { readonly passage: string; readonly text: string };
export type Raised = { readonly passages: readonly string[]; readonly text: string };
export type Sentence = { readonly text: string; readonly passages: readonly string[] };
export type Framing = { readonly name: string; readonly sentences: readonly Sentence[] };
export type Named = { readonly name: string; readonly passage: string; readonly quote: string };

export type Answer = {
  readonly outcome?: string;
  readonly text?: string;
  readonly quotes?: readonly Quote[];
  readonly raised?: readonly Raised[];
  readonly supports?: readonly string[];
  readonly against?: readonly string[];
  readonly missing?: readonly string[];
  readonly options?: readonly { readonly route: string; readonly passage: string }[];
  readonly framings?: readonly Framing[];
  readonly lines?: readonly string[];
  readonly names?: readonly Named[];
  readonly ask?: string | null;
  readonly kept?: { readonly [topic: string]: string | null };
};

type Test = (value: unknown) => boolean;
const text: Test = (v) => typeof v === "string";
const listOf =
  (test: Test): Test =>
  (v) =>
    Array.isArray(v) && v.every(test);
const fields =
  (shape: { readonly [field: string]: Test }): Test =>
  (v) => {
    if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
    const names = Object.keys(shape);
    return (
      Object.keys(v).length === names.length &&
      names.every((name) => Object.hasOwn(v, name) && shape[name]?.((v as { [key: string]: unknown })[name]))
    );
  };
const orNull =
  (test: Test): Test =>
  (v) =>
    v === null || test(v);

const FIELDS: { readonly [F in AnswerField]: { readonly fits: Test; readonly told: string } } = {
  outcome: {
    fits: (v) => v === "answered" || v === "not_in_record" || v === "for_a_member",
    told: '"outcome": "answered" if you did what was asked; "not_in_record" if the passages do not hold it; "for_a_member" if only a member may decide or write it',
  },
  text: { fits: text, told: '"text": what you say, in plain sentences with no numbering' },
  quotes: {
    fits: listOf(fields({ passage: text, text })),
    told: '"quotes": a list of {"passage": the passage\'s id, "text": words copied exactly from it}, one for each thing you rely on',
  },
  raised: {
    fits: listOf(fields({ passages: listOf(text), text })),
    told: '"raised": a list of {"passages": the ids of the passages that show it, and no others, "text": what they show}, one for each thing you raise, or an empty list',
  },
  supports: {
    fits: listOf(text),
    told: '"supports": the ids of every passage that supports the claim, or an empty list',
  },
  against: {
    fits: listOf(text),
    told: '"against": the ids of every passage that cuts against the claim, or an empty list',
  },
  missing: {
    fits: listOf(text),
    told: '"missing": of the facts asked for, those the passages do not hold, by the names given, or an empty list',
  },
  options: {
    fits: listOf(fields({ route: text, passage: text })),
    told: '"options": a list of {"route": the route\'s name as the passage gives it, "passage": the id of the passage that gives it}, in any order',
  },
  framings: {
    fits: listOf(fields({ name: text, sentences: listOf(fields({ text, passages: listOf(text) })) })),
    told: '"framings": a list of {"name": what this framing puts first, "sentences": a list of {"text": one sentence, "passages": the ids of the passages it rests on}}',
  },
  lines: {
    fits: listOf(text),
    told: '"lines": each line of the page as printed, from the top',
  },
  names: {
    fits: listOf(fields({ name: text, passage: text, quote: text })),
    told: '"names": a list of {"name": the name as written, "passage": the passage\'s id, "quote": words copied exactly from it that hold the name}, or an empty list',
  },
  ask: {
    fits: orNull((v) => (INTERVIEW_TOPICS as readonly unknown[]).includes(v)),
    told: '"ask": the one thing you ask about now ("happened", "body", "since", "promised", "have" or "want"), or null when nothing is left to ask',
  },
  kept: {
    fits: fields(Object.fromEntries(INTERVIEW_TOPICS.map((topic) => [topic, orNull(text)]))),
    told: '"kept": {"happened", "body", "since", "promised", "have", "want"}, each holding the member\'s own words copied exactly, or null where they have not said or do not know',
  },
};

/** What an AI is told of the answer it owes. */
export const tellAnswer = (wanted: readonly AnswerField[]): string =>
  `Answer with one JSON object and nothing else, with exactly these fields:\n${wanted.map((f) => `- ${FIELDS[f].told}`).join("\n")}`;

/** The answer in a reply's words, or `null` where it is not one. A fence round the object is let pass, as an adapter
 *  would take it off. */
export function readAnswer(words: string, wanted: readonly AnswerField[]): Answer | null {
  const bare = words.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/, "$1");
  let value: unknown;
  try {
    value = JSON.parse(bare);
  } catch {
    return null;
  }
  const shape = Object.fromEntries(wanted.map((field) => [field, FIELDS[field].fits]));
  return fields(shape)(value) ? (value as Answer) : null;
}
