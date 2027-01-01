// Two editions of which more differs than fits one message: which sentences an AI is asked about together, what each is shown
// with, where that is cut, and what is asked once more when the answers are in. Only `two-editions.ts` uses it. Everything here
// goes by the two whole texts and comes out the same each time.

import { type Paired, type Spot, sharing } from "./compare.ts";
import { stemsOf } from "./nearest.ts";
import { OF_A_PART } from "./parts.ts";
import type { Sentence } from "./sentences.ts";

/** Two editions, with what the program knows of them. */
export type Texts = Paired & {
  readonly first: readonly Sentence[];
  readonly second: readonly Sentence[];
  /** The place of each sentence in its own edition. */
  readonly placeOf: ReadonlyMap<string, number>;
  readonly isFirst: { readonly has: (at: string) => boolean };
  /** Whether a sentence has no partner: none of the other edition has the same words, or not as many as there are of them. */
  readonly isOpen: (at: string) => boolean;
  /** Those of each edition, by their marks, in its order. An AI is asked about those of the first. */
  readonly open: { readonly first: readonly string[]; readonly second: readonly string[] };
};
/** What one message shows and asks, by the marks, each edition in its own order. Of the first edition it asks about every sentence that it
 *  shows and that is open. */
export type View = {
  readonly first: readonly string[];
  readonly second: readonly string[];
  readonly asked: ReadonlySet<string>;
  readonly has: (at: string) => boolean;
};
/** What a message shows with these sentences: each that is open with the one before it and the one after it. One of the first
 *  edition that is open and isn't asked about is left out, since each that is shown is asked about. */
export function viewOf(
  { first, second, placeOf, isFirst, isOpen }: Texts,
  asked: ReadonlySet<string>,
  ofSecond: Iterable<string>,
): View {
  const marks = new Set<string>();
  for (const at of [...asked, ...ofSecond]) {
    const place = placeOf.get(at) ?? 0;
    for (const { at: near } of (isFirst.has(at) ? first : second).slice(Math.max(0, place - 1), place + 2))
      if (!isFirst.has(near) || !isOpen(near) || asked.has(near)) marks.add(near);
  }
  const inOrder = [...marks].sort((one, other) => (placeOf.get(one) ?? 0) - (placeOf.get(other) ?? 0));
  const shown = inOrder.filter((at) => isFirst.has(at));
  return {
    ...{ first: shown, second: inOrder.filter((at) => !isFirst.has(at)) },
    ...{ asked: new Set(shown.filter((at) => asked.has(at))), has: (at) => marks.has(at) },
  };
}

/** So many sentences of the second edition that nobody named are set beside one that is asked about once more. */
const BESIDE = 4;
/** So many sentences that are like it, from elsewhere in the second edition, are shown with one, and from which likeness on. */
const LIKE = { most: 2, least: 1 / 3 } as const;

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
/** How like each of some sentences is to one: twice the words that they share, by the words of both. */
function likenessTo(all: readonly Worded[]): (one: Worded) => readonly number[] {
  const sharedWith = sharing(all);
  return ({ words }) =>
    sharedWith(words).map((many, n) => (many === 0 ? 0 : (2 * many) / (words.size + (all[n]?.words.size ?? 0))));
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
      // `OF_A_PART` has room for any sentence with what it is shown with.
      for (const one of group) if (!isPut([one])) throw new Error("a sentence doesn't fit a part");
    }
  }
  return part.length > 0 ? [...parts, part] : parts;
}

/** What stands for a sentence of the first edition by the answer to it: the mark of one of the second, or `null` where the answer
 *  is that none does. One without a usable answer isn't there. */
export type Said = ReadonlyMap<string, string | null>;
/** What is asked once more. */
export type Again = {
  readonly parts: readonly View[];
  /** Those that ought to be asked about, also where there is no room for them. */
  readonly ought: ReadonlySet<string>;
};

/** Cuts two editions. `lengthOf`: how many characters a message with this shows. */
export function editionsApart(texts: Texts, lengthOf: (view: View) => number) {
  const { first, second, spots, isFirst, open } = texts;
  const spotOf = (at: string): Spot => {
    const spot = spots.get(at);
    if (spot === undefined) throw new Error("there is no such sentence");
    return spot;
  };
  const wordedOf = (marks: readonly string[]): readonly Worded[] =>
    marks.map((at) => {
      const spot = spotOf(at);
      const line = (isFirst.has(at) ? first : second)[spot.place]?.line ?? "";
      return { ...spot, words: new Set([...stemsOf(line), ...(line.match(/\d+(?:[.,]\d+)*/g) ?? [])]) };
    });
  const sides = { first: wordedOf(open.first), second: wordedOf(open.second) };
  const worded = new Map([...sides.first, ...sides.second].map((one) => [one.at, one] as const));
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
  const elsewhere = new Map<string, readonly string[]>();
  /** The sentences of the second edition that are likest to one of the first and don't stand in its stretch. */
  function likeElsewhere(at: string): readonly string[] {
    const { stretch } = spotOf(at);
    const known = elsewhere.get(at) ?? likestTo(at, LIKE.most, LIKE.least, (other) => other.stretch !== stretch);
    elsewhere.set(at, known);
    return known;
  }

  type Beside = ReadonlyMap<string, readonly string[]>;
  const NOTHING: Beside = new Map();
  const viewWith = (some: readonly string[], beside: Beside): View => {
    const asked = some.filter((at) => isFirst.has(at));
    return viewOf(texts, new Set(asked), [
      ...some.filter((at) => !isFirst.has(at)),
      ...asked.flatMap((at) => [...likeElsewhere(at), ...(beside.get(at) ?? [])]),
    ]);
  };
  const fitting =
    (beside: Beside) =>
    (some: readonly string[]): boolean => {
      const view = viewWith(some, beside);
      return Math.max(view.first.length, view.second.length) <= OF_A_PART.sentences && lengthOf(view) <= OF_A_PART.text;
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
    const [like] = likestTo(at, 1, LIKE.least, (other) => other.stretch === stretch);
    const lead = like ?? own.findLast((one) => spotOf(one).place <= spot) ?? own[0];
    if (lead === undefined) groups.set(at, [at]);
    else groups.get(lead)?.push(at);
  }
  const blocks = [...stretches].sort(([one], [other]) => one - other).map(([, groups]) => [...groups.values()]);
  const cut = packed(blocks, fitting(NOTHING)).map((some) => viewWith(some, NOTHING));
  // Where a part has no sentence of the first edition, there is nothing to ask in it.
  const parts = cut.filter(({ asked }) => asked.size > 0);

  const partOf = new Map(parts.flatMap((view, n) => [...view.asked].map((at) => [at, n] as const)));
  /** By what came of the parts: the sentences of different ones that are said to have become the same one, together; and each that
   *  none stands for, with those of the second edition that nobody named and that its part didn't show. What is asked about by
   *  itself (`pairs`) isn't shown here again. As many parts as before are the most. */
  function askedAgain(said: Said, pairs: ReadonlyMap<string, string>): Again {
    const claims = new Map<string, string[]>();
    for (const [at, as] of said) {
      if (as === null) continue;
      const those = claims.get(as);
      if (those === undefined) claims.set(as, [at]);
      else those.push(at);
    }
    const beside = new Map<string, readonly string[]>();
    const units: (readonly string[])[] = [];
    for (const [as, those] of claims) {
      if (new Set(those.map((at) => partOf.get(at))).size < 2) continue;
      for (const at of those) beside.set(at, [as]);
      units.push(those);
    }
    for (const at of open.first) {
      if (said.get(at) !== null) continue;
      const wasShown = parts[partOf.get(at) ?? -1];
      const those = likestTo(
        ...([at, BESIDE, 0] as const),
        (other) => !claims.has(other.at) && !wasShown?.has(other.at) && other.at !== pairs.get(at),
      );
      if (those.length === 0) continue;
      beside.set(at, those);
      units.push([at]);
    }
    const inOrder = units
      .map((unit) => unit.toSorted((one, other) => spotOf(one).place - spotOf(other).place))
      .sort(([one = ""], [other = ""]) => spotOf(one).place - spotOf(other).place);
    return {
      parts: packed(
        inOrder.map((unit) => unit.map((at) => [at])),
        fitting(beside),
      )
        .slice(0, parts.length)
        .map((some) => viewWith(some, beside)),
      ought: new Set(beside.keys()),
    };
  }
  return { parts, cut: cut.length, askedAgain };
}
