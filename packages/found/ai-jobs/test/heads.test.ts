// Under which numbers of contracts or cases the sentences of an answer stand apart, and where they don't, since one contract may have two
// numbers. All of it is invented, and no AI is asked.
import assert from "node:assert/strict";
import { test } from "node:test";
import { answerFromRecord } from "../contract.ts";
import { drive, inTurn } from "./driven.ts";
import { HANDED } from "./pin.ts";
import { reply } from "./replies.ts";

const QUESTION = "What is the term, and who signed?";
type Given = { readonly question?: string; readonly former?: string; readonly given?: unknown };
/** The headings of what a reply names, each line in a paper of its own with the title before it: "title :: line". */
function heads(lines: readonly string[], { question = QUESTION, former, given }: Given = {}) {
  const papers = lines.map((one, n) => {
    const [title = "", line = ""] = one.split(" :: ");
    return { id: `p${n}`, title, day: null, pages: [{ address: `p${n}/1`, page: null, text: line }] };
  });
  const asked = answerFromRecord(HANDED, {
    ...{ question, papers, before: null },
    former: former === undefined ? null : { question: former, quotes: [] },
  });
  const all = papers.map((_, n) => `P${n + 1}.1`);
  return drive(asked, inTurn(given ?? reply("all", all))).result.heads;
}
const [ONE, TWO] = ["Contract 1204 :: The term is one year.", "Contract 1377 :: The term is two years."] as const;
const under = (first: string, second: string) => [
  { number: first, lines: [0] },
  { number: second, lines: [1] },
];

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("lines under two numbers of contracts stand apart, each by its own number or else its paper's", () => {
  assert.deepEqual(heads([ONE, TWO]), under("1204", "1377"));
  assert.deepEqual(heads([ONE, TWO, "Letter :: The term began late."]), under("1204", "1377"));
  const own = "Minutes on contract 1204 :: Under contract 1377 the term is two years.";
  assert.deepEqual(heads([ONE, own]), under("1204", "1377"));
  // A year before the number is no contract of which the two are parts.
  const ofOneYear = ["Contract 2051-14 :: The term is one year.", "Agreement 2051-22 :: The term is two years."];
  assert.deepEqual(heads(ofOneYear), under("2051-14", "2051-22"));
});

test("there are none where a question names a number, or where the two may be one contract or of two kinds", () => {
  assert.deepEqual(heads([ONE, TWO], { question: "What is the term of contract 1204?" }), []);
  assert.deepEqual(heads([ONE, TWO], { former: "What is contract 1204 for?" }), []);
  const none: readonly (readonly string[])[] = [
    [ONE],
    ["Contract C-1204 :: The term is one year.", TWO],
    ["Resolution 2051-14 :: The term is one year.", "Contract 2051-22 :: The term is two years."],
    ["Paper No. 1204 :: The term is one year.", "Paper No. 1377 :: The term is two years."],
    ["Contract 1204-1 :: The term is one year.", "Contract 1204-2 :: The term is two years."],
    [ONE, TWO, "Contract 1400 :: The term is three years.", "Contract 1500 :: The term is four years."],
    [ONE, TWO, "Letter :: Contract 1377 replaces contract 1204."],
  ];
  for (const lines of none) assert.deepEqual(heads(lines), [], lines.join(" / "));
  const needing = { ...reply("all", ["P1.1", "P2.1"]), with: [{ lines: ["P2.1"], needs: ["P1.1"] }] };
  assert.deepEqual(heads([ONE, TWO], { given: needing }), []);
  // Each of them answers another thing.
  const parts = [
    { asked: "What is the term", lines: ["P1.1"], whole: true },
    { asked: "who signed", lines: ["P2.1"], whole: true },
  ];
  const signed = "Contract 1377 :: Bly signed.";
  assert.deepEqual(heads([ONE, signed], { given: { parts, with: [], differ: [] } }), []);
});
