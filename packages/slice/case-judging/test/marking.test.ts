// How the texts of a case are marked, as fact or as somebody's own, and which seem to be marked wrongly.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type SeemsWhy, seemsMismarked, textsMarked } from "../contract.ts";
import { ANA, caseOf, everyForm, instant, said } from "./support.ts";

const PEOPLE = [{ name: "Bo Chen", basis: "tie", cites: [{ to: "finding", finding: "lease" }] }] as const;

// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
test("an opinion that seems to make a claim is shown with why, and one that judges or wishes isn't", () => {
  const rows: readonly (readonly ["fact" | "opinion" | "question" | "own_reason", string, readonly SeemsWhy[]])[] = [
    ["opinion", "The council doesn't care about small businesses.", ["reads_as_fact"]],
    ["opinion", "We believe that the mayor met the builder.", ["reads_as_fact"]],
    ["opinion", "The mayor met the builder early. That is unfair.", ["reads_as_fact"]],
    ["opinion", "The council should have asked the shops.", []],
    ["opinion", "We want to see a vote, and there should be a debate.", []],
    ["opinion", "It is unfair that $4,200 was paid.", ["states"]],
    ["opinion", "It is a shame that they said “we never met”.", ["states"]],
    ["opinion", "Bo Chen should explain it.", ["states"]],
    ["opinion", "The lease was approved without a vote, and that is unfair.", ["says_a_finding"]],
    ["opinion", "It is wrong that the lease was not approved without a vote.", ["says_a_finding"]],
    ["opinion", "The clerk should say so, because nobody asked her.", ["cause_or_motive"]],
    ["opinion", "The mayor wanted to please the builder, which is shameful.", ["cause_or_motive"]],
    // What only describes a thing judges nothing, "must have" is no wish, and what somebody says is a claim about them.
    ["opinion", "The Board turned down the best bid.", ["reads_as_fact"]],
    ["opinion", "The mayor must have met the builder.", ["reads_as_fact"]],
    ["opinion", "The clerk said that the council should wait.", ["reads_as_fact"]],
    ["opinion", "The mayor signed it. That is wrong.", ["reads_as_fact"]],
    ["opinion", "It is right to ask Dr. Diaz first.", []],
    ["question", "The mayor met the builder.", ["reads_as_fact"]],
    ["question", "Did you hear that the lease was approved without a vote?", ["says_a_finding"]],
    ["question", "Why did the mayor wait until the vote was over?", []],
    ["own_reason", "We chose it because nobody had asked.", []],
    ["own_reason", "We chose it on March 3, 2024.", ["states"]],
    // The other way round: a sentence of fact that judges in its own words, and not in what it reports.
    ["fact", "The council should have asked.", ["reads_as_view"]],
    ["fact", "We believe that the rent is high.", ["reads_as_view"]],
    ["fact", "Why did the mayor wait?", ["reads_as_view"]],
    ["fact", "The code says that the council should ask.", []],
    // What one sentence reports spares the next one nothing, also where the first ends within a quotation.
    ["fact", "The clerk said no. The council should have asked.", ["reads_as_view"]],
    ["fact", "The clerk said “no.” That is unfair.", ["reads_as_view"]],
    ["fact", "The pier was let at fair market value.", []],
  ];
  for (const [as, text, why] of rows) {
    const account = [said(text, { as, cites: [] })];
    const found = seemsMismarked(caseOf({ account, people: PEOPLE }));
    const expected = why.length === 0 ? [] : [{ at: "account[0].text", as, says: text, why }];
    assert.deepEqual(found, expected, text);
  }
  assert.deepEqual(
    seemsMismarked(caseOf({ title: "A shameful lease" })).map(({ at, why }) => [at, why]),
    [["title", ["reads_as_view"]]],
  );
  const comments = ["Check the date", "It reads well, but it should be shorter."].map((text) => ({
    ...{ by: ANA, at: instant(), text },
  }));
  assert.deepEqual(seemsMismarked(caseOf({ comments })), [
    { at: "comments[0].text", as: "comment", says: "Check the date", why: ["reads_as_fact"] },
  ]);
});

// canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
test("each text of a member's or a reviewer's is marked, and what stands apart as what it is isn't", () => {
  const all = textsMarked(everyForm());
  const as = (at: string) => all.find((one) => one.at === at)?.as;
  assert.deepEqual(
    ["title", "chain[0].claim", "chain[0].againstOffice.recommendation", "bar.reason", "comments[0].text"].map(as),
    ["fact", "fact", "opinion", "own_reason", "comment"],
  );
  assert.deepEqual(["account[0].text", "account[5].text", "account[6].text"].map(as), ["fact", "question", "opinion"]);
  assert.ok(!all.some(({ at }) => /^(?:lens|thinking)\b|quoted$/.test(at)));
});
