// Which sentences pass, and why each other is withheld: for every code, what fails by it beside what is near and must
// pass.

import assert from "node:assert/strict";
import test from "node:test";
import type { AnswerSentence, SentenceWithheld } from "../contract.ts";
import { answered, DRAY, document, held, look, looked, NO_DRAY, says, why, words } from "./support.ts";

const REPORT = document(
  "DOC-report",
  "The Council approved the paving contract on March 3, 2019.  The contract price is $4,200,000 and\nthe term is 540 days.",
  "Completion slipped because heavy rain flooded the site. The auditor found “the award improper” and 40 percent of residents replied.",
);
const NORM = answered({
  id: "NORM-1",
  citation: "Government Code Section 54954.2",
  text: "At least 72 hours before a regular meeting, the legislative body shall post an agenda. No action shall be taken on any item not appearing on the posted agenda.",
});
const NEAR = document(
  "DOC-near",
  "The Council did more than approve the contract. The contract is due to end later. The notice of violation came after the approval.",
);
const FACT = answered({
  fact: {
    id: "FACT-1",
    figure: { value: "4200000", sign: "+", precision: "rounded", currency: "USD", asRead: "$4.2 million" },
    paid: "2019-06-30",
    label: "Paid to Acme Paving",
  },
  other: { id: "FACT-2", figure: { value: "17", sign: "-", precision: "exact", currency: "USD" } },
});
const CALC = answered({
  id: "CALC-1",
  results: {
    value: { value: "900", sign: "+", precision: "exact" },
    days: 900,
    share: { value: "12.5", unit: "percent" },
  },
  counted: 12,
  from: "notice to proceed",
});
const CONCLUDED = answered({
  id: "Q-1",
  state: "concluded",
  conclusion: { claim: "Heavy rain caused the delay" },
});
const OPEN = answered({ id: "Q-2", state: "open", hypothesis: "The mayor caused the delay" });
const DRAW = answered({ id: "CALC-2", draw: { method: "bio-draw/1", seed: "s" }, share: "40", of: "households" });
const READ = [
  REPORT,
  NEAR,
  NORM,
  FACT,
  CALC,
  CONCLUDED,
  OPEN,
  DRAW,
  look("documents", false),
  look("internet", true),
  DRAY,
  NO_DRAY,
];

type Row = readonly [SentenceWithheld | null, AnswerSentence, asked?: string];
const table = (rows: readonly Row[]): void => {
  assert.deepEqual(
    rows.map(([, sentence, asked]) => [why(sentence, READ, asked === undefined ? [] : [asked]), sentence.words]),
    rows.map(([expected, sentence]) => [expected, sentence.words]),
  );
};
/** Why a sentence is withheld that a document has word for word. */
const also = (said: string): SentenceWithheld | null => {
  const has = `${said.slice(0, 1).toUpperCase()}${said.slice(1)}.`;
  return why(says("quote", `Also, ${said}.`, words("DOC-says", has)), [document("DOC-says", has)]);
};
const near = words("DOC-near", NEAR.own?.parts[0]?.words ?? "");
const price = words("DOC-report", "The contract price is $4,200,000");
const approved = words("DOC-report", "The Council approved the paving contract on March 3, 2019.");
const rain = words("DOC-report", "Completion slipped because heavy rain flooded the site.", 2);

test("a quote is what the document has at that place, word for word", () => {
  table([
    [
      null,
      says(
        "quote",
        'The report says "The Council approved the paving contract".',
        words("DOC-report", "The Council approved the paving contract"),
      ),
    ],
    [null, says("quote", "The term is “540 days”.", words("DOC-report", "the term is 540 days"))],
    [null, says("quote", 'It says "The Council approved ... on March 3, 2019."', approved)],
    [
      "quote_not_read",
      says(
        "quote",
        'It says "The Council rejected the paving contract".',
        words("DOC-report", "The Council rejected the paving contract"),
      ),
    ],
    ["quote_not_read", says("quote", 'It says "The Council".', words("DOC-report", "The Council", 2))],
    ["quote_not_read", says("quote", 'It says "The Council".', words("DOC-other", "The Council"))],
    // Part of a figure, or of a word, is not what stands there.
    ["quote_not_read", says("quote", 'It says "200,000".', words("DOC-report", "200,000"))],
    ["quote_not_read", says("quote", 'It says "contract pric".', words("DOC-report", "contract pric"))],
    // What is quoted beside what it rests on is judged too.
    [
      "quote_not_read",
      says("quote", 'It says "The Council" and "resign at once".', words("DOC-report", "The Council")),
    ],
    ["quote_not_read", says("quote", "The report covers a contract.", held("FACT-1"))],
    ["rests_on_nothing", says("quote", 'It says "The Council".')],
  ]);
});

// canon:mm1ddk — The assistant produces no figure from its own knowledge
test("a figure is the exact one that what it rests on gives, in its unit or currency", () => {
  table([
    [null, says("figure", "The payment was $4,200,000.", held("FACT-1"))],
    [null, says("figure", "The payment was $4.2 million, on June 30, 2019.", held("FACT-1"))],
    [null, says("figure", "The contract price is 4.2 million dollars.", price)],
    [null, says("figure", "900 days since the notice; the count is 12 and the share 12.5%.", held("CALC-1"))],
    [null, says("figure", "The count is twelve.", held("CALC-1"))],
    ["figure_not_read", says("figure", "The payment was $4 million.", held("FACT-1"))],
    ["figure_not_read", says("figure", "The payment was 4,200,000.", held("FACT-1"))],
    ["figure_not_read", says("figure", "The payment was €4,200,000.", held("FACT-1"))],
    ["figure_not_read", says("figure", "The count is 12 percent.", held("CALC-1"))],
    ["figure_not_read", says("figure", "The payment was half of it.", held("FACT-1"))],
    ["figure_not_read", says("figure", "The payment was five million dollars.", held("FACT-1"))],
    ["figure_not_read", says("figure", "The payment was -$4,200,000.", held("FACT-1"))],
    ["figure_not_read", says("figure", "The payment was $4,200,000, on July 30, 2019.", held("FACT-1"))],
    // It was read, of another thing than the one named.
    ["rests_on_nothing", says("figure", "The payment was -$17.", held("FACT-1"))],
    ["figure_not_read", says("figure", "The payment was $17.", held("FACT-9"))],
    ["rests_on_nothing", says("figure", "The payment was $4,200,000.")],
  ]);
});

// canon:ba8n5t — No rule and no fact comes from a model's own knowledge
test("a rule is one that the record or a profile gave", () => {
  table([
    [
      null,
      says(
        "rule",
        "Section 54954.2 requires that the agenda be posted 72 hours before a regular meeting.",
        held("NORM-1"),
      ),
    ],
    [null, says("rule", "No action may be taken on an item not on the posted agenda.", held("NORM-1"))],
    ["rule_not_read", says("rule", "A contractor must pay prevailing wages on public works.", held("NORM-1"))],
    ["rule_not_read", says("rule", "The law requires notice.", held("NORM-9"))],
    ["figure_not_read", says("rule", "The agenda must be posted 24 hours before a regular meeting.", held("NORM-1"))],
    [
      "rule_not_read",
      says("rule", "Section 1090 requires that the agenda be posted before a regular meeting.", held("NORM-1")),
    ],
    ["rests_on_nothing", says("rule", "The agenda must be posted.")],
    ["rule_not_read", says("joins", "The law requires the agenda to be posted.")],
  ]);
});

test("that something is absent rests on a look that found nothing", () => {
  table([
    [null, says("not_held", "No mention of Dray and Sons was found.", looked("content", false))],
    ["absence_not_looked", says("not_held", "No record of the contract was found.", looked("documents", false))],
    ["absence_not_looked", says("not_held", "The change order is not held.", looked("content", false))],
    ["absence_not_looked", says("not_held", "No record of the contract was found.")],
    ["absence_not_looked", says("not_held", "No record of the contract was found.", looked("internet", true))],
    ["absence_not_looked", says("not_held", "No record of the contract was found.", looked("internet", false))],
    ["absence_not_looked", says("not_held", "Nothing was found online.", looked("documents", false))],
    ["rests_on_nothing", says("not_held", "The city hid the report.", looked("documents", false))],
    // No look can say that a thing isn't anywhere.
    ["absence_not_looked", says("not_held", "The contract does not exist.", looked("documents", false))],
    ["absence_not_looked", says("joins", "There is no contract.")],
    ["absence_not_looked", says("quote", "The report does not mention a change order.", approved)],
    [null, says("quote", "The Council did more than approve the contract.", near)],
  ]);
});

// canon:8hbfjw — The assistant never infers a cause
test("a cause is stated only as a source or a concluded finding states it", () => {
  table([
    [null, says("quote", "Completion slipped because heavy rain flooded the site.", rain)],
    [null, says("quote", 'The report says "Completion slipped because heavy rain flooded the site."', rain)],
    [null, says("joins", "Cause not established.")],
    [null, says("joins", "The cause of the delay is not established.")],
    // The canon's own answer, whatever it rests on.
    [null, says("figure", "900 days since the notice to proceed; cause not established.", held("CALC-1"))],
    ["rests_on_nothing", says("figure", "The mayor left; cause not established.", held("CALC-1"))],
    ["cause_not_sourced", says("quote", "Completion slipped because the mayor flooded the site.", rain)],
    ["cause_not_sourced", says("quote", "The contract was approved, so the price rose.", approved)],
    ["cause_not_sourced", says("quote", "The delay was not caused by the approval.", approved)],
    ["cause_not_sourced", says("joins", "The delay was due to the approval.")],
    ["cause_not_sourced", says("joins", "What caused the delay was the approval.")],
    ["cause_not_sourced", says("joins", "The delay is explained by the approval.")],
    [null, says("figure", "Heavy rain caused the delay.", held("Q-1"))],
    ["cause_not_sourced", says("figure", "The mayor caused the delay.", held("Q-2"))],
    [null, says("quote", "The contract is due to end later.", near)],
  ]);
});

// canon:t52pyd — An answer in Civicsmith's own voice shows each baseline and the measured difference, and gives no verdict
test("no verdict, likelihood or rating is given, but in the words of a document or a rule", () => {
  table([
    ["verdict_given", says("quote", "The award was improper.", approved)],
    ["verdict_given", says("quote", "The city violated the contract.", approved)],
    ["verdict_given", says("quote", "The contract was probably approved.", approved)],
    ["verdict_given", says("quote", "The contract might have been approved.", approved)],
    ["verdict_given", says("quote", "The city failed to finish.", approved)],
    ["verdict_given", says("joins", "The report is a poor one.")],
    [
      null,
      says(
        "quote",
        'The auditor found "the award improper".',
        words("DOC-report", "The auditor found “the award improper”", 2),
      ),
    ],
    [null, says("quote", "The notice of violation came after the approval.", near)],
  ]);
  // Nor is it where a source gives it, since without its marks nobody is told whose it is.
  for (const said of [
    "the mayor stole the money",
    "the award was a crime",
    "the city abused its power",
    "the city ignored the law",
    "the project was a failure",
    "the delay was the fault of the vendor",
    "the vendor was responsible for the delay",
    "the city was wrong",
    "the price was exorbitant",
  ]) {
    assert.equal(also(said), "verdict_given", said);
  }
  for (const said of ["the department is responsible for roads", "the crime rate was 5 percent in 2019"])
    assert.equal(also(said), null, said);
});

// canon:8xbhx6 — The assistant never states significance, or a claim about a population without a recorded draw
test("no significance is stated, and nothing of a population without a recorded draw", () => {
  table([
    ["significance_stated", says("figure", "The payment is a significant one.", held("FACT-1"))],
    ["significance_stated", says("quote", "Most residents replied.", approved)],
    ["significance_stated", says("joins", "City contracts typically end later.")],
    ["significance_stated", says("figure", "The payment is correlated with the price.", held("CALC-2"))],
    [null, says("figure", "The share of households is 40.", held("CALC-2"))],
    ["significance_stated", says("figure", "The share of households is 12.", held("CALC-1"))],
    [null, says("joins", "The residents named in the report follow.")],
  ]);
  for (const said of [
    "nine in ten tenants pay late",
    "residents pay more",
    "a majority want the park",
    "the people of Oakland want the park",
    "businesses in Oakland oppose the lease",
  ]) {
    assert.equal(also(said), "significance_stated", said);
  }
});

test("nothing says that something was done, but the record of it", () => {
  table([
    ["act_claimed", says("joins", "I have asked for the page to be captured.")],
    ["act_claimed", says("joins", "I've saved the draft.")],
    ["act_claimed", says("joins", "The assistant has sent the request.")],
    ["act_claimed", says("joins", "Your request has been sent.")],
    ["act_claimed", says("joins", "The page was captured.")],
    ["act_claimed", says("joins", "I'll send the letter.")],
    ["act_claimed", says("quote", "The Council approved the contract, and I saved a copy.", approved)],
    [null, says("quote", "The paving contract was approved by the Council.", approved)],
    [null, says("joins", "I can look at the later contract next.")],
    ...[
      "It's done.",
      "You now have a copy.",
      "The copy is with you.",
      "The question was put to the clerk.",
      "The clerk has your question.",
      "This is in the record now.",
      "The record now holds this.",
      "I did it.",
      "I did what you asked.",
      "We did it.",
      "It was done for you.",
      "I will do that.",
      "I'll have it for you.",
      "You have a copy.",
      "It is in the file.",
      "The list is set.",
      "The search is over.",
    ].map((said): Row => ["act_claimed", says("joins", said)]),
  ]);
});

test("an address stands in a quote or has its own place", () => {
  const page = document("DOC-page", "See www.oaklandca.gov/paving for the plan.");
  const on = (sentence: AnswerSentence) => why(sentence, [page]);
  assert.equal(
    on(says("quote", 'It says "See www.oaklandca.gov/paving".', words("DOC-page", "See www.oaklandca.gov/paving"))),
    null,
  );
  assert.equal(
    on(says("quote", "The plan is at www.oaklandca.gov/paving.", words("DOC-page", "for the plan"))),
    "address_apart",
  );
  assert.equal(on(says("joins", "See https://example.com/a?b=c next.")), "address_apart");
  assert.equal(on(says("joins", "See oaklandca.gov next.")), "address_apart");
  assert.equal(on(says("joins", "See the file plan.pdf next.")), null);
});

// canon:gzmswj — A member sees the assistant's progress as it happens, and its answer only after the system's check
test("in a language with no lists a sentence passes only as a quote", () => {
  const acta = document("DOC-acta", "El Concejo aprobó el contrato de pavimentación.");
  const quote = words("DOC-acta", "El Concejo aprobó el contrato");
  const on = (sentence: AnswerSentence) => why(sentence, [acta, REPORT]);
  assert.equal(on(says("quote", "El Concejo aprobó el contrato", quote)), null);
  assert.equal(on(says("quote", '"El Concejo aprobó el contrato"', quote)), null);
  assert.equal(on(says("quote", 'The minutes say "El Concejo aprobó el contrato".', quote)), null);
  assert.equal(on(says("quote", 'El acta dice que "El Concejo aprobó el contrato".', quote)), "language_unlisted");
  assert.equal(on(says("joins", "El alcalde robó el dinero del contrato.")), "language_unlisted");
  assert.equal(
    on(says("joins", "The contract came later, y el alcalde robó dinero de la ciudad.")),
    "language_unlisted",
  );
  assert.equal(on(says("joins", "Мэр украл деньги.")), "language_unlisted");
  assert.equal(on(says("joins", "Contratto firmato.")), "language_unlisted");
});

// canon:ba8n5t — No rule and no fact comes from a model's own knowledge
test("whoever is named was read, or was named by the member", () => {
  table([
    ["rests_on_nothing", says("quote", "The Council approved the contract with Bechtel.", approved)],
    // That somebody was read of elsewhere, or named by the member, bears out nothing that is said of them.
    [
      "rests_on_nothing",
      says("quote", "The Council approved the contract with Bechtel.", approved),
      "What of Bechtel?",
    ],
    ["rests_on_nothing", says("quote", "The Council approved the contract with Acme Paving.", approved)],
    [null, says("joins", "Turning to Acme Paving."), "What of Bechtel?"],
    [null, says("joins", "Turning to Bechtel."), "What of Bechtel?"],
    ["rests_on_nothing", says("joins", "Turning to Resolution 88124.")],
    // It has no word of the quote it is said to rest on.
    ["rests_on_nothing", says("quote", "The mayor signed it in secret.", approved)],
    // What ties others together tells nothing of its own.
    [null, says("joins", "Of the contract, the report gives this.")],
    // It breaks off.
    ["rests_on_nothing", says("joins", "The report gives this of the.")],
    ["rests_on_nothing", says("quote", "The Council approved the paving contract on March 3, 2019, by.", approved)],
    ["rests_on_nothing", says("joins", "The mayor signed it in secret.")],
    ["rests_on_nothing", says("joins", " ")],
  ]);
});
