// Finding the passages of documents in the text of a letter that was sent, and cutting them out of it. A passage is
// known by its length and digests of its stretches under the team's secret, since its words may be gone here by then. It
// is looked for in the whole text, wherever it stands and as often as it does; the letter's own words beside it tell only
// which passage a place is, and where one begins that a page's head or number breaks. Words are told by letters, digits
// and marks alone, so that no line of the file that was sent hides one; what is left is given with all that stands in
// it. A stretch of a passage is told by its digest though a letter of it is changed, gone or put in, since its sum says
// which letter that would be; so what somebody changed, or a machine misread, is found as what is as it was. Pure.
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
/** What is left of a number, from none to the square of the prime, once divided by it: many times as fast as `%`. */
const within = (sum: number): number => {
  const left = sum - Math.floor(sum / PRIME) * PRIME;
  return left < 0 ? left + PRIME : left >= PRIME ? left - PRIME : left;
};
const sumOf = (bare: string, base: number): number => {
  let sum = 0;
  for (let one = 0; one < bare.length; one += 1) sum = within(sum * base + bare.charCodeAt(one));
  return sum;
};
const SUM = 7;
const summed = (sum: number): string => sum.toString(16).padStart(SUM, "0");
// A stretch may begin or end within a character of two units, which has no bytes of its own unless it is written out.
const digested = (bare: string, secret: string): string =>
  sha256(`${secret}\n${JSON.stringify(bare)}`).slice(0, MARK - SUM);
/** A sum as it is kept, or as it is, from the other: masked by what the secret makes of its digest, since a sum bare
 *  would let whoever knows other words of the team's try by it what was removed. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
const masked = (sum: string, digest: string, secret: string): string =>
  summed(Number.parseInt(sum, 16) ^ Number.parseInt(sha256(`${secret}\nsum\n${digest}`).slice(0, SUM), 16));
function stretchMark(bare: string, secret: string, base: number): string {
  const digest = digested(bare, secret);
  return `${masked(summed(sumOf(bare, base)), digest, secret)}${digest}`;
}
/** By what a passage is told again in a text: a digest of each of its stretches, that this copy alone can read. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function passageMark(bare: string, secret: string): string {
  const base = baseOf(secret);
  return stretchesOf(bare.length)
    .map((at) => stretchMark(bare.slice(at, at + STRETCH), secret, base))
    .join("");
}

/** A passage of a filled blank as a letter is looked through for it, `secret` being `null` where this copy can't read its
 *  digest: whether it stays, goes now by the expunging of a document, or is gone by one, in whose place the copy has a
 *  note. `again`, of one that goes where others of its document are gone already. */
export type Place = {
  readonly length: number;
  readonly digest: string;
  readonly secret: string | null;
} & ({ readonly is: "stays" } | Gone);
export type Gone = { readonly is: "goes" | "gone"; readonly of: Id<string>; readonly again?: true };
/** A blank with the letter's own words before and after it, up to whatever else isn't known any more. `others`, of one
 *  that is another letter's, which the text isn't known to hold. */
export type Blank = {
  readonly before: string;
  readonly places: readonly Place[];
  readonly after: string;
  readonly others?: true;
};
export type Stretch = { readonly from: number; readonly to: number };
/** Where a passage, or the note in its place (`isNote`), stands: in the bare words, and in the words. Of one that a page's
 *  head or number breaks there are several, all but the first `isRest`. */
export type Found = Stretch & {
  readonly place: Place;
  readonly start: number;
  readonly end: number;
  readonly isRest: boolean;
  readonly isNote?: true;
};
/** What was found, in order; the passages, those not `others`, that have no place in the text; those that are to go of
 *  which it can't be told how far they reach there, those without a place among them; and whether some of one that is to
 *  go is known to stand where it stays: a few words of it, or all of one that is no more than that. */
export type Located = {
  readonly found: readonly Found[];
  readonly missing: readonly Place[];
  readonly unsure: readonly Place[];
  readonly isSomeLeft: boolean;
};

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

/** The steps that are left for one text. One that would take many more than a letter does, since it says the same over and
 *  over, is given up, as one too long is. */
class Work {
  #left = 400_000_000;
  spend(steps: number): void {
    this.#left -= steps;
    if (this.#left < 0) throw new TooMuch();
  }
}
class TooMuch extends Error {}

type Sought = {
  readonly work: Work;
  readonly length: number;
  readonly secret: string;
  readonly base: number;
  readonly size: number;
  readonly starts: readonly number[];
  /** The sum and the digest of each stretch. */
  readonly marks: readonly string[];
};
const soughtOf = ({ length, digest, secret }: Place, work: Work): Sought | null =>
  secret === null || length === 0
    ? null
    : {
        ...{ work, length, secret, base: baseOf(secret), size: Math.min(length, STRETCH), starts: stretchesOf(length) },
        marks: (digest.match(new RegExp(`.{${MARK}}`, "g")) ?? []).map(
          (mark) => `${masked(mark.slice(0, SUM), mark.slice(SUM), secret)}${mark.slice(SUM)}`,
        ),
      };
const keyOf = ({ length, digest, secret }: Place): string => `${length}.${secret}.${digest}`;

/** The most that a page's head, foot and number are taken to be where they break a passage. */
const BREAK = 400;
/** For each character of a passage, where it stands in a text, `-1` for one that wasn't found. */
type Laid = number[];
const at = (laid: Laid, one: number): number | null => ((laid[one] ?? -1) === -1 ? null : (laid[one] ?? null));

/** Where a text has stretches of a passage that are alike: from which character on, and, of one that has a letter changed,
 *  gone or put in, or a few put in together, where that is and how many letters more it is for it. */
type Hit = { readonly from: number; readonly stretches: readonly number[]; readonly slip?: Slip };
type Slip = { readonly at: number; readonly more: number };
/** Every place in a text of any stretch of the passages sought; of those of `also`, one with a letter otherwise too. */
function stretchesIn(text: string, sought: readonly Sought[], also: ReadonlySet<Sought>): ReadonlyMap<Sought, Hit[]> {
  const hits = new Map<Sought, Hit[]>();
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
        mine.push({ from, stretches });
      }
    }
  }
  const left = { steps: STEPS };
  for (const one of sought) if (also.has(one)) withSlips(text, one, hits, left);
  return hits;
}
/** The most steps made in one text to look for stretches with a letter otherwise: some two seconds. A passage of a line
 *  is looked for so in some four hundred pages, a long one in a hundred. */
const STEPS = 200_000_000;
/** How many it takes to look for one passage so wherever it may stand. */
const stepsFor = (length: number, text: number): number =>
  4 * Math.min(length, STRETCH) * Math.min(Math.ceil(length / STRETCH), ANYWHERE) * text;
const isDigit = (unit: number): boolean => unit >= 48 && unit <= 57;
/** Finds a stretch where it has one letter changed, gone or put in, and says how: the sum of what stands there tells
 *  which letter it would have to be, and its digest whether it is so. */
function slipsOf(text: string, { size, secret, base, starts }: Sought) {
  const isShort = starts.length <= 2;
  /** What a letter counts for by how many follow it, and its inverse; what one more following it adds. */
  const [weights, inverses, adds] = [[1], [1], [base - 1]];
  const inverse = powerOf(base, PRIME - 2);
  for (let one = 1; one <= size; one += 1) {
    weights.push(within((weights[one - 1] ?? 0) * base));
    inverses.push(within((inverses[one - 1] ?? 0) * inverse));
    adds.push(within((weights[one] ?? 0) * (base - 1)));
  }
  const units = Uint16Array.from({ length: text.length }, (_, one) => text.charCodeAt(one));
  const sums = new Float64Array(text.length + 1);
  for (let one = 0; one < units.length; one += 1) sums[one + 1] = within((sums[one] ?? 0) * base + (units[one] ?? 0));
  const summedAt = (from: number, count: number): number =>
    within((sums[from + count] ?? 0) + PRIME - within((sums[from] ?? 0) * (weights[count] ?? 0)));
  const letters = new Set<number>(units.subarray(0, LETTERS));
  for (const one of "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789") letters.add(one.charCodeAt(0));
  /** `isNext`, beside another stretch of it: there a figure may be another too, which else is another statement. */
  return (from: number, mark: string, wanted: number, isNext: boolean): Slip | null => {
    const isIt = (at: number, letter: number | null, on: number, to: number): boolean =>
      digested(
        `${text.slice(from, from + at)}${letter === null ? "" : String.fromCharCode(letter)}${text.slice(on, to)}`,
        secret,
      ) === mark.slice(SUM);
    const isOther = (letter: number, now: number): boolean =>
      letter > 0 && letter <= 0xffff && letter !== now && letters.has(letter);
    if (from + size <= units.length) {
      const lacks = within(wanted - summedAt(from, size) + PRIME);
      for (let at = 0; at < size; at += 1) {
        const [now, more] = [units[from + at] ?? 0, within(lacks * (inverses[size - 1 - at] ?? 0))];
        const letter = more > 0xffff ? now + more - PRIME : now + more;
        if (!isOther(letter, now) || (!isNext && isDigit(letter) && isDigit(now))) continue;
        if (isIt(at, letter, from + at + 1, from + size)) return { at, more: 0 };
      }
    }
    for (let more = 1; more <= (isNext || isShort ? WRITTEN : 1) && from + size + more <= units.length; more += 1) {
      let lacks = within(wanted - summedAt(from + more, size) + PRIME);
      for (let at = 1; at < size; at += 1) {
        const by = (units[from + at + more - 1] ?? 0) - (units[from + at - 1] ?? 0);
        if (by !== 0) lacks = within(lacks + (by + PRIME) * (weights[size - at] ?? 0));
        if (lacks === 0 && isIt(at, null, from + at + more, from + size + more)) return { at, more };
      }
    }
    if (from + size - 1 <= units.length) {
      let lacks = within(wanted - summedAt(from, size - 1) + PRIME);
      for (let at = 1; at < size - 1; at += 1) {
        lacks = within(lacks + (PRIME - (units[from + at - 1] ?? 0)) * (adds[size - 1 - at] ?? 0));
        const letter = within(lacks * (inverses[size - 1 - at] ?? 0));
        if (isOther(letter, 0) && isIt(at, letter, from + at, from + size - 1)) return { at, more: -1 };
      }
    }
    return null;
  };
}
/** How much of a text tells which letters it is written with. */
const LETTERS = 100_000;
const powerOf = (base: number, power: number): number => {
  let [all, square] = [1, base % PRIME];
  for (let left = power; left > 0; left = Math.floor(left / 2)) {
    if (left % 2 === 1) all = within(all * square);
    square = within(square * square);
  }
  return all;
};
/** Fewer letters than this may be as they were by chance. */
const CHANCE = 4;
/** How far from where it would stand a stretch beside another is looked for. */
const ASIDE = 2;
const ASIDES = [0, -1, 1, -2, 2, -3, 3, -4, 4];
/** How many stretches of a passage are looked for with a letter otherwise wherever they may stand. */
const ANYWHERE = 8;
/** Adds the stretches that have a letter otherwise: wherever they stand, while there are steps left for that; and then
 *  beside those found. */
function withSlips(text: string, one: Sought, hits: Map<Sought, Hit[]>, left: { steps: number }): void {
  const { size, starts, marks, length } = one;
  if (length < ALONE) return;
  const mine: Hit[] = [...(hits.get(one) ?? [])];
  const known = new Map(starts.map((_, stretch) => [stretch, new Set<number>()] as const));
  for (const { from, stretches } of mine) for (const stretch of stretches) known.get(stretch)?.add(from);
  const [slip, wanted] = [slipsOf(text, one), marks.map((mark) => Number.parseInt(mark.slice(0, SUM), 16))];
  const isKnown = (stretch: number, from: number): boolean => {
    for (let by = -ASIDE; by <= ASIDE; by += 1) if (known.get(stretch)?.has(from + by) === true) return true;
    return false;
  };
  const look = (stretch: number, from: number, isNext: boolean): boolean => {
    if (from < 0) return false;
    left.steps -= 4 * size;
    const found = slip(from, marks[stretch] ?? "", wanted[stretch] ?? 0, isNext);
    // All of a stretch but its first or last letter is less than one, and is told only beside another.
    if (found === null || (!isNext && length > size && (found.at === 0 || found.at === size - 1))) return false;
    known.get(stretch)?.add(from);
    mine.push({ from, stretches: [stretch], slip: found });
    return true;
  };
  // Of a long passage some are enough: beside each of them the next is found.
  const every = Math.ceil(starts.length / ANYWHERE);
  const some = [...starts.keys()].filter((stretch) => stretch % every === 0);
  if (stepsFor(length, text.length) <= left.steps)
    for (let from = 0; from + size - 1 <= text.length; from += 1)
      for (const stretch of some) if (!isKnown(stretch, from)) look(stretch, from, false);
  for (let at = 0; at < mine.length && left.steps > 0; at += 1) {
    const { from, stretches, slip: has } = mine[at] ?? { from: 0, stretches: [] };
    // Past one that has more of it otherwise, the next is looked for too.
    for (const stretch of stretches)
      for (const past of [-1, 1, -2, 2, -3, 3]) {
        const other = stretch + past;
        const start = starts[other];
        if (start === undefined) continue;
        const there = from + start - (starts[stretch] ?? 0) + (other > stretch ? (has?.more ?? 0) : 0);
        const ways = ASIDES.filter((by) => Math.abs(by) < ASIDE + Math.abs(past));
        if (ways.some((by) => known.get(other)?.has(there + by) === true)) continue;
        for (const by of ways) if (look(other, there + by, true)) break;
      }
  }
  if (mine.length > 0)
    hits.set(
      one,
      mine.sort((some, other) => some.from - other.from),
    );
}
/** Stretches that follow one another as they do in the passage, more or less apart, are of one place of it. */
function laidOf(
  { length, size, starts, work }: Sought,
  hits: readonly Hit[],
  isWord: Lines["isWord"] = () => false,
): readonly Laid[] {
  type Known = { readonly laid: Laid; readonly first: number; last: number; from: number; isSlipped: boolean };
  const places: Known[] = [];
  /** Those that something may still follow. */
  let open: Known[] = [];
  const reach = length + BREAK * starts.length;
  /** Whether a later place goes on after this one: a long break parts the two, and what follows is of that. */
  const isPassed = (place: Known, stretch: number): boolean =>
    open.some((one) => one.first > place.last && one.first < stretch && one.from > place.from);
  for (const { from, stretches, slip } of hits) {
    open = open.filter((place) => from - place.from <= reach);
    work.spend(20 * (open.length + 1) * stretches.length);
    const ways = open.flatMap((place) =>
      stretches.flatMap((stretch) => {
        const most = (starts[stretch] ?? 0) - (starts[place.last] ?? 0);
        const apart = from - place.from - most;
        const loosely = slip === undefined && !place.isSlipped ? 0 : WRITTEN;
        // Of what isn't as it was between the two there may be less than there was. Two that share letters stand as they
        // did, or are of two places.
        const isNext =
          stretch > place.last &&
          (most < size
            ? Math.abs(apart) <= loosely
            : apart >= Math.min(0, size - most) - loosely && apart <= BREAK * (stretch - place.last));
        return isNext && !isPassed(place, stretch) ? [{ place, stretch, apart }] : [];
      }),
    );
    const [way] = ways.sort((one, other) => Math.abs(one.apart) - Math.abs(other.apart));
    const place = way?.place ?? {
      ...{ laid: Array<number>(length).fill(-1), first: stretches[0] ?? 0, last: 0, from, isSlipped: false },
    };
    if (way === undefined) {
      places.push(place);
      open.push(place);
    }
    place.last = way?.stretch ?? stretches[0] ?? 0;
    // Where it would begin by what follows it.
    place.from = from + (slip?.more ?? 0);
    place.isSlipped = slip !== undefined;
    for (let one = 0; one < size; one += 1)
      place.laid[(starts[place.last] ?? 0) + one] = from + one + (slip !== undefined && one >= slip.at ? slip.more : 0);
    if (slip === undefined) continue;
    // So few letters past the one that is otherwise may be there by chance, the passage's own standing past a break.
    const start = starts[place.last] ?? 0;
    if (slip.more === -1) place.laid[start + slip.at] = -1;
    if (slip.at < CHANCE && !isWord(from)) place.laid.fill(-1, start, start + slip.at + (slip.more > 0 ? 0 : 1));
    if (slip.at >= size - CHANCE && !isWord(from + size + slip.more))
      place.laid.fill(-1, start + slip.at, start + size);
  }
  return places.map(({ laid }) => laid);
}
/** The sums of all that a stretch of a text can be parted into, each told at once from those of its beginnings. */
function sumsIn(text: string, lo: number, hi: number, base: number) {
  const [sums, powers] = [[0], [1]];
  for (let one = lo; one < hi; one += 1) {
    sums.push(within((sums[one - lo] ?? 0) * base + text.charCodeAt(one)));
    powers.push(within((powers[one - lo] ?? 0) * base));
  }
  /** `sum` followed by the characters `[from, to)`. */
  return (sum: number, from: number, to: number): number => {
    const power = powers[to - from] ?? 0;
    const mine = within((sums[to - lo] ?? 0) + PRIME - within((sums[from - lo] ?? 0) * power));
    return within(within(sum * power) + mine);
  };
}
const NONE: ReadonlySet<number> = new Set();
/** `most`, what it doesn't go past on either side, though the passage may not stand right beside that. */
type Within = {
  readonly isWithin?: boolean;
  readonly taken?: ReadonlySet<number>;
  readonly most?: readonly [left: number | null, right: number | null];
};
/** Finds, beside what is found of a passage or between the letter's own words, each stretch of it that something broken
 *  into it keeps apart, wherever within the stretch that stands; `isWithin`, only between what is found. `taken`, where
 *  the passage's other places stand, whose words are none of this one's. */
function complete(
  text: string,
  sought: Sought,
  laid: Laid,
  lines: Lines,
  left: number | null,
  right: number | null,
  { isWithin = false, taken = NONE, most: bounds = [left, right] }: Within = {},
): void {
  const { length, size, starts, marks, secret, base, work } = sought;
  /** Whether more of a stretch was found. */
  const fill = (stretch: number): boolean => {
    const begins = starts[stretch] ?? 0;
    let [from, to] = [begins, begins + size];
    while (from < to && at(laid, from) !== null) from += 1;
    while (to > from && at(laid, to - 1) !== null) to -= 1;
    const count = to - from;
    if (count === 0) return false;
    const before = from === 0 ? left : at(laid, from - 1);
    const after = to === length ? right : at(laid, to);
    if ((before === null && after === null) || (isWithin && (before === null || after === null))) return false;
    const isBoth = before !== null && after !== null;
    // Never past what follows of the passage, or stands before it.
    const [floor, ceiling] = [
      before ?? laid.findLast((there, one) => one < from && there !== -1) ?? bounds[0] ?? Number.NEGATIVE_INFINITY,
      after ?? laid.find((there, one) => one >= to && there !== -1) ?? bounds[1] ?? Number.POSITIVE_INFINITY,
    ];
    const most = isBoth ? after - before - 1 - count : Math.min(BREAK, ceiling - floor - 1 - count);
    const least = isBoth ? most : 0;
    if (most < 0) return false;
    /** Whether what a break parts from the one side known is the passage's: a few letters stand in many places, and are
     *  its own only as the words that it begins or ends with. */
    const isOwn = (apart: number, past: number, isEnd: boolean, around: readonly number[]): boolean =>
      past >= (apart <= WRITTEN ? CHANCE : FEW) ||
      (past > 0 && isEnd && around.every(lines.isWord) && (apart <= WITHIN || lines.isLine.has(around[1] ?? 0)));
    const known = (start: number, end: number): string =>
      Array.from({ length: end - start }, (_, one) => text[laid[start + one] ?? -1] ?? "").join("");
    const [ahead, behind] = [known(begins, from), known(to, begins + size)];
    const [sum, sought] = [sumOf(ahead, base), Number.parseInt((marks[stretch] ?? "").slice(0, SUM), 16)];
    const lo = Math.max(0, before !== null ? before + 1 : (after ?? 0) - count - most);
    const hi = Math.min(text.length, before !== null ? before + 1 + count + most : (after ?? 0));
    work.spend(10 * (hi - lo) + 20 * size);
    const then = sumsIn(text, lo, hi, base);
    const last = sumsIn(behind, 0, behind.length, base);
    for (let apart = least; apart <= most; apart += 1) {
      work.spend(8 * (count + 1));
      const first = before !== null ? before + 1 : (after ?? 0) - count - apart;
      if (first < 0 || first + count + apart > text.length) return false;
      for (let parted = 0; parted <= (apart === 0 ? 0 : count); parted += 1) {
        const [middle, end] = [first + parted, first + count + apart];
        if (apart > 0 && before === null && !isOwn(apart, parted, from === 0, [first, middle + apart, middle]))
          continue;
        if (apart > 0 && after === null && !isOwn(apart, count - parted, to === length, [middle, middle + apart, end]))
          continue;
        const start = middle + apart;
        if (last(then(then(sum, first, middle), start, end), 0, behind.length) !== sought) continue;
        const bare = `${ahead}${text.slice(first, middle)}${text.slice(start, end)}${behind}`;
        if (digested(bare, secret) !== (marks[stretch] ?? "").slice(SUM)) continue;
        if ((parted > 0 && taken.has(first)) || (parted < count && taken.has(end - 1))) continue;
        for (let one = from; one < to; one += 1) laid[one] = first + (one - from) + (one - from < parted ? 0 : apart);
        return true;
      }
    }
    return false;
  };
  let isMore = false;
  for (let one = 0; one < starts.length; one += 1) isMore = fill(one) || isMore;
  if (isMore) for (let one = starts.length - 1; one >= 0; one -= 1) fill(one);
}
/** What of a passage a break of any length may keep from being found: less than two stretches, since more has one whole. */
const HIDDEN = 2 * STRETCH;
/** Finds a passage's characters `[from, to)` where some stand right after `before` and the rest right before `after`,
 *  however far apart: `parted` says how many of them stand first, each way being tried where it isn't given. */
function across(
  text: string,
  { size, starts, marks, secret, base, work }: Sought,
  laid: Laid,
  { from, to }: Stretch,
  { before, after, parted }: { readonly before: number; readonly after: number; readonly parted?: number },
): boolean {
  const count = to - from;
  if (count < 1 || count >= HIDDEN || before < -1 || after > text.length || after - before - 1 < count) return false;
  const over = starts.flatMap((start, one) =>
    start < to && start + size > from ? [{ start, mark: marks[one] ?? "" }] : [],
  );
  for (let first = parted ?? count; first >= (parted ?? 0); first -= 1) {
    const where = (one: number): number =>
      one < from || one >= to ? (laid[one] ?? -1) : one - from < first ? before + 1 + one - from : after - (to - one);
    const isThere = over.every(({ start, mark }) => {
      work.spend(20 * size);
      let bare = "";
      for (let one = start; one < start + size; one += 1) {
        const mine = where(one);
        if (mine === -1) return false;
        bare += text[mine];
      }
      return summed(sumOf(bare, base)) === mark.slice(0, SUM) && digested(bare, secret) === mark.slice(SUM);
    });
    if (!isThere) continue;
    for (let one = from; one < to; one += 1) laid[one] = where(one);
    return true;
  }
  return false;
}
/** Where the lines of a text begin, in its bare words, and where its words do. */
type Lines = {
  readonly starts: readonly number[];
  readonly isLine: ReadonlySet<number>;
  isWord(one: number): boolean;
  /** Those that begin after a place, the next few. */
  after(one: number): readonly number[];
  /** Whether the letter's own words stand between two places, those that no passage shares: some of them, since a machine
   *  may have misread the rest. */
  isSaid(from: number, to: number): boolean;
  /** The most letters that stand together and are neither the letter's own words nor of the `others`. */
  unsaid(others: readonly Stretch[]): number;
};
/** How many lines a page's head is taken to have at most. */
const HEADS = 6;
/** How many letters of the letter's own words tell them. */
const SAID = 12;
function linesOf({ words, bare, at }: Bared, own: readonly string[], apart: readonly string[]): Lines {
  const partsOf = (some: readonly string[]): ReadonlySet<string> =>
    new Set(
      some.flatMap((one) =>
        Array.from({ length: Math.max(0, one.length - SAID + 1) }, (_, from) => one.slice(from, from + SAID)),
      ),
    );
  const [said, saidApart] = [partsOf(own), partsOf(apart)];
  const isApart = (one: number, by: RegExp): boolean =>
    one <= 0 ||
    one >= bare.length ||
    // Most stand right after one another, which is told at once.
    ((at[one] ?? 0) - (at[one - 1] ?? 0) > 1 && by.test(words.slice(at[one - 1], at[one])));
  const starts = at.flatMap((_, one) => (isApart(one, /\n/) ? [one] : []));
  return {
    ...{ starts, isLine: new Set(starts), isWord: (one) => isApart(one, /[^\p{L}\p{M}\p{N}]/u) },
    after(from) {
      let [least, most] = [0, starts.length];
      while (least < most) {
        const one = Math.floor((least + most) / 2);
        if ((starts[one] ?? 0) <= from) least = one + 1;
        else most = one;
      }
      return starts.slice(least, least + HEADS);
    },
    isSaid(from, to) {
      for (let one = from; one + SAID <= to; one += 1) if (saidApart.has(bare.slice(one, one + SAID))) return true;
      return false;
    },
    unsaid(others) {
      const told = new Uint8Array(bare.length);
      for (const { from, to } of others) told.fill(1, from, to);
      for (let one = 0; one + SAID <= bare.length; one += 1)
        if (said.has(bare.slice(one, one + SAID))) told.fill(1, one, one + SAID);
      let [most, run] = [0, 0];
      for (const one of told) {
        run = one === 1 ? 0 : run + 1;
        if (run > most) most = run;
      }
      return most;
    },
  };
}
/** No more letters than this are written between two words within a line. */
const WITHIN = 40;
/** No more letters than this are written into a word where it was changed. */
const WRITTEN = 4;
/** Fewer letters than this that a break parts from a passage are looked for as whole words alone. */
const FEW = 8;
/** Finds the end of a passage, or its beginning, that a break of any length parts from the rest: before the letter's own
 *  words, or else at the beginning of a line, or the end of one, the nearest first. `before` and `after` are where the
 *  letter's own words end and begin of one of which nothing is found yet; `taken`, where the passage's other places
 *  stand, whose words are none of this one's. */
function rejoin(
  text: string,
  sought: Sought,
  laid: Laid,
  { lefts, rights }: Pick<Sides, "lefts" | "rights">,
  lines: Lines,
  {
    before = null,
    after = null,
    taken = new Set(),
  }: { readonly before?: number | null; readonly after?: number | null; readonly taken?: ReadonlySet<number> },
): void {
  const isFound = (part: Stretch, sides: Parameters<typeof across>[4]): boolean => {
    const { before: ahead, after: behind, parted } = sides;
    // Told first where it can be, since a text that has the passage often has many such ends.
    if (parted !== undefined && parted > 0 && taken.has(ahead + 1)) return false;
    if (parted !== undefined && parted < part.to - part.from && taken.has(behind - 1)) return false;
    if (!across(text, sought, laid, part, sides)) return false;
    if (!taken.has(laid[part.from] ?? -1) && !taken.has(laid[part.to - 1] ?? -1)) return true;
    laid.fill(-1, part.from, part.to);
    return false;
  };
  const [first, last] = [runsOf(laid)[0], runsOf(laid).at(-1)];
  const end = last === undefined ? before : last.from + last.length - 1;
  const tail = { from: last === undefined ? 0 : last.of + last.length, to: sought.length };
  const count = tail.to - tail.from;
  const isRejoined = (): boolean => {
    sought.work.spend(lines.starts.length);
    if (end === null || count < 1 || count >= HIDDEN) return false;
    if (rights.some((side) => side > end && isFound(tail, { before: end, after: side }))) return true;
    for (let parted = 0; parted < count; parted += 1)
      if (lines.isLine.has(end + 1 + parted))
        for (const line of lines.starts) {
          const till = line + count - parted;
          if (line <= end + 1 + parted || (count - parted < FEW && !lines.isWord(till))) continue;
          if (isFound(tail, { before: end, after: till, parted })) return true;
        }
    return false;
  };
  if (isRejoined() && last === undefined) return;
  const begin = first === undefined ? after : first.from;
  const head = { from: 0, to: first === undefined ? sought.length : first.of };
  if (begin === null || head.to < 1 || head.to >= HIDDEN) return;
  if (lefts.findLast((side) => side < begin && isFound(head, { before: side, after: begin })) !== undefined) return;
  for (let parted = 1; parted <= head.to; parted += 1)
    if (lines.isLine.has(begin - head.to + parted))
      for (const line of lines.starts.toReversed()) {
        if (line > begin - head.to + parted || (parted < FEW && !lines.isWord(line - parted))) continue;
        if (isFound(head, { before: line - parted - 1, after: begin, parted })) return;
      }
}
/** The places of a passage so short that a break leaves no stretch of it whole, the nearest first: it ends where a line
 *  does, and goes on where a later one begins, however far on. */
function brokenIn(text: string, sought: Sought, { starts, isWord }: Lines): readonly Laid[] {
  const { length, size, marks, base, work } = sought;
  if (length < ALONE || length >= HIDDEN) return [];
  const mark = Number.parseInt((marks[0] ?? "").slice(0, SUM), 16);
  const places: { readonly laid: Laid; readonly long: number }[] = [];
  for (let parted = Math.max(1, length - size + 1); parted < size; parted += 1) {
    const rest = size - parted;
    let power = 1;
    for (let one = 0; one < rest; one += 1) power = (power * base) % PRIME;
    /** The lines by the sum of what each begins with. */
    const lines = new Map<number, number[]>();
    for (const line of starts) {
      if (length - parted < FEW && !isWord(line + length - parted)) continue;
      const sum = sumOf(text.slice(line, line + rest), base);
      const same = lines.get(sum);
      if (same === undefined) lines.set(sum, [line]);
      else same.push(line);
    }
    work.spend(60 * starts.length);
    for (const stop of starts) {
      if (stop < parted || (parted < FEW && !isWord(stop - parted))) continue;
      const head = (sumOf(text.slice(stop - parted, stop), base) * power) % PRIME;
      // Those before it are before the next one too.
      const later = lines.get((mark + PRIME - head) % PRIME) ?? [];
      while (later.length > 0 && (later[0] ?? 0) <= stop) later.shift();
      for (const line of later) {
        const laid = Array<number>(length).fill(-1);
        const sides = { before: stop - parted - 1, after: line + length - parted, parted };
        if (!across(text, sought, laid, { from: 0, to: length }, sides)) continue;
        places.push({ laid, long: line - stop });
        break;
      }
    }
  }
  return places.sort((one, other) => one.long - other.long).map(({ laid }) => laid);
}
/** How many places before one are tried for what goes before it. */
const TRIED = 8;
/** The places of a passage, those that a break of any length made two of put together: what the first ends with and the
 *  second begins with is one stretch, or follows on, with none of the letter's own words beside the passage between. */
function joinedOf(text: string, sought: Sought, places: readonly Laid[], stops: readonly number[]): readonly Laid[] {
  type Known = { laid: Laid; first: Run; last: Run };
  const known: Known[] = [];
  for (const laid of places) {
    const [first, last] = [runsOf(laid)[0], runsOf(laid).at(-1)];
    if (first === undefined || last === undefined) continue;
    const isBefore = ({ last: other }: Known) => {
      const count = first.of - other.of - other.length;
      return count >= 0 && count <= STRETCH && other.from + other.length <= first.from;
    };
    const joins = known
      .filter(isBefore)
      .slice(-TRIED)
      .toReversed()
      .find((one) => {
        const [before, gap] = [
          one.last.from + one.last.length - 1,
          { from: one.last.of + one.last.length, to: first.of },
        ];
        const both = one.laid.map((from, at) => (from === -1 ? (laid[at] ?? -1) : from));
        const isOne =
          gap.from === gap.to
            ? !stops.some((stop) => stop > before && stop < first.from)
            : across(text, sought, both, gap, { before, after: first.from });
        if (isOne) one.laid = both;
        return isOne;
      });
    if (joins === undefined) known.push({ laid, first, last });
    else joins.last = last;
  }
  return known.map(({ laid }) => laid);
}
/** What is found of a passage in one run: where it begins in the passage and in the text, and how much it is. */
type Run = { readonly of: number; readonly from: number; readonly length: number };
function runsOf(laid: Laid): readonly Run[] {
  const runs: { of: number; from: number; length: number }[] = [];
  for (const [of, from] of laid.entries()) {
    if (from === -1) continue;
    const last = runs.at(-1);
    if (last !== undefined && last.of + last.length === of && last.from + last.length === from) last.length += 1;
    else runs.push({ of, from, length: 1 });
  }
  return runs;
}
/** A run that the letter's own words have by themselves, as a law's name does, with what they have beside it. */
type OwnRun = Run & { readonly left: string; readonly right: string };
/** More than a run can go on beside a stretch without the next one's being found too. */
const PAST = STRETCH + 8;
/** What the letters' own words, `said`, have of a passage. */
const ownRuns = (sought: Sought, said: string, hits: readonly Hit[]): readonly OwnRun[] =>
  laidOf(sought, hits).flatMap((laid) =>
    runsOf(laid).map((run) => ({
      ...run,
      left: said.slice(Math.max(0, run.from - PAST), run.from),
      right: said.slice(run.from + run.length, run.from + run.length + PAST),
    })),
  );
/** Whether words are others but for a letter here and there, as a machine misreads them. */
function isAlike(some: string, other: string): boolean {
  if (some === other || some.length < PART) return some === other;
  const parts = Array.from({ length: some.length - PART + 1 }, (_, one) => some.slice(one, one + PART));
  return 2 * parts.filter((one) => other.includes(one)).length >= parts.length;
}
const PART = 4;
/** Whether a run found in a text is the letter's own words: no more of the passage stands there, and the same stands
 *  beside it. Where those say the passage whole, what is beside it tells (`likeOwn`). */
const isOwnRun = (text: string, { length }: Sought, run: Run, own: readonly OwnRun[]): boolean =>
  own.some((one) => {
    const from = run.from + one.of - run.of;
    const to = from + one.length;
    return (
      one.length < length &&
      one.left.length + one.right.length >= BESIDE.enough &&
      run.of > one.of - STRETCH &&
      run.of + run.length < one.of + one.length + STRETCH &&
      from >= 0 &&
      isAlike(one.left, text.slice(Math.max(0, from - one.left.length), from)) &&
      isAlike(one.right, text.slice(to, to + one.right.length))
    );
  });
/** The most that may stand of a passage before what is found of it, and past that. */
type Past = { readonly ahead: number; readonly behind: number };
/** The beginning of a word that is nearest to a place, between two others; of two as near, the one `towards`. */
function wordAt(lines: Lines, from: number, least: number, most: number, towards: -1 | 1): number {
  const near = Math.min(most, Math.max(least, from));
  for (let by = 0; by <= STRETCH; by += 1)
    for (const one of [near + by * towards, near - by * towards])
      if (one >= least && one <= most && lines.isWord(one)) return one;
  return near;
}
/** A place of a passage as the stretches of the text that are its own. What of it isn't as it was, since somebody changed
 *  it by hand, is what stands between what is; at its beginning or end, up to the letter's own words, or as much as it
 *  was, but no more than a little where neither those nor half of it are there. */
function piecesOf(
  text: string,
  laid: Laid,
  left: number | null,
  right: number | null,
  lines: Lines,
  past: Past = { ahead: laid.length, behind: laid.length },
): Pick<Span, "pieces" | "part" | "isWhole"> {
  const found = laid.flatMap((from, one) => (from === -1 ? [] : [[one, from] as const]));
  const [first, last] = [found[0], found.at(-1)];
  if (first === undefined || last === undefined) return { pieces: [], part: { from: 0, to: 0 }, isWhole: false };
  const [ahead, behind] = [first[0], laid.length - 1 - last[0]];
  const [isLeft, isRight] = [
    left !== null && first[1] - left - 1 <= ahead + BREAK,
    right !== null && right - last[1] - 1 <= behind + BREAK,
  ];
  const isMost = isLeft || isRight || 2 * found.length >= laid.length;
  const most = isMost ? laid.length : (isCopy(laid) ? 4 : 2) * STRETCH;
  // Of a word that was changed there may be a letter more or less than the passage has: it goes whole or not at all.
  const begins = isLeft
    ? (left ?? 0) + 1
    : wordAt(lines, first[1] - Math.min(ahead, most, past.ahead), 0, first[1], -1);
  const ends = isRight
    ? (right ?? 0)
    : wordAt(lines, last[1] + 1 + Math.min(behind, most, past.behind), last[1] + 1, text.length, 1);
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
  // A letter or two put to its last word are gone with it.
  const till = [0, 1, 2].map((by) => last[1] + 1 + by).find(lines.isWord) ?? last[1] + 1;
  if (mine !== undefined) mine.to = behind > 0 ? ends : laid.length < ALONE ? last[1] + 1 : till;
  return {
    pieces,
    part: { from: isLeft ? 0 : first[0], to: isRight ? laid.length : last[0] + 1 },
    isWhole: (isLeft || ahead === 0) && (isRight || behind === 0),
  };
}

// ---- which passage a place is ----

type Span = Stretch & {
  readonly key: string;
  readonly length: number;
  readonly pieces: readonly Stretch[];
  /** What was found as it was, the rest of the pieces being taken for the passage by where it stands. */
  readonly runs: readonly Stretch[];
  /** Whether it stands where the letter has the passage. */
  readonly isBeside: boolean;
  /** Which characters of the passage it accounts for: from the first found to the last, or up to the letter's own words. */
  readonly part: Stretch;
  /** Whether nothing of the passage can stand past its ends. */
  readonly isWhole: boolean;
  readonly isCopy: boolean;
};
function spanOf(of: Omit<Span, "from" | "to">): Span | null {
  const [first, last] = [of.pieces[0], of.pieces.at(-1)];
  if (first === undefined || last === undefined) return null;
  return { ...of, from: first.from, to: last.to };
}
const stretchesFound = (laid: Laid): readonly Stretch[] =>
  runsOf(laid).map(({ from, length }) => ({ from, to: from + length }));
const countOf = ({ runs }: Pick<Span, "runs">): number => runs.reduce((count, { from, to }) => count + to - from, 0);
const countsOf = (spans: readonly Span[]): ReadonlyMap<string, number> => {
  const counts = new Map<string, number>();
  for (const { key } of spans) counts.set(key, (counts.get(key) ?? 0) + 1);
  return counts;
};
const isOver = (one: Stretch, other: Stretch): boolean =>
  (one.from < other.to && one.to > other.from) || (one.from === other.from && one.to === other.to);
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
/** Less of a longer passage than this, and than a third of it, or half where it is found better elsewhere, is no place of
 *  it where nothing of the letter is beside it, as the name of a law or of an office that others say too. It is `loose`:
 *  it stays where the same words were found in a place of the passage, and else may be what is left of it, and goes. */
const SOME = 100;
const isLittle = (count: number, length: number, share = 1 / 3): boolean => count < Math.min(SOME, length * share);
/** Whether some of a passage stands in several parts, one after another as they do in it: then it is the passage, broken,
 *  changed or misread between them, and no name that others say too. */
const isCopy = (laid: Laid): boolean => {
  const runs = runsOf(laid).filter(({ length }) => length >= FEW);
  return runs.some((run, one) => {
    const last = runs[one - 1];
    return last !== undefined && run.of > last.of + last.length + 1 && run.from > last.from;
  });
};
/** A little of a passage that stands by itself, looked through for more only where it is to go. */
type Loose = {
  readonly key: string;
  readonly part: Stretch;
  /** Where in the text it stands. */
  readonly stands: Stretch;
  readonly span: () => Span | null;
};
/** The places where a text has one of the passages sought, by its words alone, but for what of them the letter's own
 *  words have; and what is loose. `broken`, those that `brokenIn` found. */
function spansIn(
  text: string,
  sought: ReadonlyMap<string, Sought>,
  sides: ReadonlyMap<string, Sides>,
  own: ReadonlyMap<string, readonly OwnRun[]>,
  broken: ReadonlyMap<string, readonly Laid[]>,
  lines: Lines,
  also: ReadonlySet<Sought>,
): { readonly spans: readonly Span[]; readonly loose: readonly Loose[] } {
  const hits = stretchesIn(text, [...sought.values()], also);
  const loose: Loose[] = [];
  const spans = [...sought].flatMap(([key, one]) => {
    const { lefts = [], rights = [], stops = [] } = sides.get(key) ?? {};
    // One that is known whole, broken as it is, is the place of whatever else is found of it.
    const wholes = new Map((broken.get(key) ?? []).flatMap((laid) => laid.map((from) => [from, laid] as const)));
    const wholeOf = (laid: Laid): Laid => wholes.get(laid.find((from) => wholes.has(from)) ?? -1) ?? laid;
    const places = [
      ...new Set(joinedOf(text, one, laidOf(one, hits.get(one) ?? [], lines.isWord), stops).map(wholeOf)),
    ];
    const taken = new Set<number>();
    const take = (laid: Laid) => {
      for (const from of laid) if (from !== -1) taken.add(from);
    };
    for (const laid of [...places, ...(broken.get(key) ?? [])]) take(laid);
    const spansOf = (laid: Laid, most: Past = { ahead: one.length, behind: one.length }): readonly Span[] => {
      /** The letter's own words beside it. Farther away, they are those of another place. */
      const near = (): readonly [left: number | null, right: number | null] => {
        const [first, last] = [runsOf(laid)[0], runsOf(laid).at(-1)];
        if (first === undefined || last === undefined) return [null, null];
        const [ahead, behind, till] = [first.of, one.length - last.of - last.length, last.from + last.length];
        const left = lefts.findLast((side) => side < first.from) ?? Number.NEGATIVE_INFINITY;
        const right = rights.find((side) => side >= till) ?? Number.POSITIVE_INFINITY;
        const isNext = (from: number, to: number) =>
          !stops.some((stop) => stop > from && stop < to) &&
          !(to - from <= one.length + BREAK && lines.isSaid(from + 1, to));
        return [
          isNext(left, first.from) && first.from - left - 1 <= ahead + BREAK ? left : null,
          isNext(till - 1, right) && right - till <= behind + BREAK ? right : null,
        ];
      };
      const forgetOwn = () => {
        for (const run of runsOf(laid))
          if (isOwnRun(text, one, run, own.get(key) ?? [])) laid.fill(-1, run.of, run.of + run.length);
      };
      const isNear = () => near().some((side) => side !== null);
      forgetOwn();
      const count = laid.length - laid.filter((from) => from === -1).length;
      // What one stretch more on either side would not make a place of it is not looked through for more.
      if (count === 0) return [];
      const parts = partedAt(text, one, laid, { lefts, rights, stops }, lines, taken);
      if (parts !== null)
        return parts.laid.flatMap((part, at) =>
          spansOf(part, at === 0 ? { ...most, behind: parts.most } : { ...most, ahead: parts.most }),
        );
      const more = () => {
        complete(text, one, laid, lines, ...near(), { taken });
        // A page's head may stand between it and the letter's own words, and something else within it.
        if (laid[0] === -1 || laid.at(-1) === -1) complete(text, one, laid, lines, null, null, { taken, most: near() });
        forgetOwn();
      };
      if (!isNear() && !isCopy(laid) && isLittle(count + 2 * STRETCH, one.length)) {
        const span = () => {
          more();
          const found = { runs: stretchesFound(laid), isBeside: false, isCopy: isCopy(laid) };
          return spanOf({ key, length: one.length, ...piecesOf(text, laid, null, null, lines, most), ...found });
        };
        loose.push({ key, part: piecesOf(text, laid, null, null, lines).part, stands: standsOf(laid), span });
        return [];
      }
      rejoin(text, one, laid, { lefts, rights }, lines, { taken });
      more();
      take(laid);
      const isBeside = isNear();
      const [left, right] = near();
      const found = { runs: stretchesFound(laid), isBeside, isCopy: isCopy(laid) };
      const span = spanOf({ key, length: one.length, ...piecesOf(text, laid, left, right, lines, most), ...found });
      return span === null ? [] : [span];
    };
    return places.flatMap((laid) => spansOf(laid));
  });
  return { spans, loose };
}
const standsOf = (laid: Laid): Stretch => {
  const found = laid.filter((from) => from !== -1);
  return { from: found[0] ?? 0, to: (found.at(-1) ?? -1) + 1 };
};
/** What was taken for one place parted in two, where some of the passage isn't found and there stand in its stead the
 *  letter's own words beside it, or lines much longer than what is missing: those are nobody's passage, and what follows
 *  them is another place. */
function partedAt(
  text: string,
  sought: Sought,
  laid: Laid,
  sides: Sides,
  lines: Lines,
  taken: ReadonlySet<number>,
): Parted | null {
  const isOther = (from: number, to: number, missing: number): boolean => {
    if (sides.stops.some((stop) => stop >= from && stop < to) || lines.isSaid(from, to)) return true;
    if (to - from <= 2 * missing + HIDDEN) return false;
    let one = from;
    while (one < to && !lines.isLine.has(one)) one += 1;
    return one < to;
  };
  const partsAt = (): number | undefined => {
    const runs = runsOf(laid);
    return runs.find((run, one) => {
      const last = runs[one - 1];
      const missing = last === undefined ? 0 : run.of - last.of - last.length;
      return last !== undefined && missing > 0 && isOther(last.from + last.length, run.from, missing);
    })?.of;
  };
  if (partsAt() === undefined) return null;
  complete(text, sought, laid, lines, null, null, { isWithin: true, taken });
  const parts = partsAt();
  if (parts === undefined) return null;
  const missing = parts - 1 - laid.findLastIndex((from, one) => from !== -1 && one < parts);
  return {
    most: missing <= HIDDEN ? missing : laid.length,
    laid: [laid.map((from, one) => (one < parts ? from : -1)), laid.map((from, one) => (one < parts ? -1 : from))],
  };
}
/** The two places, and the most that the one may still have past what is found of it, or the other before that. */
type Parted = { readonly most: number; readonly laid: readonly [Laid, Laid] };
/** The last character of the letter's own words before a place, and the first after it, in order; and those of the two
 *  that have words enough beside the place to be no other's by chance. */
type Sides = {
  readonly lefts: readonly number[];
  readonly rights: readonly number[];
  readonly stops: readonly number[];
};

/** How many letters in each a machine misread, by the letter's own words: one in every word that isn't there. */
function misreadIn(words: string, own: readonly string[]): number {
  const split = (some: string) => some.split(/[^\p{L}\p{M}\p{N}]+/u);
  const there = new Set([...split(words), ...split(words.replace(/[-\u00ad]\s*\n\s*/gu, ""))]);
  const said = own.flatMap((one) => split(spelled(one))).filter((one) => one.length >= 4);
  const letters = said.reduce((count, one) => count + one.length, 0);
  return letters === 0 ? 1 : said.filter((one) => !there.has(one)).length / letters;
}
/** How likely it is that so many stretches of a passage stand misread in a text without any being found: that each has a
 *  letter otherwise, or two where one alone is looked for (`isSought`). */
function missedOf(length: number, misread: number, stretches: number, isSought: boolean): number {
  const size = Math.min(length, STRETCH);
  const [none, one] = [(1 - misread) ** size, size * misread * (1 - misread) ** (size - 1)];
  return Math.max(0, 1 - none - (isSought ? one : 0)) ** stretches;
}
/** What is likelier than this may be. */
const LIKELY = 0.01;
/** How many characters of a passage are enough to tell it with nothing of the letter beside it. */
const ALONE = 16;
/** Whether so few letters may stand in a letter for another reason than that they are of a document. */
// canon:1kgn89 — A passage of under 16 letters goes from a sent letter only where Civicsmith filled it in, and the member is told that it may stand elsewhere
export const isFew = (letters: number): boolean => letters < ALONE;
/** The longest text looked through, in letters, digits and marks: some two thousand pages. */
const LONGEST = 4_000_000;
/** Every place of blanks in a text, in order, and what isn't there; `null` for a text too long to be looked through.
 *  `own` is what the letters say themselves, between their blanks: the same words there are nobody's passage. Of a text
 *  that a machine read (`isRead`), `unsure` has those too of which some may stand elsewhere otherwise than they were.
 *  `machine` is where in the words those stand that a machine read: there a few words of a passage may be all that was
 *  read of it, and go, with as much beside them as two stretches. */
export function located(...given: Parameters<typeof locatedBy>): Located | null {
  try {
    return locatedBy(...given);
  } catch (error) {
    if (error instanceof TooMuch) return null;
    throw error;
  }
}
function locatedBy(
  text: Bared,
  blanks: readonly Blank[],
  own: readonly string[],
  days: readonly string[],
  isRead = false,
  machine: readonly Stretch[] = isRead ? [{ from: 0, to: text.words.length }] : [],
): Located | null {
  const { bare, words } = text;
  if (bare.length > LONGEST) return null;
  const work = new Work();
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
        const one = soughtOf(place, work);
        return one === null ? [] : [[keyOf(place), one] as const];
      }),
    ),
  );
  const sides = new Map<string, { lefts: number[]; rights: number[]; stops: number[] }>();
  for (const { places, near } of each) {
    const add = (place: Place | undefined, side: "lefts" | "rights", found: readonly number[]) => {
      if (place === undefined) return;
      const mine = sides.get(keyOf(place)) ?? { lefts: [], rights: [], stops: [] };
      const stops = near[side === "lefts" ? "left" : "right"].length < BESIDE.enough ? [] : found;
      sides.set(keyOf(place), {
        ...mine,
        [side]: [...mine[side], ...found].sort((one, other) => one - other),
        stops: [...mine.stops, ...stops],
      });
    };
    add(
      places[0],
      "lefts",
      placesHere(near.left).map((from) => from + near.left.length - 1),
    );
    add(places.at(-1), "rights", placesHere(near.right));
  }
  const goes = new Set(each.flatMap(({ places }) => places.filter((place) => place.is === "goes").map(keyOf)));
  const also = new Set([...sought].flatMap(([key, one]) => (goes.has(key) ? [one] : [])));
  const saying = [...new Set(own)]
    .map(bareWords)
    .map((said) => ({ said, hits: stretchesIn(said, [...sought.values()], also) }));
  const ownOf = new Map(
    [...sought].map(
      ([key, one]) => [key, saying.flatMap(({ said, hits }) => ownRuns(one, said, hits.get(one) ?? []))] as const,
    ),
  );
  // What a passage shares with them may go on beside what is known to be shared.
  const apart = saying.flatMap(({ said, hits }) => {
    const shared = new Uint8Array(said.length);
    for (const [{ size }, mine] of hits)
      for (const { from } of mine) shared.fill(1, Math.max(0, from - STRETCH), from + size + STRETCH);
    return Array.from({ length: said.length }, (_, at) => said.charAt(at))
      .map((letter, at) => (shared[at] === 1 ? "\n" : letter))
      .join("")
      .split(/\n+/);
  });
  const lines = linesOf(
    text,
    saying.map(({ said }) => said),
    apart,
  );
  const broken = new Map(
    [...sought].flatMap(([key, one]) => (goes.has(key) ? [[key, brokenIn(bare, one, lines)] as const] : [])),
  );
  const first = spansIn(bare, sought, sides, ownOf, broken, lines, also);
  const [spans, loose] = [[...first.spans], [...first.loose]];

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
  const lookBeside = (blank: Each, isWhole: boolean) => {
    for (const [one, place] of blank.places.entries()) {
      const [key, mine] = [keyOf(place), soughtOf(place, work)];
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
        if (mine !== null) {
          const at = place.length >= 12 ? lines : { ...lines, starts: [] };
          rejoin(bare, mine, laid, { lefts: [], rights: after }, at, { before: left });
          if (laid.includes(-1) && (isBoth || place.length >= 12)) complete(bare, mine, laid, lines, left, right);
          // A page's head may stand between it and the letter's own words, and something else within it.
          if (right !== null && place.length < HIDDEN)
            for (const line of lines.after(from))
              if (laid[0] === -1 && right - line >= place.length) complete(bare, mine, laid, lines, line - 1, right);
        }
        if (isWhole && laid.includes(-1)) continue;
        const changed = isBoth && !blank.others && isLong("left") && isLong("right") ? [{ from, to }] : [];
        const laidOut = piecesOf(bare, laid, left, right, lines);
        const there = { runs: stretchesFound(laid), isBeside: true, isCopy: isCopy(laid) };
        const all = { pieces: changed, part: { from: 0, to: place.length }, isWhole: true };
        const span = spanOf({ key, length: place.length, ...(laidOut.pieces.length > 0 ? laidOut : all), ...there });
        if (span !== null) spans.push(span);
      }
      for (const to of after) {
        if (mine === null || place.length < 12 || isTold(to, to) || !isLong("right")) continue;
        const laid = Array<number>(place.length).fill(-1);
        rejoin(bare, mine, laid, { lefts: before.map((one) => one - 1), rights: [] }, lines, { after: to });
        const most = [(before.findLast((one) => one <= to) ?? 0) - 1, to] as const;
        if (laid.includes(-1)) complete(bare, mine, laid, lines, null, to, { most });
        if (isWhole && laid.includes(-1)) continue;
        const there = { runs: stretchesFound(laid), isBeside: true, isCopy: isCopy(laid) };
        const span = spanOf({ key, length: place.length, ...piecesOf(bare, laid, null, to, lines), ...there });
        if (span !== null) spans.push(span);
      }
    }
  };
  // What is there as it was comes first: else a place that only looks like its own would have it with all before it.
  for (const blank of each) lookBeside(blank, true);
  for (const [key, places] of broken) {
    const held = new Uint8Array(places.length === 0 ? 0 : bare.length);
    const hold = ({ pieces }: Span) => {
      for (const { from, to } of pieces) held.fill(1, from, to);
    };
    const isThere = ({ pieces }: Span): boolean => pieces.some(({ from, to }) => held.subarray(from, to).includes(1));
    if (places.length > 0) for (const span of spans) if (span.key === key) hold(span);
    for (const laid of places) {
      const found = { runs: stretchesFound(laid), isBeside: false, isCopy: isCopy(laid) };
      const span = spanOf({ key, length: laid.length, ...piecesOf(bare, laid, null, null, lines), ...found });
      if (span === null || isThere(span)) continue;
      spans.push(span);
      hold(span);
    }
  }
  for (const blank of each) lookBeside(blank, false);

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
  /** Where the letters say a passage whole themselves. */
  const likeOwn = ({ key, length, ...where }: Span): number =>
    Math.max(
      0,
      ...(ownOf.get(key) ?? [])
        .filter((one) => one.length === length)
        .map((one) => sum(likeness(bare, where, beside(one.left, one.right)))),
    );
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

  const isHalf = (span: Span): boolean => 2 * countOf(span) >= span.length;
  const mine = each.flatMap(({ places, others }) => (others ? [] : places.filter((place) => place.length > 0)));
  /** The lines that some of a passage stands in, but for their numbers. */
  const linesAt = ({ key, stands }: Pick<Loose, "key" | "stands">): readonly [says: string, from: number] => {
    let { from, to } = stands;
    while (from > 0 && !lines.isLine.has(from)) from -= 1;
    while (to < bare.length && !lines.isLine.has(to)) to += 1;
    return [`${key} ${bare.slice(from, to).replace(/\p{N}/gu, "")}`, from];
  };
  const standing = ({ key, runs, from, to }: Span): Pick<Loose, "key" | "stands"> => ({
    ...{ key, stands: { from: runs[0]?.from ?? from, to: runs.at(-1)?.to ?? to } },
  });
  const alike = new Map<string, Set<number>>();
  for (const [says, from] of [...loose, ...spans.map(standing)].map(linesAt))
    alike.set(says, (alike.get(says) ?? new Set()).add(from));
  /** Lines that the text has oftener than the letters have the passage are its pages' own, as a foot is, and no rest of
   *  it: they say nothing of what was removed. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  const isOfPages = (one: Pick<Loose, "key" | "stands">): boolean =>
    (alike.get(linesAt(one)[0])?.size ?? 0) > mine.filter((place) => keyOf(place) === one.key).length;
  const halves = countsOf(spans.filter(isHalf));
  const likes = spans.map((span) => ({
    span,
    like: Math.max(0, ...waysOf((place) => keyOf(place) === span.key, span).map((one) => sum(one.like))),
  }));
  const likely = new Set(likes.flatMap(({ span, like }) => (like > 0 ? [span.key] : [])));
  /** Those of a few words that stay where they stand once more. */
  const few = new Set<string>();
  const told = likes
    .filter(({ span, like }) => {
      if (likeOwn(span) > like) return false;
      // In a short letter most of it is near the passage's place, where that is found better.
      const isBetter = (halves.get(span.key) ?? 0) > (isHalf(span) ? 1 : 0);
      const isKnownThere = like > 0 || (span.isBeside && !isBetter);
      const isSome =
        isLittle(countOf(span), span.length, isBetter ? 1 / 2 : 1 / 3) || (!isHalf(span) && isOfPages(standing(span)));
      if (!isKnownThere && !span.isCopy && isSome) {
        loose.push({ ...standing(span), part: span.part, span: () => span });
        return false;
      }
      if (like > 0 || span.length >= ALONE) return true;
      // A few words alone may stand anywhere, and aren't the passage where that is found in its place.
      const isKnown = blanks.some(
        (one) => one.others !== true && one.places.some((place) => keyOf(place) === span.key),
      );
      if (!isKnown || !isWords(span)) return false;
      if (likely.has(span.key)) few.add(span.key);
      return !likely.has(span.key);
    })
    .sort(
      (one, other) =>
        Number(isHalf(other.span)) - Number(isHalf(one.span)) ||
        other.like - one.like ||
        countOf(other.span) - countOf(one.span) ||
        other.span.length - one.span.length ||
        one.span.from - other.span.from,
    );
  const placed: Span[] = [];
  const isTaken = (where: Stretch) => placed.some(({ pieces }) => pieces.some((piece) => isOver(piece, where)));
  /** Of one that another stands in, what was found beside that one is still its own. */
  const untaken = (span: Span): Span | null => {
    if (!span.pieces.some(isTaken)) return span;
    const left = placed
      .flatMap(({ pieces }) => pieces)
      .reduce<readonly Stretch[]>(
        (runs, piece) =>
          runs.flatMap((run) =>
            isOver(run, piece)
              ? [
                  { from: run.from, to: piece.from },
                  { from: piece.to, to: run.to },
                ].filter(({ from, to }) => from < to)
              : [run],
          ),
        span.runs,
      );
    return spanOf({ ...span, pieces: left, runs: left });
  };
  for (const { span } of told) {
    work.spend(10 * placed.length);
    const rest = untaken(span);
    if (rest !== null && (rest === span || !isLittle(countOf(rest), rest.length, 1 / 2))) placed.push(rest);
  }

  const found: Found[] = [];
  const give = (way: Way | undefined, pieces: readonly Stretch[]): void => {
    if (way === undefined) return;
    const [ownBefore, ownAfter] = [
      way.like[0] > 0 ? way.blank.marks[0] : "",
      way.like[1] > 0 ? way.blank.marks[1] : "",
    ];
    const { places } = way.blank;
    // Where a break may stand at one of several letters, since it begins or goes on with the same, it is between words.
    const whole = pieces.map((one) => ({ ...one }));
    for (const [one, piece] of whole.entries()) {
      const next = whole[one + 1];
      if (next === undefined) continue;
      const isFit = (by: number) =>
        piece.to + by > piece.from &&
        next.from + by < next.to &&
        piece.to + by <= next.from + by &&
        [...Array(Math.abs(by)).keys()].every((past) =>
          by > 0
            ? bare[piece.to + past] === bare[next.from + past]
            : bare[piece.to - 1 - past] === bare[next.from - 1 - past],
        );
      const isBetween = (by: number) =>
        [piece.to + by, next.from + by].every((where) => /\s/u.test(words.slice(endOf(text, where), text.at[where])));
      const by = [0, -1, 1, -2, 2, -3, 3].find((some) => isFit(some) && isBetween(some)) ?? 0;
      piece.to += by;
      next.from += by;
    }
    // What breaks into a passage and is no line of its own was written into it by hand, and goes with it.
    const parted: Stretch[] = [];
    for (const one of whole) {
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
  const giveSpan = (span: Span) => give(best(waysOf((place) => keyOf(place) === span.key, span)), span.pieces);
  const going = new Set(mine.filter((place) => place.is === "goes").map(keyOf));
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  const isLeftOver = ({ key, part }: Loose): boolean =>
    going.has(key) && !placed.some((one) => one.key === key && one.part.from <= part.from && one.part.to >= part.to);
  /** Of two that follow one another as in the passage, with little of it missing between, neither is a name alone. */
  const parts = new Set<Loose>();
  const inOrder = loose.toSorted((one, other) => one.stands.from - other.stands.from);
  const before = new Map<string, Loose>();
  for (const one of inOrder) {
    const last = before.get(one.key);
    before.set(one.key, one);
    const missing = last === undefined ? -1 : one.part.from - last.part.to;
    if (last !== undefined && going.has(one.key) && missing >= 0 && missing <= HIDDEN) parts.add(last).add(one);
  }
  const leftOver = loose.filter((one) => (isLeftOver(one) || parts.has(one)) && !isOfPages(one));
  // The rest of it there may be what the machine missed, as at the foot of a page.
  const isMachines = ({ stands }: Loose): boolean =>
    machine.some(({ from, to }) => from <= (text.at[stands.from] ?? 0) && (text.at[stands.to - 1] ?? 0) < to);
  const names = loose.filter((one) => going.has(one.key) && !leftOver.includes(one) && !isOfPages(one));
  const cut = [...leftOver, ...names.filter(isMachines)];
  for (const span of placed.toSorted((one, other) => one.from - other.from)) giveSpan(span);
  const noted = notes.map((note) => {
    const ways = waysOf((place) => place.is !== "stays", note);
    return { note, ways, beside: ways.filter((one) => sum(one.like) > 0) };
  });
  // Those in their places first. Of the rest, brackets that are of no passage are the letter's.
  const atNotes = new Set<string>();
  for (const { note, ways, beside } of noted.sort((one, other) => other.beside.length - one.beside.length)) {
    const way = best(beside.length > 0 ? beside : ways.filter(({ place }) => place.is === "gone" && !used.has(place)));
    if (way === undefined) continue;
    atNotes.add(keyOf(way.place));
    found.push({ place: way.place, ...note, isRest: false, isNote: true });
  }
  const keys = new Set([...used.keys()].map(keyOf));
  const missing = mine.filter((place) => !used.has(place) && !keys.has(keyOf(place)));
  const whole = new Set(placed.filter((one) => one.isWhole).map((one) => one.key));
  const misread = isRead ? misreadIn(words, own) : 0;
  const unsaid = isRead ? lines.unsaid([...placed.flatMap(({ pieces }) => pieces), ...notes]) : 0;
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  const isMisread = (key: string, length: number): boolean => {
    if (!isRead || length < ALONE) return false;
    const isSought = stepsFor(length, bare.length) * also.size <= STEPS;
    const whole = Math.max(1, Math.floor(length / STRETCH));
    return (
      placed.some((one) => one.key === key && (one.part.from > CHANCE || one.part.to < length - CHANCE)) ||
      leftOver.some((one) => one.key === key) ||
      (missedOf(length, misread, 1, true) > LIKELY && loose.some((one) => one.key === key && !isOfPages(one))) ||
      (missedOf(length, misread, isSought ? Math.min(whole, ANYWHERE) : whole, isSought) > LIKELY &&
        unsaid >= 0.8 * length)
    );
  };
  const unsure = mine.filter(
    (place) =>
      place.is === "goes" &&
      (missing.includes(place) ||
        (!whole.has(keyOf(place)) && !atNotes.has(keyOf(place))) ||
        isMisread(keyOf(place), place.length)),
  );
  // They are no place of the passage, which is as little known as without them.
  for (const one of cut) {
    const span = one.span();
    const rest = span === null ? null : untaken(span);
    if (rest === null) continue;
    placed.push(rest);
    giveSpan(rest);
  }
  found.sort((one, other) => one.start - other.start || one.end - other.end);
  let till = 0;
  const ordered = found.map((one) => {
    const start = Math.max(one.start, till);
    till = Math.max(start, one.end);
    return { ...one, start, end: till };
  });
  const isSomeLeft = names.some((one) => !isMachines(one)) || [...few].some((key) => going.has(key));
  return { found: ordered, missing, unsure, isSomeLeft };
}
/** What is left of words: some of the letter's own, some that a machine read, and the place of a passage. */
export type Left = string | { readonly of: Id<string>; readonly again?: true } | { readonly machineRead: string };
/** The place of a passage that goes or is gone, as it is named. */
export const placeOf = ({ of, again }: Gone): Left => (again === true ? { of, again } : { of });
/** Words with the passages that go or are gone taken out, each named by the document it was of in its place; `machine` is
 *  where in the words those stand that a machine read, in order, which are told apart. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function cutOut({ words }: Bared, found: readonly Found[], machine: readonly Stretch[] = []): readonly Left[] {
  const said = (from: number, to: number): readonly Left[] => {
    const parts: Left[] = [];
    let till = from;
    for (const one of machine.filter((other) => other.from < to && other.to > from)) {
      const [begins, ends] = [Math.max(from, one.from), Math.min(to, one.to)];
      const read = words.slice(begins, ends);
      parts.push(words.slice(till, begins), read.trim() === "" ? read : { machineRead: read });
      till = ends;
    }
    return [...parts, words.slice(till, to)];
  };
  const parts: Left[] = [];
  let from = 0;
  for (const { place, start, end, isRest, isNote } of found) {
    if (place.is === "stays") continue;
    parts.push(...said(from, start));
    if (!isRest) parts.push(isNote === true ? { of: place.of } : placeOf(place));
    from = end;
  }
  return [...parts, ...said(from, words.length)].filter((part) => part !== "");
}
