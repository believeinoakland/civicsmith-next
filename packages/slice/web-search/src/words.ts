// What may go to an engine as a search's words.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { SearchWords, WordsNotKeywords } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

/** The longest of the keyword searches the engines were tried with was half of either. */
export const SEARCH_WORDS = Object.freeze({ characters: 200, words: 20 } as const);

/** The marks of a question, and the full stops of scripts that end no abbreviation with one: keywords hold neither. */
const SENTENCE = /[?¿\u037e\u055e\u061f\u1367\u2cfa\u2e2e\u3002\ufe56\uff1f\uff61]/u;
/** Where a sentence ends in what a member wrote; a full stop ends one only before a space or the end. */
const ENDS = /[?!¿¡\u037e\u055e\u061f\u1367\u2cfa\u2e2e\u3002\ufe56\uff01\uff1f\uff61\n]+|[.…]+(?=[\s"'”’)\]]|$)/u;

/** From how many words on a member's whole sentence is theirs and no longer keywords, and from how many on any part of
 *  one is; a name as long as the first may stand alone in what they wrote. */
const WHOLE = 4;
const PART = 6;

/** The words of a text in any script, without its marks, spaces and capitals. */
const wordsOf = (text: string): readonly string[] =>
  [...new Intl.Segmenter("und", { granularity: "word" }).segment(text.normalize("NFKC").toLowerCase())]
    .filter(({ isWordLike }) => isWordLike)
    .map(({ segment }) => segment);

/** Whether the words are a member's own, as they stand in what they wrote. */
function areTheirs(said: string, asked: readonly string[]): boolean {
  const words = wordsOf(said);
  if (words.length < WHOLE) return false;
  const whole = ` ${words.join(" ")} `;
  return asked.some(
    (text) =>
      [text, ...text.split(ENDS)].some((sentence) => ` ${wordsOf(sentence).join(" ")} ` === whole) ||
      (words.length >= PART && ` ${wordsOf(text).join(" ")} `.includes(whole)),
  );
}

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export function searchWords(words: string, asked: readonly string[]): Outcome<SearchWords, WordsNotKeywords> {
  if (words.length > 4 * SEARCH_WORDS.characters) return refuse("words_not_keywords");
  const said = words.trim().replace(/\s+/gu, " ");
  const isShort = [...said].length <= SEARCH_WORDS.characters && said.split(" ").length <= SEARCH_WORDS.words;
  const isText = /[\p{L}\p{N}]/u.test(said) && !/[\p{Cc}\p{Surrogate}]/u.test(said);
  return isShort && isText && !SENTENCE.test(said) && !areTheirs(said, asked)
    ? accept(said as SearchWords)
    : refuse("words_not_keywords");
}
