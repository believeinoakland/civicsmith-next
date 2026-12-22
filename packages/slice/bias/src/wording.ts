// What bias judges of wording: whether a text states a verdict or sets a threshold, and what each sentence of an
// outside policy could become. The phrases are the language's own shared list, so nothing here is a word of any
// language, and one judgment serves a member's statement and a machine's proposal alike.
import { type LanguageWord, languageWords } from "@civicsmith/found-jurisdictions";
import type { InferenceEffect, PolicySentence } from "../contract.ts";
import type { BiasState } from "./state.ts";

/** A sentence longer than this is judged by its beginning, so that a text with no sentence in it costs no more than
 *  one with many. */
const JUDGED_MAX = 4000;

/** The phrases of the team's language, ready to test, with the language that says where its sentences end. */
export type Phrases = {
  readonly language: string;
  readonly verdict: readonly RegExp[];
  readonly threshold: readonly RegExp[];
  readonly block: readonly RegExp[];
  readonly scrutiny: readonly RegExp[];
  readonly pattern: readonly RegExp[];
};

/** The phrases of the team's language as the jurisdiction reads now, or `null` where none are held for it. */
export function phrasesOf(state: BiasState): Phrases | null {
  const held = languageWords(state.jurisdiction().view);
  if (!held.ok) return null;
  const { language, words } = held.words;
  const tested = (list: readonly LanguageWord[]) =>
    list.map(({ pattern }) => new RegExp(pattern.re, (pattern.flags ?? "").replace(/[gy]/g, "")));
  return {
    language,
    verdict: tested(words.verdict_phrases),
    threshold: tested(words.threshold_phrases),
    block: tested(words.inference_block_phrases),
    scrutiny: tested(words.scrutiny_phrases),
    pattern: tested(words.pattern_phrases),
  };
}

const holds = (phrases: readonly RegExp[], sentence: string): boolean => {
  const judged = sentence.length > JUDGED_MAX ? sentence.slice(0, JUDGED_MAX) : sentence;
  return phrases.some((phrase) => phrase.test(judged));
};

/** Whether a segment ends in an abbreviation of a title or a name ("Mr.", "J."), which ends no sentence: a capital
 *  alone, or a short capitalized word with no vowel. */
const ABBREVIATED = /(?:^|\s)\p{Lu}[^\s\p{Lu}aeiouy.]{0,3}\.\s*$/u;

/** The sentences of a text, in order: its blocks (parted by a blank line, or by a line that begins a list's item), each
 *  read as one run of words, parted where the language ends a sentence. */
export function sentencesOf(language: string, given: string): readonly string[] {
  const segmenter = new Intl.Segmenter(language, { granularity: "sentence" });
  const out: string[] = [];
  for (const block of given.split(/\r?\n[^\S\n]*(?:\r?\n\s*|(?=(?:[-*•‣▪–]|\(?\p{N}{1,3}[.)])\s))/u)) {
    const line = block
      .replace(/^\s*(?:[-*•‣▪–]|\(?\p{N}{1,3}[.)])\s+/u, "")
      .replace(/\s+/g, " ")
      .trim();
    let open = "";
    for (const { segment } of segmenter.segment(line)) {
      open += segment;
      if (ABBREVIATED.test(open)) continue;
      if (/\p{L}/u.test(open)) out.push(open.trim());
      open = "";
    }
    if (/\p{L}/u.test(open)) out.push(open.trim());
  }
  return out;
}

/** Whether a text issues a verdict on a source, and whether it sets a threshold, in any of its sentences. */
// canon:v3j2jh — A statement that assigns a truth value wholesale to a source is refused
// canon:6pjqx3 — Strong scrutiny language without a verdict passes
// canon:9ntqgt — A statement that sets a threshold is refused; that is the project's bar
export function judgeWording(
  phrases: Phrases,
  given: string,
): { readonly verdict: boolean; readonly threshold: boolean } {
  const sentences = sentencesOf(phrases.language, given);
  return {
    verdict: sentences.some((sentence) => holds(phrases.verdict, sentence)),
    threshold: sentences.some((sentence) => holds(phrases.threshold, sentence)),
  };
}

/** What one sentence of a policy could become. A bar is told before anything else, since such a sentence is a rule of
 *  its own and not a statement; then a verdict; a claimed pattern is never offered as one. */
// canon:mj223e — A statement carrying a required-strength or bar field is refused
// canon:r3byxf — Reading an outside organization's policy produces a proposal only
export function readSentence(phrases: Phrases, sentence: string): PolicySentence {
  if (holds(phrases.threshold, sentence)) return { reads: "bar", text: sentence };
  if (holds(phrases.verdict, sentence)) return { reads: "left_over", text: sentence, why: "verdict" };
  const statement = (kind: "scrutiny" | "inference", effect: InferenceEffect | null): PolicySentence => ({
    reads: "statement",
    text: sentence,
    kind,
    effect,
  });
  if (holds(phrases.block, sentence)) return statement("inference", "blocks");
  if (holds(phrases.pattern, sentence)) return { reads: "left_over", text: sentence, why: "pattern" };
  if (holds(phrases.scrutiny, sentence)) return statement("scrutiny", null);
  return { reads: "left_over", text: sentence, why: "neither" };
}
