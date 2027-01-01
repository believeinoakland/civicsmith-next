// Another amount or day that the pages have under the number of the contract that an answer stands under.
import assert from "node:assert/strict";
import { test } from "node:test";
import { alsoBeside, type RecordPaper } from "../contract.ts";

const paper = (id: string, title: string, lines: readonly string[]): RecordPaper => ({
  ...{ id, title, day: null },
  pages: [{ address: `${id}/1`, page: 1, text: lines.join("\n\n") }],
});
const [PAYS, ENDS] = ["The City pays $189,500.", "It ends on 30 June 2052."] as const;
const BILLED = "Contract C-7731 was billed at $214,000.";
const TWICE = "C-7731 was billed at $214,000 and at $9,000.";
const SIGNED = "Contract C-7731 was signed on 3 May 2051.";
const OTHER = "Contract C-8000 cost $7,000.";
const PAPERS = [
  paper("a", "Contract C-7731", [PAYS, ENDS]),
  paper("b", "Invoices", [
    ...[BILLED, TWICE, SIGNED, OTHER],
    // The same amount in words; one that may be for either contract, also where the other stands without the word; and no money.
    "Contract C-7731 cost one hundred eighty-nine thousand five hundred dollars.",
    "Contracts C-7731 and C-8000 cost $5,000.",
    "C-20 and C-7731 cost $6,000.",
    "Contract C-7731 Acreage: 12,500",
  ]),
  paper("c", "Copies", [BILLED]),
];
const COST = "What does the Pell Creek contract cost?";

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("only what the question asks for is told, of lines that have the number themselves and something not shown yet", () => {
  type Told = readonly (readonly [number: string, of: string, ...texts: readonly string[]])[];
  const cases: readonly (readonly [question: string, named: readonly (readonly [string, string])[], told: Told])[] = [
    [COST, [["a", PAYS]], [["C-7731", "amount", BILLED, TWICE]]],
    ["When does the Pell Creek contract end?", [["a", ENDS]], [["C-7731", "day", SIGNED]]],
    [
      "How much is paid, and when does it end?",
      [
        ["a", PAYS],
        ["a", ENDS],
      ],
      [
        ["C-7731", "amount", BILLED, TWICE],
        ["C-7731", "day", SIGNED],
      ],
    ],
    ["Who won the Pell Creek contract?", [["a", PAYS]], []],
    // The sentence has no amount, and so no other one stands beside it.
    [COST, [["a", ENDS]], []],
    // A number in the sentence goes before that in its paper's title, and no line has this one alone but the sentence.
    [COST, [["b", OTHER]], []],
  ];
  for (const [question, named, told] of cases) {
    const answer = {
      named: named.map(([id, text]) => ({ paper: id, address: `${id}/1`, text })),
      shown: named.map(([, text]) => text),
    };
    const came = alsoBeside(question, answer, PAPERS);
    assert.deepEqual(
      came.map(({ number, of, sentences }) => [number, of, ...sentences.map(({ text }) => text)]),
      told,
      question,
    );
  }
});

test("what comes next in a paper, where it is shown with a sentence, counts as shown, and each line has its page", () => {
  const named = [{ paper: "a", address: "a/1", text: PAYS }];
  const shown = [`${PAYS}\nIt was raised to $214,000.`];
  assert.deepEqual(alsoBeside(COST, { named, shown }, PAPERS), [
    { number: "C-7731", of: "amount", sentences: [{ paper: "b", address: "b/1", text: TWICE, copies: [] }] },
  ]);
});
