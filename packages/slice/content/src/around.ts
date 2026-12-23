// The words around the first place where a search's words stand in a text, and where in them each stands.
import type { Match, Term, Words } from "@civicsmith/found-query";
import type { WordsAround } from "../contract.ts";
import { AROUND_MAX } from "./values.ts";

type Token = { readonly word: string; readonly from: number; readonly to: number };
type Span = { readonly from: number; readonly to: number };

/** A text's words as a search compares them, with case and accents set aside, each with where it stands. */
function tokensOf(text: string): readonly Token[] {
  return [...text.matchAll(/[\p{L}\p{N}](?:[\p{L}\p{N}\p{M}]*)/gu)].map(({ 0: word, index }) => ({
    word: word
      .normalize("NFD")
      .replace(/\p{M}+/gu, "")
      .toLowerCase(),
    from: index,
    to: index + word.length,
  }));
}

/** The terms a text is searched for, those it must not hold left out. */
function termsOf(words: Words): readonly Term[] {
  switch (words.op) {
    case "and":
    case "or":
      return words.of.flatMap(termsOf);
    case "not":
      return [];
    default:
      return matchTerms(words);
  }
}
const matchTerms = (match: Match): readonly Term[] => (match.op === "term" ? [match] : match.terms);

/** Where a term stands: its words next to each other and in order, the last a beginning where it is a prefix. */
function spansOf(term: Term, text: readonly Token[]): readonly Span[] {
  const words = tokensOf(term.text).map(({ word }) => word);
  const last = words.length - 1;
  if (last < 0) return [];
  return text.flatMap((first, at) => {
    const stands = words.every((word, n) => {
      const held = text[at + n]?.word;
      return held !== undefined && (n === last && term.prefix ? held.startsWith(word) : held === word);
    });
    return stands ? [{ from: first.from, to: text[at + last]?.to ?? first.to }] : [];
  });
}

/** The words around the first match, begun a little before it and at the start of a word; the whole text where it is
 *  short. Words that match only by what the text lacks have their beginning shown. */
export function aroundMatch(text: string, words: Words): WordsAround {
  const tokens = tokensOf(text);
  const spans = termsOf(words)
    .flatMap((term) => spansOf(term, tokens))
    .sort((a, b) => a.from - b.from || b.to - a.to);
  const first = spans[0]?.from ?? 0;
  const before =
    text.length <= AROUND_MAX ? 0 : Math.max(0, Math.min(first - AROUND_MAX / 4, text.length - AROUND_MAX));
  const from = before === 0 ? 0 : (tokens.find((token) => token.from >= before)?.from ?? first);
  const to = tokens.reduce((end, token) => (token.to <= from + AROUND_MAX ? Math.max(end, token.to) : end), from);
  const end = text.length <= from + AROUND_MAX ? text.length : to === from ? from + AROUND_MAX : to;
  const matches: Span[] = [];
  for (const span of spans) {
    if (span.from < (matches.at(-1)?.to ?? from) || span.to > end) continue;
    matches.push(span);
  }
  return {
    text: text.slice(from, end),
    matches: matches.map((span) => ({ from: span.from - from, to: span.to - from })),
    cutBefore: from > 0,
    cutAfter: end < text.length,
  };
}
