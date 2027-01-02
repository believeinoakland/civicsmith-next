// Where a member is told that two amounts stand for one thing they asked, and where nothing is said. All of it is invented, and no AI is
// asked.
import assert from "node:assert/strict";
import { test } from "node:test";
import { answerFromRecord } from "../contract.ts";
import { drive, inTurn } from "./driven.ts";
import { HANDED } from "./pin.ts";
import { reply } from "./replies.ts";

/** What comes of a reply to a question, each of whose lines is of a paper of its own. A title may stand before a line: "title :: line". */
function came(question: string, lines: readonly string[], given: (all: readonly string[]) => unknown) {
  const papers = lines.map((one, n) => {
    const [line = "", title = `Paper ${n}`] = one.split(" :: ").reverse();
    return { id: `p${n}`, title, day: null, pages: [{ address: `p${n}/1`, page: null, text: line }] };
  });
  const all = papers.map((_, n) => `P${n + 1}.1`);
  return drive(answerFromRecord(HANDED, { question, papers, before: null }), inTurn(given(all))).result;
}
const PAID = "How much was Bly paid?";
const told = (question: string, ...lines: readonly string[]) =>
  came(question, lines, (all) => reply("all", all)).twoAmounts;
const TWO = [[[0], [1]]];

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("two amounts for one thing asked are told, whatever each was done with", () => {
  const [PAYMENT, APPROVED] = ["Bly was paid $4,100.", "The council approved $4,300 for Bly."] as const;
  assert.deepEqual(told(PAID, PAYMENT, APPROVED), TWO);
  // The first word has its capital for that alone.
  assert.deepEqual(told(PAID, "Payment of $4,100 was made.", "Council approved $4,300."), TWO);
  assert.deepEqual(
    told(PAID, "Bly was paid $4,100 on 3 May 2051.", "The council approved $4,300 on 5 June 2051."),
    TWO,
  );
  // A line without an amount silences nothing.
  assert.deepEqual(told(PAID, PAYMENT, APPROVED, "It took about an hour."), TWO);
  // Under two headings each is for itself.
  const apart = came(
    PAID,
    ["Contract 1204 :: Bly was paid $4,100.", `Contract 1204 :: ${APPROVED}`, "Contract 1377 :: Bly was paid $5,000."],
    (all) => reply("all", all),
  );
  assert.deepEqual(apart.heads, [
    { number: "1204", lines: [0, 1] },
    { number: "1377", lines: [2] },
  ]);
  assert.deepEqual(apart.twoAmounts, TWO);
  // One pair that answers two things is told once.
  const question = "How much was Bly paid, and how much was approved?";
  const twice = came(question, [PAYMENT, APPROVED], (lines) => ({
    parts: ["How much was Bly paid", "how much was approved"].map((asked) => ({ asked, lines, whole: true })),
    ...{ with: [], differ: [] },
  }));
  assert.deepEqual([twice.parts.length, twice.twoAmounts], [2, TWO]);
});

test("nothing is said where the two may be one, or for two things, or where the question isn't about money", () => {
  const silent: readonly (readonly string[])[] = [
    ["Bly was paid $4,100.", "Bly was paid $4,300.", "Bly was paid $4,500."],
    ["Bly was paid $1.2 million.", "Bly was paid $1,198,500."],
    ["Bly is paid $900 a month.", "Bly is paid $9,500 a year."],
    ["Bly\t$4,100", "Bly was paid $4,300."],
    ["Bly was paid $4,100.", "Bly was to get $50,000 to $75,000."],
    ["Bly was paid $4,100.", "Bly was to get $50,000-75,000."],
    ["Bly was paid about $4,100.", "Bly was paid $4,300."],
    ["Bly was paid $4,100 for 2051.", "Bly was paid $4,300 for 2052."],
    ["They paid Bly $4,100.", "They paid Osk $4,300."],
    ["Bly was paid $4,100."],
  ];
  for (const lines of silent) assert.deepEqual(told(PAID, ...lines), [], lines.join(" / "));
  assert.deepEqual(told("When was it signed?", "The price is $4,100.", "The price is $4,300."), []);
  // Of two contracts nothing is said though the question names one.
  assert.deepEqual(
    told("What does contract 1204 cost?", "Contract 1204 :: It costs $4,100.", "Contract 1377 :: It costs $4,300."),
    [],
  );
  const two = ["The price is $4,100.", "The price is $4,300."];
  // Where the AI says that they differ, that is told in its place.
  assert.deepEqual(came("What is the price?", two, (all) => reply("all", all, all)).twoAmounts, []);
  // One that only stands beneath another line answers nothing.
  const beneath = { ...reply("all", ["P2.1"]), with: [{ lines: ["P2.1"], needs: ["P1.1"], replaced: ["P1.1"] }] };
  assert.deepEqual(came("What is the price?", two, () => beneath).twoAmounts, []);
});
