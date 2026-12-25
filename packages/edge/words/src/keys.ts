import type { ItemKindDescription } from "@civicsmith/kernel-notice";
import type { OpDescription, RefusalFact } from "@civicsmith/kernel-ops";
import type {
  ActWords,
  CodeIn,
  ItemKindKeys,
  RefusalWords,
  Refused,
  Said,
  VocabularyName,
  WordKey,
} from "../contract.ts";
import {
  held,
  keyOfCode,
  type ListedWord,
  lacks,
  lacksRefusal,
  ofRefusal,
  placeholdersOf,
  shortOf,
  wordAt,
} from "./list.ts";

const keyOf = (key: string): WordKey | null => (wordAt(key) === null ? null : (key as WordKey));
/** The same of a key that may be among the words that have not come. */
const keyOrLacking = (key: string): WordKey | null => keyOf(key) ?? lacks();

function mustHave(key: string): WordKey {
  const found = keyOf(key);
  if (found === null) throw new Error(`no word has the key ${key}`);
  return found;
}

/** The key of a code's words in a vocabulary: its own, or those where the vocabulary says the code's words are. */
function keyIn(vocabulary: string, code: string): WordKey | null {
  const { vocabularies } = held();
  const found = Object.hasOwn(vocabularies, vocabulary) ? vocabularies[vocabulary] : undefined;
  if (found === undefined) return lacks();
  const { words, elsewhere } = found;
  if (Object.hasOwn(words, code)) return keyOf(keyOfCode(vocabulary, code, words[code] as string));
  const there = Object.keys(elsewhere).find((name) => elsewhere[name]?.includes(code));
  if (there === undefined) return null;
  return there === "refusal" ? keyOrLacking(`refusal.${code}.says`) : keyIn(there, code);
}

/** The codes whose words had not come when their keys were asked for, by the name each was given meanwhile. A screen may
 *  hold such a key from then on, so it goes on leading to its word. */
const PROMISED = new Map<string, readonly [vocabulary: string, code: string]>();

export function codeWord<V extends VocabularyName>(vocabulary: V, code: CodeIn<V>): WordKey {
  const found = keyIn(vocabulary, code);
  if (found !== null) return found;
  if (held().isWhole) throw new Error(`${vocabulary} has no words for ${code}`);
  const key = `${vocabulary}.${code}`;
  PROMISED.set(key, [vocabulary, code]);
  return key as WordKey;
}

/** The word a key leads to, one given before its word had come among them. */
export function wordOf(key: string): ListedWord | null {
  const found = wordAt(key);
  if (found !== null) return found;
  const promised = PROMISED.get(key);
  const lead = promised === undefined ? null : keyIn(...promised);
  return lead === null ? lacks() : wordAt(lead);
}

/** The words by which an owner means something else by a code than the others do. */
function ownersOwn(short: string, code: string): WordKey | null {
  if (!Object.hasOwn(held().ownersRefusals, short)) return lacks();
  return keyOf(`refusal.${short}.${code}.says`);
}

export function foreignCodeWord(owner: OpDescription["owner"], code: string): WordKey | null {
  const short = shortOf(owner);
  return keyIn(short, code) ?? ownersOwn(short, code) ?? keyOrLacking(`refusal.${code}.says`);
}

/** The words of a fact's code, or `null` where it is said by itself: a sentence that asks for a value has none to take. */
function factCodeWord(owner: OpDescription["owner"], code: string): WordKey | null {
  const key = ofRefusal(() => foreignCodeWord(owner, code));
  const word = key === null ? null : wordAt(key);
  return word === null || placeholdersOf(word.en).length > 0 ? null : key;
}

/** The sentence that tells a refusal's fact. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
function factSaid(fact: RefusalFact, opOwner: OpDescription["owner"] | null): Said {
  const orItself = (key: WordKey | null, itself: string): Said | string => (key === null ? itself : { key });
  const told = (value: Said | string | number): Said => ({
    key: mustHave("refusal.fact-told"),
    values: { name: orItself(keyOf(`refusal.fact.${fact.name}`), fact.name), value },
  });
  if (fact.code === undefined) return told(fact.value ?? { key: mustHave("refusal.fact-none") });
  const owner = fact.owner ?? opOwner;
  return told(orItself(owner === null ? null : factCodeWord(owner, fact.code), fact.code));
}

// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
export function refusalWords({ code, op = null, facts = [] }: Refused): RefusalWords {
  const short = op === null ? null : shortOf(op.owner);
  // Until it is known whether the owner means something else by the code, the sentence of others may be a wrong one.
  const isOwnerHere = short === null || Object.hasOwn(held().ownersRefusals, short) || held().isWhole;
  const own = short === null ? null : keyOf(`refusal.${short}.${code}.says`);
  const base = own === null ? `refusal.${code}` : `refusal.${short}.${code}`;
  const nothingWritten = mustHave("refusal.nothing-written");
  const told = facts.map((fact) => factSaid(fact, op === null ? null : op.owner));
  if (!isOwnerHere || keyOf(`${base}.says`) === null) {
    lacksRefusal();
    return {
      says: { key: mustHave("refusal.unworded.says"), values: { code } },
      facts: told,
      next: { key: mustHave("refusal.unworded.next") },
      nothingWritten,
    };
  }
  const remedy = op === null ? null : keyOf(`act.${op.name}.refused.${code}`);
  return {
    says: { key: mustHave(`${base}.says`) },
    facts: told,
    next: { key: remedy ?? mustHave(`${base}.next`) },
    nothingWritten,
  };
}

export function actWords(op: Pick<OpDescription, "name">): ActWords | null {
  const label = keyOrLacking(`act.${op.name}.label`);
  return label === null ? null : { label, does: mustHave(`act.${op.name}.does`) };
}

export function itemKindWords(kind: Pick<ItemKindDescription, "name" | "says">): ItemKindKeys | null {
  const name = keyOrLacking(`item.${kind.name}.name`);
  if (name === null) return null;
  return { name, says: (code) => keyOf(`item.${kind.name}.says.${code}`) };
}
