// The one list: every word under its key, made from the data in `words/` as the module loads.

import { OTHER_MEANINGS, PROTECTED_KEYS, PROTECTED_VOCABULARIES } from "./protected.ts";
import { ACTS, WARNED_ACTS } from "./words/acts.ts";
import { VOCABULARIES } from "./words/codes/index.ts";
import { ITEMS } from "./words/items.ts";
import { CLASSES, GRADES, MARKS, SCALES, WEIGHTS } from "./words/marks.ts";
import { BROWSER_TOOL, CHECKER, FEED, TEAM_COPY } from "./words/programs.ts";
import { OWNERS_REFUSALS, REFUSALS } from "./words/refusals.ts";
import { REMEDIES } from "./words/remedies.ts";
import { REFUSED_WORDS, SCREEN_WORDS, type ScreenWord } from "./words/screens.ts";

export type ListedWord = {
  readonly key: string;
  readonly en: string;
  readonly note: string | null;
  readonly protected: boolean;
};

/** The fixed terms, by the place of each group's keys. */
const TERMS = [
  ["weight", WEIGHTS],
  ["mark.scale", SCALES],
  ["mark.grade", GRADES],
  ["mark.kind", CLASSES],
  ["mark", MARKS],
] as const;

/** The key of each fixed term's name, by the name. */
const NAMED: ReadonlyMap<string, string> = new Map(
  TERMS.flatMap(([at, terms]) =>
    Object.entries<readonly [string, string]>(terms).map(([code, [name]]) => [name, `${at}.${code}.name`] as const),
  ),
);

/** The key that holds a vocabulary's word. A fixed term is held once, as its mark, so that no language can say it two
 *  ways: a package's code for it leads to the mark's key. */
// canon:mmg9wy — Fixed term
// canon:j3jp1x — "Undetermined" is one component, rendered identically everywhere it appears
export function keyOfCode(vocabulary: string, code: string, en: string): string {
  const key = `${vocabulary}.${code}`;
  return OTHER_MEANINGS.has(key) ? key : (NAMED.get(en) ?? key);
}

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
  for (const [at, terms] of TERMS)
    for (const [code, [name, means]] of Object.entries(terms)) {
      yield { key: `${at}.${code}.name`, en: name, note: means, protected: true };
      yield plain(`${at}.${code}.means`, means, true);
    }
  const warnings = new Set(PROTECTED_KEYS);
  const warning = new Set<string>(PROTECTED_VOCABULARIES);
  for (const [vocabulary, { words }] of Object.entries(VOCABULARIES))
    for (const [code, en] of Object.entries<string>(words)) {
      const key = `${vocabulary}.${code}`;
      if (keyOfCode(vocabulary, code, en) === key) yield plain(key, en, warning.has(vocabulary) || warnings.has(key));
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
  // What a member is told before they give a page, and that any site can say it is a team's.
  for (const [key, en] of Object.entries(BROWSER_TOOL))
    yield plain(`browser-tool.${key}`, en, /^(takes|leaves|cost)\.|^team\.any_site_can_say$/.test(key));
  for (const [key, word] of Object.entries(SCREEN_WORDS) as [string, ScreenWord][])
    yield plain(key, word.en, word.protected === true);
}

/** Every word by its key. Throws where two words share a key, which the tests would meet first. */
// canon:hhvaht — The interface's words live in one place, each with a stable key
function made(): ReadonlyMap<string, ListedWord> {
  const list = new Map<string, ListedWord>();
  for (const word of every()) {
    if (list.has(word.key)) throw new Error(`two words have the key ${word.key}`);
    list.set(word.key, Object.freeze(word));
  }
  return list;
}

export const WORDS: ReadonlyMap<string, ListedWord> = made();
