import type { ItemKindDescription } from "@civicsmith/kernel-notice";
import type { OpDescription } from "@civicsmith/kernel-ops";
import type { ActWords, CodeIn, ItemKindKeys, RefusalWords, Refused, VocabularyName, WordKey } from "../contract.ts";
import type { Elsewhere, Vocabulary } from "./bind.ts";
import { shortOf, wordList } from "./list.ts";
import { VOCABULARIES } from "./words/codes/index.ts";

const keyOf = (key: string): WordKey | null => (wordList().has(key) ? (key as WordKey) : null);

function held(key: string): WordKey {
  const found = keyOf(key);
  if (found === null) throw new Error(`no word has the key ${key}`);
  return found;
}

/** The key of a code's words in a vocabulary: its own, or those where the vocabulary says the code's words are. */
function keyIn(vocabulary: string, code: string): WordKey | null {
  if (!Object.hasOwn(VOCABULARIES, vocabulary)) return null;
  const { words, elsewhere } = VOCABULARIES[vocabulary as VocabularyName] as Vocabulary<string, Elsewhere<string>>;
  if (Object.hasOwn(words, code)) return keyOf(`${vocabulary}.${code}`);
  const there = Object.keys(elsewhere).find((name) => elsewhere[name]?.includes(code));
  if (there === undefined) return null;
  return there === "refusal" ? keyOf(`refusal.${code}.says`) : keyIn(there, code);
}

export function codeWord<V extends VocabularyName>(vocabulary: V, code: CodeIn<V>): WordKey {
  const found = keyIn(vocabulary, code);
  if (found === null) throw new Error(`${vocabulary} has no words for ${code}`);
  return found;
}

export function foreignCodeWord(owner: OpDescription["owner"], code: string): WordKey | null {
  const short = shortOf(owner);
  return keyIn(short, code) ?? keyOf(`refusal.${short}.${code}.says`) ?? keyOf(`refusal.${code}.says`);
}

// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
export function refusalWords({ code, owner = null }: Refused): RefusalWords {
  const at = owner === null ? null : `refusal.${shortOf(owner)}.${code}`;
  const own = at === null ? null : keyOf(`${at}.says`);
  const base = own === null ? `refusal.${code}` : at;
  const nothingWritten = held("refusal.nothing-written");
  if (keyOf(`${base}.says`) === null)
    return {
      says: { key: held("refusal.unworded.says"), values: { code } },
      next: { key: held("refusal.unworded.next") },
      nothingWritten,
    };
  return { says: { key: held(`${base}.says`) }, next: { key: held(`${base}.next`) }, nothingWritten };
}

export function actWords(op: Pick<OpDescription, "name">): ActWords | null {
  const label = keyOf(`act.${op.name}.label`);
  return label === null ? null : { label, does: held(`act.${op.name}.does`) };
}

export function itemKindWords(kind: Pick<ItemKindDescription, "name" | "says">): ItemKindKeys | null {
  const name = keyOf(`item.${kind.name}.name`);
  if (name === null) return null;
  return { name, says: (code) => keyOf(`item.${kind.name}.says.${code}`) };
}
