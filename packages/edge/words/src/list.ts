// The one list: every word under its key, made once from the data in `words/`, on the first call that needs it.

import { PROTECTED_KEYS, PROTECTED_VOCABULARIES } from "./protected.ts";
import { ACTS, WARNED_ACTS } from "./words/acts.ts";
import { VOCABULARIES } from "./words/codes/index.ts";
import { ITEMS } from "./words/items.ts";
import { CLASSES, GRADES, MARKS, SCALES, WEIGHTS } from "./words/marks.ts";
import { CHECKER, FEED, TEAM_COPY } from "./words/programs.ts";
import { OWNERS_REFUSALS, REFUSALS } from "./words/refusals.ts";
import { REMEDIES } from "./words/remedies.ts";
import { REFUSED_WORDS, SCREEN_WORDS, type ScreenWord } from "./words/screens.ts";

export type ListedWord = {
  readonly key: string;
  readonly en: string;
  readonly note: string | null;
  readonly protected: boolean;
};

const UNDETERMINED = MARKS["gap.undetermined"];

/** The folder's name in a package's name, as the keys carry it: `standing` of `@civicsmith/slice-standing`. */
export const shortOf = (owner: string): string => owner.replace(/^@civicsmith\/[a-z0-9]+-/, "");

function* every(): Generator<ListedWord> {
  const plain = (key: string, en: string, isProtected = false): ListedWord => ({
    key,
    en,
    note: null,
    protected: isProtected,
  });
  // canon:99egr2 — Each fixed term carries a note on what it means, and renaming words within a language is not offered
  for (const [at, terms] of [
    ["weight", WEIGHTS],
    ["mark.scale", SCALES],
    ["mark.grade", GRADES],
    ["mark.kind", CLASSES],
    ["mark", MARKS],
  ] as const)
    for (const [code, [name, means]] of Object.entries(terms)) {
      yield { key: `${at}.${code}.name`, en: name, note: means, protected: true };
      yield plain(`${at}.${code}.means`, means, true);
    }
  const warnings = new Set(PROTECTED_KEYS);
  const warning = new Set<string>(PROTECTED_VOCABULARIES);
  for (const [vocabulary, { words }] of Object.entries(VOCABULARIES))
    for (const [code, en] of Object.entries<string>(words)) {
      const key = `${vocabulary}.${code}`;
      // "Undetermined" is one fixed term wherever a package answers it.
      if (en === UNDETERMINED[0]) yield { key, en, note: UNDETERMINED[1], protected: true };
      else yield plain(key, en, warning.has(vocabulary) || warnings.has(key));
    }
  for (const [code, [says, next]] of Object.entries(REFUSALS)) {
    yield plain(`refusal.${code}.says`, says);
    yield plain(`refusal.${code}.next`, next);
  }
  for (const [owner, own] of Object.entries(OWNERS_REFUSALS))
    for (const [code, [says, next]] of Object.entries(own)) {
      yield plain(`refusal.${owner}.${code}.says`, says);
      yield plain(`refusal.${owner}.${code}.next`, next);
    }
  for (const [act, own] of Object.entries(REMEDIES))
    for (const [code, next] of Object.entries(own)) yield plain(`act.${act}.refused.${code}`, next);
  for (const [key, en] of Object.entries(REFUSED_WORDS)) yield plain(key, en);
  // canon:a7gkpc — What an act does is protected where the act is signed, terminal, irreversible or outward, since it is the warning before the act
  for (const [acts, isWarned] of [
    [ACTS, false],
    [WARNED_ACTS, true],
  ] as const)
    for (const [name, [label, does]] of Object.entries(acts)) {
      yield { key: `act.${name}.label`, en: label, note: does, protected: true };
      yield plain(`act.${name}.does`, does, isWarned);
    }
  for (const [kind, { name, says }] of Object.entries(ITEMS)) {
    yield plain(`item.${kind}.name`, name);
    for (const [code, en] of Object.entries(says)) yield plain(`item.${kind}.says.${code}`, en);
  }
  for (const [program, words] of [
    ["checker", CHECKER],
    ["team-copy", TEAM_COPY],
    ["feed", FEED],
  ] as const)
    for (const [key, en] of Object.entries(words)) yield plain(`${program}.${key}`, en);
  for (const [key, word] of Object.entries(SCREEN_WORDS) as [string, ScreenWord][])
    yield plain(key, word.en, word.protected === true);
}

let list: ReadonlyMap<string, ListedWord> | undefined;

/** Every word by its key. Throws where two words share a key, which the tests would meet first. */
// canon:hhvaht — The interface's words live in one place, each with a stable key
export function wordList(): ReadonlyMap<string, ListedWord> {
  if (list !== undefined) return list;
  const made = new Map<string, ListedWord>();
  for (const word of every()) {
    if (made.has(word.key)) throw new Error(`two words have the key ${word.key}`);
    made.set(word.key, Object.freeze(word));
  }
  list = made;
  return made;
}
