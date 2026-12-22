// Whether texts match parsed words, a word being a run of letters and digits with case and accents set aside.
import type { Match, Near, Term, Words } from "../contract.ts";

/** A text's words in order, as compared. */
const wordsOf = (text: string): readonly string[] =>
  text
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .match(/[\p{L}\p{N}]+/gu) ?? [];

/** Where in a text a term's words stand, next to each other and in order, the last a beginning where the term is a
 *  prefix. */
function startsOf(
  term: Term,
  text: readonly string[],
): { readonly starts: readonly number[]; readonly length: number } {
  const words = wordsOf(term.text);
  const last = words.length - 1;
  const starts: number[] = [];
  if (last < 0) return { starts, length: 0 };
  for (let at = 0; at + last < text.length; at++) {
    const here = words.every((word, n) => {
      const held = text[at + n] ?? "";
      return n === last && term.prefix ? held.startsWith(word) : held === word;
    });
    if (here) starts.push(at);
  }
  return { starts, length: words.length };
}

/** Whether some place of each term lies within the distance: at most `within` words between where a term ends and
 *  where the last of them begins, as full-text search counts it. */
function nearIn(near: Near, text: readonly string[]): boolean {
  const found = near.terms.map((term) => startsOf(term, text));
  return found.some(({ starts }) =>
    starts.some((latest) =>
      found.every(({ starts: others, length }) =>
        others.some((start) => start <= latest && start + length + near.within >= latest),
      ),
    ),
  );
}

const matchIn = (match: Match, text: readonly string[]): boolean =>
  match.op === "term" ? startsOf(match, text).starts.length > 0 : nearIn(match, text);

// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export function wordsMatch(words: Words, texts: readonly string[]): boolean {
  const read = texts.map(wordsOf);
  const holds = (node: Words): boolean => {
    switch (node.op) {
      case "and":
        return node.of.every(holds);
      case "or":
        return node.of.some(holds);
      case "not":
        return !holds(node.of);
      default:
        return read.some((text) => matchIn(node, text));
    }
  };
  return holds(words);
}
