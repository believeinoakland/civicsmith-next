import type { ItemKindDescription } from "@civicsmith/kernel-notice";
import type { OpDescription, OutsideBound, RefusalFact } from "@civicsmith/kernel-ops";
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

/** The words of a fact's code: those of its owner's vocabulary of what the fact is called, where it has one, since a code
 *  may mean something else in the owner's other answers. No page is sent a package's words without such a vocabulary. */
function factWord(owner: OpDescription["owner"], name: string, code: string): WordKey | null {
  const its = `${shortOf(owner)}.${name}`;
  return (Object.hasOwn(held().vocabularies, its) ? keyIn(its, code) : null) ?? foreignCodeWord(owner, code);
}

/** The words a look finds for a code that a refusal tells, or `null` where it is said by itself: a sentence that asks for
 *  a value has none to take. */
function toldBy(look: () => WordKey | null): WordKey | null {
  const key = ofRefusal(look);
  const word = key === null ? null : wordAt(key);
  return word === null || placeholdersOf(word.en).length > 0 ? null : key;
}

const orItself = (key: WordKey | null, itself: string): Said | string => (key === null ? itself : { key });
const told = (name: string, value: Said | string | number): Said => ({
  key: mustHave("refusal.fact-told"),
  values: { name: orItself(keyOf(`refusal.fact.${name}`), name), value },
});

/** What counts from zero, where a person counts from one: the fields of a place, but for a slide, which goes by its
 *  number; and which sentence, entry, cite, piece of a file or leg it is, where a leg is told by its place and not by
 *  its key. */
const FROM_ZERO: ReadonlySet<string> = new Set(["page", "para", "table", "shape", "cite", "place", "leg", "index"]);
const counted = <V extends string | number>(name: string, value: V): V | number =>
  typeof value === "number" && FROM_ZERO.has(name) ? value + 1 : value;

/** The name of a field that an owner found wrong, as the owner's form has it, where the list has one: the path by which
 *  the program knows a field is no word of a member's. */
function fieldNamed(owner: OpDescription["owner"] | null, field: string): Said | string {
  return owner === null ? field : orItself(keyOf(`refusal.field.${shortOf(owner)}.${field}`), field);
}

/** The sentence that tells a refusal's fact. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
function factSaid(fact: RefusalFact, opOwner: OpDescription["owner"] | null): Said {
  if (fact.name === "field" && typeof fact.value === "string") return told("field", fieldNamed(opOwner, fact.value));
  if (fact.code === undefined)
    return told(
      fact.name,
      fact.value == null ? { key: mustHave("refusal.fact-none") } : counted(fact.name, fact.value),
    );
  const { name, code, owner = opOwner } = fact;
  return told(name, orItself(owner === null ? null : toldBy(() => factWord(owner, name, code)), code));
}

/** Where the words of each code stand that a refusal tells in a field of its own: a document is held out of use by its
 *  files' safety or because that can't be read, and can't be cited now by `kernel/passages`. */
const WHY = {
  heldFor: ["file-safety", "record-declared", "passages.not-citable"],
  outside: ["passages"],
  browser: ["fetch.browser-fault"],
} as const satisfies Readonly<Record<string, readonly VocabularyName[]>>;
const reasonSaid = (by: keyof typeof WHY, code: string): Said => {
  const found = toldBy(() => WHY[by].reduce<WordKey | null>((key, one) => key ?? keyIn(one, code), null));
  return told("reason", orItself(found, code));
};

/** The sentences that tell what a passage lies outside: its code, the place given, and the figure it is past. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
function outsideSaid({ code, field, value, figure }: OutsideBound): readonly Said[] {
  // The place an item of the envelope stands at is named by a path (`at.para`).
  const name = field?.split(".").at(-1) ?? "value";
  const given = value === undefined ? undefined : counted(name, value);
  return [
    reasonSaid("outside", code),
    ...(given === undefined ? (field === undefined ? [] : [told("field", field)]) : [told(name, given)]),
    ...(typeof figure === "number" ? [told("bound", figure)] : []),
  ];
}

// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
export function refusalWords({ code, op = null, heldFor, outside, browser, facts = [] }: Refused): RefusalWords {
  const short = op === null ? null : shortOf(op.owner);
  // Until it is known whether the owner means something else by the code, the sentence of others may be a wrong one.
  const isOwnerHere = short === null || Object.hasOwn(held().ownersRefusals, short) || held().isWhole;
  const own = short === null ? null : keyOf(`refusal.${short}.${code}.says`);
  const base = own === null ? `refusal.${code}` : `refusal.${short}.${code}`;
  const nothingWritten = mustHave("refusal.nothing-written");
  // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
  const tells = [
    ...(heldFor === undefined ? [] : [reasonSaid("heldFor", heldFor)]),
    ...(outside === undefined ? [] : outsideSaid(outside)),
    ...(browser === undefined ? [] : [reasonSaid("browser", browser)]),
    ...facts.map((fact) => factSaid(fact, op === null ? null : op.owner)),
  ];
  if (!isOwnerHere || keyOf(`${base}.says`) === null) {
    lacksRefusal();
    return {
      says: { key: mustHave("refusal.unworded.says"), values: { code } },
      facts: tells,
      next: { key: mustHave("refusal.unworded.next") },
      nothingWritten,
    };
  }
  const remedy = op === null ? null : keyOf(`act.${op.name}.refused.${code}`);
  return {
    says: { key: mustHave(`${base}.says`) },
    facts: tells,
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
