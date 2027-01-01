// The quotes in a sentence: which stretches of it are a document's own words, and whether a quote that is given by itself
// says what its document says there, with nothing left out about it that turns it.

import { borne, type How, mayLeaveOut, turnsIt } from "./borne.ts";
import { asWritten, blank, type Formed, formed, plainly, sentencesOf, wordsOf } from "./form.ts";
import { listsFor, type WordLists } from "./lists/index.ts";
import { parsed } from "./parsed.ts";
import type { Part as PartRead } from "./readings.ts";
import { type Source, Sources } from "./sources.ts";
import { placeIn, standsIn } from "./standing.ts";

export type Quoting = {
  /** The text with each quote that was borne out taken out, as long as before. */
  readonly text: string;
  /** Each such quote, as its document has it. */
  readonly written: readonly { readonly from: number; readonly to: number; readonly words: string }[];
  /** Where words stand in quotation marks that nothing bears out. */
  readonly stray: readonly { readonly from: number; readonly to: number; readonly words: string }[];
};

/** Takes out the quotes of a text. What is quoted is judged as nothing else, so it goes by its marks alone, or, where the
 *  words are said to be a quote (`isQuote`), as the whole of them: a quote's words that stand with no marks in any other
 *  are its own, as in a draft, which is offered to a member for theirs. */
export function unquoted(of: Formed, from: readonly Formed[], isQuote: boolean): Quoting {
  let text = of.text;
  const written: { from: number; to: number; words: string }[] = [];
  const stray: { from: number; to: number; words: string }[] = [];
  const heldAs = (sought: string): string | null => {
    for (const source of from) {
      const words = standsIn(sought, source);
      if (words !== null) return words;
    }
    return null;
  };
  const bare = text.trim();
  const start = text.indexOf(bare);
  for (const quote of isQuote ? from : []) {
    if (bare !== "" && quote.text.trim() === bare) {
      return {
        text: blank(text, start, start + bare.length),
        written: [{ from: start, to: start + bare.length, words: quote.source.trim() }],
        stray,
      };
    }
  }
  // A whole quote first, since its own words may have marks in them.
  for (const quote of from) {
    const sought = quote.text.trim();
    if (sought === "") continue;
    for (let at = text.indexOf(sought); at !== -1; at = text.indexOf(sought, at + 1)) {
      const to = at + sought.length;
      const mark = text[at - 1];
      if (mark !== '"' && mark !== "'") continue;
      const closing = /^[.,;:?!]?(["'])/u.exec(text.slice(to));
      if (closing?.[1] !== mark) continue;
      written.push({ from: at, to, words: quote.source.trim() });
      text = blank(text, at - 1, to + closing[0].length);
    }
  }
  const marked = /"([^"]*)"|(?<![\p{L}\p{N}])'(?=\S)([^']*(?:[\p{L}\p{N}]'[\p{L}][^']*)*)'(?![\p{L}\p{N}])/gu;
  for (const m of text.matchAll(marked)) {
    const inside = m[1] ?? m[2] ?? "";
    const begins = m.index + 1;
    // What a quote leaves out is shown by points, and each part of it stands by itself.
    const parts = [...inside.matchAll(/(?:(?!\[?\.{3}\]?).)+/gu)]
      .map((part) => {
        const words = part[0].replace(/^[\s.\]]+|[\s[.,;:?!]+$/gu, "");
        const at = begins + part.index + part[0].indexOf(words);
        return { from: at, to: at + words.length, words: words === "" ? "" : heldAs(words) };
      })
      .filter((part) => part.words !== "");
    if (parts.length === 0) continue;
    const whole = parts.length === 1 ? parts : inOrder(parts, inside, begins, from);
    if (whole.every((part): part is { from: number; to: number; words: string } => part.words !== null)) {
      written.push(...whole);
      text = blank(text, m.index, m.index + m[0].length);
    } else if (m[1] !== undefined || /\S\s+\S/u.test(inside)) {
      stray.push({ from: m.index, to: m.index + m[0].length, words: inside.replace(/^\s+|[\s.,;:?!]+$/gu, "") });
    }
  }
  // A mark that nothing closes, or that opens nothing, still tells a reader that words are quoted. That of inches
  // follows its figure.
  for (const m of text.matchAll(/(?<!\d)"|(?<![\p{L}\p{N}\uE000])'(?=\p{L}{2,}\s+\p{L})(?!(?:tis|twas|em|til)\b)/gu)) {
    if (stray.some((one) => one.from <= m.index && one.to > m.index)) continue;
    stray.push({ from: m.index, to: m.index + 1, words: text.slice(m.index + 1).trim() });
  }
  return { text, written, stray };
}

type Part = { readonly from: number; readonly to: number; readonly words: string | null };
/** The parts of a quote that leaves words out, where one sentence of a source has them in this order and nothing is left
 *  out that turns the rest, else none of them. */
function inOrder(parts: readonly Part[], inside: string, begins: number, from: readonly Formed[]): readonly Part[] {
  const sought = parts.map((part) => inside.slice(part.from - begins, part.to - begins));
  const stands = from.some(({ text }) => {
    const lists = listsFor(wordsOf(text).map(({ word }) => word));
    return lists !== null && stretchesOf(sought, text, lists).length > 0;
  });
  return stands ? parts : parts.map((part) => ({ ...part, words: null }));
}

/** Where these parts stand in a text one after another, with nothing between them that a quote may not leave out. */
function stretchesOf(parts: readonly string[], text: string, lists: WordLists): { from: number; to: number }[] {
  const [first = "", ...others] = parts;
  const found: { from: number; to: number }[] = [];
  for (let at = placeIn(first, text); at !== null; at = placeIn(first, text, at + 1)) {
    let end = at + first.length;
    const follows = others.every((words) => {
      const next = placeIn(words, text, end);
      if (next === null || !mayLeaveOut(text.slice(end, next), lists)) return false;
      end = next + words.length;
      return true;
    });
    if (follows) found.push({ from: at, to: end });
  }
  return found;
}

/** The words with each quote in them as its document has it. */
export function rewritten(of: Formed, written: Quoting["written"]): string {
  let words = "";
  let at = 0;
  for (const quote of [...written].sort((a, b) => a.from - b.from)) {
    words += of.source.slice(at, of.from[quote.from]) + quote.words;
    at = of.to[quote.to - 1] ?? at;
  }
  return words + of.source.slice(at);
}

// ---- a quote given by itself ----

/** Whether each quote says what its document says there: each stands in a sentence that nothing about it turns; and
 *  where there are several, each says something by itself, or one sentence has them all one after another. Fragments of
 *  two sentences beside each other make a statement that nobody made. */
export function takenOutright(quotes: readonly string[], sources: readonly Source[], lists: WordLists): boolean {
  const partsOf = (quote: string): string[] =>
    quote
      .split(/\[?\.{3}\]?/u)
      .map((part) => part.replace(/^[\s.\]]+|[\s[.,;:?!]+$/gu, ""))
      .filter((part) => part !== "");
  const together = quotes.flatMap(partsOf);
  if (quotes.length > 1 && sources.some((source) => isOutright(together, source, lists, false))) return true;
  return quotes.every((quote) => {
    // A quote of several sentences is of each of them.
    const each = quote.includes("...")
      ? [partsOf(quote)]
      : sentencesOf(formed(quote)).map(({ from, to }) => partsOf(quote.slice(from, to)));
    return each.every((parts) => {
      const holding = sources.filter(({ text }) => stretchesOf(parts, text, lists).length > 0);
      if (parts.length === 0 || holding.length === 0) return quotes.length === 1 || parts.length === 0;
      return holding.some((source) => isOutright(parts, source, lists, quotes.length > 1));
    });
  });
}

/** Whether words given as a document's own say what a part of it says there, `null` where it doesn't have them: each
 *  sentence of it is there whole, whatever it says, or what is taken of it stands by itself. */
export function quotedOutright(quote: string, { words, sentences }: PartRead): boolean | null {
  const sought = formed(quote).text.trim();
  let isThere = false;
  for (let at = placeIn(sought, words.text); at !== null; at = placeIn(sought, words.text, at + 1)) {
    isThere = true;
    const end = at + sought.length;
    const stands = sentences
      .filter(({ from, to }) => from < end && to > at)
      .every(({ from, to }) => {
        const text = words.text.slice(from, to);
        const [start, stop] = [Math.max(0, at - from), Math.min(to, end) - from];
        const isWhole = !WORDY.test(text.slice(0, start)) && !/[\p{L}\p{N}?]/u.test(text.slice(stop));
        const taken = text.slice(start, stop).trim();
        if (isWhole || !WORDY.test(taken)) return true;
        const lists = listsFor(wordsOf(text).map(({ word }) => word));
        const source: Source = {
          ...{ text, at: { of: words, from, to }, inside: null },
          ...{ by: "document", supposed: false, states: true, unless: [] },
        };
        return lists !== null && isOutright([taken.replace(/[\s.,;:!]+$/u, "")], source, lists, false);
      });
    if (stands) return true;
  }
  return isThere ? false : null;
}
const WORDY = /[\p{L}\p{N}]/u;

/** The longest stretch that an AI is given back to take a quote from, in characters. */
const AROUND = 1_000;
/** All of each sentence that words given as a part's own reach into, as the part is written, where they stand first;
 *  `null` where it doesn't have them, or the stretch is too long. */
export function wholeAround(quote: string, { words, sentences }: PartRead): string | null {
  const sought = formed(quote).text.trim();
  const at = placeIn(sought, words.text);
  if (at === null) return null;
  const of = sentences.filter(({ from, to }) => from < at + sought.length && to > at);
  const [first, last] = [of[0], of.at(-1)];
  if (first === undefined || last === undefined) return null;
  const whole = asWritten(words, Math.min(at, first.from), Math.max(at + sought.length, last.to)).trim();
  return whole.length > AROUND ? null : whole;
}

const AS_SAID: How = { beside: new Set(), cause: null, rule: false, names: false, asAsked: false };
/** Whether a sentence says these words of it outright: it isn't supposed; nothing beside them denies them, puts them
 *  under a condition or in somebody's mouth; and, where they say something, it is of whom they name. */
function isOutright(parts: readonly string[], source: Source, lists: WordLists, isApart: boolean): boolean {
  const { text, supposed } = source;
  const { grammar } = lists;
  const said = wordsOf(plainly(parts.join(" "))).map(({ word }) => word);
  const says = said.slice(1).some(grammar.isFinite);
  if (supposed || (isApart && !says)) return false;
  const isDone = grammar.isFinite(said[0] ?? "");
  const low = plainly(text);
  return stretchesOf(parts, text, lists).some(({ from, to }) => {
    const [before, after] = [low.slice(0, from), low.slice(to)];
    // "The mayor took the money?" is asked there, and "$5,000 a month" is no $5,000.
    if (/^\W*\?/u.test(after) && !text.slice(from, to).includes("?")) return false;
    if (/\d$/u.test(low.slice(from, to)) && (grammar.rates.test(after) || /^ ?(?:to|-) ?\p{Sc}?\d/u.test(after)))
      return false;
    if (/^\p{Sc}?\d/u.test(low.slice(from, to)) && grammar.bounds.test(before)) return false;
    if (wordsOf(before).length + wordsOf(after).length === 0) return true;
    if (grammar.conditions.test(low)) return false;
    const [near, next] = [before.slice(boundary(before, lists, true)), after.slice(0, boundary(after, lists, false))];
    if (turnsIt(near, lists) || turnsIt(next, lists)) return false;
    // What is said, asked or supposed is so in all of its sentence.
    const far = [...parsed(before, lists).turns, ...parsed(after, lists).turns];
    if (far.some((turn) => turn === "if" || turn === "said" || turn === "asks" || turn === "false")) return false;
    const [ahead, behind] = [wordsOf(near).at(-1)?.word ?? "", wordsOf(next)[0]?.word ?? ""];
    if (grammar.alternatives.has(ahead) || grammar.alternatives.has(behind)) return false;
    // One that says something is held to what a sentence with its words is, so that nothing is left out that may take it
    // back; but one that ends right before what its verb is done to ("The Council approved") shows by itself that it
    // breaks off, as "The vendor was paid" and "The mayor resigned" do not.
    const [last = "", second = ""] = said.toReversed();
    const isCut =
      grammar.needsWhat.has(last) && !grammar.isAux(second) && grammar.begins.has(behind) && /^ \p{L}/u.test(after);
    if ((says || isDone) && !isCut) {
      const told = text.slice(isDone ? 0 : from, to);
      if (!borne(told, [new Sources([{ ...source, inside: null }])], lists, AS_SAID)) return false;
    }
    // "Took the money" names nobody, and so no wrong one.
    if (isDone && !isApart) return true;
    return !says || beginsThere(near, lists);
  });
}

/** Where the part of a sentence begins, or ends, that is nearest to a quote: at a point within it, or where another
 *  statement is added. */
function boundary(low: string, { grammar }: WordLists, isBefore: boolean): number {
  const words = wordsOf(low);
  const at = words.flatMap(({ word, from }, n) =>
    grammar.adds.has(word) && grammar.begins.has(words[n + 1]?.word ?? "") ? [from] : [],
  );
  for (const m of low.matchAll(/;/gu)) at.push(m.index);
  return isBefore ? Math.max(0, ...at) : Math.min(low.length, ...at);
}

/** Whether a statement may begin after these words: they are none, or only say when or where, or that it was shown; so
 *  that "the mayor took the money" isn't taken from "a foe of the mayor took the money". */
function beginsThere(near: string, lists: WordLists): boolean {
  const { grammar } = lists;
  const text = near
    .replace(/["'\s]+$/u, "")
    .replace(/(?:^|\s)(?:the|an?)$/u, "")
    .trimEnd();
  if (/[,;]$/u.test(text) || text === "") return true;
  const words = wordsOf(text).map(({ word }) => word);
  if (text.endsWith(":"))
    return words.every((word) => lists.tying.has(word) || grammar.headings.has(word) || /\d/u.test(word));
  const last = words.at(-1) ?? "";
  if (grammar.adds.has(last) || grammar.shows.has(last)) return true;
  if (last === "that") return grammar.shows.has(words.at(-2) ?? "");
  const [first = ""] = words;
  if (!grammar.places.has(first) || grammar.places.has(last) || grammar.of.has(last)) return false;
  return parsed(text, lists).tokens.every(({ is, placed }) => is === "number" || placed);
}
