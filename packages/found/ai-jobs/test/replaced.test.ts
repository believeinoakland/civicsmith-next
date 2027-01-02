// Which lines stand as replaced by another, in the AI's word, and where the program lets that word fall. All of it is invented, and no
// AI is asked.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type AnswerFromRecord, answerFromRecord, type RecordPaper } from "../contract.ts";
import { drive, inTurn } from "./driven.ts";
import { HANDED } from "./pin.ts";

const [OLD, NEW] = ["The fee is $90,000.", "The fee is now $101,000."] as const;
const paper = (id: string, day: string | null, lines: readonly string[], title = `Paper ${id}`): RecordPaper => ({
  ...{ id, title, day },
  pages: lines.length === 0 ? [] : [{ address: `${id}/1`, page: null, text: lines.join("\n\n") }],
});
const BOTH = [paper("a", null, [OLD]), paper("b", null, [NEW])];
/** A reply that names these lines for one thing asked, with this beside them. */
const given = (lines: readonly string[], beside: readonly object[], differ: readonly (readonly string[])[] = []) => ({
  ...{ parts: [{ asked: "", lines, whole: true }], with: beside, differ },
});
function came(papers: readonly RecordPaper[], replies: readonly unknown[], before: AnswerFromRecord | null = null) {
  const asked = answerFromRecord(HANDED, { question: "What is the fee?", papers, before });
  const { sent, result } = drive(asked, inTurn(...replies));
  return { result, sent: sent.length, with: result.with, texts: result.sentences.map(({ text }) => text) };
}
const MARKED = [{ lines: [0], needs: [1], replaced: [1] }];
const PLAIN = [{ lines: [0], needs: [1], replaced: [] }];

// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
test("a line that the AI says is replaced is read from any reply, and only the number of no line goes back", () => {
  const withOne = (entry: object) => came(BOTH, [given(["P2.1"], [{ lines: ["P2.1"], ...entry }])]);
  const { texts } = withOne({ needs: ["P1.1"], replaced: ["P1.1"] });
  assert.deepEqual(texts, [NEW, OLD]);
  const cases: readonly (readonly [entry: object, came: typeof MARKED | typeof PLAIN])[] = [
    [{ needs: ["P1.1"], replaced: ["P1.1"] }, MARKED],
    // Without it beside the line that replaces it the old one would be lost.
    [{ needs: [], replaced: ["P1.1"] }, MARKED],
    [{ replaced: "P1.1" }, MARKED],
    [{ needs: ["P1.1"] }, PLAIN],
    ...[null, "", true, false, [], "none", ["P1"], "P1.1 by P2.1"].map(
      (replaced) => [{ needs: ["P1.1"], replaced }, PLAIN] as const,
    ),
  ];
  for (const [entry, expected] of cases) {
    const one = withOne(entry);
    assert.deepEqual([one.sent, one.with], [1, expected], JSON.stringify(entry));
  }
  const right = given(["P2.1"], [{ lines: ["P2.1"], needs: ["P1.1"], replaced: ["P1.1"] }]);
  const wrong = given(["P2.1"], [{ lines: ["P2.1"], needs: ["P1.1"], replaced: ["P1.9"] }]);
  const again = came(BOTH, [wrong, right]);
  assert.deepEqual([again.sent, again.with], [2, MARKED]);
});

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("the mark falls where the line answers or differs, and where only a proposal stands against it", () => {
  const entry = { lines: ["P2.1"], needs: ["P1.1"], replaced: ["P1.1"] };
  const answers = [{ lines: [1], needs: [0], replaced: [] }];
  assert.deepEqual(came(BOTH, [given(["P1.1", "P2.1"], [entry])]).with, answers);
  assert.deepEqual(came(BOTH, [given(["P2.1"], [entry], [["P1.1", "P2.1"]])]).with, answers);

  const STAFF = "Staff recommends a fee of $101,000.";
  assert.deepEqual(came([paper("a", null, [OLD]), paper("b", null, [STAFF])], [given(["P2.1"], [entry])]).with, PLAIN);
  const draft = [paper("a", null, [OLD]), paper("b", null, [NEW], "Draft Amendment No. 2")];
  assert.deepEqual(came(draft, [given(["P2.1"], [entry])]).with, PLAIN);
  // Beside a line that may replace it the proposal only has it beside itself.
  const three = [paper("a", null, [OLD]), paper("b", null, [STAFF]), paper("c", null, [NEW])];
  const two = came(three, [given(["P2.1", "P3.1"], [{ ...entry, lines: ["P2.1", "P3.1"] }])]);
  assert.deepEqual(two.texts, [STAFF, NEW, OLD]);
  assert.deepEqual(two.with, [
    { lines: [1], needs: [2], replaced: [2] },
    { lines: [0], needs: [2], replaced: [] },
  ]);
});

test("no paper replaces a later one, by the earliest day of each line", () => {
  const entry = { lines: ["P2.1"], needs: ["P1.1"], replaced: ["P1.1"] };
  const withDays = (old: string | null, now: string | null) =>
    came([paper("a", old, [OLD]), paper("b", now, [NEW])], [given(["P2.1"], [entry])]).with;
  assert.deepEqual(withDays("3 May 2051", "5 June 2052"), MARKED);
  assert.deepEqual(withDays("5 June 2053", "5 June 2052"), PLAIN);
  assert.deepEqual(withDays("5 June 2053", null), MARKED);
  // A later report repeats the old term.
  const repeated = [
    paper("a", "3 May 2051", [OLD]),
    paper("b", "5 June 2052", [NEW]),
    paper("c", "1 July 2053", [OLD]),
  ];
  const both = ["P1.1", "P3.1"];
  assert.deepEqual(came(repeated, [given(["P2.1"], [{ ...entry, needs: both, replaced: both }])]).with, MARKED);
  // What is said to replace it stood in an earlier paper already.
  const earlier = [paper("a", "3 May 2051", [OLD]), paper("b", "5 June 2052", [NEW]), paper("c", "1 July 2050", [NEW])];
  const lines = ["P2.1", "P3.1"];
  assert.deepEqual(came(earlier, [given(lines, [{ ...entry, lines }])]).with, PLAIN);
});

test("equal words of two papers are marked only where each of them is said to be replaced", () => {
  const papers = [
    paper("a", null, ["The term is one year."], "Contract 1204"),
    paper("b", null, ["The term is now two years."], "Amendment"),
    paper("c", null, ["The term is one year."], "Contract 1377"),
  ];
  const replacing = (...replaced: readonly string[]) =>
    came(papers, [given(["P2.1"], [{ lines: ["P2.1"], needs: ["P1.1", "P3.1"], replaced }])]).with;
  assert.deepEqual(replacing("P1.1"), PLAIN);
  assert.deepEqual(replacing("P1.1", "P3.1"), MARKED);
});

test("a second reply that is silent on a replaced line keeps it beneath what replaced it, where all of that is named again", () => {
  const more = [paper("a", null, []), paper("b", null, []), paper("c", null, ["Bly signed it."])];
  const entry = { lines: ["P2.1"], needs: ["P1.1"], replaced: ["P1.1"] };
  const first = came(BOTH, [given(["P2.1"], [entry])]).result;
  const second = came(more, [given(["P2.1", "P3.1"], [])], first);
  assert.deepEqual(second.texts, [NEW, "Bly signed it.", OLD]);
  assert.deepEqual([second.with, second.result.namedAtFirst], [[{ lines: [0], needs: [2], replaced: [2] }], []]);
  // What the second says of it holds.
  assert.deepEqual(came(more, [given(["P2.1"], [{ lines: ["P2.1"], needs: ["P1.1"] }])], first).with, PLAIN);

  const HEAD = "Section 4 is replaced with the following:";
  const two = came(
    [paper("a", null, [OLD]), paper("b", null, [HEAD, NEW])],
    [given(["P2.1", "P2.2"], [{ ...entry, lines: ["P2.1", "P2.2"] }])],
  );
  assert.deepEqual(two.with, [{ lines: [0, 1], needs: [2], replaced: [2] }]);
  const left = came(more, [given(["P2.2"], [])], two.result);
  assert.deepEqual(left.texts, [NEW, HEAD, OLD]);
  assert.deepEqual([left.with, left.result.namedAtFirst], [[], [1, 2]]);
});

test("no days are counted from a day that only a replaced line gives", () => {
  const papers = ["It is due on 1 May 2051.", "That day no longer holds.", "It was done on 5 July 2051."].map(
    (line, n) => paper(String(n), null, [line]),
  );
  const counted = (replaced: readonly string[]) => {
    const reply = given(["P2.1", "P3.1"], [{ lines: ["P2.1"], needs: ["P1.1"], replaced }]);
    const question = "Was the final inspection done in time?";
    return drive(answerFromRecord(HANDED, { question, papers, before: null }), inTurn(reply)).result.counted;
  };
  assert.deepEqual(counted([]), { from: "2051-05-01", to: "2051-07-05", days: 65, at: [[2], [1]] });
  assert.equal(counted(["P1.1"]), null);
});
