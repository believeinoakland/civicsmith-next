// Two editions that don't fit one message: which sentences an AI is asked about, what each is shown with, in what order they
// go, where that is cut, and what is asked once more when the answers are in. Only `two-editions.ts` uses it. Everything here
// goes by the two whole texts and comes out the same each time.

import type { Shared } from "./compare.ts";
import { stemsOf } from "./nearest.ts";
import { OF_A_PART } from "./parts.ts";
import type { Sentence } from "./sentences.ts";

/** Two editions, with what the program knows of them. */
export type Texts = Shared & {
  readonly first: readonly Sentence[];
  readonly second: readonly Sentence[];
  /** Of a sentence of the second that stands once in each edition: its place in the first. */
  readonly owners: ReadonlyMap<string, string>;
  /** The place of each sentence in its own edition. */
  readonly placeOf: ReadonlyMap<string, number>;
  readonly isFirst: { readonly has: (at: string) => boolean };
  /** Whether a sentence doesn't stand word for word in the other edition. */
  readonly isOpen: (at: string) => boolean;
  /** The places in the second of words that it has more often than the first. One of them may stand for another sentence. */
  readonly spare: ReadonlySet<string>;
  /** Those that the program doesn't settle by itself, by their marks, in the order of the texts. */
  readonly asked: { readonly first: readonly string[]; readonly second: readonly string[] };
};
/** What one message shows and asks, by the marks, each edition in its own order. */
export type View = {
  readonly first: readonly string[];
  readonly second: readonly string[];
  readonly asked: ReadonlySet<string>;
  readonly has: (at: string) => boolean;
};

/** So many copies of a sentence that is repeated are shown with it, so many copies too many with one that they may stand for, and so many are set beside one that is asked again. */
const BESIDE = 4;
/** So many sentences that are like it, from elsewhere in the other edition, are shown with one, as many copies too many that are, and from which likeness on. */
const LIKE = { most: 2, least: 1 / 3 } as const;

/** Where a sentence stands. A stretch runs up to a sentence that the program knows wasn't moved, and has the same number in both
 *  editions. `spot`: its place in the first edition or, of one of the second, the place there of the same share of the stretch. */
type Spot = { readonly at: string; readonly place: number; readonly stretch: number; readonly spot: number };
function spotsOf({ first, second, labels, pairs, placeOf }: Texts): ReadonlyMap<string, Spot> {
  const ends = [
    ...first.flatMap(({ at }, n) =>
      labels.get(at) === "same" ? [[n, placeOf.get(pairs.get(at) ?? "") ?? 0] as const] : [],
    ),
    [first.length, second.length] as const,
  ];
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

/** The first `most` of some things by an order, those that are alike in the order in which they came. */
function leastOf<One>(all: Iterable<One>, most: number, isBefore: (one: One, other: One) => boolean): readonly One[] {
  const least: One[] = [];
  for (const one of all) {
    const place = least.findIndex((other) => isBefore(one, other));
    if (place >= 0) least.splice(place, 0, one);
    else if (least.length < most) least.push(one);
    if (least.length > most) least.pop();
  }
  return least;
}

type Worded = Spot & { readonly words: ReadonlySet<string> };
/** How like each of some sentences is to one: twice the words that they share, by the words of both. They are found by their
 *  words, and not by holding every two texts against each other. */
function likenessTo(all: readonly Worded[]): (one: Worded) => readonly number[] {
  const having = new Map<string, number[]>();
  for (const [n, { words }] of all.entries())
    for (const word of words) {
      const places = having.get(word);
      if (places === undefined) having.set(word, [n]);
      else places.push(n);
    }
  return ({ words }) => {
    const shared = all.map(() => 0);
    for (const word of words) for (const n of having.get(word) ?? []) shared[n] = (shared[n] ?? 0) + 1;
    return all.map((other, n) => (shared[n] === 0 ? 0 : (2 * (shared[n] ?? 0)) / (words.size + other.words.size)));
  };
}

/** Sentences that go together as well as may be: a list of groups, each of which is cut only where it must be. */
type Block = readonly (readonly string[])[];
/** Puts blocks into parts in their order. A block that fits an empty part isn't broken; one that doesn't is cut between its
 *  groups, and a group that doesn't fit an empty part between its sentences. */
function packed(blocks: readonly Block[], fits: (some: readonly string[]) => boolean): readonly (readonly string[])[] {
  const parts: (readonly string[])[] = [];
  let part: readonly string[] = [];
  const isPut = (some: readonly string[]): boolean => {
    const more = [...part, ...some];
    if (fits(more)) part = more;
    else if (part.length > 0 && fits(some)) {
      parts.push(part);
      part = some;
    } else return false;
    return true;
  };
  for (const block of blocks) {
    if (isPut(block.flat())) continue;
    for (const group of block) {
      if (isPut(group)) continue;
      // `OF_A_PART` has room for any sentence with what it is shown with, beside titles that `twoEditions` takes.
      for (const one of group) if (!isPut([one])) throw new Error("a sentence doesn't fit a part");
    }
  }
  return part.length > 0 ? [...parts, part] : parts;
}

/** What stands for a sentence by the answer to it: the mark of one of the other edition, or `null` where the answer is that none
 *  does. One without a usable answer isn't there. */
export type Said = ReadonlyMap<string, string | null>;
/** What is asked once more. */
export type Again = {
  readonly parts: readonly View[];
  /** Those that ought to be asked about, also where there is no room for them. */
  readonly ought: ReadonlySet<string>;
};

/** Cuts two editions. `lengthOf`: how many characters a message with these sentences shows. */
export function editionsApart(texts: Texts, lengthOf: (first: readonly string[], second: readonly string[]) => number) {
  const { first, second, copies, pairs, owners, bound, spare, placeOf, isFirst, isOpen, asked } = texts;
  const spots = spotsOf(texts);
  const spotOf = (at: string): Spot => {
    const spot = spots.get(at);
    if (spot === undefined) throw new Error("there is no such sentence");
    return spot;
  };
  const wordsOf = ({ place, at }: Spot): ReadonlySet<string> => {
    const line = (isFirst.has(at) ? first : second)[place]?.line ?? "";
    return new Set([...stemsOf(line), ...(line.match(/\d+(?:[.,]\d+)*/g) ?? [])]);
  };
  const worded = new Map(
    [...asked.first, ...asked.second].map((at) => {
      const spot = spotOf(at);
      return [at, { ...spot, words: wordsOf(spot) }] as const;
    }),
  );
  const wordedOf = (marks: readonly string[]): readonly Worded[] => marks.flatMap((at) => worded.get(at) ?? []);
  const sides = { first: wordedOf(asked.first), second: wordedOf(asked.second) };
  const likeness = { first: likenessTo(sides.first), second: likenessTo(sides.second) };
  /** Those of the other edition that are likest to one: the greater likeness first, then the nearer by place, then the earlier. */
  function likestTo(at: string, most: number, least: number, takes: (other: Spot) => boolean): readonly string[] {
    const one = worded.get(at);
    if (one === undefined) return [];
    const side = isFirst.has(at) ? "second" : "first";
    const like = likeness[side](one);
    const all = sides[side].flatMap((other, n) => {
      const each = { at: other.at, like: like[n] ?? 0, far: Math.abs(other.spot - one.spot) };
      return each.like >= least && takes(other) ? [each] : [];
    });
    return leastOf(all, most, (a, b) => a.like > b.like || (a.like === b.like && a.far < b.far)).map((each) => each.at);
  }

  /** What stands in each stretch, in its order: the copies too many, and the sentences that one of them may stand for. */
  const sparesIn = new Map<number, string[]>();
  const loseIn = new Map<number, string[]>();
  for (const [those, all] of [
    [sparesIn, second.flatMap(({ at }) => (spare.has(at) ? [at] : []))],
    [loseIn, asked.first.filter((at) => !bound.has(at))],
  ] as const)
    for (const at of all) {
      const { stretch } = spotOf(at);
      const own = those.get(stretch);
      if (own === undefined) those.set(stretch, [at]);
      else own.push(at);
    }
  /** Of a sentence of the first that may be gone, the copies too many in its stretch; and of such a copy, those sentences. */
  function sparesBy(at: string): readonly string[] {
    const { stretch } = spotOf(at);
    if (isFirst.has(at)) return bound.has(at) ? [] : (sparesIn.get(stretch) ?? []);
    return spare.has(at) ? (loseIn.get(stretch) ?? []) : [];
  }
  /** The nearest of the copies too many that may stand for a sentence of the first. */
  function sparesNear(own: Spot): readonly string[] {
    const all = isFirst.has(own.at) ? sparesBy(own.at) : [];
    const from = all.findIndex((at) => spotOf(at).spot >= own.spot);
    const place = from < 0 ? all.length : from;
    const some = all.slice(Math.max(0, place - BESIDE), place + BESIDE).map(spotOf);
    return leastOf(some, BESIDE, (a, b) => Math.abs(a.spot - own.spot) < Math.abs(b.spot - own.spot)).map(
      (one) => one.at,
    );
  }
  /** The copies too many: of each of their lines its words, and all its places in the second. */
  const extra = [...new Set(copies.values())].flatMap((places) => {
    const [spot] = places.slice(0, 1).map(spotOf);
    return spot !== undefined && spare.has(spot.at) ? [{ ...spot, words: wordsOf(spot), places }] : [];
  });
  const likenessOfExtra = likenessTo(extra);
  /** The likest of the copies too many to a sentence of the first that may be gone, wherever they stand: one that was moved and
   *  reworded may have the words of another by now. Of those with the same words, the nearest. */
  function sparesLike(own: Spot): readonly string[] {
    const one = worded.get(own.at);
    if (one === undefined || !isFirst.has(own.at) || bound.has(own.at)) return [];
    const like = likenessOfExtra(one);
    const those = extra.flatMap(({ places }, n) => {
      const each = { places, like: like[n] ?? 0 };
      return each.like >= LIKE.least ? [each] : [];
    });
    return leastOf(those, LIKE.most, (a, b) => a.like > b.like).flatMap(({ places }) =>
      leastOf(places.map(spotOf), 1, (a, b) => Math.abs(a.spot - own.spot) < Math.abs(b.spot - own.spot)).map(
        ({ at }) => at,
      ),
    );
  }

  const near = (at: string): readonly string[] => {
    const place = spotOf(at).place;
    return (isFirst.has(at) ? first : second).slice(Math.max(0, place - 1), place + 2).map((each) => each.at);
  };
  const shown = new Map<string, readonly string[]>();
  /** What a sentence is shown with, itself among it. */
  function shownWith(at: string): readonly string[] {
    const known = shown.get(at);
    if (known !== undefined) return known;
    const own = spotOf(at);
    const pair = pairs.get(at);
    const elsewhere = (): readonly string[] =>
      isOpen(at)
        ? likestTo(at, LIKE.most, LIKE.least, (other) => other.stretch !== own.stretch && isOpen(other.at))
        : leastOf((copies.get(at) ?? []).map(spotOf), BESIDE, (a, b) => {
            const [isNear, isOtherNear] = [a.stretch === own.stretch, b.stretch === own.stretch];
            if (isNear !== isOtherNear) return isNear;
            return Math.abs(a.spot - own.spot) < Math.abs(b.spot - own.spot);
          }).map((copy) => copy.at);
    const others = pair === undefined ? elsewhere() : near(pair);
    const all = [...near(at), ...others, ...sparesNear(own), ...sparesLike(own)];
    shown.set(at, all);
    return all;
  }
  type Beside = ReadonlyMap<string, readonly string[]>;
  const NOTHING: Beside = new Map();
  function viewOf(some: readonly string[], beside: Beside): View {
    const marks = new Set(some.flatMap((at) => [...shownWith(at), ...(beside.get(at) ?? [])]));
    const inOrder = [...marks].sort((one, other) => (placeOf.get(one) ?? 0) - (placeOf.get(other) ?? 0));
    return {
      ...{ first: inOrder.filter((at) => isFirst.has(at)), second: inOrder.filter((at) => !isFirst.has(at)) },
      ...{ asked: new Set(some), has: (at) => marks.has(at) },
    };
  }
  const fitting =
    (beside: Beside) =>
    (some: readonly string[]): boolean => {
      const view = viewOf(some, beside);
      return (
        Math.max(view.first.length, view.second.length) <= OF_A_PART.sentences &&
        lengthOf(view.first, view.second) <= OF_A_PART.text
      );
    };

  // Each stretch: its sentences of the first edition in their order, each with those of the second behind it that are likest to
  // it. One that is like to none stands behind that of the same share of the stretch.
  const stretches = new Map<number, Map<string, string[]>>();
  const groupsOf = (stretch: number): Map<string, string[]> => {
    const groups = stretches.get(stretch) ?? new Map<string, string[]>();
    stretches.set(stretch, groups);
    return groups;
  };
  for (const { at, stretch } of sides.first) groupsOf(stretch).set(at, [at]);
  const leads = new Map([...stretches].map(([stretch, groups]) => [stretch, [...groups.keys()]] as const));
  for (const { at, stretch, spot } of sides.second) {
    const groups = groupsOf(stretch);
    const own = leads.get(stretch) ?? [];
    const [like] = likestTo(at, 1, LIKE.least, (other) => other.stretch === stretch && isOpen(other.at));
    const lead = like ?? own.findLast((one) => spotOf(one).place <= spot) ?? own[0];
    if (lead === undefined) groups.set(at, [at]);
    else groups.get(lead)?.push(at);
  }
  const blocks = [...stretches].sort(([one], [other]) => one - other).map(([, groups]) => [...groups.values()]);
  const order = new Map(blocks.flat(2).map((at, n) => [at, n] as const));
  const parts = packed(blocks, fitting(NOTHING)).map((some) => viewOf(some, NOTHING));

  const partOf = new Map(parts.flatMap((view, n) => [...view.asked].map((at) => [at, n] as const)));
  const isApart = (one: string, other: string): boolean => partOf.get(one) !== partOf.get(other);
  const wasShown = (at: string, other: string): boolean => parts[partOf.get(at) ?? -1]?.has(other) ?? false;
  /** By what came of the parts: which answers clash that came from different ones, and which sentences are said to be gone and
   *  new that no part showed together. As many parts as before are the most. */
  function askedAgain(said: Said): Again {
    const links = new Map<string, Set<string>>();
    const link = (one: string, other: string): void => {
      links.set(one, (links.get(one) ?? new Set()).add(other));
    };
    for (const [at, other] of said) {
      if (other === null) continue;
      const [one, two] = isFirst.has(at) ? [at, other] : [other, at];
      // Of a sentence that has its place by the program, no answer says another.
      if ((owners.get(two) ?? one) !== one || (pairs.get(one) ?? two) !== two) continue;
      link(one, two);
      link(two, one);
    }
    const clashing: string[] = [];
    for (const [at, those] of links) {
      if (isFirst.has(at)) continue;
      const own = said.get(at);
      /** Who says of which sentence of the first that this one stands for it. */
      const claims = [...those].flatMap((one) => [
        ...(said.get(one) === at ? [{ one, by: one }] : []),
        ...(own === one ? [{ one, by: at }] : []),
      ]);
      const isClaimedTwice = claims.some((a) => claims.some((b) => a.one !== b.one && isApart(a.by, b.by)));
      const isUnanswered = typeof own === "string" && those.has(own) && said.get(own) !== at && isApart(own, at);
      const isDenied = own === null && [...those].some((one) => isApart(one, at) && wasShown(at, one));
      if (isClaimedTwice || isUnanswered || isDenied) clashing.push(at);
    }

    const beside = new Map<string, readonly string[]>();
    const placed = new Set<string>();
    const units: (readonly string[])[] = [];
    const put = (some: readonly string[]): void => {
      const left = some.filter((at) => worded.has(at) && !placed.has(at));
      for (const at of left) placed.add(at);
      if (left.length > 0) units.push(left.sort((one, other) => (order.get(one) ?? 0) - (order.get(other) ?? 0)));
    };
    const isDone = new Set<string>();
    for (const at of clashing) {
      if (isDone.has(at)) continue;
      // All that lay claim to each other, however many hang together.
      const all = new Set([at]);
      for (const one of all) for (const other of links.get(one) ?? []) all.add(other);
      for (const one of all) {
        isDone.add(one);
        const [own, { spot }] = [said.get(one), spotOf(one)];
        const others = [...(links.get(one) ?? [])].map(spotOf);
        const isNearer = (a: Spot, b: Spot): boolean =>
          a.at === own || (b.at !== own && Math.abs(a.spot - spot) < Math.abs(b.spot - spot));
        beside.set(
          one,
          leastOf(others, BESIDE, isNearer).map((each) => each.at),
        );
      }
      put([...all]);
    }
    const isAlone = (at: string): boolean => said.get(at) === null && !links.has(at);
    for (const { at } of sides.first) {
      if (!isAlone(at)) continue;
      const those = likestTo(at, BESIDE, 0, (other) => isAlone(other.at) && !wasShown(at, other.at));
      if (those.length === 0) continue;
      beside.set(at, those);
      for (const one of those) if (!placed.has(one)) beside.set(one, [at]);
      put([at, ...those]);
    }
    for (const { at } of sides.second) {
      if (placed.has(at) || !isAlone(at)) continue;
      const those = likestTo(at, BESIDE, 0, (other) => isAlone(other.at) && !wasShown(at, other.at));
      if (those.length === 0) continue;
      beside.set(at, those);
      put([at, ...those]);
    }

    const rows = units
      .sort(([one = ""], [other = ""]) => (order.get(one) ?? 0) - (order.get(other) ?? 0))
      .map((unit) => {
        const groups: string[][] = [];
        for (const at of unit) {
          const last = groups.at(-1);
          if (last === undefined || isFirst.has(at)) groups.push([at]);
          else last.push(at);
        }
        return groups;
      });
    return {
      parts: packed(rows, fitting(beside))
        .slice(0, parts.length)
        .map((some) => viewOf(some, beside)),
      ought: placed,
    };
  }
  return { parts, askedAgain, sparesBy };
}
