// What a sentence of the team's own may take from words that only ask.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Cite, caseEvidence, type Evidence, type Sentence } from "@civicsmith/slice-case-document";
import { checkSentences } from "../contract.ts";
import { caseOf, determination, judged, said } from "./support.ts";

const ASKS = ["Did 12 boats leave?", "Was $90,000 paid on May 3, 2026?", "Did Acme sign Resolution No. 14?"];
const open = judged({ outcome: "unclear", questions: ASKS });
const { of, names } = caseEvidence(
  caseOf({ determinations: [determination({ norms: [open], cause: "not_established" })] }),
);
const cites = [{ to: "determination", item: 0 }] as const;
const on = (text: string, as: Sentence["as"] = "fact") =>
  checkSentences([said(text, { cites, as })], { of, names }).map(({ code, said: word }) => [code, word]);

// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
test("what was only asked bears out what a sentence says that the team asked or looked for", () => {
  for (const text of [
    "We asked whether 12 boats left.",
    "The team has asked the clerk whether 12 boats left on May 3, 2026.",
    "We asked whether 12 boats left, and whether $90,000 was paid.",
    "We asked the clerk for Resolution No. 14.",
    "We searched the archive for the 12 boats.",
    "Our team also looked for the 12 boats.",
    "We sought $90,000.",
    "We want to know whether $90,000 was paid.",
    "The calculation asks whether 12 boats left.",
    "We asked the clerk: “Was $90,000 paid on May 3, 2026?”",
  ])
    assert.deepEqual(on(text), [], text);
});

// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
test("and nothing that the sentence states, whoever it names and whatever it asks beside", () => {
  for (const [text, word] of [
    ["We state that $90,000 was paid.", "$90,000"],
    ["The team found that 12 boats left.", "12"],
    ["We asked, and state that $90,000 was paid.", "$90,000"],
    ["We asked whether 12 boats left, and $90,000 was paid.", "$90,000"],
    ["We asked whether 12 boats left and $90,000 was paid.", "$90,000"],
    ["We asked for the papers that 12 boats left.", "12"],
    ["The papers we asked for show that 12 boats left.", "12"],
    ["We ask the court to find that $90,000 was paid.", "$90,000"],
    ["We did not ask whether 12 boats left.", "12"],
    ["We were asked whether 12 boats left.", "12"],
    ["It was asked whether 12 boats left.", "12"],
    ["The project sought $90,000.", "$90,000"],
    ["The team request for $90,000 was granted.", "$90,000"],
    ["We sought to show that 12 boats left.", "12"],
  ] as const)
    assert.deepEqual(on(text), [["sentence_fact_not_cited", word]], text);
  // A quotation's own question mark makes no question of what stands around it.
  const quoting = "We claim that $90,000 was paid: “Did 12 boats leave?”";
  assert.deepEqual(on(quoting, "question"), [["sentence_fact_not_cited", "Did 12 boats leave?"]]);
});

// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
test("what a member wrote beside a question still bears out what the team says, and a question alone shows no fact", () => {
  const cite: Cite = { to: "finding", finding: "lease" };
  const over = (text: string, evidence: Partial<Evidence>) =>
    checkSentences([said(text, { cites: [cite] })], {
      of: () => ({ texts: [], claim: null, role: null, ...evidence }),
      names: [],
    }).map(({ code }) => code);
  const both = { membersWords: ["Did 12 boats leave?", "31 berths"], asked: ["Did 12 boats leave?"] };
  assert.deepEqual(over("We counted 31 berths.", both), []);
  assert.deepEqual(over("We counted 12 boats.", both), ["sentence_fact_not_cited"]);
  const alone = { membersWords: both.asked, asked: both.asked };
  assert.deepEqual(over("We say that no boat left.", alone), ["sentence_unsupported"]);
  assert.deepEqual(over("We asked whether any boat left.", alone), []);
});
