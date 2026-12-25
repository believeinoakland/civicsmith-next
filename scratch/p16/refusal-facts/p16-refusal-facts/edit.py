import re
def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a[:70],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
def cutto(p,a,b,new):
    s=open(p).read(); i=s.index(a); j=s.index(b,i); open(p,'w').write(s[:i]+new+s[j:])

c='packages/kernel/ops/contract.ts'
sub(c,[("  REFUSAL_FACTS as refusalFactsImpl,\n",""),
(" (`RefusalFact`, within `REFUSAL_FACTS`), such"," (`RefusalFact`), such")])
cutto(c,"/** One thing a refusal tells beyond its code","/** Why an item is refused, beyond its code",'''/** One thing a refusal tells beyond its code, so that whoever reads it learns what was wrong: its `name`, one or more
 *  lower-case words of `[a-z0-9]` joined by underscores, such as `size`, `bound`, `field` or `role`; and either its
 *  `value`, a text as it stands, a finite number, or `null` for a thing there is none of; or its `code`, which is bound
 *  to words at the edge, as no value is: runs of `[A-Za-z0-9]` joined by hyphens, underscores, points or strokes, never
 *  prose. `owner` is the package whose code it is, stated wherever that is not the op's owner, since two packages may
 *  mean different things by one code. The name says what the thing is, not which op refuses, so that it reads alike
 *  everywhere. A fact of any other form, or with both a value and a code, is a defect of the op's, and the call throws.
 *
 *  Every fact reaches the caller whole, however many or long, so an op tells what helps the reader and no more: of a text
 *  over its limit its size, never the text. It tells only what the caller may know. A thing hidden from the caller is
 *  never told or hinted at: not by its name, by a count or a size that includes it, or by a fact that is told only where
 *  nothing is hidden. What the op does not know it leaves out. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export type RefusalFact =
  | {
      readonly name: string;
      readonly value: string | number | null;
      readonly code?: never;
      readonly owner?: never;
    }
  | { readonly name: string; readonly code: string; readonly owner?: PackageName; readonly value?: never };

''')

d='packages/kernel/ops/src/dispatch.ts'
sub(d,[('import type { PackageName } from "@civicsmith/kernel-store";','import { type PackageName, parsePackageName } from "@civicsmith/kernel-store";')])
cutto(d,"export const REFUSAL_FACTS","// canon:b1pq6n",'''// A code is told from prose by its form, so that no words are passed on where words are still to be bound.
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
const CODE = /^[A-Za-z0-9]+(?:[-_./][A-Za-z0-9]+)*$/;

// One fact copied to the contract's shape, without anything else it carries.
function factOf({ name, value, code, owner }: RefusalFact): RefusalFact {
  if (typeof name !== "string" || !WORDS.test(name))
    throw new TypeError("ops: a refusal's fact is named by lower-case words");
  if (code === undefined) {
    if (owner !== undefined || !(value === null || typeof value === "string" || Number.isFinite(value)))
      throw new TypeError("ops: a refusal's fact is a text, a finite number, null or a code");
    return Object.freeze({ name, value });
  }
  if (value !== undefined || typeof code !== "string" || !CODE.test(code))
    throw new TypeError("ops: a refusal's fact carries a code of another form, or a value beside it");
  if (owner !== undefined && !parsePackageName(owner).ok)
    throw new TypeError("ops: the owner of a fact's code is named as no package is");
  return Object.freeze({ name, code, ...(owner === undefined ? {} : { owner }) });
}

function factsOf(facts: readonly RefusalFact[]): readonly RefusalFact[] {
  if (!Array.isArray(facts)) throw new TypeError("ops: a refusal tells its facts in a list");
  return Object.freeze(facts.map(factOf));
}

''')
sub('packages/kernel/ops/src/declare.ts',[("an op's name and a target kind are both written so. */","an op's name, a target kind and\n *  the name of a refusal's fact are all written so. */")])

t='packages/kernel/ops/test/dispatch.test.ts'
sub(t,[("  REFUSAL_FACTS,\n",""),
('    { name: "fault", code: "width" },\n  ];\n','    { name: "fault", code: "width", owner: pkg("found-passages") },\n    // Of sentences, or of anything that has no id, an op names each: none is left out, and none cut.\n    ...Array.from({ length: 30 }, (_, at) => ({ name: "sentence", value: `${at} ${"a".repeat(300)}` })),\n  ];\n'),
('  const long = { name: "column", value: `${"a".repeat(198)}\\u{1F4C4}${"b".repeat(50)}` };\n',''),
('[...told.map((fact) => ({ ...fact, project: "PRJ-2026-0009" })), long]','told.map((fact) => ({ ...fact, project: "PRJ-2026-0009" }))'),
('facts: [...told, { name: "column", value: `${"a".repeat(198)}\\u2026` }] }','facts: told }'),
('test("facts past their number, or not of their form, are','test("facts not of their form are'),
('    Array.from({ length: REFUSAL_FACTS.most + 1 }, () => ({ name: "size", value: 1 })),\n',''),
('    [{ name: "fault", code: "" }],\n','    [{ name: "fault", code: "" }],\n    [{ name: "fault", code: "The Vendor name is blank in row 3." }],\n    [{ name: "size", value: 3, code: "over" }],\n    [{ name: "fault", code: "over", owner: "passages" }],\n'),
])

w='packages/edge/words/contract.ts'
sub(w,[('''its code has those `foreignCodeWord` gives for the
 *  op's owner; its value is said as it is given. A name or a code with no words is itself said. */''','''its code has those `foreignCodeWord` gives for
 *  the package the fact names as its owner, else for the op's; its value is said as it is given. A name with no words is
 *  itself said, and so is a code with none, or whose words ask for a value, since a fact carries none beside its code. */''')])

k='packages/edge/words/src/keys.ts'
cutto(k,"/** The sentence that tells a refusal's fact. */","// canon:bectt8",'''/** The words of a fact's code, or `null` where it is said by itself: a sentence that asks for a value has none to take. */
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

''')
sub(k,[("lacksRefusal, ofRefusal, shortOf,","lacksRefusal, ofRefusal, placeholdersOf, shortOf,")])
l='packages/edge/words/src/list.ts'
cutto(l,"/** Runs a look for a word that a refusal","export function withWords",'''/** Runs a look for a word that a refusal is told with, and answers `null` where it met a lack, since what it then found
 *  may be a word of others that means something else. The lack is noted, but where a code will do. */
export function ofRefusal<T>(look: () => T): T | null {
  const wasLacking = isLacking;
  isLacking = false;
  const found = look();
  const met = isLacking;
  isLacking = wasLacking || (met && !isByCode);
  return met ? null : found;
}

''')
sub(l,[("type ByCode<T> =",'''/** What a value takes the place of in a text: `{name}`. */
export const PLACEHOLDER: RegExp = /\\{(\\w+)\\}/g;

/** The names of a text's placeholders, each once. */
// canon:pegcmp — Placeholder
export const placeholdersOf = (text: string): readonly string[] => [
  ...new Set([...text.matchAll(PLACEHOLDER)].map(([, name]) => name as string)),
];

type ByCode<T> =''')])
y='packages/edge/words/src/say.ts'
cutto(y,"const PLACEHOLDER","export const words","")
sub(y,[('import { listed } from "./list.ts";','import { listed, PLACEHOLDER, placeholdersOf } from "./list.ts";')])
