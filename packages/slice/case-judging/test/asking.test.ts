// What a sentence of the team's own may take from words that only ask.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Cite, caseEvidence, type Evidence, type Sentence } from "@civicsmith/slice-case-document";
import { checkCaseDocument, checkSentences } from "../contract.ts";
import { caseOf, determination, instant, judged, said } from "./support.ts";

const ASKS = [
  "Did 12 boats leave?",
  "Was $90,000 paid on May 3, 2026?",
  "Did Acme sign Resolution No. 14?",
  "Did John A. Smith pay it?",
  "Were the 12 gates open?",
];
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
    "We asked whether 12 boats left; nobody answered.",
    "We've been asking whether 12 boats left.",
    "We do not know whether 12 boats left.",
    "It remains open whether 12 boats left.",
    "We asked whether 12 boats left, but got no answer.",
    "We asked whether the money owed by Acme was $90,000, and the clerk has not replied.",
    "We wrote to the clerk and asked whether 12 boats left.",
    "It isn't known whether 12 boats left.",
    "We looked for 12 boats, cars and receipts.",
    "We looked for evidence that $90,000 was paid.",
    "We asked the port whether 12 boats left, and it referred us to the clerk.",
    "We asked whether 12 boats left, and looked for them.",
    "We asked whether the 12 gates were open, and the question is still open.",
    "We asked whether $90,000 was given.",
    "We asked whether the county had not given 12 boats.",
  ])
    assert.deepEqual(on(text), [], text);
  for (const text of ["Did 12 boats leave, and was $90,000 paid?", "Did John A. Smith pay it?"])
    assert.deepEqual(on(text, "question"), [], text);
});

// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
test("and nothing that the sentence states, whoever it names and whatever it asks beside", () => {
  for (const [text, word] of [
    ["We state that $90,000 was paid.", "$90,000"],
    ["The team found that 12 boats left.", "12"],
    ["We asked, and state that $90,000 was paid.", "$90,000"],
    ["We asked whether 12 boats left, and $90,000 was paid.", "12"],
    ["We asked whether 12 boats left and $90,000 was paid.", "12"],
    ["We asked for the papers that 12 boats left.", "12"],
    ["The papers we asked for show that 12 boats left.", "12"],
    ["We ask the court to find that $90,000 was paid.", "$90,000"],
    ["We did not ask whether 12 boats left.", "12"],
    ["We were asked whether 12 boats left.", "12"],
    ["It was asked whether 12 boats left.", "12"],
    ["The project sought $90,000.", "$90,000"],
    ["The team request for $90,000 was granted.", "$90,000"],
    ["We sought to show that 12 boats left.", "12"],
    // What a sentence takes as so, or answers, it states.
    ["We looked for the 12 boats that left.", "12"],
    ["We asked for the $90,000 Acme paid.", "$90,000"],
    ["We asked about the $90,000.", "$90,000"],
    ["We asked whether 12 boats left, and they did.", "12"],
    ["We asked whether 12 boats left. It was so.", "12"],
    ["We looked for the 12 boats and found them.", "12"],
    ["We asked whether 12 boats left\n$90,000 was paid.", "12"],
    ["Its team asked whether 12 boats left.", "12"],
    ["We asked whether $90,000 was paid, and the clerk confirmed it.", "$90,000"],
    ["We asked whether $90,000 was paid, which the clerk confirmed.", "$90,000"],
    ["We asked whether anybody noticed that 12 boats left.", "12"],
    ["We asked whether 12 boats left given the $90,000 paid.", "12"],
    ["We asked whether the mayor should resign or not given the $90,000 theft.", "$90,000"],
    // Nothing counts as asked beside a part that is no report, however it answers.
    ["We asked whether 12 boats left. The clerk agreed.", "12"],
    ["We asked whether $90,000 was paid, and nobody disputes it.", "$90,000"],
    ["We know the mayor took bribes, and ask whether $90,000 was paid.", "$90,000"],
    ["We asked how the boats left, and whether there were 12 boats.", "12"],
    // Nor beside one that answers by the word asked, or tells of what it was pointed to.
    ["We asked whether the 12 gates were open, and they are open.", "12"],
    ["We asked whether the clerk had answered the 12 letters, and the clerk never answered.", "12"],
    ["We asked whether 12 boats came back, and they never came back.", "12"],
    ["We asked: “Were the 12 gates open?”, and they are open.", "Were the 12 gates open?"],
    ["We asked whether $90,000 was paid, and the clerk pointed us to the payment.", "$90,000"],
    ["We looked for the 12 boats: success.", "12"],
    ["We asked whether the clerk knew Acme paid $90,000.", "$90,000"],
    ["We state that the clerk lied about whether $90,000 was paid.", "$90,000"],
  ] as const)
    assert.deepEqual(on(text), [["sentence_fact_not_cited", word]], text);
  for (const text of [
    "12 boats left, so why was $90,000 paid?",
    "12 boats left. Who knew?",
    "12 boats left, didn't they?",
  ])
    assert.deepEqual(on(text, "question"), [["sentence_fact_not_cited", "12"]], text);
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
  // The full stop of a company's name ends nothing, and one before a new sentence does; the day of asking needs its proof.
  const ofAcme = { membersWords: ["Did Acme, Inc. pay $90,000?"], asked: ["Did Acme, Inc. pay $90,000?"] };
  assert.deepEqual(over("We asked whether Acme, Inc. paid $90,000.", ofAcme), []);
  assert.deepEqual(over("We asked whether we paid Acme, Inc. The clerk took $90,000.", ofAcme), [
    "sentence_unsupported",
    "sentence_fact_not_cited",
  ]);
  const onDay = { ...ofAcme, texts: ["May 3, 2026"] };
  assert.deepEqual(over("On May 3, 2026 we asked whether $90,000 was paid.", onDay), []);
});

// canon:e67qcz — Absence is recorded
// canon:5bp3ng — Absence at one level is not evidence of absence at the next
// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
test("what a search asked bears out that it was looked for or not found, and never that it isn't so", () => {
  const asked = ["Acme's payment of $90,000 for 12 boats in 2019"];
  const look: Evidence = { texts: ["It was not found."], membersWords: asked, asked, claim: null, role: null };
  const of = (text: string) =>
    checkSentences([said(text, { cites: [{ to: "look", item: 0 }] })], { of: () => look, names: [] }).map((one) => [
      one.code,
      one.said,
    ]);
  for (const text of [
    "We found no payment of $90,000 to Acme.",
    "We found no record that Acme paid $90,000.",
    "We did not find 12 boats.",
    "Nothing was found on Acme.",
    "The archive holds nothing on Acme.",
    "Acme's payment of $90,000 was not found.",
    "We searched for a payment to Acme in 2019 and found nothing.",
    "We searched the archive and found no payment of $90,000.",
    "We have found no payment of $90,000.",
    "We were unable to find a payment of $90,000.",
    "We looked for 12 boats and did not find them.",
    "We found no payment of $90,000, and no mention of Acme.",
    "The archive was searched for a payment of $90,000, and nothing was found.",
  ])
    assert.deepEqual(of(text), [], text);
  for (const [text, word] of [
    ["Acme never paid $90,000.", "$90,000"],
    ["No payment of $90,000 was made.", "$90,000"],
    ["The county has no 2019 lease.", "2019"],
    ["There is no record of a payment of $90,000.", "$90,000"],
    ["The archive shows no reason that $90,000 was paid.", "$90,000"],
    ["We found no payment of $90,000 in the archive, and the clerk hid it.", "$90,000"],
    ["We found no mention of it, and no payment of $90,000 was made.", "$90,000"],
    ["We found no payment of $90,000, though everybody agrees.", "$90,000"],
    ["We did not find the $90,000 Acme paid.", "$90,000"],
    ["Nothing was found, and Acme paid $90,000.", "$90,000"],
    ["Acme was not found guilty of taking $90,000.", "$90,000"],
    ["We state that $90,000 was paid.", "$90,000"],
  ] as const)
    assert.deepEqual(of(text), [["sentence_fact_not_cited", word]], text);
});

// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
test("nor does it bear out more in the statement on what was searched", () => {
  const { searched, statements } = caseOf();
  const cites = [{ to: "look", item: 0 }] as const;
  const scope = [said("12 boats left.", { cites }), said("We searched for 12 boats.", { cites })];
  const looks = [{ level: "internet", asked: "12 boats", outcome: "It was not found.", at: instant() }] as const;
  const faults = checkCaseDocument(caseOf({ searched: { ...searched, looks }, statements: { ...statements, scope } }));
  assert.deepEqual(
    faults.flatMap(({ check, part, sentence }) => (check.startsWith("sentence_") ? [[check, part, sentence]] : [])),
    [["sentence_fact_not_cited", "scope", 0]],
  );
});
