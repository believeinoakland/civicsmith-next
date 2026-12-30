// The names that a draft keeps inside the team, and where one of them stands in a text.
import type { DraftPerson } from "../contract.ts";

type Stretch = { readonly from: number; readonly to: number };
type Person = Pick<DraftPerson, "name" | "told">;

const LETTER = "[\\p{L}\\p{M}\\p{N}]";
const wordsOf = (name: string): readonly string[] => name.match(new RegExp(`${LETTER}+`, "gu")) ?? [];
const keyOf = (name: string): string => wordsOf(name.normalize("NFKC").toLowerCase()).join(" ");

// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export const namesInside = (people: readonly Person[]): readonly string[] => {
  const given = new Set(people.flatMap(({ name, told }) => (told.is === "by_title" ? [] : [keyOf(name)])));
  return [...new Set(people.flatMap(({ name, told }) => (told.is === "by_title" ? [name] : [])))].filter(
    (name) => !given.has(keyOf(name)),
  );
};
/** Whether a write of the persons lets out a name that was kept inside: gives it, writes it otherwise, or takes its
 *  person off the list, when nothing keeps it any more. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export function letsOut(asked: readonly Person[], before: readonly Person[]): boolean {
  const still = new Set(namesInside(asked).map(keyOf));
  return namesInside(before).some((name) => !still.has(keyOf(name)));
}

/** What stands after a name and is no part of it: which of a family it is, and a degree. */
const AFTER_A_NAME: ReadonlySet<string> = new Set(["jr", "sr", "ii", "iii", "iv", "esq", "md", "phd", "jd"]);
const isAfter = (word: string): boolean => AFTER_A_NAME.has(word.toLowerCase());
/** A name's words: those before its surname, those of its surname, and all in the order written. Before a comma stands the
 *  surname, as a register has it, unless only what stands after a name follows. */
function partsOf(name: string) {
  const all = wordsOf(name);
  const comma = name.indexOf(",");
  const [before, after] = comma < 0 ? [all, []] : [wordsOf(name.slice(0, comma)), wordsOf(name.slice(comma + 1))];
  const first = after.filter((word) => !isAfter(word));
  const isTurned = before.length > 0 && first.length > 0;
  const its = isTurned ? before : all;
  const most = its.findLastIndex((word) => !isAfter(word));
  const kept = most < 0 ? its : its.slice(0, most + 1);
  return isTurned ? { first, last: kept, all } : { first: kept.slice(0, -1), last: kept.slice(-1), all };
}
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export function surnameOf(name: string): string | null {
  const { first, last } = partsOf(name);
  return first.length === 0 ? null : (last.at(-1) ?? null);
}

/** What may stand between two words of a name: a few signs, or a sign as an address escapes it. */
const BETWEEN = "(?:%[0-9a-f]{2}|[^\\p{L}\\p{M}\\p{N}]){1,5}";
const BEFORE = `(?:(?<=%[0-9a-f]{2})|(?<!${LETTER}))`;
/** Scripts that set no space between words, so that nothing need part a name from what stands beside it. */
const UNSPACED =
  /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]+$/u;

/** A name as it may be written: as it stands, in its order, and with its surname first, as a list has it; and, with
 *  `short`, without the names in the middle. */
function written(name: string, short: boolean): readonly string[] {
  const { first, last, all } = partsOf(name);
  const orders = [all, [...first, ...last], [...last, ...first]];
  if (short && first.length > 1) orders.push([...first.slice(0, 1), ...last], [...last, ...first.slice(0, 1)]);
  return orders.flatMap((words) => {
    const [only] = words;
    if (only === undefined) return [];
    if (words.length === 1 && UNSPACED.test(only)) return [only];
    return [`${BEFORE}${words.join(BETWEEN)}(?!${LETTER})`];
  });
}
const formsOf = (names: readonly string[], short: boolean): readonly string[] => [
  ...new Set(
    names
      .flatMap((name) => [name, name.normalize("NFC"), name.normalize("NFD")])
      .flatMap((name) => written(name, short)),
  ),
];
export function nameFinder(
  names: readonly string[],
  given: readonly string[] = [],
): (text: string) => readonly Stretch[] {
  const [kept, others] = [formsOf(names, true), formsOf(given, false)];
  if (kept.length === 0) return () => [];
  // At one place the longest is taken, so that a name within a longer one that is given is a part of that.
  const all = [...new Set([...kept, ...others])].sort((a, b) => b.length - a.length);
  const finder = new RegExp(all.join("|"), "giu");
  const isGiven = others.length === 0 ? null : new RegExp(`^(?:${others.join("|")})$`, "iu");
  return (text) =>
    [...text.matchAll(finder)].flatMap(({ 0: found, index }) =>
      isGiven?.test(found) === true ? [] : [{ from: index, to: index + found.length }],
    );
}
