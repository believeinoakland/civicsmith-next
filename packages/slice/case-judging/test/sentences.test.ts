// The check of a sentence against what it cites.

import assert from "node:assert/strict";
import { test } from "node:test";
import { type Cite, caseEvidence, type Evidence, type Sentence } from "@civicsmith/slice-case-document";
import { checkSentences } from "../contract.ts";
import {
  ANA,
  calculation,
  caseOf,
  complied,
  cure,
  determination,
  document,
  everyForm,
  finding,
  input,
  instant,
  MINUTES,
  MINUTES_ID,
  processorTime,
  said,
} from "./support.ts";

const PASSAGE = "The lease was approved without a vote on March 3, 2024, for $4,200, by Jane Doe of the Parks Board.";
const at = (finding: string): Cite => ({ to: "finding", finding });
const leg = (place: number): Cite => ({ to: "leg", finding: "f1", leg: place });
const held = (texts: string[], over: Partial<Evidence> = {}): Evidence => ({ texts, claim: null, role: null, ...over });
const CLAIM = "The lease was approved without a vote";

const HOLDS = new Map<string, Evidence>([
  [JSON.stringify(at("f1")), held([CLAIM], { claim: { text: CLAIM, adopted: true } })],
  [
    JSON.stringify(at("f2")),
    held(["The lease was a favor"], { claim: { text: "The lease was a favor", adopted: false } }),
  ],
  [JSON.stringify(leg(0)), held([PASSAGE], { role: "supports" })],
  [JSON.stringify(leg(1)), held(["The memo says the Board met."], { role: "cuts_against" })],
]);
const evidence = (texts?: string[], names: string[] = []) => ({
  of: (cite: Cite) => (texts === undefined ? (HOLDS.get(JSON.stringify(cite)) ?? null) : held(texts)),
  names,
});
const codes = (text: string, over: Partial<Sentence> = {}, on = evidence()) =>
  checkSentences([said(text, { cites: [leg(0)], ...over })], on).map(({ code }) => code);
/** What a sentence says that these texts do not hold. */
const missing = (text: string, texts: string[] = [PASSAGE], names: string[] = []): string | null => {
  const [fault, ...more] = checkSentences([said(text, { cites: [leg(0)] })], evidence(texts, names));
  assert.deepEqual(more, []);
  if (fault !== undefined) assert.equal(fault.code, "sentence_fact_not_cited");
  return fault?.said ?? null;
};

// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
test("a fact that cites nothing, or anything the evidence does not hold, is unsupported, each such cite by itself", () => {
  assert.deepEqual(checkSentences([said("Nobody voted.", { cites: [] })], evidence()), [
    { sentence: 0, code: "sentence_unsupported", cite: null, said: null },
  ]);
  const cites = [leg(0), at("f8"), at("f9")];
  assert.deepEqual(
    checkSentences([said("It was approved.", { cites: [leg(0)] }), said("It cost $9.", { cites })], evidence()),
    [at("f8"), at("f9")].map((cite) => ({ sentence: 1, code: "sentence_unsupported", cite, said: null })),
  );
});

// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
test("an opinion, a question and the team's own reason may cite nothing, and are still held to the facts they state", () => {
  for (const as of ["opinion", "question", "own_reason"] as const) {
    assert.deepEqual(codes("Nobody else was looking at it.", { as, cites: [] }), []);
    for (const fact of ["It cost $9,999.", "It began on 2023-05-01.", "We asked John Roe.", "They said “never again”."])
      assert.deepEqual(codes(fact, { as, cites: [] }), ["sentence_fact_not_cited"], fact);
    assert.deepEqual(codes("Is it so?", { as, cites: [at("f9")] }), ["sentence_unsupported"]);
    assert.deepEqual(codes("The lease was not approved without a vote.", { as, cites: [at("f1")] }), [
      "sentence_contradicted",
    ]);
  }
});

// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
test("a figure, a date, a name or a quotation in nothing cited is named, and the same as the evidence states it passes", () => {
  for (const [text, what] of [
    ["The lease cost $9,999.", "$9,999"],
    ["The lease was approved on 2023-05-01.", "2023-05-01"],
    ["The lease was approved by John Roe.", "John Roe"],
    ["The minutes say “approved after a long debate”.", "approved after a long debate"],
  ] as const)
    assert.equal(missing(text), what, text);
  for (const text of [
    "The lease cost $4,200.",
    "It was approved on 2024-03-03.",
    "It was approved in March 2024.",
    "Jane Doe approved it.",
    "The minutes say “approved without a vote”.",
    "The Parks Board approved it.",
    "Nothing here was done properly.",
  ])
    assert.equal(missing(text), null, text);
  // What one cite lacks another may hold.
  assert.deepEqual(codes("The Board approved it for $4,200.", { cites: [leg(1), leg(0)] }), []);
});

test("a date is the same date however either side writes it, and no wider or narrower one", () => {
  const same: [string, string][] = [
    ["It happened on 3 March 2024.", "2024-03-03T10:00:00Z"],
    ["It happened on Mar. 3, 2024.", "On the 3rd of March, 2024"],
    ["It happened on March 3.", "2024-03-03"],
    ["It happened on 3/3/2024.", "March 3, 2024"],
    ["It happened in March.", "2024-03-03"],
    ["It happened in 2024.", "March 3, 2024"],
    ["It ran from 2019-2024.", "2019-06-01 and 2024-01-01"],
    ["In fiscal year 2023-24 it rose.", "FY 2023-24"],
    ["It rose from 2023 to 2024.", "FY 2023-24"],
    ["At 10:30 it ended.", "2024-03-03T10:30:00Z"],
    ["It happened on March 3, 2024.", "MARCH 3, 2024"],
    ["In fiscal year 2024 it rose.", "FY24"],
    ["In fiscal year 2023-24 it rose.", "FY2023-24"],
  ];
  for (const [text, held] of same) assert.equal(missing(text, [held]), null, text);
  const other: [string, string, string][] = [
    ["It happened on March 4, 2024.", "March 3, 2024", "March 4, 2024"],
    ["It happened on March 3, 2024.", "In March 2024", "March 3, 2024"],
    ["It happened on March 3, 2024.", "On March 3", "March 3, 2024"],
    ["It happened in April.", "2024-03-04", "April"],
    ["It happened in 2025.", "March 3, 2024", "2025"],
  ];
  for (const [text, held, what] of other) assert.equal(missing(text, [held]), what, text);
});

test("a figure is the same amount however either side writes it, and an amount of another size or kind is another", () => {
  const same: [string, string][] = [
    ["It cost $4.2 million.", "$4,200,000"],
    ["It cost 4,200,000 dollars.", "$4.2M"],
    ["It cost nine million dollars.", "$9 million"],
    ["It cost $9 million.", "nine million dollars"],
    ["It cost $2 to 3 million.", "$2-3 million"],
    ["It cost $2,000,000.", "$2-3 million"],
    ["It held 3 votes.", "three votes"],
    ["It took 25 percent.", "25%"],
    ["It took 25% of it.", "0.25"],
    ["It cost $4,200.", "4200"],
    ["It cost $4,200.00.", "$4,200"],
    ["There were 412,000 of them.", "four hundred and twelve thousand"],
    ["See the 3rd item.", "nothing"],
    ["Two officials met twice.", "nothing"],
    ["Spending changed by \u22125% that year.", "-5%"],
    ["The balance was -$500.", "-USD 500"],
    ["The change was minus 5%.", "-5%"],
    // What fell by an amount changed by it with a minus sign, and accounts write one in parentheses.
    ["Spending fell by 5% that year.", "-5%"],
    ["The deficit was $500.", "-USD 500"],
    ["Spending changed by -5% that year.", "It fell by 5%"],
    ["The share fell by 5%.", "-0.05"],
    ["It lost ($500).", "-USD 500"],
    ["The change was -5% to -3%.", "-5 to -3 percent"],
    // A dash that breaks off a phrase is no minus.
    ["The bill\u2014$500\u2014was paid.", "$500"],
    ["It rose by 25 percentage points.", "25%"],
    // Rounded, and said to be.
    ["It cost about $2 million.", "$2,013,455"],
    ["It cost more than $2 million.", "$2,013,455"],
    ["It cost nearly $4 million.", "$3,987,654"],
    ["About 25% of it was waived.", "24.6%"],
    ["Less than 1% of it was waived.", "0.4%"],
    ["No more than 1% of it was waived.", "0.4%"],
    ["It cost half a million dollars.", "$500,000"],
    ["That was common in the 1990s.", "nothing"],
  ];
  for (const [text, held] of same) assert.equal(missing(text, [held]), null, `${text} ${held}`);
  const other: [string, string, string][] = [
    ["It cost $4.2 million.", "$4.2 billion", "$4.2 million"],
    ["It cost $4.2 million.", "4.2 miles", "$4.2 million"],
    ["It cost $420.", "$4,200", "$420"],
    ["It cost $42.", "$4.20 and 142", "$42"],
    ["It took 25%.", "25 people", "25%"],
    ["It took 25%.", "about 0.25 miles", "25%"],
    ["It cost €5.", "$5", "€5"],
    ["It cost nine million dollars.", "$8 million", "nine million dollars"],
    ["It held 10-15 people.", "10 people", "15"],
    ["It cost $2k.", "$2", "$2k"],
    // The scale that a range lends its first figure is lent to no other that is written alike.
    ["It cost $2 to 3 million, and they gave back $2.", "$2 million to $3 million", "$2"],
    ["Spending changed by -5% that year.", "5%", "-5%"],
    ["Spending changed by 5% that year.", "-5%", "5%"],
    ["The balance was -$500.", "USD 500", "-$500"],
    ["Spending rose by 5%.", "-5%", "5%"],
    ["Revenue rose 3% and spending fell 5%.", "-3% and -5%", "3%"],
    ["It fell to $500.", "-USD 500", "$500"],
    ["The share changed by 5%.", "-0.05", "5%"],
    ["The bill\u2014$900\u2014was paid.", "$500", "$900"],
    ["It was 25 of them.", "25%", "25"],
    ["It was 25 of them.", "25 percentage points", "25"],
    ["It was 8 of them.", `8${"a".repeat(63)}`, "8"],
    ["It cost $2 million.", "$2,013,455", "$2 million"],
    ["It cost about $2 million.", "$2,600,000", "$2 million"],
    ["It cost more than $2 million.", "$1,900,000", "$2 million"],
    ["It cost nearly $4 million.", "$4,100,000", "$4 million"],
    ["Almost 1% of it was waived.", "0.1%", "1%"],
    ["Not less than 1% of it was waived.", "0.4%", "1%"],
  ];
  for (const [text, held, what] of other) assert.equal(missing(text, [held]), what, `${text} ${held}`);
});

// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
test("a time of day is the same time however either side writes it, and is no count or amount", () => {
  const night = "2024-03-03T22:30:15Z";
  for (const [text, held] of [
    ["It ended at 10:30.", "2024-03-03T10:30:00Z"],
    ["It ended at 22:30:15.", night],
    ["It ended at 10:30 p.m.", night],
    ["It ended at 10:30.", night],
    ["It ended at 10 AM.", "2024-03-03T10:00:00Z"],
    ["It ended at 10 A.M. The clerk left.", "2024-03-03T10:00:00Z"],
    ["It ended at 12:05 am.", "2024-03-03T00:05:00Z"],
    ["It ended at 2024-03-03T22:30.", night],
    ["It says “2024-03-03T22:30:15Z”.", night],
    ["It ended at 10:30.", "It ended at 10:30 p.m."],
  ] as const)
    assert.equal(missing(text, [held]), null, `${text} ${held}`);
  for (const [text, held, what] of [
    ["They cast 10 votes.", "2024-03-03T10:00:00Z", "10"],
    ["They cast 30 votes.", night, "30"],
    ["It cost $10.", "2024-03-03T10:00:00Z", "$10"],
    ["It ended at 10:30 a.m.", night, "10:30 a.m."],
    ["It ended at 10:30 p.m.", "It ended at 10:30", "10:30 p.m."],
    ["It ended at 10:31.", night, "10:31"],
  ] as const)
    assert.equal(missing(text, [held]), what, `${text} ${held}`);
});

// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
test("the number of an edition answers for that edition and for no amount, share or count", () => {
  const every = everyForm();
  const on = (cite: Cite, text: string) =>
    checkSentences([said(text, { cites: [cite] })], caseEvidence(every)).map((fault) => fault.said);
  const before: Cite = { to: "previous_edition" };
  const published: Cite = { to: "leg", finding: "lease", leg: 7 };
  const accepted: Cite = { to: "leg", finding: "lease", leg: 8 };
  for (const [cite, text] of [
    [before, "Edition 1 said that the lease was rushed."],
    [published, "It rests on edition 2 of that case."],
    [accepted, "We accepted edition number 1."],
  ] as const)
    assert.deepEqual(on(cite, text), [], text);
  for (const [cite, text, what] of [
    [before, "In all, 100% of the leases were illegal.", "100%"],
    [before, "It cost $1.", "$1"],
    [before, "It rose 1%.", "1%"],
    [before, "There was 1 vote.", "1"],
    [before, "Edition 2 said that the lease was rushed.", "2"],
    [published, "It took 200% more.", "200%"],
    [published, "It cost 2 dollars.", "2 dollars"],
  ] as const)
    assert.deepEqual(
      on(cite, text).filter((one) => one !== null),
      [what],
      text,
    );
});

// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
test("what a member wrote shows what the team says, and nothing that happened", () => {
  const theirs: Evidence = { texts: [], membersWords: ["An invoice for $2 million"], claim: null, role: null };
  const beside = held(["The Port was asked for its invoices."]);
  const on = (text: string, over: Partial<Sentence> = {}) =>
    checkSentences([said(text, { cites: [at("theirs")], ...over })], {
      of: (cite) => (cite.to === "leg" ? beside : theirs),
      names: [],
    }).map(({ code }) => code);
  assert.deepEqual(on("There is an invoice for $2 million."), ["sentence_unsupported", "sentence_fact_not_cited"]);
  assert.deepEqual(on("It was paid."), ["sentence_unsupported"]);
  assert.deepEqual(on("There is an invoice for $2 million.", { as: "opinion" }), ["sentence_fact_not_cited"]);
  assert.deepEqual(on("Our city said it was $2 million."), ["sentence_unsupported", "sentence_fact_not_cited"]);
  for (const text of [
    "We left out an invoice for $2 million.",
    "This case says nothing of an invoice for $2 million that we didn't get.",
    "An invoice for $2 million was left out.",
    "There is an invoice for $2 million, and we could not open it.",
  ])
    assert.deepEqual(on(text), [], text);
  // Beside evidence it adds nothing to what that shows.
  assert.deepEqual(on("The Port was asked.", { cites: [at("theirs"), leg(0)] }), []);
  assert.deepEqual(on("The Port was asked for $2 million.", { cites: [at("theirs"), leg(0)] }), [
    "sentence_fact_not_cited",
  ]);
});

test("a name is found where it stands, in its parts where a sentence joins two, and never inside another word", () => {
  const found: [string, string][] = [
    ["The clerk told Jane Doe and John Roe.", "John Roe met Jane Doe"],
    ["Yesterday Jane Doe left.", "jane doe"],
    ["It was Mayor Doe’s firm.", "Doe, the mayor"],
    ["He saw Mr. Doe there.", "Doe"],
    ["The U.S. Army came.", "the U.S. Army"],
    ["Approving Jane Doe took a day.", "Jane Doe"],
    ["In March and on Monday I went.", "2024-03-01"],
    ["He told the Commissioners.", "Each Commissioner was told"],
    ["The Harbor Leases ended.", "A harbor lease"],
    ["He told the OPD.", "the Oakland Police Department"],
    ["He told the Oakland Police Department.", "OPD was told"],
  ];
  for (const [text, held] of found) assert.equal(missing(text, [held]), null, text);
  const absent: [string, string, string][] = [
    // Common words are nobody's name, nor what one is short for.
    ["He paid Banks.", "The bank was paid", "Banks"],
    ["He paid Walter Allen Smith.", "It was paid", "Walter Allen Smith"],
    ["He paid Walter Allen Smith.", "THE RENT WAS PAID", "Walter Allen Smith"],
    ["He paid Adams.", "Adam Chen was paid", "Adams"],
    ["He saw Mr. Roe there.", "He saw Mr. Doe", "Roe"],
    ["The payee: Smith.", "A payee", "Smith"],
    ["Smith's firm won.", "A firm", "Smith"],
    ["FEMA paid it.", "It was paid", "FEMA"],
    ["McDonald paid it.", "It was paid", "McDonald"],
    ["They saw Ann there.", "The annual report", "Ann"],
    ["They met Zoë Łuk.", "They met", "Zoë Łuk"],
  ];
  for (const [text, held, what] of absent) assert.equal(missing(text, [held]), what, text);
});

test("the names any sentence may use answer for a name alone, never for a figure, a date or a quotation", () => {
  const names = ["Harbor Watch", "The $4 lease of 2024"];
  assert.equal(missing("We at Harbor Watch looked.", ["x"], names), null);
  assert.equal(missing("It cost $4.", ["x"], names), "$4");
  assert.equal(missing("It began in 2024.", ["x"], names), "2024");
  assert.equal(missing("They call it “Harbor Watch”.", ["x"], names), "Harbor Watch");
});

test("a quotation is held to its words whatever marks or spaces it is written with, and may not begin inside a word", () => {
  for (const text of [
    'It was "approved without a vote."',
    "It was ‘approved without a vote’.",
    "It was 'approved without a vote'.",
    "It was “approved  without a\nvote",
  ])
    assert.equal(missing(text), null, text);
  // What the writer left out of it, or put in brackets, is the writer's.
  assert.equal(
    missing("It was “approved ... on March 3” and “without [any] vote”.", [PASSAGE, "without a vote"]),
    null,
  );
  assert.equal(missing("It was “legal”.", ["It was illegal."]), "legal");
  assert.equal(missing("It was “Approved without a vote”."), "Approved without a vote");
  // An apostrophe opens no quotation.
  assert.equal(missing("The board's vote and the clerks' notes agree."), null);
});

// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
test("a claim said not to be so is contradicted, in any tense and however the denial stands, and the claim as held is not", () => {
  const on = (claim: string, text: string) =>
    checkSentences([said(text, { cites: [at("f")] })], {
      of: () => held([claim, text], { claim: { text: claim, adopted: true } }),
      names: [],
    }).map(({ code }) => code);
  const denied: [string, string][] = [
    [CLAIM, "The lease was not approved without a vote."],
    [CLAIM, "The lease was approved with a vote."],
    [CLAIM, "The lease wasn't approved without a vote."],
    [CLAIM, "It is not true that the lease was approved without a vote."],
    [CLAIM, "There is no evidence that the lease was approved without a vote."],
    [CLAIM, "That the lease was approved without a vote is false."],
    ["The board voted on the lease", "The board did not vote on the lease."],
    ["The Port paid the vendor", "The Port never paid the vendor."],
    ["The board did not vote on the lease", "The board voted on the lease."],
    ["There was no vote", "There was a vote."],
    // What a denial's tense brings, or a verb's own change, is no other word.
    ["The board voted on the lease", "The board has not voted on the lease."],
    ["The board voted on the lease", "The board had never voted on the lease."],
    ["The board voted on the lease", "The board was not voting on the lease."],
    [CLAIM, "The lease is approved with a vote."],
    [CLAIM, "The lease has been approved with a vote."],
    ["The fees were waived", "The fees are not waived."],
    ["The board had a quorum", "The board did not have a quorum."],
    ["The board had a quorum", "The board had no quorum."],
    ["The rent rose", "The rent did not rise."],
    ["The Port used the fund", "The Port did not use the fund."],
    ["The work exceeded the budget", "The work did not exceed the budget."],
    ["The Port controlled the berth", "The Port does not control the berth."],
    ["The public could attend", "The public cannot attend."],
  ];
  for (const [claim, text] of denied) assert.deepEqual(on(claim, text), ["sentence_contradicted"], text);
  const kept: [string, string][] = [
    [CLAIM, "The lease was approved without a vote."],
    [CLAIM, "A lease was approved without a vote."],
    [CLAIM, "There is no doubt that the lease was approved without a vote."],
    [CLAIM, "Members did not object; the lease was approved without a vote."],
    ["The board did not vote on the lease", "The board didn’t vote on the lease."],
    ["The board voted on the lease", "The board has voted on the lease."],
    ["The board voted on the lease", "The board has no vote on the lease."],
    // What is still to come denies nothing of what was.
    ["The board voted on the lease", "The board will not vote on the lease."],
    ["Fraud", "It was not fraud."],
  ];
  for (const [claim, text] of kept) assert.deepEqual(on(claim, text), [], text);
});

// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
test("a finding's claim is no more denied by citing a leg that rests on the finding than by citing the finding", () => {
  const evidence = caseEvidence(everyForm());
  for (const cite of [
    { to: "finding", finding: "dredging" },
    { to: "leg", finding: "lease", leg: 5 },
  ] as const) {
    const on = (text: string) =>
      checkSentences([said(text, { cites: [cite] })], evidence).flatMap(({ code }) =>
        code === "sentence_contradicted" ? [code] : [],
      );
    assert.deepEqual(on("The dredging did not cost nine million dollars."), ["sentence_contradicted"], cite.to);
    assert.deepEqual(on("The dredging cost nine million dollars."), [], cite.to);
  }
});

// canon:bas156 — Published case
test("a sentence may give the day an unnamed source's document came in, as its receipt does, and no other", () => {
  const every = everyForm();
  const cite = { to: "material", material: every.materials[2]?.sha256 as never } as const;
  const on = (text: string) =>
    checkSentences([said(text, { cites: [cite] })], caseEvidence(every)).map(({ code }) => code);
  assert.deepEqual(on("The memo came in on April 9, 2024."), []);
  assert.deepEqual(on("The memo came in on April 8, 2024."), ["sentence_fact_not_cited"]);
  assert.deepEqual(on("The project held the memo on April 13, 2024."), []);
});

// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
test("a sentence that says a determination found what it did not is contradicted, and one that says it as open or of another is not", () => {
  const doc = caseOf({ determinations: [determination(), complied()], outcomes: [cure()] });
  const [breach, kept]: readonly Cite[] = [
    { to: "determination", item: 0 },
    { to: "determination", item: 1 },
  ];
  assert.ok(breach && kept);
  const on = (text: string, ...cites: Cite[]) =>
    checkSentences([said(text, { cites })], caseEvidence(doc)).flatMap(({ code, cite }) =>
      code === "sentence_contradicted" ? [cite] : [],
    );
  for (const text of [
    "The team determined that the act was compliant.",
    "The act was fully compliant.",
    "The act was found to be in compliance.",
    "The Board complied with the rules.",
  ]) {
    assert.deepEqual(on(text, breach), [breach], text);
    assert.deepEqual(on(text, kept), [], text);
    assert.deepEqual(on(text, breach, kept), [], text);
    assert.deepEqual(on(text, breach, { to: "outcome", item: 0 }), [], text);
  }
  for (const text of [
    "The act was noncompliant.",
    "The act was found non-compliant.",
    "The act wasn't compliant.",
    "The Board did not comply.",
    "The Board has not complied.",
  ]) {
    assert.deepEqual(on(text, kept), [kept], text);
    assert.deepEqual(on(text, breach), [], text);
  }
  for (const text of [
    "The team did not find that the act was compliant.",
    "We asked whether the act was compliant.",
    "The Board said that it was compliant.",
    "The Board has since complied.",
    "A compliant lease goes to a vote.",
    "Was the act compliant?",
    "\u201cThe act was compliant,\u201d the Board wrote.",
  ])
    assert.deepEqual(on(text, breach), [], text);
});

// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
test("a claim not adopted and stated as established is contradicted, and one said to be open is not", () => {
  assert.deepEqual(codes("This established that the lease was a favor.", { cites: [at("f2")] }), [
    "sentence_contradicted",
  ]);
  assert.deepEqual(codes("We have not established that the lease was a favor.", { cites: [at("f2")] }), []);
  assert.deepEqual(codes("Whether the lease was a favor is open.", { cites: [at("f2")] }), []);
});

// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
test("a leg that cuts against a finding read as supporting it is contradicted, and one read as cutting is not", () => {
  assert.deepEqual(codes("The memo supports it.", { cites: [leg(1)] }), ["sentence_contradicted"]);
  assert.deepEqual(codes("The memo shows the board met.", { cites: [leg(1)] }), ["sentence_contradicted"]);
  for (const text of [
    "The memo cuts against it.",
    "The memo does not support it.",
    "The memo says the board met, though it shows no vote.",
  ])
    assert.deepEqual(codes(text, { cites: [leg(1)] }), [], text);
  assert.deepEqual(codes("The minutes show it.", { cites: [leg(0)] }), []);
});

test("a material holds the day it was relied on with nothing outside the team to vouch for it", () => {
  const material = document(MINUTES, MINUTES_ID, {
    selfAttested: { by: ANA, at: instant("2026-08-17T09:00:00Z"), reason: "No timestamp came" },
  });
  const cites: Cite[] = [{ to: "material", material: MINUTES }];
  const told = said("It was relied on by itself on 2026-08-17.", { cites });
  assert.deepEqual(checkSentences([told], caseEvidence(caseOf({ materials: [material] }))), []);
});

test("a calculation's results are held as they are printed, a share as the percentage it is", () => {
  const doc = caseOf({ calculations: [calculation()] });
  const cites: Cite[] = [{ to: "calculation", calculation: calculation().calculation }];
  const on = (text: string) => checkSentences([said(text, { cites })], caseEvidence(doc)).map((fault) => fault.said);
  assert.deepEqual(on("A share of 25% was waived, $1.05 million of $4.2 million."), []);
  assert.deepEqual(on("A share of 26% was waived."), ["26%"]);
  assert.deepEqual(on("A share of €4.2 million was waived."), ["€4.2 million"]);
  // How many rows were set aside, and what it was given as a figure, are printed with it.
  const { results } = calculation();
  const made = calculation({
    inputs: [input({ name: "threshold", is: "figure" })],
    results: { ...results, undeterminedRows: 12, output: { is: "comparison", stands: "lower" } },
  });
  const beside = (text: string) =>
    checkSentences([said(text, { cites })], caseEvidence(caseOf({ calculations: [made] }))).map((fault) => fault.said);
  assert.deepEqual(beside("The table set aside 12 rows, and the rest came to less than $93.50."), []);
  assert.deepEqual(beside("The table set aside 13 rows, and the rest came to less than $94."), ["13"]);
  // What it counts, over what period, and what was left out of it are printed with it too.
  const money = calculation({
    terms: { counts: "Rent", population: "All 40 berths", definition: null, measuresOn: null },
    moneyFacts: { withdrawn: 7, transfers: true },
  });
  const told = (text: string) =>
    checkSentences([said(text, { cites })], caseEvidence(caseOf({ calculations: [money] }))).map((fault) => fault.said);
  assert.deepEqual(told("Of 40 berths in 2024, 7 withdrawn facts were left out."), []);
  assert.deepEqual(told("Of 41 berths in 2024, 7 withdrawn facts were left out."), ["41"]);
  assert.deepEqual(told("Of 40 berths in 2023, 7 withdrawn facts were left out."), ["2023"]);
  assert.deepEqual(told("Of 40 berths in 2024, 8 withdrawn facts were left out."), ["8"]);
  // The note of how it was worked out is its author's word, and no evidence of a figure.
  const noted = calculation({ methodNote: "There were 55 berths" });
  const claims = checkSentences(
    [said("There were 55 berths.", { cites })],
    caseEvidence(caseOf({ calculations: [noted] })),
  );
  assert.deepEqual(
    claims.map((fault) => fault.said),
    ["55"],
  );
  // A share rounded in its recipe is still the share a sentence says it is.
  const third = { value: "0.33", sign: "+", precision: "rounded" } as const;
  const rounded = { ...calculation().results, output: { is: "figure", figure: third } } as const;
  const thirds = caseEvidence(caseOf({ calculations: [calculation({ results: rounded })] }));
  assert.deepEqual(checkSentences([said("A share of 33% was waived.", { cites })], thirds), []);
});

test("a sentence made to be slow to read is read", () => {
  const long = 200_000;
  for (const text of ["‘", "“", " 'a", "A ", "A'", "1,", "3/", "one ", "Jan ", "$", "not "].map((one) =>
    one.repeat(long),
  ))
    checkSentences([said(text, { cites: [at("f1")] })], evidence());
});

test("many sentences that cite one long text are read as fast as the text and they are long", () => {
  const words = Array.from({ length: 60_000 }, (_, place) => `Harbor${place % 5000} lease${place}`);
  const claim = words.join(" ");
  const doc = caseOf({ chain: [finding({ claim })] });
  const sentences = Array.from({ length: 5_000 }, (_, place) =>
    said(`They told Harbor${place} and “lease${place}” of it.`, { cites: [{ to: "leg", finding: "lease", leg: 0 }] }),
  );
  const cites: Cite[] = [{ to: "finding", finding: "lease" }];
  const spent = processorTime();
  const faults = checkSentences(
    sentences.map((one) => ({ ...one, cites })),
    caseEvidence(doc),
  );
  assert.deepEqual(faults, []);
  // A claim whose words repeat, looked for in a sentence that all but says it.
  const repeated = held(["x"], { claim: { text: `${"harbor ".repeat(50_000)}lease`, adopted: true } });
  checkSentences([said(`Not ${"harbor ".repeat(200_000)}.`, { cites })], { of: () => repeated, names: [] });
  // Read again for each sentence, either would take minutes.
  assert.ok(spent() < 20_000);
});
