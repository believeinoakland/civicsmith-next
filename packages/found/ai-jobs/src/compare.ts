// What code can say of two editions of a text from their words alone: which sentences stand in both, which of those were
// moved, which are likest to each other, and which words differ between two. Sentences are compared on one line, as an AI is
// shown them.

import { daysIn } from "./days.ts";

type Marked = { readonly at: string; readonly line: string };

/** Where a sentence stands. A stretch runs up to a sentence that wasn't moved, and has the same number in both editions. `spot`:
 *  its place in the first edition or, of one of the second, the place there of the same share of the stretch. */
export type Spot = { readonly at: string; readonly place: number; readonly stretch: number; readonly spot: number };
/** `fixed`: the places in both of the sentences that weren't moved, in their order. */
export function spotsOf(
  first: readonly Marked[],
  second: readonly Marked[],
  fixed: readonly (readonly [number, number])[],
): ReadonlyMap<string, Spot> {
  const ends = [...fixed, [first.length, second.length] as const];
  const spots = new Map<string, Spot>();
  let stretch = 0;
  for (const [place, { at }] of first.entries()) {
    if (place > (ends[stretch]?.[0] ?? place)) stretch++;
    spots.set(at, { at, place, stretch, spot: place });
  }
  stretch = 0;
  for (const [place, { at }] of second.entries()) {
    if (place > (ends[stretch]?.[1] ?? place)) stretch++;
    const [from, to] = [ends[stretch - 1] ?? [-1, -1], ends[stretch] ?? [first.length, second.length]];
    const share = Math.floor(((place - from[1]) * (to[0] - from[0])) / (to[1] - from[1]));
    spots.set(at, { at, place, stretch, spot: from[0] + share });
  }
  return spots;
}

/** The sentences that two editions share, each with one of the other. */
export type Paired = {
  /** Each sentence of the first edition that stands word for word in the second, with its place there. Of a copy that one
   *  edition has too many of, as of "Reserved.", there is no pair. */
  readonly pairs: ReadonlyMap<string, string>;
  /** The same by the place in the second. */
  readonly owners: ReadonlyMap<string, string>;
  /** Of each pair whether it was moved. */
  readonly labels: ReadonlyMap<string, "same" | "moved">;
  /** Where every sentence of both stands between those that weren't moved. */
  readonly spots: ReadonlyMap<string, Spot>;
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
/** Of numbers that are all different, which are in every longest row of rising ones. Of two that changed places neither is. */
function risingOf(places: readonly number[]): readonly boolean[] {
  const before = endingWith(places);
  const after = endingWith(places.map((place) => -place).reverse()).toReversed();
  const longest = before.reduce((most, one) => Math.max(most, one), 0);
  const isIn = before.map((one, n) => one + (after[n] ?? 0) - 1 === longest);
  /** How many could stand at each place of such a row. */
  const many = new Map<number, number>();
  for (const [n, one] of before.entries()) if (isIn[n]) many.set(one, (many.get(one) ?? 0) + 1);
  return before.map((one, n) => isIn[n] === true && many.get(one) === 1);
}
/** Gives each of the fewer, in their order, one of the more: the nearest by its share of the stretch, the earlier of two, with
 *  enough left for those after it. Both go upward by their `spot`. */
function nearestEach(fewer: readonly Spot[], more: readonly Spot[]): readonly (readonly [Spot, Spot])[] {
  let next = 0;
  return fewer.flatMap((one, n) => {
    let [best, far] = [next, Number.POSITIVE_INFINITY];
    for (let place = next; place <= more.length - (fewer.length - n); place++) {
      const spot = more[place]?.spot ?? 0;
      if (Math.abs(spot - one.spot) < far) [best, far] = [place, Math.abs(spot - one.spot)];
      if (spot > one.spot) break;
    }
    next = best + 1;
    const taken = more[best];
    return taken === undefined ? [] : [[one, taken] as const];
  });
}
/** Pairs the sentences that stand in both editions one to one: those that stand once in each; then equal ones between two of
 *  those that weren't moved; then what is left, in order. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export function pairedBy(first: readonly Marked[], second: readonly Marked[]): Paired {
  const [ofFirst, ofSecond] = [byLine(first), byLine(second)];
  const placeOf = new Map([first, second].flatMap((all) => all.map(({ at }, n) => [at, n] as const)));
  const pairs = new Map<string, string>();
  /** The pairs so far in the first edition's order, by their places in both, and which of them weren't moved. */
  const placed = () => {
    const all = first.flatMap(({ at }, n) => {
      const other = pairs.get(at);
      return other === undefined ? [] : [{ at, places: [n, placeOf.get(other) ?? 0] as const }];
    });
    const isSame = risingOf(all.map(({ places }) => places[1]));
    return { all, isSame, fixed: all.flatMap(({ places }, n) => (isSame[n] ? [places] : [])) };
  };
  const shared = [...ofFirst].flatMap(([line, own]) => {
    const others = ofSecond.get(line);
    return others === undefined ? [] : [{ own, others }];
  });
  for (const { own, others } of shared)
    if (own.length === 1 && others.length === 1) pairs.set(own[0] ?? "", others[0] ?? "");
  const spots = spotsOf(first, second, placed().fixed);
  for (const { own, others } of shared) {
    if (own.length === 1 && others.length === 1) continue;
    const between = new Map<number, { readonly first: Spot[]; readonly second: Spot[] }>();
    for (const [side, all] of [
      ["first", own],
      ["second", others],
    ] as const)
      for (const at of all) {
        const spot = spots.get(at);
        if (spot === undefined) continue;
        const those = between.get(spot.stretch) ?? { first: [], second: [] };
        between.set(spot.stretch, those);
        those[side].push(spot);
      }
    const isTaken = new Set<string>();
    const put = (one: string, other: string): void => {
      pairs.set(one, other);
      isTaken.add(other);
    };
    for (const { first: a, second: b } of between.values())
      if (a.length <= b.length) for (const [one, other] of nearestEach(a, b)) put(one.at, other.at);
      else for (const [other, one] of nearestEach(b, a)) put(one.at, other.at);
    const left = others.filter((at) => !isTaken.has(at));
    for (const [n, one] of own.filter((at) => !pairs.has(at)).entries()) {
      const other = left[n];
      if (other !== undefined) pairs.set(one, other);
    }
  }
  const { all, isSame, fixed } = placed();
  return {
    ...{ pairs, owners: new Map([...pairs].map(([one, other]) => [other, one] as const)) },
    labels: new Map(all.map(({ at }, n) => [at, isSame[n] ? "same" : "moved"] as const)),
    spots: spotsOf(first, second, fixed),
  };
}

/** How many of some words each of these sentences has. They are found by their words, and not by going through every two. */
export function sharing(
  all: readonly { readonly words: ReadonlySet<string> }[],
): (words: ReadonlySet<string>) => readonly number[] {
  const having = new Map<string, number[]>();
  for (const [n, { words }] of all.entries())
    for (const word of words) {
      const places = having.get(word);
      if (places === undefined) having.set(word, [n]);
      else places.push(n);
    }
  return (words) => {
    const shared = all.map(() => 0);
    for (const word of words) for (const n of having.get(word) ?? []) shared[n] = (shared[n] ?? 0) + 1;
    return shared;
  };
}

export type Place = { readonly from: number; readonly to: number };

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
/** The different words of a sentence, without stops and capitals. */
const wordsIn = (line: string): ReadonlySet<string> =>
  new Set(tokensOf(line).flatMap(({ words, isWord }) => (isWord ? [words.toLowerCase()] : [])));
/** Of each of these sentences, which of the others shares the most of its words, if that is half of them or more. Of two that
 *  share as many it is the nearer by its place, and then the earlier. */
export function halfSharedIn(
  first: readonly Marked[],
  second: readonly Marked[],
  spots: Paired["spots"],
): (at: string, takes: (other: string) => boolean) => { readonly as: string; readonly share: number } | null {
  const own = new Map(first.map(({ at, line }) => [at, wordsIn(line)] as const));
  const sharedWith = sharing(second.map(({ line }) => ({ words: wordsIn(line) })));
  return (at, takes) => {
    const words = own.get(at);
    if (words === undefined || words.size === 0) return null;
    const spot = spots.get(at)?.spot ?? 0;
    let best: { readonly as: string; readonly share: number; readonly far: number } | null = null;
    for (const [n, many] of sharedWith(words).entries()) {
      const as = second[n]?.at ?? "";
      const share = many / words.size;
      if (share < 1 / 2 || share < (best?.share ?? 0) || !takes(as)) continue;
      const far = Math.abs((spots.get(as)?.spot ?? 0) - spot);
      if (best === null || share > best.share || far < best.far) best = { as, share, far };
    }
    return best;
  };
}
type Apart = readonly (readonly [Place, Place])[];
/** From which word to before which of each sentence they differ. */
type Run = { readonly a: [number, number]; readonly b: [number, number] };
/** Where two sentences differ, by the places of their words. The work is that of one word of the first by one of the second. */
function runsIn(a: readonly Token[], b: readonly Token[]): readonly Run[] {
  const numbers = new Map<string, number>();
  const numbered = (all: readonly Token[]): readonly number[] =>
    all.map(({ words }) => {
      const number = numbers.get(words) ?? numbers.size;
      numbers.set(words, number);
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
      run = null;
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
function placesOf(a: readonly Token[], b: readonly Token[], runs: readonly Run[]): Apart {
  const placed = (all: readonly Token[], [from, to]: readonly [number, number]): Place => {
    const words = all.slice(from, to);
    const start = words[0]?.from ?? all[from]?.from ?? all.at(-1)?.to ?? 0;
    return { from: start, to: words.at(-1)?.to ?? start };
  };
  return runs
    .map((one) => [placed(a, one.a), placed(b, one.b)] as const)
    .filter(([one, two]) => one.from < one.to || two.from < two.to);
}

export type Differ = { readonly was: string; readonly now: string };
/** Every place at which two sentences differ, to the letter: capitals, signs and stops too, but not spaces beside a stop. One
 *  of the two is `""` where words were only put in or left out. */
export function wordsApart(first: string, second: string): readonly Differ[] {
  const [a, b] = [tokensOf(first), tokensOf(second)];
  return placesOf(a, b, runsIn(a, b)).map(([one, two]) => ({
    was: first.slice(one.from, one.to),
    now: second.slice(two.from, two.to),
  }));
}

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
  const runs: readonly Run[] = isOne ? [{ a: [0, ofA.length], b: [0, ofB.length] }] : runsIn(ofA, ofB);
  const behind = ([from, to]: readonly [number, number]): [number, number] => [from + begin, to + begin];
  const placed = runs.map((run) => ({ a: behind(run.a), b: behind(run.b) }));
  return { first, second, places: placesOf(a, b, placed), isOne };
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
