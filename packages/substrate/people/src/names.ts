// Whether two names are one name, may be one written differently, or are different ones. It knows no language's short
// forms: "Bob" and "Robert" are different here until a member gives one record the other's name too. Pure.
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

/** A name's words in the order of "First Last", in small letters: of "Last, First" the words after its one comma come
 *  first, and an apostrophe parts nothing. */
function wordsOf(name: string): readonly string[] {
  const parts = name.normalize("NFC").toLowerCase().split(",");
  const ordered = parts.length === 2 && parts[1]?.trim() !== "" ? [parts[1], parts[0]] : parts;
  return ordered
    .join(" ")
    .replace(/['\u2018\u2019\u02bc]/gu, "")
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter((word) => word !== "");
}

const plain = (word: string): string =>
  word
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .replace(/[ßæœøđðłþı]/gu, (letter) => PLAIN[letter] ?? letter);

/** Whether two words of names may be one: the same, an initial, or a given name (no last word) cut short. */
function mayBeOne(a: string, b: string, isLast: boolean): boolean {
  if (a === b) return true;
  const [short, long] = a.length < b.length ? [a, b] : [b, a];
  return long.startsWith(short) && (short.length === 1 || !isLast);
}

/** Whether each word of the shorter name may be a word of its own in the longer. */
function within(short: readonly string[], long: readonly string[]): boolean {
  const from = (at: number, taken: ReadonlySet<number>): boolean => {
    const word = short[at];
    if (word === undefined) return true;
    return long.some((other, n) => {
      if (taken.has(n)) return false;
      const isLast = at === short.length - 1 || n === long.length - 1;
      return mayBeOne(word, other, isLast) && from(at + 1, new Set([...taken, n]));
    });
  };
  return from(0, new Set());
}

/** The most words of a name that are matched one by one. */
const WORDS_MAX = 8;
const isLatin = (words: readonly string[]): boolean => words.some((word) => /\p{Script=Latin}/u.test(word));

function compared(one: string, other: string): NamesCompared {
  const [a, b] = [wordsOf(one), wordsOf(other)];
  if (a.length === 0 || b.length === 0) return one.trim() === other.trim() ? "name_same" : "name_differs";
  if (a.join(" ") === b.join(" ")) return "name_same";
  // One name in two scripts can't be compared letter by letter.
  if (isLatin(a) !== isLatin(b)) return "name_alike";
  const [c, d] = [a.map(plain), b.map(plain)];
  if (c.join("") === d.join("")) return "name_alike";
  if (Math.max(c.length, d.length) > WORDS_MAX) return "name_differs";
  return (c.length <= d.length ? within(c, d) : within(d, c)) ? "name_alike" : "name_differs";
}

/** How the names of two records compare, by the two that are nearest. */
// canon:ff5qgg — What earns an identity claim's grade
export function namesCompared(ofOne: readonly string[], ofOther: readonly string[]): NamesCompared {
  let nearest: NamesCompared = "name_differs";
  for (const one of ofOne)
    for (const other of ofOther) {
      const found = compared(one, other);
      if (found === "name_same") return found;
      if (found === "name_alike") nearest = found;
    }
  return nearest;
}
