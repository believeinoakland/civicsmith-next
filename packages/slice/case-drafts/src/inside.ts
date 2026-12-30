// The names that a draft keeps inside the team, and where one of them stands in a text.
import type { DraftPerson } from "../contract.ts";

type Stretch = { readonly from: number; readonly to: number };

// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export const namesInside = (people: readonly Pick<DraftPerson, "name" | "told">[]): readonly string[] => {
  const given = new Set(people.flatMap(({ name, told }) => (told.is === "by_title" ? [] : [keyOf(name)])));
  return [...new Set(people.flatMap(({ name, told }) => (told.is === "by_title" ? [name] : [])))].filter(
    (name) => !given.has(keyOf(name)),
  );
};
const LETTER = "[\\p{L}\\p{M}\\p{N}]";
const wordsOf = (name: string): readonly string[] => name.match(new RegExp(`${LETTER}+`, "gu")) ?? [];
const keyOf = (name: string): string => wordsOf(name.normalize("NFKC").toLowerCase()).join(" ");

/** What may stand between two words of a name: a few signs, or a sign as an address escapes it. */
const BETWEEN = "(?:%[0-9a-f]{2}|[^\\p{L}\\p{M}\\p{N}]){1,5}";
const BEFORE = `(?:(?<=%[0-9a-f]{2})|(?<!${LETTER}))`;
/** Scripts that set no space between words, so that nothing need part a name from what stands beside it. */
const UNSPACED =
  /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]+$/u;

/** A name as it may be written: in its order, or with its last word first, as a list has it. */
function written(name: string): readonly string[] {
  const words = wordsOf(name);
  const [last, rest] = [words.at(-1), words.slice(0, -1)];
  if (last === undefined) return [];
  if (rest.length === 0) return [UNSPACED.test(last) ? last : `${BEFORE}${last}(?!${LETTER})`];
  return [words, [last, ...rest]].map((one) => `${BEFORE}${one.join(BETWEEN)}(?!${LETTER})`);
}
export function nameFinder(names: readonly string[]): (text: string) => readonly Stretch[] {
  const forms = names.flatMap((name) => [name, name.normalize("NFC"), name.normalize("NFD")]);
  const all = [...new Set(forms.flatMap(written))].sort((a, b) => b.length - a.length);
  if (all.length === 0) return () => [];
  const finder = new RegExp(all.join("|"), "giu");
  return (text) => [...text.matchAll(finder)].map(({ 0: found, index }) => ({ from: index, to: index + found.length }));
}
