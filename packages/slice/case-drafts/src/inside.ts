// The names that a draft keeps inside the team, and where one of them stands in a text. One rule, by one comparison:
//
//  1. A text and a name are read as words in one plain form (`readOf`), and a word of the name stands where the text's
//     words, one or several that are written as one, have its letters (`endOf`).
//  2. Two words of a name beside each other are the name; so is the whole of it as given. One word by itself, with a
//     capital, may be it, and is told of as such. No word is taken for the surname, since no program can tell which it is.
//  3. What stands within a name that is given is that person's.
//
// Two kinds of text part no words, and there the letters are looked for within one: an address, and a script without
// capitals. What isn't found stands in the contract, and in the words beside the field for a title.
import type { DraftPerson } from "../contract.ts";

type Stretch = { readonly from: number; readonly to: number };
type Stands = Stretch & { readonly whole: boolean };
type Person = Pick<DraftPerson, "name" | "told">;

// ---- a text as words in one plain form ----

/** Letters that are another's with a sign on it, or two, and that Unicode doesn't take apart. */
const PLAIN: Readonly<Record<string, string>> = {
  ...{ ø: "o", đ: "d", ð: "d", ł: "l", ħ: "h", ı: "i", ß: "ss", æ: "ae", œ: "oe", þ: "th", ς: "σ" },
  ...{ "’": "'", "‘": "'", ʼ: "'", ʻ: "'", "`": "'", "´": "'", "′": "'" },
};
const ACCENTS = /\p{Script=Inherited}|(?=\p{Script=Hebrew})\p{M}/gu;
/** One sign of a text without capitals and accents. */
function plain(sign: string): string {
  // An accent by itself, written for an apostrophe, would be taken apart into a space and a mark.
  const parts = [...(PLAIN[sign] ?? sign).normalize("NFKD").toLowerCase()].map((one) => PLAIN[one] ?? one).join("");
  return parts.replace(ACCENTS, "").normalize("NFC");
}
/** An e after a, o or u within a word may be another way to write an accent, as in "Mueller": both sides go without. */
const isAdded = (letters: string, at: number): boolean =>
  letters[at] === "e" && at < letters.length - 1 && "aou".includes(letters[at - 1] ?? " ");
const fold = (letters: string): string => letters.replace(/(?<=[aou])e(?!$)/gu, "");
/** Whether a letter is of a script without capitals, or, as Georgian, with some for headings alone. */
const isFree = (letters: string): boolean =>
  /^\p{L}/u.test(letters) && (letters.toLowerCase() === letters.toUpperCase() || /\p{Script=Georgian}/u.test(letters));
const kindOf = (letters: string): Word["kind"] | null =>
  /^\p{N}/u.test(letters) ? "digit" : /^\p{L}/u.test(letters) ? (isFree(letters) ? "free" : "cased") : null;
const signsIn = (letters: string): number => [...letters].length;

/** What is one sign to a reader: a letter with its marks, a Korean syllable in its parts, or what an address escapes. */
const SIGN = /(?:%[0-9a-fA-F]{2})+|[\u1100-\u11ff]+|\P{M}\p{M}*|\p{M}+/gu;
function unescaped(signs: string): readonly string[] {
  if (!/^%../u.test(signs)) return [signs];
  try {
    return decodeURIComponent(signs).match(SIGN) ?? [];
  } catch {
    return [...signs];
  }
}

/** One word of a text: its letters, each with where it stands in the text itself, and the signs before it. */
type Word = {
  letters: string;
  readonly places: Stretch[];
  readonly before: string;
  readonly kind: "cased" | "free" | "digit";
  /** Whether it has a capital, and one after a small letter, as "AnaRuiz". */
  hasCapital: boolean;
  isRunOn: boolean;
  /** Whether a full stop follows it. */
  isStopped: boolean;
  /** Whether it stands in an address, and there before the "@" or in what somebody is called after one. */
  readonly isIn: boolean;
  readonly isMail: boolean;
};
type Words = readonly Word[];
/** An address: "@", "://", an escaped sign or a full stop within, or a path or a tag. Neither "and/or" nor "10 a.m." is one. */
const ADDRESS = /@|:\/\/|%[0-9a-fA-F]{2}|[\p{L}\p{N}]\.[\p{L}\p{N}]{2}|^[^\p{L}\p{N}]*[/#]/u;
function readOf(text: string): Words {
  const words: Word[] = [];
  let [before, wasCapital] = ["", false];
  const add = (sign: string, stands: Stretch, address: Pick<Word, "isIn" | "isMail">): void => {
    const letters = plain(sign);
    const kind = kindOf(letters);
    let last = words.at(-1);
    if (kind === null) {
      if (last !== undefined && before === "" && letters === ".") last.isStopped = true;
      before += letters;
      return;
    }
    if (last === undefined || before !== "" || last.kind !== kind) {
      const none = { letters: "", places: [], hasCapital: false, isRunOn: false, isStopped: false };
      last = { ...none, before, kind, ...address };
      words.push(last);
      before = "";
    }
    const isCapital = /^[\p{Lu}\p{Lt}]/u.test(sign);
    last.isRunOn ||= isCapital && last.letters !== "" && !wasCapital;
    last.hasCapital ||= isCapital;
    wasCapital = isCapital;
    last.letters += letters;
    for (let at = 0; at < letters.length; at++) last.places.push(stands);
  };
  for (const { 0: run, index } of text.matchAll(/\s+|\S+/gu)) {
    const isIn = ADDRESS.test(run);
    const at = run.lastIndexOf("@");
    const isCalled = at >= 0 && !/[\p{L}\p{N}]/u.test(run.slice(0, at));
    for (const { 0: signs, index: within } of run.matchAll(SIGN)) {
      const stands = { from: index + within, to: index + within + signs.length };
      for (const sign of unescaped(signs)) add(sign, stands, { isIn, isMail: within < at || isCalled });
    }
  }
  return words;
}
/** Whether a word is written as a name is: with a capital, in an address, as a number, or in a script without capitals. */
const isNamely = ({ hasCapital, isIn, kind }: Word): boolean => hasCapital || isIn || kind !== "cased";

// ---- the words of a name ----

const listed = (words: string): ReadonlySet<string> => new Set(words.split(" "));
/** What stands with a name and is no word of it: which of a family somebody is, a degree, how they are addressed. */
const ASIDE = listed("jr sr ii iii iv esq md phd jd mr mrs ms dr");
/** The small words before a surname. One in the middle of a name is no word of it by itself; the first and the last are,
 *  as in "Al Davis" and "Thanh Le". */
const SMALL = listed(
  "de da di du del dela della den der delos delas dos das do la le van vande vanden vander von y e bin ibn al el mc mac",
);
/** What may be written as one word with the next, though a space parts them: "Mc Donald", "de la Cruz", "O Brien". */
const JOINS = new Set([...SMALL, "o", "d"]);

type NameWords = {
  /** All its words as written, and in the order in which it is said, since a register has the surname before a comma. */
  readonly written: readonly string[];
  readonly said: readonly string[];
  /** As said, without what only stands with it; and of these the ones that are its own. */
  readonly its: readonly string[];
  readonly own: readonly string[];
  /** Those that may be written as one with the next: before a hyphen, and the small words of a surname. */
  readonly runsOn: ReadonlySet<string>;
};
const isOwnAt = (its: readonly string[], at: number): boolean =>
  at === 0 || at === its.length - 1 || !SMALL.has(its[at] ?? "");
function wordsOf(name: string): NameWords {
  const written: string[] = [];
  const hyphened: string[] = [];
  let comma: number | null = null;
  for (const { letters, before } of readOf(name.replace(/\p{Default_Ignorable_Code_Point}/gu, ""))) {
    if (comma === null && before.includes(",")) comma = written.length;
    if (/^[‐-]$/u.test(before)) hyphened.push(written.at(-1) ?? "");
    if (before === "'" && written.length > 0) written.push(`${written.pop()}${letters}`);
    else written.push(letters);
  }
  const [last, first] = [written.slice(0, comma ?? 0), written.slice(comma ?? 0)];
  const said = first.some((word) => !ASIDE.has(word)) ? [...first, ...last] : written;
  const but = said.filter((word) => !ASIDE.has(word));
  const its = but.length === 0 ? said : but;
  const own = its.filter((_, at) => isOwnAt(its, at));
  // A name of two words is never one: "also" is no "Al So".
  const runsOn = its.length < 3 ? [] : [...hyphened, ...its.filter((word) => JOINS.has(word) && !own.includes(word))];
  return { written, said, its, own, runsOn: new Set(runsOn) };
}

// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export const nameWords = (name: string): readonly string[] => [...new Set(wordsOf(name).own.map(fold))];
const allWords = (name: string): readonly string[] => wordsOf(name).written.map(fold);
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export function isNameOf(written: string, name: string): boolean {
  const [one, its, all] = [nameWords(written), nameWords(name), allWords(name)];
  const [first] = its;
  if (first === undefined || !one.includes(first) || !allWords(written).every((word) => all.includes(word)))
    return false;
  return one.length > 1 || one.length === its.length;
}

const keyOf = (name: string): string => allWords(name).join(" ");
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export const namesInside = (people: readonly Person[]): readonly string[] => {
  const given = new Set(givenBy(people).map(keyOf));
  return [...new Set(people.flatMap(({ name, told }) => (told.is === "by_title" ? [name] : [])))].filter(
    (name) => !given.has(keyOf(name)),
  );
};
const givenBy = (people: readonly Person[]): readonly string[] =>
  people.flatMap(({ name, told }) => (told.is === "by_title" ? [] : [name]));
/** Whether a write of the persons lets out a name that was kept inside, or may: tells somebody new by a name that has a word
 *  of it, writes it otherwise, or takes its person off the list, when nothing keeps it any more. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export function letsOut(asked: readonly Person[], before: readonly Person[]): boolean {
  const kept = namesInside(before);
  const still = new Set(namesInside(asked).map(keyOf));
  if (kept.some((name) => !still.has(keyOf(name)))) return true;
  const [finder, held] = [nameFinder(kept), new Set(givenBy(before))];
  // In capitals, so that a name typed in small letters is one too.
  return givenBy(asked).some((name) => !held.has(name) && finder(name.toUpperCase()).length > 0);
}

// ---- where a name stands ----

/** How many signs may stand between two words of a name. */
const MOST_BETWEEN = 20;

/** Whether two words of a text that follow each other may be one: with nothing, an apostrophe, a hyphen or a sign that
 *  nobody sees between them; broken over a line; or after what a surname may begin with. */
const isOneWord = (one: Word, { before }: Word): boolean =>
  /^[\p{Default_Ignorable_Code_Point}'‐-]*$/u.test(before) ||
  /^[\u00AD‐-]\s+$/u.test(before) ||
  (JOINS.has(one.letters) && /^\s{1,3}$/u.test(before));
/** The one comparison: where what begins at a word of the text and has just these letters, folded, ends; else `null`. */
function endOf(words: Words, at: number, key: string): number | null {
  let letters = "";
  for (let next = at; next < words.length; next++) {
    const [last, word] = [words[next - 1], words[next]];
    if (word === undefined || (next > at && (last === undefined || !isOneWord(last, word)))) return null;
    letters += word.letters;
    if (letters[0] !== key[0]) return null;
    const folded = fold(letters);
    if (folded === key) return next + 1;
    if (folded.length > key.length) return null;
  }
  return null;
}

/** Where all the words of a name, in their order, end in a text; those that may be one with the next as one too. */
function endOfAll(words: Words, at: number, order: readonly string[], runsOn: ReadonlySet<string>): number | null {
  let letters = "";
  for (const [place, word] of order.entries()) {
    letters += word;
    const end = endOf(words, at, fold(letters));
    if (end !== null && place === order.length - 1) return end;
    if (end !== null && (words[end]?.before.length ?? 0) <= MOST_BETWEEN) {
      const last = endOfAll(words, end, order.slice(place + 1), runsOn);
      if (last !== null) return last;
    }
    if (!runsOn.has(word)) return null;
  }
  return null;
}

/** Words of a name where a text has them: which, from which word of the text to which, and whether they begin and end where
 *  those do. `isLetter`: only an initial, or a word of one letter. */
type Hit = Stands & {
  readonly words: ReadonlySet<string>;
  readonly first: number;
  readonly last: number;
  readonly opens: boolean;
  readonly closes: boolean;
  readonly isLetter: boolean;
};
/** Whether two hits stand beside each other: with nothing but signs between, or with two words at most, each with a capital,
 *  of an address or of those that stand with a name. */
function areBeside(words: Words, one: Hit, other: Hit): boolean {
  if (!one.closes || !other.opens || other.first <= one.last || other.first > one.last + 3) return false;
  return (
    words.slice(one.last + 1, other.first + 1).every(({ before }) => before.length <= MOST_BETWEEN) &&
    words
      .slice(one.last + 1, other.first)
      .every(({ letters, hasCapital, isIn }) => hasCapital || isIn || ASIDE.has(letters) || SMALL.has(letters))
  );
}

/** The stretch from a letter of one word to a letter of another. */
const stretch = (words: Words, first: number, last: number, from = 0, to?: number): Stretch => {
  const [one, other] = [words[first]?.places ?? [], words[last]?.places ?? []];
  return { from: one[from]?.from ?? 0, to: (to === undefined ? other.at(-1) : other[to])?.to ?? 0 };
};
function placesOf(text: string, key: string): readonly number[] {
  const found: number[] = [];
  for (let at = text.indexOf(key); at >= 0; at = text.indexOf(key, at + 1)) found.push(at);
  return found;
}

/** Letters of a name as they are looked for: a word of its own, with the small words before it or without; or several run
 *  together. */
type Key = { readonly raw: string; readonly key: string; readonly words: ReadonlySet<string> };
const MOST_TOGETHER = 5;
function keysOf({ its, own }: NameWords): readonly Key[] {
  const keys = new Map<string, Key>();
  const add = (run: readonly string[], words: readonly string[]): void => {
    const raw = run.join("");
    if (!keys.has(raw)) keys.set(raw, { raw, key: fold(raw), words: new Set(words) });
  };
  for (const to of its.keys())
    for (let from = to; from >= 0 && from > to - MOST_TOGETHER; from--) {
      const run = its.slice(from, to + 1);
      if (isOwnAt(its, to) && (isOwnAt(its, from) || JOINS.has(its[from] ?? "")))
        add(
          run,
          run.filter((_, at) => isOwnAt(its, from + at)),
        );
      add(own.slice(from, to + 1), own.slice(from, to + 1));
    }
  keys.delete("");
  return [...keys.values()];
}
/** Two words of a name as somebody is called in a mail address: "tdavis@", "davist@", "davistom@". */
const mailedOf = ({ own }: NameWords): ReadonlySet<string> =>
  new Set(
    own.flatMap((one, at) =>
      own.flatMap((other, place) => {
        const initial = [...one][0] ?? "";
        return at === place || signsIn(other) < 2 ? [] : [initial + other, other + initial, other + one].map(fold);
      }),
    ),
  );

/** A text's words in a script without capitals, as rows of letters: what parts them there is no sign of where a name ends,
 *  and in some of those scripts a space within a name says nothing. */
type Row = { letters: string; readonly of: { readonly word: number; readonly at: number }[] };
const UNSPACED = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}ー]+$/u;
function freeRows(words: Words): readonly Row[] {
  const rows: Row[] = [];
  let last = "";
  for (const [word, { letters, before, kind }] of words.entries()) {
    const goesOn =
      /^\p{Default_Ignorable_Code_Point}*$/u.test(before) ||
      (/^\s$/u.test(before) && UNSPACED.test(last) && UNSPACED.test(letters));
    last = kind === "free" ? letters : "";
    if (kind !== "free") continue;
    const row = goesOn && rows.at(-1)?.of.at(-1)?.word === word - 1 ? rows.at(-1) : undefined;
    const its = row ?? { letters: "", of: [] };
    if (row === undefined) rows.push(its);
    its.letters += letters;
    for (let at = 0; at < letters.length; at++) its.of.push({ word, at });
  }
  return rows;
}

type Read = { readonly words: Words; readonly rows: readonly Row[] };
/** Where the whole of a name stands, in small letters too: as written, as said, and without what only stands with it. In
 *  small letters a name of one word, or of single letters alone, may be anything; and one letter is never a name. */
function wholesOf(name: string): (read: Read) => readonly (Stretch & { readonly isOne: boolean })[] {
  const { written, said, its, runsOn } = wordsOf(name);
  const orders = [written, said, ...(its.length > 1 ? [its] : [])];
  const isOne = written.length === 1;
  if (written.length === 0 || (isOne && signsIn(written[0] ?? "") < 2)) return () => [];
  const mayBeSmall = !isOne && its.some((word) => signsIn(word) > 1);
  const letters = its.every(isFree) ? its.join("") : null;
  return ({ words, rows }) => {
    const found: (Stretch & { readonly isOne: boolean })[] = [];
    for (const at of words.keys())
      for (const order of orders) {
        const end = endOfAll(words, at, order, runsOn);
        if (end !== null && (mayBeSmall || words.slice(at, end).some(isNamely)))
          found.push({ ...stretch(words, at, end - 1), isOne });
      }
    if (letters !== null && (isOne || its.length > 1))
      for (const row of rows)
        for (const hit of hitsIn(row, words, letters, new Set(), true)) found.push({ ...hit, isOne });
    return found;
  };
}
/** Where letters of a name stand within a row of a script without capitals. */
function hitsIn(row: Row, words: Words, letters: string, its: ReadonlySet<string>, whole: boolean): readonly Hit[] {
  return placesOf(row.letters, letters).flatMap((place) => {
    const [one, other] = [row.of[place], row.of[place + letters.length - 1]];
    if (one === undefined || other === undefined) return [];
    return [
      {
        ...stretch(words, one.word, other.word, one.at, other.at),
        ...{ whole, words: its, first: one.word, last: other.word, isLetter: signsIn(letters) < 2 },
        ...{ opens: one.at === 0, closes: other.at === (words[other.word]?.letters.length ?? 0) - 1 },
      },
    ];
  });
}

/** Where words of a name stand, one by one or run together. */
function hitsOf(name: string): (read: Read) => readonly Hit[] {
  const its = wordsOf(name);
  const [keys, mailed] = [keysOf(its), mailedOf(its)];
  const free = keys.filter(({ raw }) => [...raw].every(isFree));
  const cased = keys.filter((one) => !free.includes(one) && signsIn(one.raw) > 1);
  return ({ words, rows }) => {
    const hits = rows.flatMap((row) => free.flatMap(({ raw, words: of }) => hitsIn(row, words, raw, of, of.size > 1)));
    const add = (first: number, last: number, of: ReadonlySet<string>, whole: boolean, isLetter = false) =>
      hits.push({ ...stretch(words, first, last), whole, words: of, first, last, opens: true, closes: true, isLetter });
    for (const [at, word] of words.entries()) {
      for (const { key, words: of } of cased) {
        const end = endOf(words, at, key);
        if (end === null || !words.slice(at, end).some(isNamely)) continue;
        // Two short words run together may be another, as "Line" for "Li Ne".
        add(at, end - 1, of, of.size > 1 && (end - at > 1 || word.isIn || word.isRunOn));
      }
      if (signsIn(word.letters) === 1 && word.isStopped && isNamely(word)) {
        const of = new Set(its.own.filter((one) => one.startsWith(word.letters)));
        if (of.size > 0) add(at, at, of, false, true);
      }
      if (!word.isIn || word.kind !== "cased") continue;
      const isMailed = (letters: string): boolean => mailed.has(fold(letters));
      // With one letter more, for a name between: "tjdavis@".
      if (word.isMail && (isMailed(word.letters) || isMailed(`${word.letters[0]}${word.letters.slice(2)}`)))
        add(at, at, new Set(its.own), true);
      const kept = [...word.places.keys()].filter((place) => !isAdded(word.letters, place));
      for (const { raw, key, words: of } of cased) {
        if (signsIn(raw) < 4) continue;
        const within = [
          ...placesOf(word.letters, raw).map((from) => [from, from + raw.length - 1]),
          ...placesOf(fold(word.letters), key).map((from) => [kept[from], kept[from + key.length - 1]]),
        ];
        for (const [from, to] of within)
          hits.push({
            ...stretch(words, at, at, from, to),
            ...{ whole: of.size > 1, words: of, first: at, last: at, isLetter: false },
            ...{ opens: from === 0, closes: to === word.letters.length - 1 },
          });
      }
    }
    return hits;
  };
}

const isWithin = (one: Stretch, other: Stretch): boolean => other.from <= one.from && one.to <= other.to;
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export function nameFinder(
  names: readonly string[],
  given: readonly string[] = [],
): (text: string) => readonly Stands[] {
  const kept = [...new Set(names)].map((name) => ({ wholes: wholesOf(name), hits: hitsOf(name) }));
  if (kept.length === 0) return () => [];
  const others = [...new Set(given)].map(wholesOf);
  return (text) => {
    const words = readOf(text);
    const read = { words, rows: freeRows(words) };
    const wholes = kept.flatMap((one) => one.wholes(read));
    // What stands within a name that is given is that one's, unless that is itself a part of a longer one kept inside.
    const theirs = others
      .flatMap((one) => one(read))
      .filter((one) => !wholes.some((row) => isWithin(one, row) && row.to - row.from > one.to - one.from));
    const isTheirs = (one: Stretch): boolean => theirs.some((other) => isWithin(one, other));
    // Somebody given by one word alone, as "Ana", takes that word from no pair: "Ana M. Ruiz" stays another's.
    const isPart = (one: Stretch): boolean => theirs.some((other) => !other.isOne && isWithin(one, other));
    const found: Stands[] = wholes.flatMap((one) => (isTheirs(one) ? [] : [{ ...one, whole: true }]));
    for (const { hits: of } of kept) {
      const hits = [...of(read)].filter((one) => !isPart(one)).sort((a, b) => a.first - b.first);
      for (const [at, one] of hits.entries()) {
        if (!one.isLetter && !isTheirs(one)) found.push(one);
        for (let next = at + 1; next < hits.length; next++) {
          const other = hits[next];
          if (other === undefined || other.first > one.last + 3) break;
          const areTwo = !(one.isLetter && other.isLetter) && new Set([...one.words, ...other.words]).size > 1;
          if (areTwo && areBeside(words, one, other)) found.push({ from: one.from, to: other.to, whole: true });
        }
      }
    }
    const merged: Stands[] = [];
    for (const { from, to, whole } of found.sort((a, b) => a.from - b.from || b.to - a.to)) {
      const last = merged.at(-1);
      if (last === undefined || from >= last.to) merged.push({ from, to, whole });
      else merged[merged.length - 1] = { from: last.from, to: Math.max(last.to, to), whole: last.whole || whole };
    }
    return merged;
  };
}
