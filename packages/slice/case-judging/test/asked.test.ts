// What a sentence of a case may take from a question that a determination leaves open.
import assert from "node:assert/strict";
import { test } from "node:test";
import { caseEvidence, type Sentence } from "@civicsmith/slice-case-document";
import { checkCaseDocument, checkSentences } from "../contract.ts";
import { caseOf, determination, judged, said } from "./support.ts";

const open = judged({ outcome: "unclear", questions: ["Did 12 boats leave before the vote?"] });
const DETERMINATIONS = [determination({ norms: [open], cause: "not_established" })];
const cites = [{ to: "determination", item: 0 }] as const;

// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
test("an open question bears out no fact and no opinion, and a question may ask it again", () => {
  const { of, names } = caseEvidence(caseOf({ determinations: DETERMINATIONS }));
  const on = (text: string, as: Sentence["as"] = "fact") =>
    checkSentences([said(text, { cites, as })], { of, names }).map(({ code, said: word }) => [code, word]);
  const unborne = [["sentence_fact_not_cited", "12"]];
  assert.deepEqual(on("12 boats left."), unborne);
  assert.deepEqual(on("12 boats left.", "opinion"), unborne);
  // What is given as a question and asks nothing states it all the same.
  assert.deepEqual(on("12 boats left.", "question"), unborne);
  assert.deepEqual(on("Did 12 boats leave?", "question"), []);
  assert.deepEqual(on("Did 13 boats leave?", "question"), [["sentence_fact_not_cited", "13"]]);
  assert.deepEqual(on("We asked whether 12 boats left."), []);
  // What it states of the act still does.
  assert.deepEqual(on("The Port Board approved the harbor lease."), []);
});

// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
test("and the checks of the case, which the outside checker makes too, refuse such a sentence by its place", () => {
  const account = [said("Did 12 boats leave?", { cites, as: "question" }), said("12 boats left.", { cites })];
  const faults = checkCaseDocument(caseOf({ determinations: DETERMINATIONS, account }));
  assert.deepEqual(
    faults.flatMap(({ check, part, sentence }) => (check.startsWith("sentence_") ? [[check, part, sentence]] : [])),
    [["sentence_fact_not_cited", "account", 1]],
  );
});
