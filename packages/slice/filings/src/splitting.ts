// The one splitter of words into sentences. A sentence keeps every mark a member made on it by its words, so the rules
// are this package's own and few: a platform's would change with its version.
import { languageWords } from "@civicsmith/found-jurisdictions";
import type { State } from "./state.ts";
import { sentenceKey, spelled } from "./values.ts";

/** The part of a language's tag by which its lists are found. */
export const primaryOf = (language: string): string => language.split("-")[0]?.toLowerCase() ?? "";

/** What a full stop may follow without ending a sentence, in the view's own language: the words that found/jurisdictions
 *  holds for it. Of another language none is held. */
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
function abbreviationsIn(state: State, language: string): readonly RegExp[] {
  const held = languageWords(state.given.profiles().view);
  if (!held.ok || held.words.language !== primaryOf(language)) return [];
  const { abbreviations, month_abbreviations: months, other_abbreviations: others } = held.words.words;
  return [...abbreviations, ...months, ...others].map(({ pattern: { re, flags } }) => new RegExp(`^(?:${re})$`, flags));
}

/** Where a paragraph, an item of a list or a heading ends, a line with no word in it, blank or not, parting two. A line that only goes on in the next one ends nothing, so
 *  that no phrase is missed for a line's end within it. */
const BLOCKS = /\n[^\p{L}\p{N}\n]*(?=\n)|\n(?=[ \t]*(?:[-*•–—]|\p{N}+[.)]|#{1,6})[ \t])|(?<=(?:^|\n)#{1,6} [^\n]*)\n/u;
/** The marks that end a sentence, with what closes behind them; those of scripts that put no space after them end one
 *  wherever they stand. */
const ENDS = /(?:[。！？｡]+|(?:\p{Sentence_Terminal}|…)+(?=[\p{Pe}\p{Pf}"'*_]*(?:\s|$)))[\p{Pe}\p{Pf}"'*_]*/gu;

function sentencesIn(block: string, abbreviations: readonly RegExp[]): readonly string[] {
  const sentences: string[] = [];
  let start = 0;
  for (const found of block.matchAll(ENDS)) {
    const end = found.index + found[0].length;
    if (goesOn(block.slice(start, found.index), found[0], block.slice(end, end + 40), abbreviations)) continue;
    sentences.push(block.slice(start, end));
    start = end;
  }
  return [...sentences, block.slice(start)];
}
/** Whether a sentence goes on past a mark that may end one. */
function goesOn(before: string, mark: string, after: string, abbreviations: readonly RegExp[]): boolean {
  if (/^\s*\p{Ll}/u.test(after)) return true;
  if (!mark.startsWith(".") || mark.startsWith("..")) return false;
  // The number or the letter of a list's item, which stands alone before it.
  if (/^\s*(?:\p{N}+|\p{L})$/u.test(before)) return true;
  const [word] = /[\p{L}\p{M}][\p{L}\p{M}.]*$/u.exec(before.slice(-40)) ?? [];
  if (word === undefined) return false;
  // An initial, or letters that stand for words.
  return /^(?:\p{L}\.)*\p{Lu}$/u.test(word) || abbreviations.some((one) => one.test(word));
}

/** A sentence, trimmed, and where it stands in the words as they are spelled (`spelled`). */
export type SentenceAt = { readonly words: string; readonly from: number; readonly to: number };
/** The sentences of words, each trimmed, in their order, every place of one that stands twice. Lines, dashes and the like
 *  that say nothing are none. */
export function sentencesAt(state: State, words: string, language: string): readonly SentenceAt[] {
  const abbreviations = abbreviationsIn(state, language);
  const text = spelled(words);
  const all = text
    .split(BLOCKS)
    .flatMap((block) => sentencesIn(block, abbreviations))
    .map((one) => one.trim())
    .filter((one) => /[\p{L}\p{N}]/u.test(one));
  let reached = 0;
  return all.map((one) => {
    const from = text.indexOf(one, reached);
    reached = from + one.length;
    return { words: one, from, to: reached };
  });
}
/** The same, each once. */
export function sentencesOf(state: State, words: string, language: string): readonly string[] {
  const all = sentencesAt(state, words, language).map((one) => one.words);
  return [...new Map(all.map((one) => [sentenceKey(one), one] as const)).values()];
}
