// Which words a case is refused for: the name, number or day of a sentence, an outcome or a determination that is in
// nothing cited for it, and the piece that doesn't stand in the rule; and a thing's number, which is no day.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { CaseDocument, OpenWords } from "@civicsmith/slice-case-document";
import { checkCaseDocument, checkSentences, checkStated } from "../contract.ts";
import { altered, partsOf, ruled } from "./rules-support.ts";
import { caseOf, said, success } from "./support.ts";

const words = (doc: CaseDocument): readonly unknown[] =>
  checkCaseDocument(doc).flatMap((one) =>
    one.check === "sentence_fact_not_cited" ? [[one.outcome, one.part, one.said]] : [],
  );

// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
test("the words of an outcome or a sentence that nothing cited has are told, and of a fault by no such word none", () => {
  const says = "Leases now go to a vote, by a notice on the Harbour Office's page";
  assert.deepEqual(words(caseOf({ outcomes: [success({ says })] })), [[0, null, "Harbour Office"]]);
  const cites = [{ to: "finding", finding: "lease" }] as const;
  assert.deepEqual(words(caseOf({ account: [said("It cost $9,999.", { cites })] })), [[null, "account", "$9,999"]]);
  const others = checkCaseDocument(caseOf({ title: "", account: [said("Nobody looked.", { cites: [] })] }));
  assert.ok(others.length > 0 && others.every((one) => !("said" in one)));
});

// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
test("each piece said to be open that doesn't stand in the rule is a fault of its own, with its words", () => {
  const open: OpenWords = { words: ["shall keep a copy", "promptly", "shall resign"], says: [], unsettledOn: null };
  const doc = ruled([altered({ open })]);
  const found = checkStated(doc, partsOf(doc)).map((one) => [one.check, one.determination, one.rule, one.words]);
  assert.deepEqual(found, [
    ["rule_words_differ", 0, 0, "promptly"],
    ["rule_words_differ", 0, 0, "shall resign"],
  ]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
test("a paper that names a resolution's number and a month bears out no day, and a sentence may say what it has", () => {
  const cite = { to: "finding", finding: "lease" } as const;
  const on = (text: string, held: string): readonly (string | null)[] =>
    checkSentences([{ text, cites: [cite], as: "fact" }], {
      of: () => ({ texts: [held], claim: null, role: null }),
      names: [],
    }).map((one) => one.said);
  const numbered = "It rests on Resolution 14 of December 2026.";
  assert.deepEqual(on("The lease ended on 14 December 2026.", numbered), ["14 December 2026"]);
  assert.deepEqual(on("The lease ended in December 2026.", numbered), []);
  assert.deepEqual(on("The lease rests on Resolution 14 of December 2026.", numbered), []);
  assert.deepEqual(on("The lease rests on Resolution 15 of December 2026.", numbered), ["15"]);
  // The day beneath a heading and the day on which a paper is signed are days.
  for (const held of [
    "RESOLUTION\n14 December 2026",
    "Port Ellery\n14 of December 2026",
    "signed the 14 of December 2026",
  ])
    assert.deepEqual(on("The lease ended on 14 December 2026.", held), [], held);
});
