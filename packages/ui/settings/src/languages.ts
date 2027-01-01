// The languages a member may read Civicsmith in, by their names, each as its own readers write it.

import { type Choice, called } from "@civicsmith/ui-shell";

/** Languages with words in most browsers, by their tags, one tag for each (Filipino's is `fil`, and browsers name `tl` the
 *  same): those offered to somebody whose own is not among the team's. */
const OFFERED = [
  "am ar bn bs de el en es fa fil fr gu hi hmn hr ht hy id it ja km ko lo ml mn my ne pa pl ps pt ro ru so sr sw ta te",
  "th ti tr uk ur vi yo zh-Hans zh-Hant",
].flatMap((some) => some.split(" "));

/** A language's name as its own readers write it. */
export function languageName(tag: string): string {
  try {
    return new Intl.DisplayNames([tag], { type: "language" }).of(tag) ?? tag;
  } catch {
    return tag;
  }
}

/** The languages to choose from: English and the team's first, then every other of another name; the one the member reads
 *  now always among them. */
// canon:xydv97 — Each member chooses their language; a missing translation falls back to English word by word, never blank
export function languageChoices(teams: readonly string[], now: string): readonly Choice[] {
  const first = [...new Set(["en", now, ...teams])];
  const named = first.map(languageName);
  const others = OFFERED.filter((tag) => !named.includes(languageName(tag))).toSorted((one, other) =>
    languageName(one).localeCompare(languageName(other)),
  );
  return [...first, ...others].map((value) => ({ value, words: called(languageName(value)) }));
}
