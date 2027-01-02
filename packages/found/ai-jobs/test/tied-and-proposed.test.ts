// Where a proposal only looks like what was decided, and one contract like two: then nothing is said to be replaced, and there are no
// headings. All of it is invented, and no AI is asked.
import assert from "node:assert/strict";
import { test } from "node:test";
import { answerFromRecord } from "../contract.ts";
import { drive, inTurn } from "./driven.ts";
import { HANDED } from "./pin.ts";
import { reply } from "./replies.ts";

/** A paper of each of these: its title, and its lines. */
function came(question: string, papers: readonly (readonly [title: string, ...lines: string[]])[], given: unknown) {
  const all = papers.map(([title, ...lines], n) => ({
    ...{ id: `p${n}`, title, day: null },
    pages: [{ address: `p${n}/1`, page: null, text: lines.join("\n\n") }],
  }));
  return drive(answerFromRecord(HANDED, { question, papers: all, before: null }), inTurn(given)).result;
}

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("what an agenda says, or a line whose own heading shows that it only recommends, replaces nothing", () => {
  const [OLD, NEW] = ["The fee is $90,000.", "The fee is now $101,000."] as const;
  const beside = (title: string, line: string) => {
    const entry = { lines: ["P2.2"], needs: ["P1.1", "P2.1"], replaced: ["P1.1"] };
    return came(
      "What is the fee?",
      [
        ["Contract", OLD],
        [title, line, NEW],
      ],
      {
        ...{ parts: [{ asked: "", lines: ["P2.2"], whole: true }], with: [entry], differ: [] },
      },
    ).with;
  };
  assert.deepEqual(beside("Amendment", "It is paid in June."), [{ lines: [0], needs: [1, 2], replaced: [1] }]);
  const plain = [{ lines: [0], needs: [1, 2], replaced: [] }];
  assert.deepEqual(beside("Report", "Recommended action"), plain);
  assert.deepEqual(beside("City Council Agenda", "It is paid in June."), plain);
});

test("one contract that has a former number, that its own paper says replaces the other, or that is written another way isn't told as two", () => {
  const heads = (...papers: readonly (readonly [title: string, line: string])[]) =>
    came("What is the term?", papers, reply("all", ["P1.1", "P2.1"])).heads;
  const [ONE, TWO] = ["The term is one year.", "The term is two years."] as const;
  assert.deepEqual(heads(["Contract 1204", "The term is one year (formerly 1117)."], ["Contract 1117", TWO]), []);
  assert.deepEqual(heads(["Contract 1377", "This replaces contract 1204."], ["Contract 1377", TWO]), []);
  assert.deepEqual(heads(["Contract 2051-014", ONE], ["Agreement 51-14", TWO]), []);
});
