// Finding the passages of documents in the text of a letter that was sent, and cutting them out of it. A passage is
// known by its length and digests of its stretches under the team's secret, since its words may be gone here by then. It
// is looked for in the whole text, wherever it stands and as often as it does; the letter's own words beside it tell only
// which passage a place is, and where one begins that a page's head or number breaks. Words are told by letters, digits
// and marks alone, so that no line of the file that was sent hides one; what is left is given with all that stands in
// it. Pure.
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { bareOf, spelled } from "./values.ts";

/** Words, with their letters, digits and marks alone and where in the words each of those stands. */
export type Bared = { readonly words: string; readonly bare: string; readonly at: readonly number[] };
export function bared(given: string): Bared {
  const words = spelled(given);
  const at: number[] = [];
  let [bare, from] = ["", 0];
  for (const point of words) {
    const some = bareOf(point);
    for (let unit = 0; unit < some.length; unit += 1) at.push(from);
    bare += some;
    from += point.length;
  }
  return { words, bare, at };
}
/** The letters, digits and marks of words, as a passage's are kept: each by itself, so that a text can be cut by them. */
export const bareWords = (words: string): string => bared(words).bare;
/** Where a stretch of the bare words ends in the words themselves. */
const endOf = ({ words, at }: Bared, to: number): number => {
  const last = at[to - 1] ?? 0;
  return to === 0 ? 0 : last + String.fromCodePoint(words.codePointAt(last) ?? 0).length;
};
/** Words parted into stretches of so many bare characters each, whatever stands between two going with the first. */
export function parted(given: string, lengths: readonly number[]): readonly string[] {
  const { words, at } = bared(given);
  let from = 0;
  return lengths.map((length, one) => {
    const start = one === 0 ? 0 : (at[from] ?? words.length);
    from += length;
    return words.slice(start, one === lengths.length - 1 ? undefined : (at[from] ?? words.length)).trim();
  });
}
/** How many characters of a passage are digested together: enough that no other words are taken for them by chance. */
const STRETCH = 32;
const MARK = 23;
/** Where the stretches of a passage begin: one after another, the last ending with it; a shorter one is one stretch. */
function stretchesOf(length: number): readonly number[] {
  if (length <= STRETCH) return length === 0 ? [] : [0];
  const starts = Array.from({ length: Math.floor(length / STRETCH) }, (_, at) => at * STRETCH);
  return length % STRETCH === 0 ? starts : [...starts, length - STRETCH];
}
/** A sum of a stretch that the next one's follows from, so that a long text is looked through at once: its base is the
 *  secret's own, and only what has the sum of a stretch sought is digested. */
const PRIME = 67_108_859;
const baseOf = (secret: string): number =>
  256 + (Number.parseInt(sha256(`${secret}\nbase`).slice(0, 12), 16) % (PRIME - 512));
const sumOf = (bare: string, base: number): number => {
  let sum = 0;
  for (let one = 0; one < bare.length; one += 1) sum = (sum * base + bare.charCodeAt(one)) % PRIME;
  return sum;
};
const SUM = 7;
const summed = (sum: number): string => sum.toString(16).padStart(SUM, "0");
// A stretch may begin or end within a character of two units, which has no bytes of its own unless it is written out.
const digested = (bare: string, secret: string): string =>
  sha256(`${secret}\n${JSON.stringify(bare)}`).slice(0, MARK - SUM);
const stretchMark = (bare: string, secret: string): string =>
  `${summed(sumOf(bare, baseOf(secret)))}${digested(bare, secret)}`;
/** By what a passage is told again in a text: a digest of each of its stretches, that this copy alone can read. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const passageMark = (bare: string, secret: string): string =>
  stretchesOf(bare.length)
    .map((at) => stretchMark(bare.slice(at, at + STRETCH), secret))
    .join("");

/** A passage of a filled blank as a letter is looked through for it, `secret` being `null` where this copy can't read its
 *  digest: whether it stays, goes now by the expunging of a document, or is gone by one, in whose place the copy has a
 *  note. */
export type Place = {
  readonly length: number;
  readonly digest: string;
  readonly secret: string | null;
} & ({ readonly is: "stays" } | { readonly is: "goes" | "gone"; readonly of: Id<string> });
/** A blank with the letter's own words before and after it, up to whatever else isn't known any more. `others`, of one
 *  that is another letter's, which the text isn't known to hold. */
export type Blank = {
  readonly before: string;
  readonly places: readonly Place[];
  readonly after: string;
  readonly others?: true;
};
type Stretch = { readonly from: number; readonly to: number };
/** Where a passage, or the note in its place, stands: in the bare words, and in the words. Of one that a page's head or
 *  number breaks there are several, all but the first `isRest`. */
export type Found = Stretch & {
  readonly place: Place;
  readonly start: number;
  readonly end: number;
  readonly isRest: boolean;
};
/** What was found, in order, and the passages, those not `others`, of which there is nothing in the text. */
export type Located = { readonly found: readonly Found[]; readonly missing: readonly Place[] };

type Note = Stretch & { readonly start: number; readonly end: number };
/** The notes that a copy has where passages were: each in brackets, with the day. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
function notesIn(text: Bared, days: readonly string[]): readonly Note[] {
  const before = (index: number): number => {
    const next = text.at.findIndex((one) => one >= index);
    return next === -1 ? text.at.length : next;
  };
  return [...text.words.matchAll(/\[[^[\]]*\]/g)]
    .filter(([note]) => days.some((day) => note.includes(day)))
    .map((one) => {
      const [start, end] = [one.index, one.index + one[0].length];
      return { start, end, from: before(start), to: before(end) };
    });
}
const shown = (words: string): number => [...words.replace(/\s/gu, "")].length;
/** How much of what stands beside a passage and is no letter or digit is the passage's own, as its full stop: what
 *  touches it, but for the marks that the letter has there itself. */
function touching(gap: string, own: string, side: "before" | "after"): number {
  const [run = ""] = (side === "after" ? /^\S*/u : /\S*$/u).exec(gap) ?? [];
  const points = [...run];
  const most = Math.max(0, shown(gap) - shown(own));
  const taken = side === "after" ? points.slice(0, most) : points.slice(Math.max(0, points.length - most));
  return taken.join("").length;
}
/** The marks that words have before their first letter or digit, or after their last. */
const marksAt = (words: string, side: "before" | "after"): string => {
  const { bare, at } = bared(words);
  if (bare === "") return words;
  return side === "after" ? words.slice(0, at[0]) : words.slice(endOf(bared(words), bare.length));
};

// ---- where one passage stands ----

type Sought = {
  readonly length: number;
  readonly secret: string;
  readonly base: number;
  readonly size: number;
  readonly starts: readonly number[];
  readonly marks: readonly string[];
};
const soughtOf = ({ length, digest, secret }: Place): Sought | null =>
  secret === null || length === 0
    ? null
    : {
        ...{ length, secret, base: baseOf(secret), size: Math.min(length, STRETCH), starts: stretchesOf(length) },
        marks: digest.match(new RegExp(`.{${MARK}}`, "g")) ?? [],
      };
const keyOf = ({ length, digest, secret }: Place): string => `${length}.${secret}.${digest}`;

/** The most that a page's head, foot and number are taken to be where they break a passage. */
const BREAK = 400;
/** For each character of a passage, where it stands in a text, `-1` for one that wasn't found. */
type Laid = number[];
const at = (laid: Laid, one: number): number | null => ((laid[one] ?? -1) === -1 ? null : (laid[one] ?? null));

/** Every place in a text of any stretch of the passages sought. */
function stretchesIn(text: string, sought: readonly Sought[]) {
  const hits = new Map<Sought, (readonly [from: number, stretches: readonly number[]])[]>();
  const alike = new Map(sought.map(({ secret, base, size }) => [`${size}.${secret}`, { secret, base, size }] as const));
  for (const { secret, base, size } of alike.values()) {
    const some = sought.filter((one) => one.secret === secret && one.size === size);
    const by = new Map<string, Map<Sought, number[]>>();
    for (const one of some)
      for (const [stretch, mark] of one.marks.entries()) {
        const mine = by.get(mark) ?? new Map<Sought, number[]>();
        by.set(mark, mine.set(one, [...(mine.get(one) ?? []), stretch]));
      }
    const sums = new Set([...by.keys()].map((mark) => Number.parseInt(mark.slice(0, SUM), 16)));
    let [sum, most] = [sumOf(text.slice(0, size), base), 1];
    for (let one = 1; one < size; one += 1) most = (most * base) % PRIME;
    for (let from = 0; from + size <= text.length; from += 1) {
      if (from > 0) {
        const without = (sum + PRIME - ((most * text.charCodeAt(from - 1)) % PRIME)) % PRIME;
        sum = (without * base + text.charCodeAt(from + size - 1)) % PRIME;
      }
      if (!sums.has(sum)) continue;
      const mark = `${summed(sum)}${digested(text.slice(from, from + size), secret)}`;
      for (const [one, stretches] of by.get(mark) ?? []) {
        const mine = hits.get(one) ?? [];
        hits.set(one, mine);
        mine.push([from, stretches]);
      }
    }
  }
  return hits;
}
/** Stretches that follow one another as they do in the passage, more or less apart, are of one place of it. */
function laidOf(
  { length, size, starts }: Sought,
  hits: readonly (readonly [from: number, stretches: readonly number[]])[],
): readonly Laid[] {
  const places: { readonly laid: Laid; last: number; from: number }[] = [];
  for (const [from, stretches] of hits) {
    const ways = places.flatMap((place) =>
      stretches.flatMap((stretch) => {
        const apart = from - place.from - ((starts[stretch] ?? 0) - (starts[place.last] ?? 0));
        const isNext = stretch > place.last && apart >= 0 && apart <= BREAK * (stretch - place.last);
        return isNext ? [{ place, stretch, apart }] : [];
      }),
    );
    const [way] = ways.sort((one, other) => one.apart - other.apart);
    const place = way?.place ?? { laid: Array<number>(length).fill(-1), last: 0, from };
    if (way === undefined) places.push(place);
    place.last = way?.stretch ?? stretches[0] ?? 0;
    place.from = from;
    for (let one = 0; one < size; one += 1) place.laid[(starts[place.last] ?? 0) + one] = from + one;
  }
  return places.map(({ laid }) => laid);
}
/** Finds, beside what is found of a passage or between the letter's own words, each stretch of it that something broken
 *  into it keeps apart, wherever within the stretch that stands. */
function complete(text: string, sought: Sought, laid: Laid, left: number | null, right: number | null): void {
  const { length, size, starts, marks, secret, base } = sought;
  const fill = (stretch: number): void => {
    const begins = starts[stretch] ?? 0;
    let [from, to] = [begins, begins + size];
    while (from < to && at(laid, from) !== null) from += 1;
    while (to > from && at(laid, to - 1) !== null) to -= 1;
    const count = to - from;
    if (count === 0) return;
    const before = from === 0 ? left : at(laid, from - 1);
    const after = to === length ? right : at(laid, to);
    if (before === null && after === null) return;
    const most = before !== null && after !== null ? after - before - 1 - count : BREAK;
    const least = before !== null && after !== null ? most : 0;
    for (let apart = least; apart >= 0 && apart <= most; apart += 1) {
      const first = before !== null ? before + 1 : (after ?? 0) - count - apart;
      if (first < 0 || first + count + apart > text.length) return;
      for (let parted = 0; parted <= (apart === 0 ? 0 : count); parted += 1) {
        const where = (one: number) => first + (one - from) + (one - from < parted || apart === 0 ? 0 : apart);
        let bare = "";
        for (let one = begins; one < begins + size; one += 1)
          bare += text[one >= from && one < to ? where(one) : (laid[one] ?? 0)] ?? "";
        const mark = marks[stretch] ?? "";
        if (summed(sumOf(bare, base)) !== mark.slice(0, SUM) || digested(bare, secret) !== mark.slice(SUM)) continue;
        for (let one = from; one < to; one += 1) laid[one] = where(one);
        return;
      }
    }
  };
  for (let one = 0; one < starts.length; one += 1) fill(one);
  for (let one = starts.length - 1; one >= 0; one -= 1) fill(one);
}
/** A place of a passage as the stretches of the text that are its own. What of it isn't as it was, since somebody changed
 *  it by hand, is what stands between what is; at its beginning or end, up to the letter's own words, or as much as it
 *  was. */
function piecesOf(text: string, laid: Laid, left: number | null, right: number | null): readonly Stretch[] {
  const found = laid.flatMap((from, one) => (from === -1 ? [] : [[one, from] as const]));
  const [first, last] = [found[0], found.at(-1)];
  if (first === undefined || last === undefined) return [];
  const [ahead, behind] = [first[0], laid.length - 1 - last[0]];
  const begins = left !== null && first[1] - left - 1 <= ahead + BREAK ? left + 1 : Math.max(0, first[1] - ahead);
  const ends =
    right !== null && right - last[1] - 1 <= behind + BREAK ? right : Math.min(text.length, last[1] + 1 + behind);
  const pieces = [{ from: ahead === 0 ? first[1] : begins, to: first[1] + 1 }];
  let before = first;
  for (const one of found.slice(1)) {
    const mine = pieces.at(-1);
    const isBroken = one[0] === before[0] + 1 && one[1] !== before[1] + 1;
    if (isBroken || mine === undefined) pieces.push({ from: one[1], to: one[1] + 1 });
    else mine.to = one[1] + 1;
    before = one;
  }
  const mine = pieces.at(-1);
  if (mine !== undefined && behind > 0) mine.to = ends;
  return pieces;
}

// ---- which passage a place is ----

type Span = Stretch & { readonly key: string; readonly length: number; readonly pieces: readonly Stretch[] };
const spanOf = (key: string, length: number, pieces: readonly Stretch[]): Span | null => {
  const [first, last] = [pieces[0], pieces.at(-1)];
  return first === undefined || last === undefined ? null : { key, length, pieces, from: first.from, to: last.to };
};
/** How much of the letter's own words beside a blank is enough to find it by, and how much is compared to tell one from
 *  another. */
const BESIDE = { enough: 10, most: 24 } as const;
type Beside = { readonly left: string; readonly right: string };
const beside = (before: string, after: string): Beside => ({
  left: before.slice(-BESIDE.most),
  right: after.slice(0, BESIDE.most),
});
/** How much of what a passage has beside it a place has too, on both sides together; on neither where it is too little. */
function likeness(
  text: string,
  { from, to }: Stretch,
  { left, right }: Beside,
): readonly [left: number, right: number] {
  const [before, after] = [text.slice(Math.max(0, from - left.length), from), text.slice(to, to + right.length)];
  let [ahead, behind] = [0, 0];
  while (ahead < before.length && before.at(-1 - ahead) === left.at(-1 - ahead)) ahead += 1;
  while (behind < after.length && after[behind] === right[behind]) behind += 1;
  const enough = (count: number, of: string) => (count > 0 && count >= Math.min(BESIDE.enough, of.length) ? count : 0);
  return [enough(ahead, left), enough(behind, right)];
}
const placesOf = (text: string, words: string): readonly number[] => {
  const found: number[] = [];
  if (words !== "") for (let one = text.indexOf(words); one !== -1; one = text.indexOf(words, one + 1)) found.push(one);
  return found;
};
/** The places where a text has one of the passages sought, by its words alone. */
function spansIn(
  text: string,
  sought: ReadonlyMap<string, Sought>,
  sides: ReadonlyMap<string, Sides>,
): readonly Span[] {
  const hits = stretchesIn(text, [...sought.values()]);
  return [...sought].flatMap(([key, one]) =>
    laidOf(one, hits.get(one) ?? []).flatMap((laid) => {
      const { lefts = [], rights = [] } = sides.get(key) ?? {};
      const isLaid = (from: number) => from !== -1;
      const [first, last] = [laid.find(isLaid) ?? 0, laid.findLast(isLaid) ?? 0];
      const left = lefts.findLast((side) => side < first) ?? null;
      const right = rights.find((side) => side > last) ?? null;
      complete(text, one, laid, null, null);
      if (laid.includes(-1)) complete(text, one, laid, left, right);
      return spanOf(key, one.length, piecesOf(text, laid, left, right)) ?? [];
    }),
  );
}
/** The last character of the letter's own words before a place, and the first after it, in order. */
type Sides = { readonly lefts: readonly number[]; readonly rights: readonly number[] };

/** How many characters of a passage are enough to tell it with nothing of the letter beside it. */
const ALONE = 16;
/** The longest text looked through, in letters, digits and marks: some two thousand pages. */
const LONGEST = 4_000_000;
/** Every place of blanks in a text, in order, and what isn't there; `null` for a text too long to be looked through.
 *  `own` is what the letters say themselves, between their blanks: the same words there are nobody's passage. */
export function located(
  text: Bared,
  blanks: readonly Blank[],
  own: readonly string[],
  days: readonly string[],
): Located | null {
  const { bare, words } = text;
  if (bare.length > LONGEST) return null;
  const notes = notesIn(text, days);
  const known = new Map<string, readonly number[]>();
  const placesHere = (says: string): readonly number[] => {
    const places = known.get(says) ?? placesOf(bare, says);
    known.set(says, places);
    return places;
  };
  const each = blanks.map(({ before, places, after, others }) => ({
    ...{ places, others: others === true, ...beside(bareWords(before), bareWords(after)) },
    marks: [marksAt(before, "before"), marksAt(after, "after")] as const,
    near: beside(bareWords(before).slice(-BESIDE.enough), bareWords(after).slice(0, BESIDE.enough)),
  }));
  const sought = new Map(
    each.flatMap(({ places }) =>
      places.flatMap((place) => {
        const one = soughtOf(place);
        return one === null ? [] : [[keyOf(place), one] as const];
      }),
    ),
  );
  const sides = new Map<string, { lefts: number[]; rights: number[] }>();
  for (const { places, near } of each) {
    const add = (place: Place | undefined, side: "lefts" | "rights", found: readonly number[]) => {
      if (place === undefined) return;
      const mine = sides.get(keyOf(place)) ?? { lefts: [], rights: [] };
      sides.set(keyOf(place), { ...mine, [side]: [...mine[side], ...found].sort((one, other) => one - other) });
    };
    add(
      places[0],
      "lefts",
      placesHere(near.left).map((from) => from + near.left.length - 1),
    );
    add(places.at(-1), "rights", placesHere(near.right));
  }
  const spans = [...spansIn(bare, sought, sides)];

  type Each = (typeof each)[number];
  /** Where what stands before a passage of a blank ends, and what stands after it begins. */
  const endsBefore = ({ places, near }: Each, one: number): readonly number[] => {
    const before = places[one - 1];
    if (before === undefined) return placesHere(near.left).map((from) => from + near.left.length);
    return [
      ...spans.filter(({ key }) => key === keyOf(before)).map(({ to }) => to),
      ...(before.is === "stays" ? [] : notes.map(({ to }) => to)),
    ];
  };
  const beginsAfter = ({ places, near }: Each, one: number): readonly number[] => {
    const after = places[one + 1];
    if (after === undefined) return placesHere(near.right);
    return [
      ...spans.filter(({ key }) => key === keyOf(after)).map(({ from }) => from),
      ...(after.is === "stays" ? [] : notes.map(({ from }) => from)),
    ];
  };
  // What has too few stretches to be found by one alone, or none left as it was, is found from what stands beside it.
  for (const blank of each)
    for (const [one, place] of blank.places.entries()) {
      const [key, mine] = [keyOf(place), soughtOf(place)];
      const [before, after] = [endsBefore(blank, one), beginsAfter(blank, one)];
      const isTold = (from: number, to: number) =>
        spans.some((span) => span.key === key && span.from <= to && span.to >= from) ||
        (place.is !== "stays" && notes.some((note) => note.from <= to && note.to >= from));
      const isLong = (side: "left" | "right") =>
        (side === "left" ? one > 0 : one < blank.places.length - 1) || blank.near[side].length === BESIDE.enough;
      for (const from of before) {
        const to = after.filter((other) => other >= from).sort((some, other) => some - other)[0];
        const isBoth = to !== undefined && to - from <= 3 * place.length + BREAK;
        if (isTold(from, isBoth ? to : from) || (isBoth ? !isLong("left") && !isLong("right") : !isLong("left")))
          continue;
        const laid = Array<number>(place.length).fill(-1);
        const [left, right] = [from - 1, isBoth ? to : null];
        if (mine !== null && (isBoth || place.length >= 12)) complete(bare, mine, laid, left, right);
        const changed = isBoth && !blank.others && isLong("left") && isLong("right") ? [{ from, to }] : [];
        const pieces = piecesOf(bare, laid, left, right);
        const span = spanOf(key, place.length, pieces.length > 0 ? pieces : changed);
        if (span !== null) spans.push(span);
      }
      for (const to of after) {
        if (mine === null || place.length < 12 || isTold(to, to) || !isLong("right")) continue;
        const laid = Array<number>(place.length).fill(-1);
        complete(bare, mine, laid, null, to);
        const span = spanOf(key, place.length, piecesOf(bare, laid, null, to));
        if (span !== null) spans.push(span);
      }
    }

  /** How much a place has on each side of what a passage has there. */
  type Likeness = readonly [left: number, right: number];
  const likenessTo = (blank: Each, one: number, where: Stretch): Likeness => {
    const [left, right] = likeness(bare, where, blank);
    return [
      one === 0 ? left : endsBefore(blank, one).includes(where.from) ? BESIDE.most : 0,
      one === blank.places.length - 1 ? right : beginsAfter(blank, one).includes(where.to) ? BESIDE.most : 0,
    ];
  };
  const sum = ([left, right]: Likeness): number => left + right;
  const mine = [...new Set(own)].flatMap((says) => {
    const said = bareWords(says);
    return spansIn(said, sought, new Map()).map(({ key, from, to }) => ({
      key,
      ...beside(said.slice(0, from), said.slice(to)),
    }));
  });
  const likeOwn = (span: Span): number =>
    Math.max(0, ...mine.filter((one) => one.key === span.key).map((one) => sum(likeness(bare, span, one))));
  const used = new Map<Place, number>();
  type Way = { readonly blank: Each; readonly place: Place; readonly like: Likeness };
  const waysOf = (which: (place: Place) => boolean, where: Stretch): readonly Way[] =>
    each.flatMap((blank) =>
      blank.places.flatMap((place, one) =>
        which(place) ? [{ blank, place, like: likenessTo(blank, one, where) }] : [],
      ),
    );
  const best = (ways: readonly Way[]): Way | undefined => {
    const most = Math.max(0, ...ways.map((one) => sum(one.like)));
    const [way] = ways
      .filter((one) => sum(one.like) === most)
      .sort((one, other) => (used.get(one.place) ?? 0) - (used.get(other.place) ?? 0));
    if (way !== undefined) used.set(way.place, (used.get(way.place) ?? 0) + 1);
    return way;
  };
  const isWords = ({ from, to }: Stretch): boolean =>
    (from === 0 || endOf(text, from) < (text.at[from] ?? 0)) &&
    (to >= bare.length || endOf(text, to) < (text.at[to] ?? 0));

  const told = spans
    .map((span) => ({
      span,
      like: Math.max(0, ...waysOf((place) => keyOf(place) === span.key, span).map((one) => sum(one.like))),
    }))
    .filter(({ span, like }, _, all) => {
      if (likeOwn(span) > like) return false;
      if (like > 0 || span.length >= ALONE) return true;
      // A few words alone may stand anywhere, and aren't the passage where that is found in its place.
      const isKnown = blanks.some(
        (one) => one.others !== true && one.places.some((place) => keyOf(place) === span.key),
      );
      return isKnown && isWords(span) && !all.some((one) => one.span.key === span.key && one.like > 0);
    })
    .sort(
      (one, other) => other.like - one.like || other.span.length - one.span.length || one.span.from - other.span.from,
    );
  const placed: Span[] = [];
  for (const { span } of told)
    if (
      !placed.some(
        (one) => (one.from < span.to && one.to > span.from) || (one.from === span.from && one.to === span.to),
      )
    )
      placed.push(span);

  const found: Found[] = [];
  const give = (way: Way | undefined, pieces: readonly Stretch[]): void => {
    if (way === undefined) return;
    const [ownBefore, ownAfter] = [
      way.like[0] > 0 ? way.blank.marks[0] : "",
      way.like[1] > 0 ? way.blank.marks[1] : "",
    ];
    const { places } = way.blank;
    // What breaks into a passage and is no line of its own was written into it by hand, and goes with it.
    const parted: Stretch[] = [];
    for (const one of pieces) {
      const before = parted.at(-1);
      const isLine = before !== undefined && words.slice(endOf(text, before.to), text.at[one.from]).includes("\n");
      if (before === undefined || isLine) parted.push(one);
      else parted[parted.length - 1] = { from: before.from, to: one.to };
    }
    for (const [one, { from, to }] of parted.entries()) {
      const isRest = one > 0;
      const begins = text.at[from] ?? words.length;
      if (from === to) {
        const where = Math.min(begins, (from === 0 ? 0 : endOf(text, from)) + ownBefore.length);
        found.push({ place: way.place, from, to, start: where, end: where, isRest });
        continue;
      }
      const till = endOf(text, to);
      const next = text.at[to] ?? words.length;
      const until = Math.min(next, ...notes.map((note) => note.start).filter((note) => note >= till));
      const gapBefore = words.slice(from === 0 ? 0 : endOf(text, from), begins);
      const [isFirst, isLast] = [
        way.place === places[0] && !isRest,
        way.place === places.at(-1) && one === parted.length - 1,
      ];
      const start = begins - touching(gapBefore, isFirst ? ownBefore : "", "before");
      const end = till + touching(words.slice(till, until), isLast && until === next ? ownAfter : "", "after");
      found.push({ place: way.place, from, to, start, end, isRest });
    }
  };
  for (const span of placed.sort((one, other) => one.from - other.from))
    give(best(waysOf((place) => keyOf(place) === span.key, span)), span.pieces);
  for (const note of notes) {
    const ways = waysOf((place) => place.is !== "stays", note);
    const beside = ways.filter((one) => sum(one.like) > 0);
    // Brackets that are of no passage are the letter's.
    const way = best(beside.length > 0 ? beside : ways.filter(({ place }) => place.is === "gone" && !used.has(place)));
    if (way !== undefined) found.push({ place: way.place, ...note, isRest: false });
  }
  found.sort((one, other) => one.start - other.start || one.end - other.end);
  let till = 0;
  const ordered = found.map((one) => {
    const start = Math.max(one.start, till);
    till = Math.max(start, one.end);
    return { ...one, start, end: till };
  });
  const keys = new Set([...used.keys()].map(keyOf));
  const missing = each.flatMap(({ places, others }) =>
    others ? [] : places.filter((place) => !used.has(place) && !(place.length > 0 && keys.has(keyOf(place)))),
  );
  return { found: ordered, missing };
}
/** Words with the passages that go or are gone taken out, each named by the document it was of in its place. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function cutOut({ words }: Bared, found: readonly Found[]): readonly (string | { readonly of: Id<string> })[] {
  const parts: (string | { readonly of: Id<string> })[] = [];
  let from = 0;
  for (const { place, start, end, isRest } of found) {
    if (place.is === "stays") continue;
    parts.push(words.slice(from, start), ...(isRest ? [] : [{ of: place.of }]));
    from = end;
  }
  return [...parts, words.slice(from)].filter((part) => part !== "");
}
