// What may go to an engine as a search's words.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { SearchWords, WordsNotKeywords } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

/** The longest of the keyword searches the engines were tried with was half of either. */
export const SEARCH_WORDS = Object.freeze({ characters: 200, words: 20 } as const);

/** The marks that end a question, in the scripts that have one of their own. */
const QUESTION = /[?\u037e\u061f\u2cfa\u2e2e\ufe56\uff1f]["'”’)\]]*$/u;

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export function searchWords(words: string): Outcome<SearchWords, WordsNotKeywords> {
  if (words.length > 4 * SEARCH_WORDS.characters) return refuse("words_not_keywords");
  const said = words.trim().replace(/\s+/gu, " ");
  const isShort = [...said].length <= SEARCH_WORDS.characters && said.split(" ").length <= SEARCH_WORDS.words;
  return isShort && /[\p{L}\p{N}]/u.test(said) && !/[\p{Cc}\p{Surrogate}]/u.test(said) && !QUESTION.test(said)
    ? accept(said as SearchWords)
    : refuse("words_not_keywords");
}
