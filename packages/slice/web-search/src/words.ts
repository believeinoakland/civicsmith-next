// What may go to an engine as a search's words.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { SearchWords, WordsTooLong } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

/** The least that any engine takes, read on 24 December 2026: Brave's 600 characters and 75 words
 *  (https://api-dashboard.search.brave.com/api-reference/web/search/post), where the hosting platform's search takes
 *  1,024 characters (https://developers.cloudflare.com/web-search/how-to-use/). */
export const SEARCH_WORDS = Object.freeze({ characters: 600, words: 75 } as const);

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export function searchWords(words: string): Outcome<SearchWords, ArgumentsMalformed | WordsTooLong> {
  if (words.length > 4 * SEARCH_WORDS.characters) return refuse("words_too_long");
  const said = words.trim().replace(/\s+/gu, " ");
  if (!/[\p{L}\p{N}]/u.test(said) || /[\p{Cc}\p{Surrogate}]/u.test(said)) return refuse("arguments_malformed");
  return [...said].length <= SEARCH_WORDS.characters && said.split(" ").length <= SEARCH_WORDS.words
    ? accept(said as SearchWords)
    : refuse("words_too_long");
}
