// Which sentences that an AI says differ are proved to give two amounts or two days, and what stands as its word alone. All of it is
// invented, and no AI is asked.
import assert from "node:assert/strict";
import { test } from "node:test";
import { answerFromRecord } from "../contract.ts";
import { drive, inTurn } from "./driven.ts";
import { HANDED } from "./pin.ts";
import { reply } from "./replies.ts";

/** What comes of one reply that says that these lines, each of a paper of its own, differ. A title may stand before a line: "title: line". */
function differing(...lines: readonly string[]) {
  const papers = lines.map((one, n) => {
    const [line = "", title = `Paper ${n}`] = one.split(" :: ").reverse();
    return { id: `p${n}`, title, day: null, pages: [{ address: `p${n}/1`, page: null, text: line }] };
  });
  const all = papers.map((_, n) => `P${n + 1}.1`);
  const asked = answerFromRecord(HANDED, { question: "What does it cost, and when?", papers, before: null });
  const { sent, result } = drive(asked, inTurn(reply("all", all, all)));
  assert.deepEqual([sent.length, result.answers, result.faults], [1, "all", []]);
  return result;
}

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("two amounts of one kind for one unit are proved, and so are two days", () => {
  const proved: readonly (readonly [by: "amount" | "day", ...lines: readonly string[]])[] = [
    ["amount", "The fence cost $900.", "The fence cost nine hundred fifty dollars ($950)."],
    ["amount", "The rent is $900 a month.", "The rent is $950 per month."],
    ["amount", "The rent is $900 a month.", "The rent is $900 a year."],
    ["amount", "The fence cost $1.2 million.", "The fence cost $1,350,000."],
    ["amount", "The fence cost $900.", "The fence cost $950.", "The fence cost $980."],
    ["day", "The work ended on 3 May 2051.", "The work ended on June 5, 2051."],
    // One alone gives two itself.
    ["amount", "The City pays nine hundred dollars ($950)."],
    ["amount", "The rent is nine hundred dollars ($950) a month."],
    ["day", "The work ended on 3 May 2051, or on 5 May 2051."],
    ["amount", "The fence cost $0.", "The fence cost $950."],
  ];
  for (const [by, ...lines] of proved) assert.deepEqual(differing(...lines).differBy, [by], lines.join(" / "));
});

test("what may be of two things, or one amount that is written or rounded otherwise, stays the AI's word", () => {
  const word: readonly (readonly string[])[] = [
    ["The fence cost $1.2 million.", "The fence cost $1,198,500."],
    ["The fence cost $1,200,000.", "The fence cost $1,198,500."],
    // The one may stand under "in thousands", which the AI didn't name.
    ["The fence cost $950.", "The fence cost $950,000."],
    ["The fence cost $4 1/2 million.", "The fence cost $5,500,000."],
    ["The fence cost ~$900.", "The fence cost $950."],
    ["The fence cost $2 hundred thousand.", "The fence cost $3 hundred thousand."],
    ["The fence cost $500,000.", "The fence cost half a million dollars."],
    ["The fence cost $4.5M.", "The fence cost $4,500,000."],
    ["The rent is $75 a month.", "The rent is $900 a year."],
    ["The rent is $900.", "The rent is $950 a month."],
    ["The fence cost $900.", "The fence cost at most $950."],
    ["Bly has $900.", "Osk has $950."],
    ["In 2051 it cost $900.", "In 2052 it cost $950."],
    ["Contract J-20 :: The fence cost $900.", "Contract J-31 :: The fence cost $950."],
    ["Fence | $900", "Fence | $950"],
    ["The term is 30 days.", "The term is 45 days."],
    ["The work ended on 4/5/2051.", "The work ended on 4 May 2051."],
    ["The work was due on 3 May 2051.", "The work ended on 5 May 2051."],
    // Of three each has to differ from another by proof.
    ["The fence cost $900.", "The fence cost $950.", "The fence cost about $930."],
  ];
  for (const lines of word) {
    const { differ, differBy } = differing(...lines);
    assert.deepEqual([differ, differBy], [[lines.map((_, n) => n)], [null]], lines.join(" / "));
  }
});

test("an amount that is read with a heading isn't proved to be another than one without it", () => {
  const papers = ["Costs in thousands\n\nThe fence cost $950.", "The fence cost $900."].map((text, n) => ({
    ...{ id: `p${n}`, title: `Paper ${n}`, day: null, pages: [{ address: `p${n}/1`, page: null, text }] },
  }));
  const come = (needs: readonly string[]) => {
    const given = { ...reply("all", ["P1.2", "P2.1"], ["P1.2", "P2.1"]), with: [{ lines: ["P1.2"], needs }] };
    return drive(answerFromRecord(HANDED, { question: "What did it cost?", papers, before: null }), inTurn(given));
  };
  assert.deepEqual(come(["P1.1"]).result.differBy, [null]);
  assert.deepEqual(come([]).result.differBy, ["amount"]);
});

// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
test("one line that is said to give a thing in two ways stands as the AI's word where no two amounts or days are found", () => {
  for (const line of [
    "The fence cost $900.",
    "It is the clerk's task, and the mayor's.",
    "It cost $5 million dollars.",
    "The rent is $75 a month, or $900 a year.",
    "It cost $2 hundred thousand dollars ($200,000).",
    "Fence | $900 | $950",
  ]) {
    const { differ, differBy } = differing(line);
    assert.deepEqual([differ, differBy], [[[0]], [null]], line);
  }
});
