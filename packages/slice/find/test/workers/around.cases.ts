// The words around what "find in this" finds in a text.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { findInThis } from "../../contract.ts";
import { world } from "./support.ts";

const LONG = `${"The pier was looked at again. ".repeat(20)}No vote was taken on it that night. ${"The quay stood. ".repeat(40)}`;

export const Cases = casesObject({
  // canon:r36beb — "Find in this", and browse
  // canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
  "a match is given with the words around it, marked where it stands, and one that is all of its text without": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const text = `They paid $1,200 after the vote.\n\nVote\n\n${LONG.trim()}\n`;
    const document = await w.read(text, { name: "minutes.txt" });
    await w.settle();
    const { matches } = await w.done("ann", findInThis, {
      ask: { within: { in: "documents", documents: [document] }, kinds: ["money", "term"], term: "vote" },
      after: null,
      limit: 20,
    });
    const shown = matches.map(({ kind, words, around }) => ({ kind, words, around }));
    const [paid, short, alone, long, ...more] = shown;
    assert.deepEqual([more, alone], [[], { kind: "term", words: "Vote", around: undefined }]);
    const marked = ({ around }: (typeof shown)[number] = { kind: "term", words: "", around: undefined }) =>
      around?.matches.map(({ from, to }) => around.text.slice(from, to));
    assert.deepEqual([paid, short, long].map(marked), [["$1,200"], ["vote"], ["vote"]]);
    for (const one of [paid, short]) {
      assert.equal(one?.around?.text, "They paid $1,200 after the vote.");
      assert.deepEqual([one?.around?.cutBefore, one?.around?.cutAfter], [false, false]);
    }
    const around = long?.around ?? assert.fail("the long text's match has words around it");
    assert.ok(around.text.includes("No vote was taken on it that night.") && around.text.length <= 300);
    assert.deepEqual([around.cutBefore, around.cutAfter], [true, true]);
  },

  // canon:r36beb — "Find in this", and browse
  "a match nearly as long as an excerpt is shown whole among the words that still have room": async (state, env) => {
    const w = await world(state, env);
    const rule = `The office shall publish ${"every report of the harbor and ".repeat(7)}its minutes (each year).`;
    assert.ok(rule.length > 225 && rule.length < 300);
    const text = `${"The quay stood. ".repeat(30)}${rule} ${"The pier was looked at. ".repeat(30).trim()}\n`;
    const document = await w.read(text, { name: "rules.txt" });
    await w.settle();
    const { matches } = await w.done("ann", findInThis, {
      ask: { within: { in: "documents", documents: [document] }, kinds: ["requirements"], term: null },
      after: null,
      limit: 20,
    });
    const [one, ...more] = matches;
    const around = one?.around ?? assert.fail("it has words around it");
    assert.equal(more.length, 0);
    assert.deepEqual(
      around.matches.map(({ from, to }) => around.text.slice(from, to)),
      [one?.words],
    );
    assert.ok(one?.words.startsWith("The office shall") && one.words.length > 225 && around.text.length <= 300);
  },
});
