// The two kinds of content of a case, as its text tells them apart: what is stated as fact, and what is somebody's own.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fixedWords } from "@civicsmith/slice-case-words";
import { CASE_FORMAT, caseEvidence, writeCaseDocument } from "../contract.ts";
import { ANA, caseOf, everyForm, instant, said } from "./support.ts";

const words = fixedWords(CASE_FORMAT);

// canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
test("what isn't stated as fact stands behind what it is, speaks of what it cites, and rests on nothing", () => {
  const text = writeCaseDocument(
    caseOf({
      account: [
        said("The lease was approved."),
        said("The Board should have asked first.", { as: "opinion" }),
        said("Who asked for it?", { as: "question", cites: [] }),
      ],
      comments: [{ by: ANA, at: instant(), text: "It reads well." }],
    }),
  );
  for (const one of [
    "The lease was approved. [rests on finding lease]",
    "Opinion of the author: The Board should have asked first. [speaks of finding lease]",
    "A question, which states nothing: Who asked for it?",
    "The team's own reason: It covers one lease.",
    words["section.comments"],
    words["kinds.two"],
    words["kinds.whose"].replace("{publisher}", "ana-ruiz, a member's handle"),
  ])
    assert.equal(text.split(one).length, 2, one);
});

// canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
test("what is recommended in a finding against an office shows nothing", () => {
  const { membersWords = [] } = caseEvidence(everyForm()).of({ to: "finding", finding: "lease" }) ?? {};
  assert.ok(membersWords.includes("The agenda left it out"));
  assert.ok(!membersWords.includes("Put the lease to a vote now"));
});
