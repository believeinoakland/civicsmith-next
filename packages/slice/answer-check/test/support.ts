// What the tests' run read, and short ways to say a sentence.

import { type ContactFinder, combine } from "@civicsmith/found-jurisdictions";
import { accusingWords } from "@civicsmith/found-rule-questions";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import type { OpName } from "@civicsmith/kernel-ops";
import type { DraftId } from "@civicsmith/kernel-work";
import type {
  AccusingFinder,
  AnswerSentence,
  CheckedAgainst,
  ReadInRun,
  SentenceRests,
  SentenceWithheld,
} from "../contract.ts";
import { checkAnswer } from "../contract.ts";

const id = (text: string) => text as Id<string>;

/** A document's own words, each stretch at its page. */
export const document = (name: string, ...parts: string[]): ReadInRun => ({
  documents: [id(name)],
  own: { document: id(name), parts: parts.map((words, n) => ({ address: `page ${n + 1}`, words })) },
  answered: null,
  looked: null,
});
export const answered = (value: JsonValue, ...documents: string[]): ReadInRun => ({
  documents: documents.map(id),
  own: null,
  answered: value,
  looked: null,
});
export const look = (
  level: NonNullable<ReadInRun["looked"]>["level"],
  found: boolean,
  of: string | null = null,
): ReadInRun => ({
  documents: [],
  own: null,
  answered: [],
  looked: { level, found, of: of === null ? null : id(of) },
});
/** A body's own entry, and a look for it that came back empty at what the documents say. */
export const DRAY = answered({ id: "ENT-dray", kind: "organization", label: "Dray and Sons", aliases: ["Dray"] });
export const NO_DRAY = look("content", false, "ENT-dray");

export const words = (name: string, quote: string, page = 1): SentenceRests => ({
  on: "words",
  document: id(name),
  address: `page ${page}`,
  quote,
});
export const held = (name: string): SentenceRests => ({ on: "held", id: id(name) });
export const looked = (level: NonNullable<ReadInRun["looked"]>["level"], found: boolean): SentenceRests => ({
  on: "look",
  level,
  found,
});
export const says = (what: AnswerSentence["says"], text: string, ...rests: SentenceRests[]): AnswerSentence => ({
  words: text,
  says: what,
  rests,
});

export const finder: ContactFinder = {
  readsStreets: true,
  in: (text) => {
    const at = text.search(/\d{3}-\d{4}|\d+ \w+ Street/u);
    return at === -1 ? [] : [{ is: "phone", from: at, to: at + 8 }];
  },
};
const made = combine(["test-port-ellery" as never]);
if (!made.ok) throw new Error("the place of tests is not held");
const place = { view: made.view, conflicts: made.conflicts };
export const accuses: AccusingFinder = (words) => accusingWords(words, place);
export function against(read: readonly ReadInRun[], more: Partial<CheckedAgainst> = {}): CheckedAgainst {
  let drawn = 0;
  return {
    read,
    asked: [],
    offers: ["request_capture" as OpName],
    suggests: () => null,
    contacts: finder,
    accuses,
    draft: () => `DRAFT-${++drawn}` as DraftId,
    ...more,
  };
}

/** An AI's answer of sentences alone. */
export const answerOf = (...sentences: AnswerSentence[]): JsonValue =>
  ({ sentences, asksBack: null, offers: [], determinations: [], suggests: [] }) as unknown as JsonValue;

/** Why one sentence of an answer is withheld, `null` where it is shown. */
export function why(
  sentence: AnswerSentence,
  read: readonly ReadInRun[],
  asked: string[] = [],
): SentenceWithheld | null {
  const checked = checkAnswer("answer", answerOf(sentence), against(read, { asked }));
  if (!checked.ok) throw new Error(checked.code);
  return checked.value.result.withheld[0] ?? null;
}
