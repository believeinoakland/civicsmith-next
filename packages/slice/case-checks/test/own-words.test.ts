// Which texts of a copy's evidence are put anew for a reader outside: the case's own words, and no document's.
import assert from "node:assert/strict";
import { test } from "node:test";
import { namesCut, ownWordsPut } from "../src/own-words.ts";

const [PAPER, ACCOUNT] = ["a".repeat(64), "b".repeat(64)];
const passage = (capture: string, quoted: string) => ({ capture, quoted });
const FACTS = {
  chain: [
    {
      ...{ key: "f0", question: "asks", claim: "claims", falsifier: { stated: "would show" } },
      grounds: [{ label: "both", statement: "grounds" }],
      legs: [{ passages: [passage(PAPER, "paper"), passage(ACCOUNT, "account")] }],
    },
  ],
  materials: [
    { is: "document", sha256: PAPER, title: "a title" },
    { is: "observation", sha256: ACCOUNT, title: null },
  ],
  determinations: [
    {
      rules: [
        {
          words: "the rule's",
          answers: [
            {
              laid: [
                { shows: { passage: { document: PAPER }, words: "read" } },
                { shows: { passage: { document: ACCOUNT }, words: "told" } },
              ],
            },
          ],
        },
      ],
    },
  ],
  contradictions: [
    {
      publisherSays: "says",
      sides: [
        { at: { to: "leg", finding: "f0", leg: 0 }, says: "claims" },
        { at: { to: "material", material: PAPER }, says: "other paper" },
      ],
    },
  ],
};
type Given = Parameters<typeof ownWordsPut>[0];
const put = (facts: object): readonly string[] => {
  const seen: string[] = [];
  ownWordsPut(facts as unknown as Given, (text) => {
    seen.push(text);
    return text;
  });
  return [...new Set(seen)];
};

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("a claim, its question and grounds, an account quoted and a side that repeats a claim are put, and no document's words", () => {
  const all = put(FACTS);
  for (const own of ["claims", "asks", "would show", "grounds", "account", "told", "says"])
    assert.ok(all.includes(own), own);
  for (const other of ["paper", "read", "the rule's", "other paper", "a title", PAPER])
    assert.ok(!all.includes(other), other);
  const as = (text: string) => `<${text}>`;
  const [one] = ownWordsPut(FACTS as unknown as Given, as).contradictions ?? [];
  assert.deepEqual(
    one?.sides.map((side) => "says" in side && side.says),
    ["<claims>", "other paper"],
  );
  // Nothing tells whose a quotation is while the documents are unread.
  assert.ok(put({ ...FACTS, materials: null }).includes("paper"));
});

// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
test("a name told by title alone is cut from a claim and from a side that repeats it, and stays in a document's words", () => {
  const sides = [
    { at: { to: "leg", finding: "f0", leg: 0 }, says: "Ana Ruiz signed" },
    { at: { to: "material", material: PAPER }, says: "Ana Ruiz wrote" },
  ];
  const facts = { chain: [{ key: "f0", claim: "Ana Ruiz signed" }], contradictions: [{ sides }] };
  const [names, given] = [() => ["Ana Ruiz"], () => []];
  const cut = namesCut({ names, given, inside: names }, { facts } as unknown as Parameters<typeof namesCut>[1]).facts;
  assert.equal(cut.chain?.[0]?.claim, "▮▮▮ signed");
  assert.deepEqual(
    cut.contradictions?.[0]?.sides.map((side) => "says" in side && side.says),
    ["▮▮▮ signed", "Ana Ruiz wrote"],
  );
});
