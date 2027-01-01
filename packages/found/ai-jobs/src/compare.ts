// What code can say of two editions of a text from their words alone: which sentences stand in both, which of those were
// moved, and which words differ between two sentences. Sentences are compared on one line, as an AI is shown them. Where the
// words don't settle a thing, nothing is said of it.

import { inLine } from "@civicsmith/found-ai-exchange";
import { daysIn } from "./days.ts";

type Marked = { readonly at: string; readonly line: string };

export type Shared = {
  /** Each sentence of the first edition that stands word for word in the second, with all its places there. */
  readonly copies: ReadonlyMap<string, readonly string[]>;
  /** Those that stand once in each edition, with their place in the second. */
  readonly pairs: ReadonlyMap<string, string>;
  /** Of the pairs, those of which the words settle whether they were moved. */
  readonly labels: ReadonlyMap<string, "same" | "moved">;
  /** Those that stand in the second at least as often as in the first, so that none of them can be gone or changed. */
  readonly bound: ReadonlySet<string>;
  /** Of sentences with the same words that the second has less often: all of the first, and how often the second has them. As
   *  many of them are the same, or were moved. */
  readonly fewer: readonly { readonly marks: readonly string[]; readonly times: number }[];
};

const byLine = (all: readonly Marked[]): ReadonlyMap<string, readonly string[]> => {
  const places = new Map<string, string[]>();
  for (const { at, line } of all) {
    const before = places.get(line);
    if (before === undefined) places.set(line, [at]);
    else before.push(at);
  }
  return places;
};
/** How many of the numbers stand in the longest row of rising ones that ends with each. All are different. */
function endingWith(places: readonly number[]): readonly number[] {
  /** The least number with which a row of each length ends, so far. */
  const least: number[] = [];
  return places.map((place) => {
    let [from, to] = [0, least.length];
    while (from < to) {
      const middle = (from + to) >> 1;
      if ((least[middle] ?? 0) < place) from = middle + 1;
      else to = middle;
    }
    least[from] = place;
    return from + 1;
  });
}
/** Of numbers that are all different, which are in every longest row of rising ones (`same`), and which are in none (`moved`). */
function risingOf(places: readonly number[]): readonly ("same" | "moved" | null)[] {
  const before = endingWith(places);
  const after = endingWith(places.map((place) => -place).reverse()).toReversed();
  const longest = before.reduce((most, one) => Math.max(most, one), 0);
  const isIn = before.map((one, n) => one + (after[n] ?? 0) - 1 === longest);
  /** How many could stand at each place of such a row. */
  const many = new Map<number, number>();
  for (const [n, one] of before.entries()) if (isIn[n]) many.set(one, (many.get(one) ?? 0) + 1);
  return before.map((one, n) => (!isIn[n] ? "moved" : many.get(one) === 1 ? "same" : null));
}
/** Which sentences two editions share. The most of them that stand in the same order in both weren't moved. Of two that
 *  changed places, nobody can say which was. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export function sharedBy(first: readonly Marked[], second: readonly Marked[]): Shared {
  const [ofFirst, ofSecond] = [byLine(first), byLine(second)];
  const placeOf = new Map(second.map(({ at }, n) => [at, n] as const));
  const copies = new Map(first.flatMap(({ at, line }) => (ofSecond.has(line) ? [[at, ofSecond.get(line) ?? []]] : [])));
  if (first.length === second.length && first.every(({ line }, n) => line === second[n]?.line)) {
    // Nothing was changed, so that one which stands twice has its own place too.
    const pairs = first.map(({ at }, n) => [at, second[n]?.at ?? ""] as const);
    return {
      ...{ copies, pairs: new Map(pairs), bound: new Set(copies.keys()), fewer: [] },
      labels: new Map(pairs.map(([at]) => [at, "same"] as const)),
    };
  }
  const pairs = first.flatMap(({ at, line }) => {
    const [place, ...others] = copies.get(at) ?? [];
    return place !== undefined && others.length === 0 && ofFirst.get(line)?.length === 1 ? [[at, place] as const] : [];
  });
  const labels = risingOf(pairs.map(([, place]) => placeOf.get(place) ?? 0));
  const isBound = ({ at, line }: Marked): boolean =>
    (copies.get(at)?.length ?? 0) >= (ofFirst.get(line)?.length ?? 0) && copies.has(at);
  return {
    ...{ copies, pairs: new Map(pairs), bound: new Set(first.filter(isBound).map(({ at }) => at)) },
    fewer: [...ofFirst].flatMap(([line, marks]) => {
      const times = ofSecond.get(line)?.length ?? 0;
      return times > 0 && times < marks.length ? [{ marks, times }] : [];
    }),
    labels: new Map(
      pairs.flatMap(([at], n) => {
        const label = labels[n] ?? null;
        return label === null ? [] : [[at, label] as const];
      }),
    ),
  };
}

export type Place = { readonly from: number; readonly to: number };
/** Where words stand in a sentence, from the start of one to the end of one. */
function placeOf(sentence: string, words: string): Place | null {
  for (let at = sentence.indexOf(words); at >= 0 && words !== ""; at = sentence.indexOf(words, at + 1)) {
    const [before, after] = [sentence[at - 1] ?? " ", sentence[at + words.length] ?? " "];
    if (!/[\p{L}\p{N}]/u.test(before) && !/[\p{L}\p{N}]/u.test(after)) return { from: at, to: at + words.length };
  }
  return null;
}
/** Words as a sentence has them, cut out of it, or `null` where it hasn't. */
function cutOut(sentence: string, words: string): string | null {
  const place = placeOf(sentence, inLine(words));
  return place === null ? null : sentence.slice(place.from, place.to);
}
/** The same words with the capitals that they have in a sentence, where they stand there once and in other capitals. */
export function asItStands(sentence: string, words: string): string {
  if (words === "" || placeOf(sentence, words) !== null) return words;
  const [low, sought] = [sentence.toLowerCase(), words.toLowerCase()];
  const at = low.indexOf(sought);
  if (at < 0 || low.length !== sentence.length || low.indexOf(sought, at + 1) >= 0) return words;
  return cutOut(sentence, sentence.slice(at, at + sought.length)) ?? words;
}

const AMOUNT =
  /(?:(?<![^\s(])[-−–+±])?\p{Sc}?\d+(?:,\d{3})*(?:\.\d+)?(?: ?%| (?:percent|million|billion|thousand)\b)?/gu;
type Token = Place & { readonly words: string; readonly isWord: boolean };
/** A sentence's words, each with where it stands: a day, an amount or a number is one, with its sign. */
function tokensOf(text: string): readonly Token[] {
  // A day goes before the numbers in it.
  const whole = new Map([
    ...[...text.matchAll(AMOUNT)].map(({ index, 0: found }) => [index, index + found.length] as const),
    ...daysIn(text).map(({ from, to }) => [from, to] as const),
  ]);
  const found: Token[] = [];
  const next = /[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:['’-][\p{L}\p{N}][\p{L}\p{N}\p{M}]*)*|[^\s]/gu;
  for (let match = next.exec(text); match !== null; match = next.exec(text)) {
    const [from, to] = [match.index, Math.max(whole.get(match.index) ?? 0, next.lastIndex)];
    const words = text.slice(from, to);
    found.push({ from, to, words, isWord: /[\p{L}\p{N}]/u.test(words) });
    next.lastIndex = to;
  }
  return found;
}
type Apart = readonly (readonly [Place, Place])[];
/** From which word to before which of each sentence they differ. */
type Run = { readonly a: [number, number]; readonly b: [number, number] };
/** Where two sentences differ, by the places of their words. The work is that of one word of the first by one of the second. */
function runsIn(a: readonly Token[], b: readonly Token[], isExact: boolean): readonly Run[] {
  const numbers = new Map<string, number>();
  const numbered = (all: readonly Token[]): readonly number[] =>
    all.map(({ words }) => {
      const word = isExact ? words : words.toLowerCase();
      const number = numbers.get(word) ?? numbers.size;
      numbers.set(word, number);
      return number;
    });
  const [ofA, ofB] = [numbered(a), numbered(b)];
  // How many words, at the most, stand in the same order in both from two places on.
  const wide = b.length + 1;
  const most = new Uint16Array((a.length + 1) * wide);
  const at = (n: number, m: number): number => most[n * wide + m] ?? 0;
  for (let n = a.length - 1; n >= 0; n--)
    for (let m = b.length - 1; m >= 0; m--)
      most[n * wide + m] = ofA[n] === ofB[m] ? at(n + 1, m + 1) + 1 : Math.max(at(n + 1, m), at(n, m + 1));
  const runs: Run[] = [];
  let run: Run | null = null;
  for (let n = 0, m = 0; n < a.length || m < b.length; ) {
    if (n < a.length && m < b.length && ofA[n] === ofB[m]) {
      // A stop between two places doesn't part them.
      if (isExact || a[n]?.isWord) run = null;
      n++;
      m++;
      continue;
    }
    if (run === null) {
      run = { a: [n, n], b: [m, m] };
      runs.push(run);
    }
    if (m >= b.length || (n < a.length && at(n + 1, m) >= at(n, m + 1))) run.a[1] = ++n;
    else run.b[1] = ++m;
  }
  return runs;
}
/** The same runs as places in the two sentences, each as it stands in both; one of the two may be empty. */
function placesOf(a: readonly Token[], b: readonly Token[], runs: readonly Run[], isExact: boolean): Apart {
  const placed = (all: readonly Token[], [from, to]: readonly [number, number]): Place => {
    const words = all.slice(from, to).filter(({ isWord }) => isExact || isWord);
    const start = words[0]?.from ?? all[from]?.from ?? all.at(-1)?.to ?? 0;
    return { from: start, to: words.at(-1)?.to ?? start };
  };
  return runs
    .map((one) => [placed(a, one.a), placed(b, one.b)] as const)
    .filter(([one, two]) => one.from < one.to || two.from < two.to);
}

/** The places at which two sentences differ by their words. Capitals and stops alone make no place, unless every sign counts
 *  (`isExact`). Neither sentence is longer than what an AI is shown under one number. */
const placesApart = (a: readonly Token[], b: readonly Token[], isExact: boolean): Apart =>
  placesOf(a, b, runsIn(a, b, isExact), isExact);

export type Differ = { readonly was: string; readonly now: string };
/** Every place at which two sentences differ, to the letter: capitals, signs and stops too, but not spaces beside a stop. One
 *  of the two is `""` where words were only put in or left out. */
export const wordsApart = (first: string, second: string): readonly Differ[] =>
  placesApart(tokensOf(first), tokensOf(second), true).map(([one, two]) => ({
    was: first.slice(one.from, one.to),
    now: second.slice(two.from, two.to),
  }));

/** The most pairs of words that are held against each other, of sentences that an AI is shown in pieces. */
const MOST_PAIRS = 4_000_000;
/** Where two sentences differ of which one at least is shown in pieces. `isOne`: too much differs to find each place, so that all
 *  between what both begin with and what both end with is one place, and may hold words that both have. */
export type LongApart = {
  readonly first: string;
  readonly second: string;
  readonly places: Apart;
  readonly isOne: boolean;
};
export function longApart(first: string, second: string): LongApart {
  const [a, b] = [tokensOf(first), tokensOf(second)];
  const least = Math.min(a.length, b.length);
  let [begin, end] = [0, 0];
  while (begin < least && a[begin]?.words === b[begin]?.words) begin++;
  while (begin + end < least && a.at(-1 - end)?.words === b.at(-1 - end)?.words) end++;
  const [ofA, ofB] = [a.slice(begin, a.length - end), b.slice(begin, b.length - end)];
  const isOne = ofA.length * ofB.length > MOST_PAIRS;
  const runs: readonly Run[] = isOne ? [{ a: [0, ofA.length], b: [0, ofB.length] }] : runsIn(ofA, ofB, true);
  const behind = ([from, to]: readonly [number, number]): [number, number] => [from + begin, to + begin];
  const placed = runs.map((run) => ({ a: behind(run.a), b: behind(run.b) }));
  return { first, second, places: placesOf(a, b, placed, true), isOne };
}
/** A piece of the first sentence, with the piece of the second that is said to stand for it, or `null` where none of that
 *  sentence is. */
export type Pieces = { readonly own: Place; readonly as: Place | null };
/** What of it is told beside one of the first sentence's pieces: every place that touches it. Words that were only put in are
 *  told once: beside the piece in which they come in, at a cut beside the one before it where the second edition has them in
 *  what stands for that one, and at the very end beside the last. */
export function touching({ first, second, places, isOne }: LongApart, pieces: readonly Pieces[], n: number): Differ[] {
  const piece = pieces[n];
  if (piece === undefined) return [];
  const { own, as } = piece;
  return places.flatMap(([one, two]) => {
    if (one.from === one.to) {
      const begun = pieces.findLastIndex(({ own: { from } }) => from <= one.from);
      const before = pieces[begun]?.own.from === one.from ? (pieces[begun - 1]?.as ?? null) : null;
      const isBefore = before !== null && before.from <= two.from && two.from < before.to;
      if (n !== (isBefore ? begun - 1 : begun)) return [];
    } else if (one.from >= own.to || one.to <= own.from) return [];
    if (!isOne) return [{ was: first.slice(one.from, one.to), now: second.slice(two.from, two.to) }];
    const within = (text: string, all: Place, part: Place | null): string =>
      part === null ? "" : text.slice(Math.max(all.from, part.from), Math.min(all.to, part.to)).trim();
    const [was, now] = [within(first, one, own), within(second, two, as)];
    return was === now ? [] : [{ was, now }];
  });
}

type Given = readonly [string | null, string | null];
/** From the first to the last of the places that the words given touch, or the one place that there is. `null` where that
 *  settles nothing: no place is touched, or a word was only put in or left out. */
function spanOf(first: string, second: string, apart: Apart, [was, now]: Given): Given | null {
  // Words that are such a span already stay, though the same words may stand at another place too.
  const isSpan =
    was !== null &&
    now !== null &&
    apart.some(
      ([a, b]) =>
        first.startsWith(was, a.from) &&
        second.startsWith(now, b.from) &&
        apart.some(([c, d]) => c.to === a.from + was.length && d.to === b.from + now.length),
    );
  if (isSpan) return [was, now];
  const [given, other] = [placeOf(first, was ?? ""), placeOf(second, now ?? "")];
  const touches = (place: Place, words: Place | null): boolean =>
    words !== null && words.from < place.to && words.to > place.from;
  const meant = apart.length === 1 ? apart : apart.filter(([a, b]) => touches(a, given) || touches(b, other));
  const [from, to] = [meant[0], meant.at(-1)];
  if (from === undefined || to === undefined) return null;
  const [a, b] = [first.slice(from[0].from, to[0].to), second.slice(from[1].from, to[1].to)];
  return a === "" || b === "" ? null : [a, b];
}
/** Of words that stand in both sentences, what differs: without the words with which both begin or end, but with each day
 *  whole. Something is left of both. */
function trimmed(first: string, second: string, [was, now]: Given): Given {
  if (was === null || now === null || placeOf(first, was) === null || placeOf(second, now) === null) return [was, now];
  const [a, b] = [was.split(" "), now.split(" ")];
  const least = Math.min(a.length, b.length) - 1;
  let [begin, end] = [0, 0];
  while (begin < least && a[begin] === b[begin]) begin++;
  while (begin + end < least && a.at(-1 - end) === b.at(-1 - end)) end++;
  const whole = (sentence: string, words: readonly string[]): string => {
    const text = words.slice(begin, words.length - end).join(" ");
    const place = placeOf(sentence, text);
    if (place === null) return text;
    const over = daysIn(sentence).filter(({ from, to }) => from < place.to && to > place.from);
    const from = Math.min(place.from, ...over.map((day) => day.from));
    return sentence.slice(from, Math.max(place.to, ...over.map((day) => day.to)));
  };
  return [whole(first, a), whole(second, b)];
}
/** What was changed between two sentences, found by the words themselves; the words given, each on one line or `null`, only
 *  choose among several places. Where that settles nothing the words given stay, without what both have. What it gives comes
 *  out the same when it is given again. */
export function whatDiffers(first: string, second: string, given: Given): Given {
  const apart = placesApart(tokensOf(first), tokensOf(second), false);
  let words = given;
  // What is cut to its days may touch a place that the words given didn't. Then that place is it, which stays.
  for (let turn = 0; turn < 4; turn++) {
    const next = spanOf(first, second, apart, words) ?? trimmed(first, second, words);
    if (next[0] === words[0] && next[1] === words[1]) break;
    words = next;
  }
  return words;
}
