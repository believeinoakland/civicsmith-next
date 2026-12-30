// What each cite of a case holds, for its sentences to be checked against.

import assert from "node:assert/strict";
import { test } from "node:test";
import { fixedWords } from "@civicsmith/slice-case-words";
import { CASE_FORMAT, type Cite, caseEvidence, textsHeld } from "../contract.ts";
import {
  ANA,
  CLAIM,
  calculation,
  caseOf,
  document,
  everyForm,
  input,
  instant,
  MINUTES,
  MINUTES_ID,
  workbook,
} from "./support.ts";

// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
test("each cite of a case holds what the document states of it and nothing further", () => {
  const { of, names } = caseEvidence(everyForm());
  assert.deepEqual(names.slice(0, 3), ["The harbor lease", "harbor-watch", "Bo Chen"]);
  assert.ok(names.includes("The Port Board"));
  const fixed = fixedWords(CASE_FORMAT);
  const texts = (cite: Cite): string => {
    const { texts: shown, membersWords = [] } = of(cite) ?? assert.fail(JSON.stringify(cite));
    return [...shown, ...membersWords].join("\n");
  };
  const minutes = everyForm().materials[0]?.sha256;
  assert.ok(minutes);

  const lease = of({ to: "finding", finding: "lease" });
  assert.deepEqual(lease?.claim, { text: CLAIM, adopted: true });
  // A leg on a finding holds what that finding claims, so it is no more denied there than here.
  const beneath = of({ to: "finding", finding: "dredging" })?.claim;
  assert.ok(beneath);
  assert.deepEqual(of({ to: "leg", finding: "lease", leg: 5 })?.claim, beneath);
  const holds: [Cite, string[]][] = [
    [{ to: "finding", finding: "lease" }, ["for $4,200", "City Clerk", CLAIM]],
    [{ to: "leg", finding: "lease", leg: 0 }, ["for $4,200"]],
    [{ to: "leg", finding: "lease", leg: 5 }, ["nine million"]],
    [{ to: "leg", finding: "lease", leg: 6 }, ["USD 4200000"]],
    [
      { to: "leg", finding: "lease", leg: 8 },
      ["Pier Watch", "one letter", "A date is in doubt", fixed["credit.project"]],
    ],
    [{ to: "leg", finding: "lease", leg: 9 }, ["Port rules, section 4", "Leases go to a vote.", "s. 4"]],
    [{ to: "leg", finding: "lease", leg: 10 }, ["Post the agenda", "2024-03", "2024-03-01"]],
    [{ to: "leg", finding: "lease", leg: 11 }, ["Pier One", "sole owner", "2024-03-01", "m1"]],
    [
      { to: "material", material: minutes },
      ["Minutes of the Port Board", "City Clerk", "https://", "2024-03-04", "for $4,200"],
    ],
    [{ to: "timeline", lane: "they_did", item: 0 }, ["The Board met", "2024-03-03"]],
    [{ to: "level", level: "content" }, ["2"]],
    [{ to: "look", item: 0 }, ["nothing found"]],
    [{ to: "exclusion", item: 0 }, ["A letter", "Its writer asked us to"]],
    [{ to: "lens", statement: "s1" }, ["corrected last year", "https://example.org/corrections"]],
    [{ to: "contradiction", item: 0 }, ["Approved", "Harbor Hand", "2026-09-01", "We think the minutes are right"]],
    [{ to: "contradiction", item: 0 }, [fixed["contradiction.explained"], fixed["contradiction.not_carried"]]],
    [{ to: "contradiction", item: 1 }, ["In March", "In April", fixed["contradiction.held_irreconcilable"]]],
    [
      { to: "contradiction", item: 2 },
      ["With no vote", "ana-ruiz", "We stand by the minutes", fixed["contradiction.not_shown"]],
    ],
    [{ to: "previous_edition" }, ["The lease was rushed", "2026-08-01", "The dredging was never put to a vote"]],
    [{ to: "action", item: 0 }, ["void the lease", "2024-05-01"]],
    [
      { to: "leg", finding: "lease", leg: 8 },
      ["one letter", "That the key that signed it is theirs", fixed["accepted.not_shown_theirs"]],
    ],
    [
      { to: "material", material: everyForm().materials[2]?.sha256 as never },
      [
        "They fear for their job",
        "They were in the room",
        "It gave the same memo to a records request",
        "2024-04-09",
        "2024-04-13",
      ],
    ],
    [{ to: "action", item: 3 }, ["The older lease", "It had ended"]],
    [{ to: "calculation", calculation: "CALC-2026-0002-from-photo" as never }, ["Pier One", "USD 750,125", "USD 12"]],
    [{ to: "calculation", calculation: workbook().calculation }, ["paid for dredging", "$9,300,000"]],
    [{ to: "finding", finding: "lease" }, ["The office of the port clerk", "The agenda left it out"]],
    [
      { to: "finding", finding: "dredging" },
      ["The office of dredging", "Dredging is bid for", fixed["office.cause_not_established"]],
    ],
    [{ to: "leg", finding: "lease", leg: 12 }, ["Pier Code 12", "The Port of Oakland", "no body here adopted it"]],
    [
      { to: "determination", item: 0 },
      ["harbor lease", "Dee Park", "Pier Watch", "edition 1", "They rent the pier", "2026-06-03", "section 4"],
    ],
    [
      { to: "determination", item: 0 },
      [fixed["determination.done_not_shown"], "When was the code adopted?", "ana-ruiz"],
    ],
    [{ to: "determination", item: 1 }, ["CASE-2026-0005-new-lease", "edition 1", "https://example.org/new"]],
    [{ to: "outcome", item: 0 }, ["2026-08-20", "Leases now go to a vote"]],
    [
      { to: "outcome", item: 1 },
      ["The Port repaid", "harbor lease", "Port rules, section 4", "noncompliant", fixed["outcome.how.compensated"]],
    ],
    [{ to: "outcome", item: 3 }, ["new lease to a vote", "\ncompliant", fixed["outcome.order_not_shown"]]],
  ];
  for (const [cite, words] of holds)
    for (const word of words) assert.ok(texts(cite).includes(word), `${JSON.stringify(cite)} ${word}`);
  assert.equal(of({ to: "leg", finding: "lease", leg: 4 })?.role, "cuts_against");
  // canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
  // What a member wrote is told apart, and a question shows nothing.
  assert.ok(!texts({ to: "finding", finding: "lease" }).includes("put to a vote?"));
  for (const [cite, words] of [
    [{ to: "look", item: 0 }, everyForm().searched.looks[0]?.asked],
    [{ to: "exclusion", item: 0 }, "A letter"],
    [{ to: "lens", statement: "s1" }, "https://example.org/corrections"],
    [{ to: "contradiction", item: 0 }, "We think the minutes are right"],
    [{ to: "previous_edition" }, "The lease was rushed"],
    [{ to: "calculation", calculation: workbook().calculation }, "What was paid for dredging?"],
    [{ to: "action", item: 3 }, "It had ended"],
  ] as const) {
    assert.ok(words !== undefined && of(cite)?.membersWords?.includes(words), `${cite.to} ${words}`);
    assert.ok(!of(cite)?.texts.includes(words), cite.to);
  }
  // A claim is held to what its finding rests on and never to itself, though a sentence may say it again.
  const [claim] = textsHeld(everyForm());
  assert.ok(claim !== undefined && of({ to: "finding", finding: "lease" })?.texts.includes(claim.text));
  assert.ok(claim.text === CLAIM && !claim.texts.includes(CLAIM) && claim.onlyTold === "all");
  // Of a title in capitals only what stands in the relied-on findings is a name that any sentence may use.
  const inCapitals = caseEvidence({ ...everyForm(), title: "What Dee Fox Gave The Port" }).names.join("\n");
  assert.ok(!inCapitals.includes("Fox") && /\bPort\b/.test(inCapitals));
  // The page says nothing of a cause where no act fell short, so neither does the evidence.
  const unstated = fixed["determination.cause_not_established"];
  assert.ok(!texts({ to: "determination", item: 1 }).includes(unstated));
  // A document's word is its passages': what else its text may say is not in the case.
  assert.ok(!texts({ to: "leg", finding: "lease", leg: 0 }).includes("City Clerk"));

  for (const nothing of [
    { to: "finding", finding: "other" },
    { to: "leg", finding: "lease", leg: 99 },
    { to: "timeline", lane: "we_did", item: 3 },
    { to: "action", item: 4 },
    { to: "look", item: 1 },
    { to: "exclusion", item: 1 },
    { to: "lens", statement: "s9" },
    { to: "contradiction", item: 3 },
  ] as const)
    assert.equal(of(nothing), null);
  assert.equal(caseEvidence(caseOf()).of({ to: "previous_edition" }), null);
});

test("a material holds the day it was relied on with nothing outside the team to vouch for it", () => {
  const material = document(MINUTES, MINUTES_ID, {
    selfAttested: { by: ANA, at: instant("2026-08-17T09:00:00Z"), reason: "No timestamp came" },
  });
  const held = caseEvidence(caseOf({ materials: [material] })).of({ to: "material", material: MINUTES });
  assert.ok(held?.texts.some((text) => text.includes("2026-08-17")));
});

// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
// canon:rwz6hm — A coarser figure is never turned into finer ones
test("a calculation holds how many rows a step left out of the periods asked for, as its page prints it", () => {
  const { steps, ...rest } = calculation().results;
  const [first, ...others] = steps;
  assert.ok(first);
  const left = { ...first, leftOut: [{ why: "period_crosses_edge", rows: 17 }] } as const;
  const made = calculation({ results: { ...rest, steps: [left, ...others] } });
  const held = caseEvidence(caseOf({ calculations: [made] })).of({ to: "calculation", calculation: made.calculation });
  const words = fixedWords(CASE_FORMAT);
  const line = words["label.step_left_out"]
    .replace("{count}", "17")
    .replace("{why}", words["left_out_of_period.period_crosses_edge"]);
  assert.ok(held?.texts.includes(line));
});

test("a calculation holds its result and what is printed with it, and no note of how it was worked out", () => {
  const made = calculation({
    terms: { counts: "Rent", population: "All 40 berths", definition: null, measuresOn: null },
    inputs: [input({ name: "threshold", is: "figure" })],
    methodNote: "There were 55 berths",
    moneyFacts: { withdrawn: 7, transfers: true },
    results: { ...calculation().results, undeterminedRows: 12 },
  });
  const { of } = caseEvidence(caseOf({ calculations: [made] }));
  const { texts = [], membersWords } = of({ to: "calculation", calculation: made.calculation }) ?? {};
  const words = fixedWords(CASE_FORMAT);
  // Its share stands alone, as a value that a sentence may speak of as a percentage.
  assert.ok(texts.some((text) => Number(text) === 0.25));
  for (const part of ["USD 4200000", "USD 93.5", "2024", ": 12", ": 7", words["label.money_transfers"]])
    assert.ok(
      texts.some((text) => text.includes(part)),
      part,
    );
  assert.ok(!texts.some((text) => text.includes("55")));
  // What a member said that it counts is told apart from what it came to.
  assert.deepEqual(membersWords, [made.question, "Rent", "All 40 berths"]);
});
