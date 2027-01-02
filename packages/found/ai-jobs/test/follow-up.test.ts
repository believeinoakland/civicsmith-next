// A question that may lean on the one before it: what an AI is told of that one, and that only the new one is answered.
import assert from "node:assert/strict";
import { test } from "node:test";
import { answerFromRecord, type FormerQuestion, otherWords, type RecordPaper } from "../contract.ts";
import { drive, inTurn, onlyJob } from "./driven.ts";
import { HANDED, pinOf } from "./pin.ts";
import { reply } from "./replies.ts";

const paper = (id: string, title: string, text: string): RecordPaper => ({
  ...{ id, title, day: null },
  pages: [{ address: "page 1", page: 1, text }],
});
const PAYS = "The City pays Bly $189,500.";
const PAPERS = [
  paper("c", "Contract", `${PAYS} It ends in May. Bly signs.`),
  paper("n", "Newsletter", "Bly signs. The City is glad."),
];
const QUESTION = "And when does it end?";
const COST = "What does it cost?";
const before = (...quotes: FormerQuestion["quotes"]): FormerQuestion => ({ question: COST, quotes });
const made = (former: FormerQuestion | null, papers = PAPERS) =>
  answerFromRecord(HANDED, { question: QUESTION, papers, before: null, former });
/** What stands behind the question. */
const behind = (shown: string, end: string) => `A member asks of the team's papers:
And when does it end?

Before this, the member asked:
What does it cost?
${shown}Where the member's question leans on the question before it, as by "it", "they" or "the second one", read it so. Where it doesn't say what it wants to know, as in "And the year after?", it wants to know the same as the question before, of something else. Only the member's question is to be answered${end}.

Which lines of the papers here answer this?`;
const AGAIN =
  ": name one of those lines again only if it answers that one too, or if a line that you name would be misread without it";
const timesIn = (said: string | undefined, words: string): number => (said ?? "").split(words).length - 1;

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("the question before stands behind the question, both times, with the numbers of the lines shown for it here", () => {
  const former = before(
    { paper: "c", text: PAYS },
    // A sentence and the next one, as one quote; and words that are in a line and are no line.
    { paper: "c", text: "It ends\nin May. Bly signs." },
    { paper: "n", text: "signs" },
  );
  const { sent, result } = drive(made(former), inTurn(reply("some", ["P1.2"], [], "What does it cost ... it end")));
  // The newsletter's "Bly signs." was shown to nobody.
  assert.equal(timesIn(sent[0]?.said, behind("The lines shown for it: P1.1, P1.2, P1.3.\n", AGAIN)), 2);
  assert.equal(timesIn(sent[0]?.said, "the words of the member's question that ask for it, copied, with"), 1);
  // Only the new question is answered, and has parts left open.
  assert.deepEqual(result.notAnswered, ["it end"]);
  assert.equal(
    pinOf(onlyJob(made(former)), new Map()),
    "9cb25fff323264676defa0ac8c2a159c39829084e45187f880059456b386d0fa",
  );
});

test("a quote that is no line of the message is told to nobody, and without a question before nothing is said of any", () => {
  const { sent, result } = drive(made(before({ paper: "c", text: "It costs $1." })), inTurn(reply("all", ["P1.2"])));
  assert.equal(timesIn(sent[0]?.said, behind("", "")), 2);
  const alone = drive(made(null), inTurn(reply("all", ["P1.2"])));
  const without = answerFromRecord(HANDED, { question: QUESTION, papers: PAPERS, before: null });
  assert.equal(alone.sent[0]?.said, drive(without, inTurn(reply("all", ["P1.2"]))).sent[0]?.said);
  assert.equal(timesIn(alone.sent[0]?.said, "Before this"), 0);

  // In the second message the line that was named before is the only one of the contract's.
  const papers = [{ ...paper("c", "Contract", ""), pages: [] }, paper("l", "Letter", "It was extended.")];
  const former = before({ paper: "c", text: PAYS }, { paper: "c", text: "It ends in May." });
  const second = answerFromRecord(HANDED, { question: QUESTION, papers, before: result, former });
  assert.equal(timesIn(drive(second, inTurn(reply("none", []))).sent[0]?.said, "\nThe lines shown for it: P1.1.\n"), 2);
});

test("other words are asked for behind both questions, and may have the figures of either", () => {
  const input = { question: "And who mended it?", notAnswered: [], former: "Who made the roof\nin 2051?" };
  const given = { words: ["reroofing 2051", "reroofing 2052"] };
  const { sent, result } = drive(otherWords(HANDED, input), inTurn(given));
  assert.ok(
    sent[0]?.said.startsWith(`A member asks of a team's papers:
And who mended it?
Before this, the member asked: Who made the roof in 2051?
A search found nothing for this part of the member's question: the whole question
The search finds words only as they are written. Which other words might an office's papers use for the same thing? Give at most eight. Use no number, name or fact that these questions don't have.
Answer with one JSON object`),
  );
  assert.deepEqual(
    result.words.map(({ byAi }) => byAi),
    ["reroofing 2051"],
  );
  assert.equal(
    pinOf(onlyJob(otherWords(HANDED, input)), new Map()),
    "fdad339f342aa63aa1a091fddb20d4f8ed55d226b00cde4230c69e619e38e10b",
  );
});
