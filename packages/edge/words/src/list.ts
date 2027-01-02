// The list: every word under its key, made from the data in `words/` as the module loads, and made anew once the rest of
// the data has come.

import { DATA } from "#data";
import type { ActPair, Elsewhere, ItemKindWords, RefusalPair, Vocabulary } from "./bind.ts";
import { OTHER_MEANINGS, PROTECTED_KEYS, PROTECTED_VOCABULARIES } from "./protected.ts";
import { CLASSES, GRADES, MARKS, SCALES, WEIGHTS } from "./words/marks.ts";
import { REFUSED_WORDS } from "./words/outside/refusals.ts";
import type { ScreenWord } from "./words/outside/screens.ts";
import { REMEDIES } from "./words/remedies.ts";

/** What a value takes the place of in a text: `{name}`. */
export const PLACEHOLDER: RegExp = /\{(\w+)\}/g;

/** The names of a text's placeholders, each once. */
// canon:pegcmp — Placeholder
export const placeholdersOf = (text: string): readonly string[] => [
  ...new Set([...text.matchAll(PLACEHOLDER)].map(([, name]) => name as string)),
];

type ByCode<T> = Readonly<Record<string, T>>;
/** What the list is made of beside the fixed terms and the acts' own recommendations, which are always here: all of it
 *  (`whole.ts`), or what somebody outside the team can meet (`outside.ts`). */
export type Data = {
  readonly isWhole: boolean;
  readonly vocabularies: ByCode<Vocabulary<string, Elsewhere<string>>>;
  readonly refusals: ByCode<RefusalPair>;
  /** Of each owner named, every code by which it means something else. */
  readonly ownersRefusals: ByCode<ByCode<RefusalPair>>;
  readonly acts: ByCode<ActPair>;
  readonly warnedActs: ByCode<ActPair>;
  readonly items: ByCode<ItemKindWords>;
  readonly programs: ByCode<ByCode<string>>;
  readonly screens: ByCode<ScreenWord>;
};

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

function* every(data: Data): Generator<ListedWord> {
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
  for (const [vocabulary, { words }] of Object.entries(data.vocabularies))
    for (const [code, en] of Object.entries(words)) {
      const key = `${vocabulary}.${code}`;
      if (keyOfCode(vocabulary, code, en) === key) yield plain(key, en, warning.has(vocabulary) || warnings.has(key));
    }
  for (const [code, [says, next]] of Object.entries(data.refusals)) {
    yield plain(`refusal.${code}.says`, says);
    yield plain(`refusal.${code}.next`, next);
  }
  for (const [owner, own] of Object.entries(data.ownersRefusals))
    for (const [code, [says, next]] of Object.entries(own)) {
      yield plain(`refusal.${owner}.${code}.says`, says);
      yield plain(`refusal.${owner}.${code}.next`, next);
    }
  for (const [act, own] of Object.entries(REMEDIES))
    for (const [code, next] of Object.entries(own)) yield plain(`act.${act}.refused.${code}`, next);
  for (const [key, en] of Object.entries(REFUSED_WORDS)) yield plain(key, en);
  // canon:a7gkpc — What an act does is protected where the act is signed, terminal, irreversible or outward, since it is the warning before the act
  for (const [acts, isWarned] of [
    [data.acts, false],
    [data.warnedActs, true],
  ] as const)
    for (const [name, [label, does]] of Object.entries(acts)) {
      yield { key: `act.${name}.label`, en: label, note: does, protected: true };
      yield plain(`act.${name}.does`, does, isWarned);
    }
  for (const [kind, { name, says }] of Object.entries(data.items)) {
    yield plain(`item.${kind}.name`, name);
    for (const [code, en] of Object.entries(says)) yield plain(`item.${kind}.says.${code}`, en);
  }
  for (const [program, words] of Object.entries(data.programs))
    for (const [key, en] of Object.entries(words)) {
      // What a member is told before they give a page, and that any site can say it is a team's; and what a lawyer is told
      // before they type a passphrase, and while the file is open.
      const isWarning =
        (program === "browser-tool" && /^(takes|leaves|cost)\.|^team\.any_site_can_say$/.test(key)) ||
        (program === "lawyers-page" && /^(cannot|check)\.|^open_now$/.test(key));
      yield plain(`${program}.${key}`, en, isWarning);
    }
  for (const [key, word] of Object.entries(data.screens)) yield plain(key, word.en, word.protected === true);
}

/** Every word by its key. Throws where two words share a key, which the tests would meet first. */
// canon:hhvaht — The interface's words live in one place, each with a stable key
function made(data: Data): ReadonlyMap<string, ListedWord> {
  const list = new Map<string, ListedWord>();
  for (const word of every(data)) {
    if (list.has(word.key)) throw new Error(`two words have the key ${word.key}`);
    list.set(word.key, Object.freeze(word));
  }
  return list;
}

// ---- what is here ----

// Set once more at most, in a browser alone, and to the same for everyone: it holds nothing of a request.
let data = DATA;
let list = made(data);
let coming: Promise<void> | null = null;
let isLacking = false;
let isByCode = false;

export const held = (): Data => data;
export const wordAt = (key: string): ListedWord | null => list.get(key) ?? null;
export const listed = (): readonly ListedWord[] => {
  if (!data.isWhole) lacks();
  return [...list.values()];
};

/** Notes that something was asked for that may be among what has not come, and answers `null` in its place. */
export function lacks(): null {
  if (!data.isWhole) isLacking = true;
  return null;
}

/** The same of the words of a refusal, which is said by its code where that will do. */
export const lacksRefusal = (): null => (isByCode ? null : lacks());

/** Runs a look for a word that a refusal is told with, and answers `null` where it met a lack, since what it then found
 *  may be a word of others that means something else. The lack is noted, but where a code will do. */
export function ofRefusal<T>(look: () => T): T | null {
  const wasLacking = isLacking;
  isLacking = false;
  const found = look();
  const met = isLacking;
  isLacking = wasLacking || (met && !isByCode);
  return met ? null : found;
}

export function withWords<T>(read: () => T, refusalsByCode = false): { readonly read: T } | null {
  isLacking = false;
  isByCode = refusalsByCode;
  try {
    const value = read();
    return isLacking ? null : { read: value };
  } catch (failure) {
    // What was read into a view for want of a word may break it, and is no defect.
    if (isLacking) return null;
    throw failure;
  } finally {
    isByCode = false;
  }
}

export function bringWords(): Promise<void> {
  if (data.isWhole) return Promise.resolve();
  coming ??= import("./whole.ts").then(
    ({ DATA: whole }) => {
      list = made(whole);
      data = whole;
    },
    (failure: unknown) => {
      coming = null;
      throw failure;
    },
  );
  return coming;
}
