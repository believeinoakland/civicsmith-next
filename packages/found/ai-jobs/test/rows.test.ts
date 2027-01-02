// The rows of a table in a paper's text, each a sentence of its own, and prose that only looks like them, which stays whole. All of
// it is invented, and the reply is written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import { answerFromRecord } from "../contract.ts";
import { isHeading, sentencesIn } from "../src/sentences.ts";
import { drive, inTurn } from "./driven.ts";
import { HANDED } from "./pin.ts";

const cutOf = (text: string): readonly string[] => sentencesIn(text).map(({ from, to }) => text.slice(from, to));
const ELM = "Elm Paving 12 March 2051 $4,100.00";
const FIR = "Fir Roofing 14 March 2051 $3,950.00";
const OAK = "Oak Glass 2 April 2051 $12,300.00";

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("each row of a table is a sentence of its own, and so is what stands before the first and behind the last", () => {
  const tables: readonly (readonly string[])[] = [
    [ELM, FIR, OAK],
    // A heading as long as its rows, and a short one.
    ["Vendor Day of payment Amount paid", ELM, FIR, OAK],
    ["Vendor Day Paid", ELM, FIR, OAK, "Total $20,350.00"],
    [ELM, FIR, OAK, "The clerk keeps every bill"],
    // Cells with a tab between them, which may begin with a small letter.
    ["filing fee\t$5", "copying, a page\t$1"],
    ["| Elm         | $4,100 |", "| Fir Roofing | $3,950 |"],
    ["Exhibit A $4,100.00", "Exhibit B $3,950.00"],
    ["12 March 2051 Elm Paving", "14 March 2051 Fir Roofing"],
    // A cell that goes on in the next line stays with its row.
    [`${ELM}\nnorth stair`, FIR, OAK],
  ];
  for (const rows of tables) assert.deepEqual(cutOf(rows.join("\n")), rows);
});

test("prose is cut at no line that only ends or begins as a row does", () => {
  const whole = [
    "The board met on the matter and approved the sum of $4,100.00\nElm Paving was told of it by letter in the same week, and so\nthe work began.",
    // One line alone that shows a cell.
    "The bill for the roof of the town hall came to a total $4,100.00\nElm Paving sent it in the same week to the clerk of the council.",
    "Signed by the clerk\non 12 March 2051\nin the town hall",
    // A condition stays with what it limits, and "not" with what it denies.
    "The term of this Agreement shall begin on\nJuly 1, 2051 and shall not be extended beyond\nJune 30, 2052 unless the Council approves it.",
    "Elm Paving was paid under the first order $4,100.00\nFir Roofing was paid under the second $3,950.00",
    // Two lines with cells, of which the first leads on to the second.
    "Scope\tThe City shall not pay for any part of it to\nElm Paving\tbefore the Council approves the work.",
    // The same where the first ends in the word that limits, or the second begins with it.
    "Late work\tThe City shall not pay for any of it unless\nElm Paving\tshows that the Council approved it.",
    "Late fee for bills\t$25 a day\nunless waived\tby the Council of the City",
  ];
  for (const text of whole) assert.deepEqual(cutOf(text), [text]);
});

test("the mark of an item or a paragraph is no cell", () => {
  const items = ["1.\tThe fee is due", "2.\tThe fee is paid"];
  assert.deepEqual(cutOf(items.join("\n")), items);
  const numbered = [
    "1.1\tThe fee is due when the work is done.",
    "1.2\tThe City shall not pay for any part of it to\nElm Paving before the Council approves the work.",
  ];
  assert.deepEqual(cutOf(numbered.join("\n")), numbered);
});

test("a row is no heading, and a heading that ends in a day is one", () => {
  const isOne = (text: string): readonly boolean[] => sentencesIn(text).map((one) => isHeading(text, one));
  assert.deepEqual(isOne([ELM, FIR, OAK].join("\n")), [false, false, false]);
  assert.deepEqual(isOne("Regular Meeting March 12, 2051\n\nThe board met."), [true, false]);
});

test("a very long line is gone through once", () => {
  // Pieces of 1,500 signs, and the two letters without what stands between them.
  assert.equal(cutOf("1".repeat(119_000)).length, 80);
  assert.deepEqual(cutOf(`a${"\t".repeat(119_000)}b`), ["a", "b"]);
});

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("a question about one row is answered by that row alone", () => {
  const page = { address: "pay/1", page: null, text: [ELM, FIR, OAK].join("\n") };
  const papers = [{ id: "pay", title: "Payments of spring 2051", day: null, pages: [page] }];
  const reply = { answers: "all", sentences: ["P1.2"], differ: [], replaced_or_same: [], not_answered: "" };
  const made = answerFromRecord(HANDED, { question: "What was Fir Roofing paid?", papers, before: null });
  const { sent, result } = drive(made, inTurn(reply));
  assert.equal(sent.length, 1);
  assert.deepEqual([result.answers, result.sentences.map(({ text }) => text)], ["all", [FIR]]);
});
