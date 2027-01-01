// Words as the index keeps them and as a search compares them: a run of letters and digits, with case and accents set
// aside, as `found/query`'s `wordsMatch` reads them. The engine divides what is kept at its spaces alone, since it
// takes every character that is not ASCII for part of a word, so it divides a text exactly where that function does, in
// any script.
import type { Match, Near, Term, Words } from "@civicsmith/found-query";
import type { Excerpt } from "../contract.ts";
import { EXCERPT_MAX } from "./values.ts";

const folded = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase();

/** A text's words in order, as compared. */
export const wordsOf = (text: string): readonly string[] => folded(text).match(/[\p{L}\p{N}]+/gu) ?? [];

/** A text's words as the index keeps them, one space between them. */
export const indexed = (text: string): string => wordsOf(text).join(" ");

// ---- what the engine is asked ----

/** What the engine is asked for, and whether that is all that was asked: where it is not, it finds more. */
export type Sought = { readonly match: string; readonly exact: boolean };

const phrase = (term: Term): string => `"${indexed(term.text)}"${term.prefix ? " *" : ""}`;
const near = ({ terms, within }: Near): string => `NEAR(${terms.map(phrase).join(" ")}, ${within})`;

const joined = (sought: readonly Sought[], by: "AND" | "OR"): Sought | null => {
  const [only] = sought;
  if (only === undefined) return null;
  if (sought.length === 1) return only;
  return {
    match: `(${sought.map(({ match }) => match).join(` ${by} `)})`,
    exact: sought.every(({ exact }) => exact),
  };
};

/** What the engine can be asked that every text these words match meets, or `null` where it can be asked nothing. */
// canon:xympyj — One grammar, and one compiler that turns it into every statement a search runs
export function soughtFor(words: Words): Sought | null {
  switch (words.op) {
    case "term":
      return { match: phrase(words), exact: true };
    case "near":
      return { match: near(words), exact: true };
    case "not":
      return null;
    case "or": {
      const each = words.of.map(soughtFor);
      return each.some((one) => one === null) ? null : joined(each as readonly Sought[], "OR");
    }
    case "and": {
      const wanted = words.of.filter(({ op }) => op !== "not");
      const each = wanted.map(soughtFor);
      const all = joined(
        each.filter((one) => one !== null),
        "AND",
      );
      if (all === null) return null;
      const without = words.of.flatMap((one) => (one.op === "not" ? [soughtFor(one.of)] : []));
      const sure = without.filter((one) => one?.exact === true);
      const some = joined(sure as readonly Sought[], "OR");
      return {
        match: some === null ? all.match : `(${all.match} NOT ${some.match})`,
        exact: all.exact && !each.includes(null) && sure.length === without.length,
      };
    }
  }
}

/** Several things sought, any or all of them. */
export const soughtAny = (sought: readonly (Sought | null)[]): Sought | null =>
  sought.length === 0 || sought.includes(null) ? null : joined(sought as readonly Sought[], "OR");
export const soughtAll = (sought: readonly (Sought | null)[]): Sought | null => {
  const known = sought.filter((one) => one !== null);
  const all = joined(known, "AND");
  return all === null ? null : { ...all, exact: all.exact && known.length === sought.length };
};

// ---- what the words look for ----

/** The terms words look for, those they must not find left out. */
export function termsOf(words: Words): readonly Term[] {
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

/** How many parts words have. */
export const partsIn = (words: Words): number =>
  words.op === "and" || words.op === "or"
    ? words.of.reduce((n, one) => n + partsIn(one), 0)
    : words.op === "not"
      ? partsIn(words.of)
      : matchTerms(words).length;

// ---- relevance ----

/** A term as it is counted in what the index keeps. */
const counter = (term: Term): string => ` ${indexed(term.text)}${term.prefix ? "" : " "}`;

/** How often each term stands in a text as the index keeps it. */
export function countsIn(kept: string, terms: readonly string[]): readonly number[] {
  const text = ` ${kept} `;
  return terms.map((term) => {
    let n = 0;
    for (let from = text.indexOf(term); from >= 0; from = text.indexOf(term, from + 1)) n += 1;
    return n;
  });
}
export const countersOf = (terms: readonly Term[]): readonly string[] => [...new Set(terms.map(counter))];

/** The terms' counts in one text, and how many words it has. */
export type Counted = { readonly counts: readonly number[]; readonly length: number };

/** How relevant each text is to the terms beside the others given, all of them ones the call may see: a term that few
 *  of them hold weighs more, and one held often in a short text more than in a long one (Okapi BM25). */
// canon:6ay3kf — Relevance is computed only over what the viewer can see
// canon:gtsnmp — The default order is relevance
export function relevances(texts: readonly Counted[]): readonly number[] {
  const mean = texts.reduce((sum, { length }) => sum + length, 0) / Math.max(1, texts.length) || 1;
  const holding: number[] = [];
  for (const { counts } of texts)
    counts.forEach((n, term) => {
      if (n > 0) holding[term] = (holding[term] ?? 0) + 1;
    });
  return texts.map(({ counts, length }) =>
    counts.reduce((sum, n, term) => {
      if (n === 0) return sum;
      const rarity = Math.log(1 + (texts.length - (holding[term] ?? 0) + 0.5) / ((holding[term] ?? 0) + 0.5));
      return sum + (rarity * n * 2.2) / (n + 1.2 * (0.25 + (0.75 * length) / mean));
    }, 0),
  );
}

// ---- where words stand in a text ----

export type Token = { readonly word: string; readonly from: number; readonly to: number };
export type Span = { readonly from: number; readonly to: number };

/** A text's words as compared, each with where it stands. */
export const tokensOf = (text: string): readonly Token[] =>
  [...text.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu)].map(({ 0: word, index }) => ({
    word: folded(word),
    from: index,
    to: index + word.length,
  }));

/** Where a term stands: its words next to each other and in order, the last a beginning where it is a prefix. */
export function spansOf(term: Term, text: readonly Token[]): readonly Span[] {
  const words = wordsOf(term.text);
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

/** The words of a text around the first match, begun a little before it and at the start of a word; the whole text
 *  where it is short. Words that match only by what stands before the text have its beginning shown. */
// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
export function excerptOf(text: string, terms: readonly Term[]): Excerpt {
  const tokens = tokensOf(text);
  const spans = terms.flatMap((term) => spansOf(term, tokens)).sort((a, b) => a.from - b.from || b.to - a.to);
  return excerptAt(text, tokens, spans);
}
/** The words of a text around one match in it, which may begin or end with no word, as an amount does. Only what stands
 *  near it is gone through, since a text may be long and hold many. */
export function excerptAround(text: string, { from, to }: Span): Excerpt {
  const [begins, ends] = [Math.max(0, from - EXCERPT_MAX), Math.min(text.length, to + EXCERPT_MAX)];
  const near = text.slice(begins, ends);
  const shown = excerptAt(near, tokensOf(near), [{ from: from - begins, to: to - begins }]);
  return { ...shown, cutBefore: shown.cutBefore || begins > 0, cutAfter: shown.cutAfter || ends < text.length };
}
/** A text's words around the first of some places in it: that one whole, where an excerpt holds it, so what stands before
 *  a long one is the less. */
function excerptAt(text: string, tokens: readonly Token[], spans: readonly Span[]): Excerpt {
  const first = spans[0]?.from ?? 0;
  const last = spans[0]?.to ?? first;
  const lead = Math.max(0, Math.min(EXCERPT_MAX / 4, EXCERPT_MAX - (last - first)));
  const before = text.length <= EXCERPT_MAX ? 0 : Math.max(0, Math.min(first - lead, text.length - EXCERPT_MAX));
  const from = before === 0 ? 0 : Math.min(first, tokens.find((token) => token.from >= before)?.from ?? first);
  const to = tokens.reduce(
    (end, token) => (token.to <= from + EXCERPT_MAX ? Math.max(end, token.to) : end),
    last <= from + EXCERPT_MAX ? Math.max(from, last) : from,
  );
  const end = text.length <= from + EXCERPT_MAX ? text.length : to === from ? from + EXCERPT_MAX : to;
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
