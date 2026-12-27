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
/** What was found, in order; the passages, those not `others`, that have no place in the text; and those that are to go
 *  of which it can't be told how far they reach there, those without a place among them. */
export type Located = {
  readonly found: readonly Found[];
  readonly missing: readonly Place[];
  readonly unsure: readonly Place[];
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

type Sought = {
  readonly length: number;
  readonly secret: string;
  readonly base: number;
  readonly size: number;
  readonly starts: readonly number[];
  /** The sum and the digest of each stretch. */
  readonly marks: readonly string[];
};
const soughtOf = ({ length, digest, secret }: Place): Sought | null =>
  secret === null || length === 0
    ? null
    : {
        ...{ length, secret, base: baseOf(secret), size: Math.min(length, STRETCH), starts: stretchesOf(length) },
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
  type Known = { readonly laid: Laid; readonly first: number; last: number; from: number };
  const places: Known[] = [];
  /** Whether a later place goes on after this one: a long break parts the two, and what follows is of that. */
  const isPassed = (place: Known, stretch: number): boolean =>
    places.some((one) => one.first > place.last && one.first < stretch && one.from > place.from);
  for (const [from, stretches] of hits) {
    const ways = places.flatMap((place) =>
      stretches.flatMap((stretch) => {
        const most = (starts[stretch] ?? 0) - (starts[place.last] ?? 0);
        const apart = from - place.from - most;
        // Of what isn't as it was between the two there may be less than there was.
        const isNext =
          stretch > place.last && apart >= Math.min(0, size - most) && apart <= BREAK * (stretch - place.last);
        return isNext && !isPassed(place, stretch) ? [{ place, stretch, apart }] : [];
      }),
    );
    const [way] = ways.sort((one, other) => Math.abs(one.apart) - Math.abs(other.apart));
    const place = way?.place ?? { laid: Array<number>(length).fill(-1), first: stretches[0] ?? 0, last: 0, from };
    if (way === undefined) places.push(place);
    place.last = way?.stretch ?? stretches[0] ?? 0;
    place.from = from;
    for (let one = 0; one < size; one += 1) place.laid[(starts[place.last] ?? 0) + one] = from + one;
  }
  return places.map(({ laid }) => laid);
}
/** The sums of all that a stretch of a text can be parted into, each told at once from those of its beginnings. */
function sumsIn(text: string, lo: number, hi: number, base: number) {
  const [sums, powers] = [[0], [1]];
  for (let one = lo; one < hi; one += 1) {
    sums.push(((sums.at(-1) ?? 0) * base + text.charCodeAt(one)) % PRIME);
    powers.push(((powers.at(-1) ?? 0) * base) % PRIME);
  }
  /** `sum` followed by the characters `[from, to)`. */
  return (sum: number, from: number, to: number): number => {
    const power = powers[to - from] ?? 0;
    const mine = ((sums[to - lo] ?? 0) + PRIME - (((sums[from - lo] ?? 0) * power) % PRIME)) % PRIME;
    return (((sum * power) % PRIME) + mine) % PRIME;
  };
}
/** Finds, beside what is found of a passage or between the letter's own words, each stretch of it that something broken
 *  into it keeps apart, wherever within the stretch that stands; `isWithin`, only between what is found. */
function complete(
  text: string,
  sought: Sought,
  laid: Laid,
  lines: Lines,
  left: number | null,
  right: number | null,
  isWithin = false,
): void {
  const { length, size, starts, marks, secret, base } = sought;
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
      before ?? laid.findLast((there, one) => one < from && there !== -1) ?? left ?? Number.NEGATIVE_INFINITY,
      after ?? laid.find((there, one) => one >= to && there !== -1) ?? right ?? Number.POSITIVE_INFINITY,
    ];
    const most = isBoth ? after - before - 1 - count : Math.min(BREAK, ceiling - floor - 1 - count);
    const least = isBoth ? most : 0;
    if (most < 0) return false;
    /** Whether what a break parts from the one side known is the passage's: a few letters stand in many places, and are
     *  its own only as the words that it begins or ends with. */
    const isOwn = (past: number, isEnd: boolean, outer: number): boolean =>
      past >= FEW || (past > 0 && isEnd && lines.isWord(outer));
    const known = (start: number, end: number): string =>
      Array.from({ length: end - start }, (_, one) => text[laid[start + one] ?? -1] ?? "").join("");
    const [ahead, behind] = [known(begins, from), known(to, begins + size)];
    const [sum, sought] = [sumOf(ahead, base), Number.parseInt((marks[stretch] ?? "").slice(0, SUM), 16)];
    const lo = Math.max(0, before !== null ? before + 1 : (after ?? 0) - count - most);
    const hi = Math.min(text.length, before !== null ? before + 1 + count + most : (after ?? 0));
    const then = sumsIn(text, lo, hi, base);
    const last = sumsIn(behind, 0, behind.length, base);
    for (let apart = least; apart <= most; apart += 1) {
      const first = before !== null ? before + 1 : (after ?? 0) - count - apart;
      if (first < 0 || first + count + apart > text.length) return false;
      for (let parted = 0; parted <= (apart === 0 ? 0 : count); parted += 1) {
        const [middle, end] = [first + parted, first + count + apart];
        if (apart > 0 && before === null && !isOwn(parted, from === 0, first)) continue;
        if (apart > 0 && after === null && !isOwn(count - parted, to === length, end)) continue;
        const start = middle + apart;
        if (last(then(then(sum, first, middle), start, end), 0, behind.length) !== sought) continue;
        const bare = `${ahead}${text.slice(first, middle)}${text.slice(start, end)}${behind}`;
        if (digested(bare, secret) !== (marks[stretch] ?? "").slice(SUM)) continue;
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
  { size, starts, marks, secret, base }: Sought,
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
type Lines = { readonly starts: readonly number[]; readonly isLine: ReadonlySet<number>; isWord(one: number): boolean };
function linesOf({ words, bare, at }: Bared): Lines {
  const isApart = (one: number, by: RegExp): boolean =>
    one <= 0 ||
    one >= bare.length ||
    // Most stand right after one another, which is told at once.
    ((at[one] ?? 0) - (at[one - 1] ?? 0) > 1 && by.test(words.slice(at[one - 1], at[one])));
  const starts = at.flatMap((_, one) => (isApart(one, /\n/) ? [one] : []));
  return { starts, isLine: new Set(starts), isWord: (one) => isApart(one, /[^\p{L}\p{M}\p{N}]/u) };
}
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
 *  does, and goes on where a later one begins. One shorter than a stretch isn't told so from others' words far apart. */
function brokenIn(text: string, sought: Sought, { starts, isWord }: Lines): readonly Laid[] {
  const { length, size, marks, base } = sought;
  if (length < ALONE || length >= HIDDEN) return [];
  const mark = Number.parseInt((marks[0] ?? "").slice(0, SUM), 16);
  const most = length < STRETCH ? BREAK : text.length;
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
    for (const stop of starts) {
      if (stop < parted || (parted < FEW && !isWord(stop - parted))) continue;
      const head = (sumOf(text.slice(stop - parted, stop), base) * power) % PRIME;
      for (const line of lines.get((mark + PRIME - head) % PRIME) ?? []) {
        if (line <= stop) continue;
        if (line - stop > most) break;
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
const ownRuns = (sought: Sought, said: string, hits: Parameters<typeof laidOf>[1]): readonly OwnRun[] =>
  laidOf(sought, hits).flatMap((laid) =>
    runsOf(laid).map((run) => ({
      ...run,
      left: said.slice(Math.max(0, run.from - PAST), run.from),
      right: said.slice(run.from + run.length, run.from + run.length + PAST),
    })),
  );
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
      text.slice(Math.max(0, from - one.left.length), from) === one.left &&
      text.slice(to, to + one.right.length) === one.right
    );
  });
/** A place of a passage as the stretches of the text that are its own. What of it isn't as it was, since somebody changed
 *  it by hand, is what stands between what is; at its beginning or end, up to the letter's own words, or as much as it
 *  was, but no more than a little where neither those nor half of it are there. */
function piecesOf(
  text: string,
  laid: Laid,
  left: number | null,
  right: number | null,
): Pick<Span, "pieces" | "part" | "isWhole"> {
  const found = laid.flatMap((from, one) => (from === -1 ? [] : [[one, from] as const]));
  const [first, last] = [found[0], found.at(-1)];
  if (first === undefined || last === undefined) return { pieces: [], part: { from: 0, to: 0 }, isWhole: false };
  const [ahead, behind] = [first[0], laid.length - 1 - last[0]];
  const [isLeft, isRight] = [
    left !== null && first[1] - left - 1 <= ahead + BREAK,
    right !== null && right - last[1] - 1 <= behind + BREAK,
  ];
  const most = isLeft || isRight || 2 * found.length >= laid.length ? laid.length : 2 * STRETCH;
  const begins = isLeft ? (left ?? 0) + 1 : Math.max(0, first[1] - Math.min(ahead, most));
  const ends = isRight ? (right ?? 0) : Math.min(text.length, last[1] + 1 + Math.min(behind, most));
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
};
function spanOf(of: Omit<Span, "from" | "to">): Span | null {
  const [first, last] = [of.pieces[0], of.pieces.at(-1)];
  if (first === undefined || last === undefined) return null;
  return { ...of, from: first.from, to: last.to };
}
const stretchesFound = (laid: Laid): readonly Stretch[] =>
  runsOf(laid).map(({ from, length }) => ({ from, to: from + length }));
const countOf = ({ runs }: Pick<Span, "runs">): number => runs.reduce((count, { from, to }) => count + to - from, 0);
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
): { readonly spans: readonly Span[]; readonly loose: readonly Loose[] } {
  const hits = stretchesIn(text, [...sought.values()]);
  const loose: Loose[] = [];
  const spans = [...sought].flatMap(([key, one]) => {
    const { lefts = [], rights = [], stops = [] } = sides.get(key) ?? {};
    const places = joinedOf(text, one, laidOf(one, hits.get(one) ?? []), stops);
    const taken = new Set<number>();
    const take = (laid: Laid) => {
      for (const from of laid) if (from !== -1) taken.add(from);
    };
    for (const laid of [...places, ...(broken.get(key) ?? [])]) take(laid);
    const spansOf = (laid: Laid): readonly Span[] => {
      /** The letter's own words beside it. Farther away, they are those of another place. */
      const near = (): readonly [left: number | null, right: number | null] => {
        const [first, last] = [runsOf(laid)[0], runsOf(laid).at(-1)];
        if (first === undefined || last === undefined) return [null, null];
        const [ahead, behind, till] = [first.of, one.length - last.of - last.length, last.from + last.length];
        const left = lefts.findLast((side) => side < first.from) ?? Number.NEGATIVE_INFINITY;
        const right = rights.find((side) => side >= till) ?? Number.POSITIVE_INFINITY;
        const isNext = (from: number, to: number) => !stops.some((stop) => stop > from && stop < to);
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
      const parts = partedAt(text, one, laid, { lefts, rights, stops }, lines);
      if (parts !== null) return parts.flatMap(spansOf);
      const more = () => {
        complete(text, one, laid, lines, ...near());
        forgetOwn();
      };
      if (!isNear() && isLittle(count + 2 * STRETCH, one.length)) {
        const span = () => {
          more();
          const found = { runs: stretchesFound(laid), isBeside: false };
          return spanOf({ key, length: one.length, ...piecesOf(text, laid, null, null), ...found });
        };
        loose.push({ key, part: piecesOf(text, laid, null, null).part, stands: standsOf(laid), span });
        return [];
      }
      rejoin(text, one, laid, { lefts, rights }, lines, { taken });
      more();
      take(laid);
      const isBeside = isNear();
      const [left, right] = near();
      const found = { runs: stretchesFound(laid), isBeside };
      const span = spanOf({ key, length: one.length, ...piecesOf(text, laid, left, right), ...found });
      return span === null ? [] : [span];
    };
    return places.flatMap(spansOf);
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
function partedAt(text: string, sought: Sought, laid: Laid, sides: Sides, lines: Lines): readonly [Laid, Laid] | null {
  const isOther = (from: number, to: number, missing: number): boolean => {
    if (sides.stops.some((stop) => stop >= from && stop < to)) return true;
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
  complete(text, sought, laid, lines, null, null, true);
  const parts = partsAt();
  if (parts === undefined) return null;
  return [laid.map((from, one) => (one < parts ? from : -1)), laid.map((from, one) => (one < parts ? -1 : from))];
}
/** The last character of the letter's own words before a place, and the first after it, in order; and those of the two
 *  that have words enough beside the place to be no other's by chance. */
type Sides = {
  readonly lefts: readonly number[];
  readonly rights: readonly number[];
  readonly stops: readonly number[];
};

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
  const saying = [...new Set(own)]
    .map(bareWords)
    .map((said) => ({ said, hits: stretchesIn(said, [...sought.values()]) }));
  const ownOf = new Map(
    [...sought].map(
      ([key, one]) => [key, saying.flatMap(({ said, hits }) => ownRuns(one, said, hits.get(one) ?? []))] as const,
    ),
  );
  const lines = linesOf(text);
  const goes = new Set(each.flatMap(({ places }) => places.filter((place) => place.is === "goes").map(keyOf)));
  const broken = new Map(
    [...sought].flatMap(([key, one]) => (goes.has(key) ? [[key, brokenIn(bare, one, lines)] as const] : [])),
  );
  const first = spansIn(bare, sought, sides, ownOf, broken, lines);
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
        if (mine !== null) {
          const at = place.length >= 12 ? lines : { ...lines, starts: [] };
          rejoin(bare, mine, laid, { lefts: [], rights: after }, at, { before: left });
          if (laid.includes(-1) && (isBoth || place.length >= 12)) complete(bare, mine, laid, lines, left, right);
        }
        if (isWhole && laid.includes(-1)) continue;
        const changed = isBoth && !blank.others && isLong("left") && isLong("right") ? [{ from, to }] : [];
        const laidOut = piecesOf(bare, laid, left, right);
        const there = { runs: stretchesFound(laid), isBeside: true };
        const all = { pieces: changed, part: { from: 0, to: place.length }, isWhole: true };
        const span = spanOf({ key, length: place.length, ...(laidOut.pieces.length > 0 ? laidOut : all), ...there });
        if (span !== null) spans.push(span);
      }
      for (const to of after) {
        if (mine === null || place.length < 12 || isTold(to, to) || !isLong("right")) continue;
        const laid = Array<number>(place.length).fill(-1);
        rejoin(bare, mine, laid, { lefts: before.map((one) => one - 1), rights: [] }, lines, { after: to });
        if (laid.includes(-1)) complete(bare, mine, laid, lines, null, to);
        if (isWhole && laid.includes(-1)) continue;
        const there = { runs: stretchesFound(laid), isBeside: true };
        const span = spanOf({ key, length: place.length, ...piecesOf(bare, laid, null, to), ...there });
        if (span !== null) spans.push(span);
      }
    }
  };
  // What is there as it was comes first: else a place that only looks like its own would have it with all before it.
  for (const blank of each) lookBeside(blank, true);
  for (const [key, places] of broken)
    for (const laid of places) {
      const found = { runs: stretchesFound(laid), isBeside: false };
      const span = spanOf({ key, length: laid.length, ...piecesOf(bare, laid, null, null), ...found });
      if (span !== null && !spans.some((other) => other.key === key && isOver(other, span))) spans.push(span);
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
  const told = spans
    .map((span) => ({
      span,
      like: Math.max(0, ...waysOf((place) => keyOf(place) === span.key, span).map((one) => sum(one.like))),
    }))
    .filter(({ span, like }, _, all) => {
      if (likeOwn(span) > like) return false;
      // In a short letter most of it is near the passage's place, where that is found better.
      const isBetter = all.some((one) => one.span !== span && one.span.key === span.key && isHalf(one.span));
      const isKnownThere = like > 0 || (span.isBeside && !isBetter);
      const isSome =
        isLittle(countOf(span), span.length, isBetter ? 1 / 2 : 1 / 3) || (!isHalf(span) && isOfPages(standing(span)));
      if (!isKnownThere && isSome) {
        loose.push({ ...standing(span), part: span.part, span: () => span });
        return false;
      }
      if (like > 0 || span.length >= ALONE) return true;
      // A few words alone may stand anywhere, and aren't the passage where that is found in its place.
      const isKnown = blanks.some(
        (one) => one.others !== true && one.places.some((place) => keyOf(place) === span.key),
      );
      return isKnown && isWords(span) && !all.some((one) => one.span.key === span.key && one.like > 0);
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
  const leftOver = loose.filter((one) => isLeftOver(one) && !isOfPages(one));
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
  const unsure = mine.filter(
    (place) =>
      place.is === "goes" && (missing.includes(place) || (!whole.has(keyOf(place)) && !atNotes.has(keyOf(place)))),
  );
  // They are no place of the passage, which is as little known as without them.
  for (const one of leftOver) {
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
  return { found: ordered, missing, unsure };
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
