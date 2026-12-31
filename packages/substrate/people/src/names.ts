// Whether two names are one name, may be one written differently, are different ones, or can't be told to be either. It
// knows no language's short forms: "Bob" and "Robert" are different here until a member gives one record the other's name
// too. Pure.
import type { NamesCompared } from "../contract.ts";

/** Letters that Unicode takes apart into no plain letter and a mark. */
const PLAIN: Readonly<Record<string, string>> = {
  ß: "ss",
  æ: "ae",
  œ: "oe",
  ø: "o",
  đ: "d",
  ð: "d",
  ł: "l",
  þ: "th",
  ı: "i",
};
/** Letters that some languages write as two where they have no key for them: "Müller", "Mueller". */
const AS_TWO: Readonly<Record<string, string>> = { ä: "ae", ö: "oe", ü: "ue", ø: "oe", å: "aa" };

/** What tells a father from his son of the same name, by the form it is compared in. */
const LINEAGE: ReadonlyMap<string, string> = new Map([
  ...["jr", "jnr"].map((word) => [word, "jr"] as const),
  ...["sr", "snr"].map((word) => [word, "sr"] as const),
  ...["ii", "iii", "iv"].map((word) => [word, word] as const),
]);
/** What stands before a name and is no part of it. */
const TITLES: ReadonlySet<string> = new Set("mr mrs ms miss mx dr prof rev sr sra srta".split(" "));

type Name = { readonly words: readonly string[]; readonly lineage: string | null };

/** A name's words in the order of "First Last", in small letters, and "Jr." or its like apart: of "Last, First" the words
 *  after its one comma come first, and an apostrophe parts nothing. */
function nameRead(name: string): Name {
  let lineage: string | null = null;
  const parts = name
    .normalize("NFC")
    .toLowerCase()
    .replace(/['\u2018\u2019\u02bc]/gu, "")
    .split(",")
    .map((part, nth) =>
      part
        .split(/[^\p{L}\p{M}\p{N}]+/u)
        .filter((word) => word !== "")
        .filter((word, at) => {
          const told = nth + at === 0 ? undefined : LINEAGE.get(word);
          lineage ??= told ?? null;
          return told === undefined;
        }),
    )
    .filter((part) => part.length > 0);
  const [last = [], first = []] = parts;
  return { words: parts.length === 2 ? [...first, ...last] : parts.flat(), lineage };
}

/** The marks of alphabets in which a name is written with and without them. In others a mark is a letter of its own. */
const MARKS = /[\u0300-\u036f\u0591-\u05c7\u064b-\u0652]+/gu;
const plain = (word: string): string =>
  word
    .normalize("NFKD")
    .replace(MARKS, "")
    .replace(/[ßæœøđðłþı]/gu, (letter) => PLAIN[letter] ?? letter);
/** The ways in which a word may be written in plain letters. */
const FOLDS: readonly ((word: string) => string)[] = [
  plain,
  (word) => plain(word.replace(/[äöüøå]/gu, (letter) => AS_TWO[letter] ?? letter)),
];

/** Whether two different words of names may be one, the shorter given first, by where each stands in its name. */
type MayBe = (short: string, long: string, places: { readonly isFirst: boolean; readonly isLast: boolean }) => boolean;
/** An initial, or a first name cut short, as "Pat" of "Patricia". */
const cutShort: MayBe = (short, long, { isFirst }) =>
  short.length === 1 || (isFirst && short.length > 2 && long.length - short.length > 1);
/** Any word but a last one of which the other is a part, as "Ed" of "Edward", but also "Dan" of "Dana" and "Martin" of
 *  "Martinez". */
const isPart: MayBe = (short, _long, { isLast }) => short.length === 1 || !isLast;

/** Whether each word of the shorter name is or may be a word of its own in the longer. */
function within(short: readonly string[], long: readonly string[], mayBe: MayBe): boolean {
  const from = (at: number, taken: ReadonlySet<number>): boolean => {
    const word = short[at];
    if (word === undefined) return true;
    return long.some((other, n) => {
      if (taken.has(n)) return false;
      const [less, more] = word.length < other.length ? [word, other] : [other, word];
      const places = { isFirst: at === 0 && n === 0, isLast: at === short.length - 1 || n === long.length - 1 };
      const isOne = word === other || (more.startsWith(less) && mayBe(less, more, places));
      return isOne && from(at + 1, new Set([...taken, n]));
    });
  };
  return from(0, new Set());
}

/** A name's words written as one, begun at each in turn: "Li Wei-Ming" and "Weiming Li" have one in common. */
const asOne = (words: readonly string[]): readonly string[] =>
  words.map((_, at) => [...words.slice(at), ...words.slice(0, at)].join(""));

/** The most words of a name that are matched one by one. */
const WORDS_MAX = 8;
const HAN = /\p{Script=Han}/u;
const SCRIPTS = [
  /\p{Script=Latin}/u,
  /\p{Script=Cyrillic}/u,
  /\p{Script=Greek}/u,
  HAN,
  /[\p{Script=Hiragana}\p{Script=Katakana}]/u,
  /\p{Script=Hangul}/u,
  /\p{Script=Arabic}/u,
  /\p{Script=Hebrew}/u,
];
const scriptsOf = (words: readonly string[]): string =>
  SCRIPTS.map((script) => Number(words.some((word) => script.test(word)))).join("");

// canon:8ghvb1 — Undetermined is a first-class answer
function compared(one: string, other: string): NamesCompared {
  const [a, b] = [nameRead(one), nameRead(other)];
  if (a.words.length === 0 || b.words.length === 0) return one.trim() === other.trim() ? "name_same" : "name_untold";
  if (a.lineage !== null && b.lineage !== null && a.lineage !== b.lineage) return "name_differs";
  if (a.lineage === b.lineage && a.words.join(" ") === b.words.join(" ")) return "name_same";
  const untitled = ({ words }: Name) => (words.length > 1 && TITLES.has(words[0] ?? "") ? words.slice(1) : words);
  const [c, d] = [untitled(a), untitled(b)];
  // One name in two scripts can't be compared letter by letter, and one in Chinese characters has two forms of many.
  let isUntold = scriptsOf(c) !== scriptsOf(d) || (HAN.test(c.join("")) && HAN.test(d.join("")));
  for (const fold of FOLDS) {
    const [short, long] = (c.length <= d.length ? [c, d] : [d, c]).map((words) => words.map(fold)) as [
      string[],
      string[],
    ];
    // "Mr. Lee" and "Ms. Lee" have a family name in common, and of nobody's own name anything is known.
    const isTitleAlone = long.length === 1 && (c !== a.words || d !== b.words);
    if (!isTitleAlone && asOne(long).some((words) => asOne(short).includes(words))) return "name_alike";
    if (long.length > WORDS_MAX) isUntold = true;
    else if (short.length > 1 && within(short, long, cutShort)) return "name_alike";
    else if (within(short, long, isPart)) isUntold = true;
  }
  return isUntold ? "name_untold" : "name_differs";
}

const NEARNESS: readonly NamesCompared[] = ["name_differs", "name_untold", "name_alike", "name_same"];

/** How the names of two records compare, by the two that are nearest. */
// canon:ff5qgg — What earns an identity claim's grade
export function namesCompared(ofOne: readonly string[], ofOther: readonly string[]): NamesCompared {
  let nearest = 0;
  for (const one of ofOne)
    for (const other of ofOther) nearest = Math.max(nearest, NEARNESS.indexOf(compared(one, other)));
  return NEARNESS[nearest] ?? "name_untold";
}

/** Whether names so compared are one name, or may be one written differently. */
export const isOneName = (found: string): boolean => found === "name_same" || found === "name_alike";
