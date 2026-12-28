// Every code of a package with code has its words, or is listed with why nobody meets it. A package that is given its
// code, or a new code, fails here or in the type-check until this package has the words.

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import type { ItemKindDescription } from "@civicsmith/kernel-notice";
import type { OpDescription } from "@civicsmith/kernel-ops";
import { actWords, findWord, itemKindWords, type VocabularyName } from "../contract.ts";
import type { Elsewhere, Vocabulary } from "../src/bind.ts";
import { shortOf } from "../src/list.ts";
import { ACTS, WARNED_ACTS } from "../src/words/acts.ts";
import { UNMET, VOCABULARIES } from "../src/words/codes/index.ts";
import { ITEMS } from "../src/words/items.ts";
import { OWNERS_REFUSALS, REFUSALS } from "../src/words/refusals.ts";
import { REMEDIES } from "../src/words/remedies.ts";
import { refusedByOps } from "./compiled.ts";
import { isBelowTheEdges, namedBy, type Pkg, packages, writtenIn } from "./contracts.ts";
import { READ_AS, SAME_CONDITION, TOLD_AS } from "./read.ts";
import { UNMET_TYPES } from "./unmet-types.ts";

const built = packages.filter(({ isBuilt }) => isBuilt);

/** Where an op is declared: its package's place, and its item in the contract. */
type Declared = { readonly at: string; readonly item: string };

/** Everything the built packages declare by a description: their ops, and their kinds of item; and each op by its name,
 *  with where it is declared. */
async function declared(): Promise<{
  ops: OpDescription[];
  kinds: ItemKindDescription[];
  declaredAs: ReadonlyMap<string, Declared>;
}> {
  const declaredAs = new Map<string, Declared>();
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
  for (const { at, name } of built)
    for (const [item, value] of Object.entries<{ readonly description?: OpDescription } | null>(await import(name))) {
      look(value, 0);
      const description = typeof value === "object" ? value?.description : undefined;
      // One that a package passes on is its owner's.
      if (typeof description === "object" && "nature" in description && description.owner === name)
        declaredAs.set(description.name, { at, item });
    }
  return { ops: [...ops.values()], kinds: [...kinds.values()], declaredAs };
}
const { ops, kinds, declaredAs } = await declared();

test("the ops and the kinds of item of the built packages are found", () => {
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

// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
test("no act is said to be beyond undoing that isn't protected", () => {
  assert.deepEqual(
    Object.entries(ACTS)
      .filter(([, [, does]]) => /\bbe undone\b/.test(does))
      .map(([name]) => name),
    [],
  );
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

test("an edge package is none of those worded here, wherever its folder lies, but the feed", () => {
  for (const tier of ["app", "dist", "e2e", "edge", "ui"]) assert.equal(isBelowTheEdges(tier), false, tier);
  const edges = packages.map(({ at }) => at).filter((at) => !isBelowTheEdges(at.replace(/\/.*/, "")));
  assert.deepEqual(edges, ["ui/feed"]);
});

// ---- the types that write codes ----

const refused = refusedByOps(built);
const REFUSALS_SOURCE = readFileSync(new URL("../src/words/refusals.ts", import.meta.url), "utf8");

/** The package whose ops, items and words a package's codes are met through: another that stands above it, or itself. */
const toldAs = (at: string): string => TOLD_AS[at] ?? at;

/** The codes the package's own vocabularies, or those of the package it is told as, lead to words, or say that nobody
 *  meets. */
function wordedIn({ at, name }: Pkg): ReadonlySet<string> {
  const short = TOLD_AS[at]?.replace(/^.*\//, "") ?? shortOf(name);
  const found = new Set(Object.keys(UNMET[at] ?? {}));
  for (const [of, one] of Object.entries(VOCABULARIES)) {
    if (of !== short && !of.startsWith(`${short}.`)) continue;
    const { words, elsewhere } = one as Vocabulary<string, Elsewhere<string>>;
    for (const code of [...Object.keys(words), ...Object.values(elsewhere).flat()]) found.add(code);
  }
  return found;
}

type Lists = {
  readonly readAs: Readonly<Partial<Record<VocabularyName | "refusal", readonly string[]>>>;
  readonly unmet: Readonly<Record<string, readonly string[]>>;
};
type Judged = {
  /** Types with a code nobody has read: in no vocabulary's `Met`, no refusal of the package's, no item's, no list's. */
  readonly missing: readonly string[];
  /** Listed types that are gone, or that need no list. */
  readonly idle: readonly string[];
  /** The refusals a person meets that the contract declares itself. */
  readonly declares: readonly string[];
};

/** Judges what a package's contract writes. A type's codes have words where its own vocabulary names the type, or one it
 *  is part of; where the package's ops, or what stands before them, refuse with every one; where the package's items say
 *  every one; or where the lists of the tests, read by a session, say whose words they have or why nobody meets them.
 *  That the same text is somebody else's code is never enough. */
function judge(one: Pkg, lists: Lists): Judged {
  const { at, contract } = one;
  const written = writtenIn(contract);
  const words = new URL(`../src/words/codes/${toldAs(at).replace("/", "-")}.ts`, import.meta.url);
  const inVocabulary = namedBy(existsSync(words) ? readFileSync(words, "utf8") : "", one, written);
  const beforeOps = namedBy(REFUSALS_SOURCE, one, written);
  const worded = wordedIn(one);
  const ofOps = new Set([...refused].filter(([op]) => op.startsWith(`${toldAs(at)} `)).flatMap(([, codes]) => codes));
  const ofItems = new Set(
    kinds.filter(({ owner }) => owner === `@civicsmith/${toldAs(at).replace("/", "-")}`).flatMap(({ says }) => says),
  );
  const listed = new Set([...Object.values(lists.readAs), ...Object.values(lists.unmet)].flat());
  const missing: string[] = [];
  const idle = [...listed].filter((type) => (written.get(type)?.codes.length ?? 0) === 0);
  const declares: string[] = [];
  for (const [type, { codes }] of written) {
    if (codes.length === 0) continue;
    const isRefusal = codes.every((code) => ofOps.has(code) || (beforeOps.has(type) && Object.hasOwn(REFUSALS, code)));
    const isWorded = inVocabulary.has(type) && codes.every((code) => worded.has(code));
    if (isRefusal && !isWorded) declares.push(...codes);
    const isBound = isWorded || isRefusal || codes.every((code) => ofItems.has(code));
    if (isBound === listed.has(type)) (isBound ? idle : missing).push(`${type}: ${codes.join(", ")}`);
  }
  return { missing, idle, declares };
}
const listsOf = (at: string): Lists => ({ readAs: READ_AS[at] ?? {}, unmet: UNMET_TYPES[at] ?? {} });

// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
test("every type and every op's answer that writes codes has words for them, or is listed with why nobody meets it", () => {
  const missing: string[] = [];
  const idle: string[] = [];
  for (const one of built) {
    const judged = judge(one, listsOf(one.at));
    missing.push(...judged.missing.map((type) => `${one.at} ${type}`));
    idle.push(...judged.idle.map((type) => `${one.at} ${type}`));
  }
  assert.deepEqual(
    missing,
    [],
    "write their words in src/words/codes and name the type in `Met`; or list the type in test/read.ts with whose words " +
      "it has, or in test/unmet-types.ts with why nobody meets it",
  );
  assert.deepEqual(idle, [], "listed in test/read.ts or test/unmet-types.ts, and bound without it or gone");
  const places = new Set(built.map(({ at }) => at));
  assert.deepEqual(
    [...Object.keys(READ_AS), ...Object.keys(UNMET_TYPES)].filter((at) => !places.has(at)),
    [],
  );
});

test("a new code is found though its text is another package's code, or it stands in an answer or an unexported type", () => {
  const standing = built.find(({ at }) => at === "slice/standing");
  assert.ok(standing !== undefined);
  const contract = `${standing.contract}
export type NewItem = "threat_found" | "asker_left";
export type NewRefusal = "last_owner";
export type NewWord = "no" | "off";
type Inner = "brand_new";
export type Outer = { readonly inner: Inner };
export const newOp: Op<Record<never, never>, { readonly state: "running" | "never_worded" }, never, "look"> = made;
`;
  const { missing } = judge({ ...standing, contract }, listsOf(standing.at));
  assert.deepEqual(
    missing.map((type) => type.split(":")[0]),
    ["NewItem", "NewRefusal", "NewWord", "Inner", "newOp"],
  );
});

/** Whether a vocabulary leads the code to words, or says that nobody meets it. */
function isWordIn(vocabulary: string, code: string, at: string): boolean {
  if (Object.hasOwn(UNMET[at] ?? {}, code)) return true;
  const one = VOCABULARIES[vocabulary as VocabularyName] as Vocabulary<string, Elsewhere<string>>;
  return Object.hasOwn(one.words, code) || Object.values(one.elsewhere).some((codes) => codes.includes(code));
}

test("a type read as another's words has them there for each of its codes", () => {
  for (const one of built) {
    const written = writtenIn(one.contract);
    const own = wordedIn(one);
    for (const [there, types] of Object.entries(READ_AS[one.at] ?? {}))
      for (const type of types)
        for (const code of written.get(type)?.codes ?? []) {
          // A refusal may say beside its code which of two things it means, in the package's own words.
          const has =
            there === "refusal" ? Object.hasOwn(REFUSALS, code) || own.has(code) : isWordIn(there, code, one.at);
          assert.ok(has, `${one.at} ${type}: no words for ${code} in ${there}`);
        }
  }
});

// ---- the refusals ----

// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
test("a refusal that several packages declare was read in each: one condition, or words of the package's own", () => {
  const declared = new Map<string, Set<string>>();
  for (const one of built)
    for (const code of judge(one, listsOf(one.at)).declares)
      declared.set(code, (declared.get(code) ?? new Set()).add(toldAs(one.at)));
  const own = (at: string, code: string): boolean =>
    Object.hasOwn(OWNERS_REFUSALS[at.replace(/^\w+\//, "") as keyof typeof OWNERS_REFUSALS] ?? {}, code);
  const shared = Object.fromEntries(
    [...declared]
      .filter(([, by]) => by.size > 1)
      .map(([code, by]) => [code, [...by].filter((at) => !own(at, code)).sort()] as const)
      .sort(([one], [other]) => (one < other ? -1 : 1)),
  );
  assert.deepEqual(
    shared,
    SAME_CONDITION,
    "read the code's comment in each package named: where it is the condition its sentence says, add the package in " +
      "test/read.ts; where it means something else, write the package's own words in OWNERS_REFUSALS",
  );
});

// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
test("an act's own recommendation is for a code the act may refuse with", () => {
  const items = new Map<string, string>();
  for (const [name, { at, item }] of declaredAs) items.set(name, `${at} ${item}`);
  for (const [act, codes] of Object.entries(REMEDIES)) {
    const may = refused.get(items.get(act) ?? "");
    assert.ok(may !== undefined, `${act}: no such act`);
    for (const code of Object.keys(codes)) assert.ok(may.includes(code), `${act} never refuses with ${code}`);
  }
});

test("the ops the compiler finds are those that run, with their codes", () => {
  assert.deepEqual([...declaredAs.values()].map(({ at, item }) => `${at} ${item}`).sort(), [...refused.keys()].sort());
  assert.ok([...refused.values()].flat().length > 4000);
});
