// Every code of a package with code has its words, or is listed with why nobody meets it. A package that is given its
// code, or a new code, fails here or in the type-check until this package has the words.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { ItemKindDescription } from "@civicsmith/kernel-notice";
import type { OpDescription } from "@civicsmith/kernel-ops";
import { actWords, findWord, itemKindWords, words } from "../contract.ts";
import type { Elsewhere, Vocabulary } from "../src/bind.ts";
import { shortOf } from "../src/list.ts";
import { ACTS, WARNED_ACTS } from "../src/words/acts.ts";
import { UNMET, VOCABULARIES } from "../src/words/codes/index.ts";
import { ITEMS } from "../src/words/items.ts";
import { REFUSALS } from "../src/words/refusals.ts";
import { REMEDIES } from "../src/words/remedies.ts";
import { codeTypes, packages } from "./contracts.ts";
import { UNMET_TYPES } from "./unmet-types.ts";

const built = packages.filter(({ hasCode }) => hasCode);

/** Everything the built packages declare by a description: their ops, and their kinds of item. */
async function declared(): Promise<{ ops: OpDescription[]; kinds: ItemKindDescription[] }> {
  const ops = new Map<string, OpDescription>();
  const kinds = new Map<string, ItemKindDescription>();
  const seen = new Set<unknown>();
  const look = (value: unknown, depth: number): void => {
    if (typeof value !== "object" || value === null || seen.has(value) || depth > 3) return;
    seen.add(value);
    const { description } = value as { readonly description?: OpDescription | ItemKindDescription };
    if (typeof description === "object" && "nature" in description) ops.set(description.name, description);
    else if (typeof description === "object" && "says" in description) kinds.set(description.name, description);
    else for (const one of Object.values(value)) look(one, depth + 1);
  };
  for (const { name } of built) for (const item of Object.values(await import(name))) look(item, 0);
  return { ops: [...ops.values()], kinds: [...kinds.values()] };
}
const { ops, kinds } = await declared();

test("the ops and the kinds of item of the packages with code are found", () => {
  assert.ok(ops.length > 800);
  assert.ok(kinds.length > 40);
});

// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
test("every act has a name and a sentence of what it does, and no words are left of an act that is gone", () => {
  const acts = ops.filter(({ nature }) => nature !== "look");
  assert.deepEqual(
    acts.filter((op) => actWords(op) === null).map(({ owner, name }) => `${owner} ${name}`),
    [],
    "acts with no words: write them in src/words/acts.ts",
  );
  const names = new Set<string>(acts.map(({ name }) => name));
  assert.deepEqual(
    Object.keys({ ...ACTS, ...WARNED_ACTS, ...REMEDIES }).filter((name) => !names.has(name)),
    [],
  );
});

// canon:a7gkpc — What an act does is protected where the act is signed, terminal, irreversible or outward, since it is the warning before the act
test("what an act does is protected exactly where the act is signed, final, irreversible or outward", () => {
  for (const op of ops) {
    if (op.nature === "look") continue;
    const { weight } = op;
    const warned =
      weight !== null &&
      (weight.neverUndone ||
        weight.effectOutside ||
        weight.rung === "terminal" ||
        weight.rung === "attested" ||
        weight.rung === "irreversible");
    const act = actWords(op);
    assert.ok(act !== null);
    assert.equal(findWord(act.does)?.protected, warned, op.name);
    assert.equal(findWord(act.label)?.protected, true, op.name);
  }
});

test("every kind of item has a name and a sentence for each code it says, and for no other", () => {
  for (const kind of kinds) {
    const found = itemKindWords(kind);
    assert.ok(found !== null, `${kind.name}: write its words in src/words/items.ts`);
    const { says } = ITEMS[kind.name as keyof typeof ITEMS];
    assert.deepEqual(Object.keys(says).sort(), [...kind.says].sort(), kind.name);
    for (const code of kind.says) assert.notEqual(found.says(code), null);
  }
  const names = new Set<string>(kinds.map(({ name }) => name));
  assert.deepEqual(
    Object.keys(ITEMS).filter((name) => !names.has(name)),
    [],
  );
});

test("every package is a dependency, so that one given its code is tested here before it merges", () => {
  const { dependencies, devDependencies } = JSON.parse(
    readFileSync(new URL("../package.json", import.meta.url), "utf8"),
  ) as Record<"dependencies" | "devDependencies", Record<string, string>>;
  const known = { ...dependencies, ...devDependencies };
  assert.deepEqual(
    packages.map(({ name }) => name).filter((name) => !(name in known)),
    [],
  );
});

// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
test("every type of a contract that writes codes has words for them, or is listed with why nobody meets it", () => {
  const said = new Set(Object.values(ITEMS).flatMap(({ says }) => Object.keys(says)));
  const missing: string[] = [];
  const idle: string[] = [];
  for (const { at, name, contract } of built) {
    const short = shortOf(name);
    const known = new Set([...Object.keys(REFUSALS), ...said, ...Object.keys(UNMET[at] ?? {})]);
    for (const [of, one] of Object.entries(VOCABULARIES)) {
      if (of !== short && !of.startsWith(`${short}.`)) continue;
      const { words, elsewhere } = one as Vocabulary<string, Elsewhere<string>>;
      for (const code of [...Object.keys(words), ...Object.values(elsewhere).flat()]) known.add(code);
    }
    const unmet = new Set(Object.values(UNMET_TYPES[at] ?? {}).flat());
    const types = codeTypes(contract);
    for (const [type, codes] of types) {
      const without = codes.filter((code) => !known.has(code));
      if (without.length > 0 && !unmet.has(type)) missing.push(`${at} ${type}: ${without.join(", ")}`);
      if (without.length === 0 && unmet.has(type)) idle.push(`${at} ${type}`);
    }
    for (const type of unmet) if (!types.has(type)) idle.push(`${at} ${type}`);
  }
  assert.deepEqual(missing, [], "write their words in src/words/codes, or list them in test/unmet-types.ts with why");
  assert.deepEqual(idle, [], "listed as met by nobody, and worded or gone");
});

test("the list holds every vocabulary, refusal, act, item and mark", () => {
  assert.ok(words().length > 7000);
});
