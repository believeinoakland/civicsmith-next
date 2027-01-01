// The day that stands in a paper's title line: the paper's own, or a meeting's, which is told as such.
import assert from "node:assert/strict";
import { test } from "node:test";
import { answerFromRecord, dayInWords, type RecordPaper } from "../contract.ts";
import { daysIn } from "../src/days.ts";
import { drive, inTurn } from "./driven.ts";
import { HANDED } from "./pin.ts";

const paper = (id: string, title: string, day: Pick<RecordPaper, "day" | "isMeetingDay">): RecordPaper => ({
  ...{ id, title, ...day },
  pages: [{ address: "a", page: 1, text: `${title} tells of it.` }],
});

// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
test("each title line has its paper's day in words, a meeting's as a meeting's, and above the lines named before too", () => {
  assert.equal(dayInWords("2051-03-04"), "4 March 2051");
  assert.equal(daysIn(dayInWords("2051-12-31"))[0]?.day, "2051-12-31");
  const papers = [
    paper("min", "Minutes", { day: "14 March 2051", isMeetingDay: true }),
    paper("let", "Letter", { day: "2 May 2051", isMeetingDay: false }),
    paper("note", "Note", { day: null }),
  ];
  const question = "Who tells of it?";
  const reply = { answers: "some", sentences: ["P1.1", "P2.1"], differ: [], replaced_or_same: [], not_answered: "" };
  const titles = (said: string) => [...new Set(said.split("\n").filter((line) => /^\[P\d\]/.test(line)))];
  const first = drive(answerFromRecord(HANDED, { question, papers, before: null }), inTurn(reply));
  assert.deepEqual(titles(first.sent[0]?.said ?? ""), [
    "[P1] Minutes (meeting of 14 March 2051; page 1)",
    "[P2] Letter (2 May 2051; page 1)",
    "[P3] Note (page 1)",
  ]);
  // The lines that were named stand first, and then the pages of all three.
  const second = drive(answerFromRecord(HANDED, { question, papers, before: first.result }), inTurn(reply));
  assert.deepEqual(titles(second.sent[0]?.said ?? "").slice(0, 3), [
    "[P1] Minutes (meeting of 14 March 2051)",
    "[P2] Letter (2 May 2051)",
    "[P3] Minutes (meeting of 14 March 2051; page 1)",
  ]);
});
