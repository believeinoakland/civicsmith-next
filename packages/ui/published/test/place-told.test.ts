// A passage that shows something of a rule, as the public page names its place: within the sentence by the page alone, and
// beneath it whole, where that says more; and a side whose figure beneath wasn't found.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, together } from "@civicsmith/ui-shell";
import { contradictionsOf } from "../src/about.ts";
import { readAlone } from "../src/rules.ts";
import { sentencesIn } from "./said.ts";

type Read = Parameters<typeof readAlone>[1];
const LETTER = "ab".repeat(32) as Read["passage"]["document"];
const shown = (extent: Read["passage"]["extent"]) =>
  readAlone(
    { facts: { findings: [], chain: [], materials: [] }, gone: new Set(), published: false },
    { passage: { document: LETTER, extent }, words: "I cancel the contract.", text: "own" },
  );

// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
test("the sentence names the page, and a line beneath it the exact place, of a page alone too", () => {
  const exact = "To check it, look at page 3, counting the file's first page as 1";
  const page = { kind: "pdf-page", ref: "page 3", page: 2 } as const;
  const [says, beneath] = sentencesIn(shown(page));
  assert.ok(says?.includes(", at page 3, labeled page 3:"), says);
  assert.equal(beneath, `${exact}.`);
  const area = sentencesIn(shown({ ...page, rect: [10, 20, 30, 40], space: "user", run: 4 }));
  assert.ok(area[0]?.includes(", at page 3, labeled page 3:"), area[0]);
  assert.equal(
    area[1],
    `${exact}, the area from 10, 20 to 30, 40 in the page's own units, run 4, counting the first as 0.`,
  );
});

test("where the exact place says no more it isn't said twice", () => {
  const line = "screen.published.rule-exact_place";
  assert.ok(!keysIn(shown({ kind: "document", ref: "whole document" })).includes(line));
  assert.ok(!keysIn(shown({ kind: "doc-para", ref: "paragraph 2", para: 1 })).includes(line));
  assert.ok(keysIn(shown({ kind: "doc-para", ref: "paragraph 2", para: 1, run: 0 })).includes(line));
});

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("an amount over a figure that wasn't found in its words is said to rest on one that a member entered", () => {
  const at = { to: "leg", finding: "lease", leg: 0 };
  const counted = (side: object): readonly number[] => {
    const held = { findings: ["lease"], standing: "in_tension", publisherSays: null, acknowledged: null };
    const contradictions = [{ ...held, sides: [{ at, says: "£9,000" }, side] }];
    const facts = { findings: null, chain: null, materials: null, contradictions };
    const keys = keysIn(together(contradictionsOf(facts as never)));
    return ["side-amount-entered", "side-amount-entered-beneath"].map(
      (name) => keys.filter((key) => key === `screen.published.${name}`).length,
    );
  };
  assert.deepEqual(counted({ at, says: "£90,000", beneathNotInText: true }), [0, 1]);
  assert.deepEqual(counted({ at, says: "£90,000", notInText: true }), [1, 0]);
  assert.deepEqual(counted({ at, says: "£90,000" }), [0, 0]);
});
