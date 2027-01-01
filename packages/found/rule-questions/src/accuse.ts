// Where a member's own words say whether somebody followed a rule, or call somebody corrupt, a liar or the like: by the
// language's lists of such words, outside quotations, or in one whose words nobody else is shown to have written.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { type LanguageWord, type LanguageWordKind, languageWords } from "@civicsmith/found-jurisdictions";
import type { Accusing } from "../contract.ts";
import { standAmong } from "./phrases.ts";

/** The kinds of word looked for. The first is the one without which a language has no list. */
const KINDS = ["accusing_words", "followed_words", "blaming_words"] as const satisfies readonly LanguageWordKind[];

type Stretch = { readonly start: number; readonly end: number };
/** The marks a quotation begins with, and those it ends with. One that isn't closed in its line is no quotation, and a
 *  mark between two letters is an apostrophe. */
const PAIRS: readonly (readonly [string, RegExp])[] = [
  ['"', /["\n]/g],
  ["“", /[”\n]/g],
  ["„", /[“”\n]/g],
  ["«", /[»\n]/g],
  ["‘", /’(?![\p{L}\p{N}])|\n/gu],
];
const OPENS = /["“„«]|(?<![\p{L}\p{N}])‘/gu;

/** The quotations of a text, by the pairs of marks given, none begun within another. */
function quotations(text: string, pairs: typeof PAIRS): readonly Stretch[] {
  const out: Stretch[] = [];
  /** By each opening mark, the last end that was looked up. It is looked up again only once it is passed, so that marks
   *  that nothing closes are each read over once. */
  const ends = new Map<string, number>();
  let reached = 0;
  for (const { 0: mark, index: start } of text.matchAll(OPENS)) {
    const closes = pairs.find(([open]) => open === mark)?.[1];
    if (closes === undefined || start < reached) continue;
    let end = ends.get(mark) ?? -1;
    if (end <= start) {
      closes.lastIndex = start + 1;
      end = closes.exec(text)?.index ?? text.length;
      ends.set(mark, end);
    }
    if (end === text.length || text[end] === "\n") continue;
    out.push({ start, end: end + 1 });
    reached = end + 1;
  }
  return out;
}

/** Which of the stretches holds another whole, none of them lying over the next: the last that begins before it is
 *  asked. */
function holder(all: readonly Stretch[], { start, end }: Stretch): Stretch | null {
  let [low, high] = [0, all.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if ((all[middle] as Stretch).start <= start) low = middle + 1;
    else high = middle;
  }
  const last = all[low - 1];
  return last !== undefined && end <= last.end ? last : null;
}

const LETTER = /[\p{L}\p{N}]/u;
const SPACING = /\s{2,}/g;
/** Spacing, and every mark that a quotation begins or ends with. */
const SPACING_AND_MARKS = /[\s"“”„«»‘]+|’(?![\p{L}\p{N}])/gu;

/** What stands in single marks within a quotation. */
const WITHIN = /(?<![\p{L}\p{N}])‘([^‘’\n]+)’(?![\p{L}\p{N}])/gu;

/** Those of the stretches that lie partly in another, none of them lying over the next. */
function crossed(all: readonly Stretch[], { start, end }: Stretch): readonly Stretch[] {
  let [low, high] = [0, all.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if ((all[middle] as Stretch).end <= start) low = middle + 1;
    else high = middle;
  }
  let last = low;
  while (last < all.length && (all[last] as Stretch).start < end) last++;
  return all.slice(low, last);
}

/** A text with each stretch of spacing as one blank, since a word is looked for over any spacing and would read a long
 *  one again from each of its places, and without what else is `apart`; and the offset in the text of a place in it. */
function closedUp(text: string, apart: RegExp): { readonly text: string; readonly at: (place: number) => number } {
  /** The places right behind a stretch that was longer, and by how much all before it was. */
  const places: number[] = [];
  const lost: number[] = [];
  const closed = text.replace(apart, (out, index: number) => {
    const isBetween = LETTER.test(text.charAt(index - 1)) && LETTER.test(text.charAt(index + out.length));
    const left = /\s/.test(out) || isBetween ? " " : "";
    const before = lost.at(-1) ?? 0;
    places.push(index - before + left.length);
    lost.push(before + out.length - left.length);
    return left;
  });
  return {
    text: closed,
    at: (place) => {
      let [low, high] = [0, places.length];
      while (low < high) {
        const middle = (low + high) >> 1;
        if ((places[middle] as number) <= place) low = middle + 1;
        else high = middle;
      }
      return place + (lost[low - 1] ?? 0);
    },
  };
}

/** A word as it is looked for: with its own flags, but for how the search itself goes, and without regard to letter case
 *  where it gives none. */
const sought = ({ re, flags = "i" }: LanguageWord["pattern"]): RegExp =>
  new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${re})(?![\p{L}\p{N}])`, `gu${flags.replace(/[guy]/g, "")}`);

/** Every stretch of a text in which one of the words stands. */
function standing(text: string, words: readonly LanguageWord[], apart = SPACING): readonly Accusing[] {
  const closed = closedUp(text, apart);
  return words.flatMap(({ pattern }) =>
    [...closed.text.matchAll(sought(pattern))].map((m) => {
      const start = closed.at(m.index);
      const end = closed.at(m.index + m[0].length - 1) + 1;
      return { start, end, words: text.slice(start, end) };
    }),
  );
}
/** The same in the order of the text, without those that lie in a longer. */
function longest(all: readonly Accusing[]): readonly Accusing[] {
  let reached = -1;
  return [...all]
    .sort((a, b) => a.start - b.start || b.end - a.end)
    .filter(({ end }) => {
      const isInside = end <= reached;
      reached = Math.max(reached, end);
      return !isInside;
    });
}

/** The stretches of a text in which one of the words stands and no quotation holds it whole. */
export function outsideQuotes(text: string, words: readonly LanguageWord[]): readonly Accusing[] {
  const quoted = quotations(text, PAIRS);
  return longest(standing(text, words).filter((one) => holder(quoted, one) === null));
}

/** The words by which a text of a place's language is read; none where its language has no list. */
function wordsOf(place: Jurisdiction): readonly LanguageWord[] | null {
  const found = languageWords(place.view);
  if (!found.ok || found.words.words[KINDS[0]].length === 0) return null;
  const { words } = found.words;
  return KINDS.flatMap((kind) => words[kind]);
}

// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
export function accusingWords(text: string, place: Jurisdiction): readonly Accusing[] | null {
  const words = wordsOf(place);
  return words && outsideQuotes(text, words);
}

// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
export function accusingUnlessGiven(
  text: string,
  place: Jurisdiction,
  given: () => readonly string[],
): readonly Accusing[] | null {
  const words = wordsOf(place);
  if (words === null) return null;
  const all = standing(text, words);
  const outer = quotations(text, PAIRS);
  // The marks left out, what one cuts is found too, as in: the mayor "broke" the law. It is the writer's, unless what is
  // quoted of it is given. And so is what stands whole in a quotation that leaves out of whom it is said, as in: the
  // mayor "lied".
  const unmarked = outer.length === 0 ? [] : standing(text, words, SPACING_AND_MARKS);
  const seen = new Set(all.map(({ start, end }) => `${start} ${end}`));
  const own = all.filter((one) => holder(outer, one) === null);
  const within = [...all, ...unmarked.filter(({ start, end }) => !seen.has(`${start} ${end}`))].filter(
    (one) => holder(outer, one) !== null,
  );
  const cut = new Map(
    unmarked.flatMap((one) => {
      const of = holder(outer, one) === null ? crossed(outer, one) : [];
      return of.length > 0 ? [[one, of] as const] : [];
    }),
  );
  if (within.length === 0 && cut.size === 0) return longest(own);
  // A quotation inside another is one of its own, and may be given where the other isn't.
  const quoted = PAIRS.map((pair) => quotations(text, [pair]));
  const holding = new Map(
    within.map((one) => [one, quoted.map((of) => holder(of, one)).filter((of) => of !== null)] as const),
  );
  // A sentence puts its own stop inside the mark that closes.
  const said = (of: Stretch): string => text.slice(of.start + 1, of.end - 1).replace(/[.,]$/, "");
  // What is quoted in double marks has its own double ones as single, as in: the audit says “the mayor broke the ‘law’”.
  const asGiven = (words: string): string => words.replace(WITHIN, '"$1"');
  const phrases = [...new Set([...holding.values(), ...cut.values()].flat())].map(said);
  const among = standAmong([...phrases, ...phrases.map(asGiven)], given());
  const stands = (of: Stretch): boolean => among.has(said(of)) || among.has(asGiven(said(of)));
  return longest([
    ...own,
    ...within.filter((one) => !holding.get(one)?.some(stands)),
    ...[...cut].filter(([, of]) => !of.every(stands)).map(([one]) => one),
  ]);
}
