import assert from "node:assert/strict";
import { test } from "node:test";
import { type Match, type Words, wordsMatch } from "../contract.ts";

const term = (text: string, prefix = false): Match => ({ op: "term", text, prefix }) as const;
const near = (within: number, ...terms: Match[]): Match => ({ op: "near", terms: terms as never, within });

const TEXTS = ["The Water-Main broke", "Résumé of the São Paulo budget, 2026"];

// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
test("words match whole, in any case and without accents; a phrase in order; a prefix at its last word", () => {
  const cases: [Match, boolean][] = [
    [term("water"), true],
    [term("wat"), false],
    [term("wat", true), true],
    [term("water main"), true],
    [term("water ma", true), true],
    [term("wat main", true), false],
    [term("main water"), false],
    [term("RESUME"), true],
    [term("são"), true],
    [term("sa\u0303o"), true],
    [term("2026"), true],
    [term("broke résumé"), false],
  ];
  for (const [match, matches] of cases) assert.equal(wordsMatch(match, TEXTS), matches, JSON.stringify(match));
  assert.equal(wordsMatch(term("water"), []), false);
});

test("the joins hold across all the texts shown, each term within one", () => {
  const cases: [Words, boolean][] = [
    [{ op: "and", of: [term("water"), term("budget")] }, true],
    [{ op: "and", of: [term("water"), term("sewer")] }, false],
    [{ op: "or", of: [term("sewer"), term("budget")] }, true],
    [{ op: "not", of: term("sewer") }, true],
    [{ op: "and", of: [term("water"), { op: "not", of: term("budget") }] }, false],
  ];
  for (const [words, matches] of cases) assert.equal(wordsMatch(words, TEXTS), matches, JSON.stringify(words));
});

// canon:qvabwp — Phrases, a prefix marker, proximity, nested and/or/not and field-limited terms are always available
test("terms are near each other within the distance, in any order, counted between a term's end and the last one's start", () => {
  const text = ["alpha one two three beta", "the water main gamma broke"];
  const cases: [Match, boolean][] = [
    [near(2, term("alpha"), term("beta")), false],
    [near(3, term("alpha"), term("beta")), true],
    [near(3, term("beta"), term("alpha")), true],
    [near(1, term("water main"), term("broke")), true],
    [near(0, term("water main"), term("gamma")), true],
    [near(2, term("wat", true), term("broke")), true],
    [near(100, term("alpha"), term("broke")), false],
    [near(1, term("alpha"), term("two"), term("beta")), false],
  ];
  for (const [match, matches] of cases) assert.equal(wordsMatch(match, text), matches, JSON.stringify(match));
});
