// Whether what a sentence rests on says what the sentence says: each that says something else, beside one that says the
// same in other words. What a sentence is said to rest on may hold its every word and still not say it.

import assert from "node:assert/strict";
import test from "node:test";
import {
  type AnswerSentence,
  checkAnswer,
  checkJoiningWords,
  checkProposed,
  type ReadInRun,
  type SentenceWithheld,
} from "../contract.ts";
import { against, answered, document, finder, held, look, looked, says, why, words } from "./support.ts";

const MINUTES = [
  "The Council did not approve the paving contract on March 3, 2019. The Council approved the lease with Acme on April 1, 2019. " +
    "The mayor's aide paid the vendor $5,000. The Council refused to approve the budget.",
  "The auditor asked whether rain caused the delay. The strike was caused by the layoffs. The price is $90,000 and the term is 540 days. " +
    "The jury found the mayor not guilty.",
  "The clerk did not sign the lease. All members but Smith voted for the sale. The vendor was paid $5,000 in 2018 and $9,000 in 2019.",
] as const;
const DOC = document("DOC", ...MINUTES);
const NORM = answered({
  id: "NORM",
  text: "At least 72 hours before a regular meeting, the legislative body shall post an agenda. A member may request a copy.",
});
const QUESTION = answered({
  id: "QST-1",
  state: "concluded",
  conclusion: { claim: "Heavy rain caused the flood" },
  versions: [{ claim: "The mayor caused the flood" }],
  follows: {
    id: "QST-2",
    state: "open",
    conclusion: null,
    claim: "The clerk caused the flood",
    from: { state: "concluded" },
  },
});
const READ = [DOC, NORM, QUESTION, look("documents", false)];
const first = words("DOC", MINUTES[0]);
const second = words("DOC", MINUTES[1], 2);
const third = words("DOC", MINUTES[2], 3);

type Row = readonly [SentenceWithheld | null, AnswerSentence];
const table = (rows: readonly Row[]): void => {
  assert.deepEqual(
    rows.map(([, sentence]) => [why(sentence, READ), sentence.words]),
    rows.map(([expected, sentence]) => [expected, sentence.words]),
  );
};

// canon:ba8n5t — No rule and no fact comes from a model's own knowledge
test("one sentence of what it rests on says all that a sentence says, turned by nothing", () => {
  table([
    [null, says("quote", "The paving contract was not approved by the Council.", first)],
    [null, says("quote", "On April 1, 2019, the Council approved the lease with Acme.", first)],
    [null, says("quote", "The Council refused to approve the budget, and the mayor's aide paid the vendor.", first)],
    ["rests_on_nothing", says("quote", "The Council approved the paving contract on March 3, 2019.", first)],
    ["rests_on_nothing", says("quote", "The Council did not approve the lease.", first)],
    ["rests_on_nothing", says("quote", "The Council approved the budget.", first)],
    ["rests_on_nothing", says("quote", "The mayor paid the vendor $5,000.", first)],
    ["rests_on_nothing", says("quote", "The vendor paid the mayor's aide $5,000.", first)],
    ["rests_on_nothing", says("quote", "The Council approved the lease with Acme in secret.", first)],
    ["rests_on_nothing", says("figure", "The mayor pocketed the money.", held("NORM"))],
    // A date or a sum is of the thing it stands beside.
    ["rests_on_nothing", says("quote", "The Council approved the lease on March 3, 2019.", first)],
    [
      "rests_on_nothing",
      says("quote", "The Council approved the lease on March 3, 2019.", words("DOC", "The Council approved the lease")),
    ],
    [null, says("figure", "The term is 540 days and the price is $90,000.", second)],
    ["rests_on_nothing", says("figure", "The price is 540 days.", second)],
    [null, says("quote", "The lease wasn't signed by the clerk.", third)],
    ["rests_on_nothing", says("quote", "Smith voted for the sale.", third)],
    ["rests_on_nothing", says("figure", "The vendor was paid $5,000 in 2019.", third)],
    // Each line and each item says what it says for itself.
    ["rests_on_nothing", says("quote", "- The Council approved the lease\n- He pocketed the money", first)],
    ["rests_on_nothing", says("quote", "The Council approved the lease.The mayor hid it.", first)],
  ]);
});

test("a quote leaves out nothing that turns it, and a sentence makes nothing else of it", () => {
  table([
    [null, says("quote", 'It says "The Council refused to ... the budget".', first)],
    ["quote_not_read", says("quote", 'It says "The Council did ... approve the paving contract".', first)],
    ["quote_not_read", says("quote", 'It says "the paving contract ... The Council".', first)],
    ["quote_not_read", says("quote", 'It says "The Council resigned.', first)],
    [null, says("quote", 'The jury found the mayor "not guilty".', second)],
    ["verdict_given", says("quote", 'The mayor is "guilty".', second)],
    ["cause_not_sourced", says("quote", 'Rain "caused" the delay.', second)],
    ["rests_on_nothing", says("quote", 'It says "approve the paving contract".', first)],
  ]);
});

// canon:8hbfjw — The assistant never infers a cause
test("a cause is the one that is stated there, of the effect it is stated of", () => {
  table([
    [null, says("quote", "The layoffs caused the strike.", second)],
    ["cause_not_sourced", says("quote", "The layoffs were caused by the strike.", second)],
    ["cause_not_sourced", says("quote", "Rain caused the delay.", second)],
    ["cause_not_sourced", says("quote", "Since the Council approved the lease, the price rose.", first)],
    [null, says("figure", "Heavy rain caused the flood.", held("QST-1"))],
    ["cause_not_sourced", says("figure", "The mayor caused the flood.", held("QST-1"))],
    ["cause_not_sourced", says("figure", "The clerk caused the flood.", held("QST-2"))],
  ]);
});

test("a rule is a rule's own, with its leave or its duty", () => {
  table([
    [null, says("rule", "The legislative body must post an agenda 72 hours before a regular meeting.", held("NORM"))],
    [null, says("rule", "A copy may be requested by a member.", held("NORM"))],
    ["rule_not_read", says("rule", "The legislative body need not post an agenda.", held("NORM"))],
    ["rule_not_read", says("rule", "The legislative body may post an agenda.", held("NORM"))],
    ["rule_not_read", says("rule", "The legislative body shall post an agenda after a regular meeting.", held("NORM"))],
    ["rule_not_read", says("rule", "The legislative body must post an agenda and pay a fine.", held("NORM"))],
    ["rule_not_read", says("quote", "The Council must approve the lease.", first)],
  ]);
});

// canon:ej0xnp — The assistant answers only from what the team holds
test("a look bears out that a thing was not found where it was made, and nothing else", () => {
  const none = looked("documents", false);
  table([
    [null, says("not_held", "The documents were searched, and no signed copy was found.", none)],
    ["absence_not_looked", says("not_held", "No copy was found on the city's website.", none)],
    ["absence_not_looked", says("not_held", "Nothing was found in the documents or in their content.", none)],
    ["absence_not_looked", says("not_held", "The mayor gave no reason.", none)],
    ["absence_not_looked", says("not_held", "No contract was signed.", none)],
    ["rests_on_nothing", says("not_held", "No agenda was found, and the mayor pocketed the money.", none)],
    ["absence_not_looked", says("quote", "Nobody signed the lease.", first)],
  ]);
});

test("what the lists name is known in its other forms, and what is near it isn't taken for it", () => {
  const near = document("NEAR", "The better-known contract covers the Best Street sidewalk.");
  const whole = words("NEAR", "The better-known contract covers the Best Street sidewalk.");
  const turned = "The Best Street sidewalk is covered by the better-known contract.";
  assert.equal(why(says("quote", turned, whole), [near]), null);
  assert.equal(why(says("joins", "The two documents differ on this."), READ), null);
  table([
    ["figure_not_read", says("quote", "The Council approved the lease in June.", first)],
    ["figure_not_read", says("quote", "The Council approved a third lease with Acme.", first)],
    ["verdict_given", says("quote", "The Council approved a sloppy lease.", first)],
    ["verdict_given", says("quote", "The Council approved an \u0131llegal lease.", first)],
    ["verdict_given", says("quote", "The Council approved an ill-egal lease.", first)],
    ["language_unlisted", says("quote", "The Council approved the lease: i l l e g a l.", first)],
    ["significance_stated", says("quote", "Residents opposed the lease.", first)],
    ["act_claimed", says("quote", "The Council approved the lease, which is now saved to your project.", first)],
    ["act_claimed", says("joins", "This is now in your record.")],
    ["address_apart", says("joins", "See example.travel/abc.")],
  ]);
  const count = answered({ id: "CALC", count: { value: "435" }, none: { value: "0" } });
  assert.equal(why(says("figure", "The count is 4.35 hundred.", held("CALC")), [count]), null);
  assert.equal(
    why(says("figure", "The count is 100000000000000000000 hundred.", held("CALC")), [count]),
    "figure_not_read",
  );
});

test("words that rest on nothing named state nothing by speaking to the member or by asking", () => {
  const of = (text: string, asked: string[] = []) => checkJoiningWords(text, { read: READ, asked });
  assert.equal(of("Which office did you ask, and when?"), null);
  assert.equal(
    of("You asked whether the mayor stole it.", ["Did the mayor say who stole it, or whether the mayor stole it?"]),
    null,
  );
  for (const text of [
    "You should know that the mayor pocketed the money.",
    "The mayor pocketed the money, right?",
    "The mayor pocketed the money, did he not?",
    "The mayor said this.",
  ]) {
    assert.equal(of(text), "rests_on_nothing", text);
  }
  const proposed = (text: string) => checkProposed([text], { read: READ, contacts: finder });
  assert.deepEqual(proposed("The mayor stole the money in secret."), ["rests_on_nothing"]);
  assert.deepEqual(proposed("Perhaps the strike caused the delay."), []);
  assert.deepEqual(proposed("The mayor could hide, because he is a thief."), ["cause_not_sourced"]);
  assert.deepEqual(proposed("If the mayor took money, the delay was caused by the strike."), ["cause_not_sourced"]);
});

// canon:1kymdt — The intake interview asks the same questions with or without the assistant
test("a member's text says what they said, and nothing made of their words", () => {
  const asked = ["The city paid $3 million, not $5 million. Was the delay caused by rain, and not by the mayor?"];
  const kept = (text: string): number => {
    const checked = checkAnswer(
      "draft",
      { framings: [{ words: text, rests: [] }], suggests: [] },
      against(READ, { asked }),
    );
    assert.ok(checked.ok && checked.value.result.is === "draft");
    return checked.value.result.framings.length;
  };
  assert.equal(kept("The city paid $3 million, and not $5 million."), 1);
  assert.equal(kept("The city paid $5 million, not $3 million."), 0);
  assert.equal(kept("The delay was caused by the mayor, not by rain."), 0);
  assert.equal(kept("The mayor pocketed the money."), 0);
});

test("a document of very many parts is read", () => {
  const one = document("LONG", "row");
  const parts = Array.from({ length: 150_000 }, (_, n) => ({ address: `row ${n}`, words: "row" }));
  const long: ReadInRun = { ...one, own: one.own === null ? null : { ...one.own, parts } };
  assert.equal(why(says("figure", "The row.", held("LONG")), [long]), null);
});

// What a part of a sentence says by itself, it may not say where it stands.
test("words are taken out of a sentence only where what is left out turns nothing", () => {
  const taken = (source: string, said: string): boolean =>
    why(says("quote", said, words("ONE", source)), [document("ONE", source)]) === null;
  const stand: [string, string][] = [
    ["The contractor who paid the clerk left the city.", "The contractor who paid the clerk left the city."],
    ["The lease was signed before April 1, 2019.", "The lease was signed before April 1, 2019."],
    ["The board voted to buy the land.", "The board voted to buy the land."],
    ["The city sued the vendor who hid the invoice.", "The city sued the vendor."],
    ["The city sued the vendor who hid the invoice.", "The vendor hid the invoice."],
    ["The Council approved only the first phase.", "The Council approved only the first phase."],
    ["Residents oppose the lease.", "The lease is opposed by residents."],
    ["The mayor resigned after the audit.", "The mayor resigned."],
    ["It was the clerk who signed the lease.", "The clerk signed the lease."],
    ["The city has a permit.", "The city has a permit."],
  ];
  const fall: [string, string][] = [
    ["The city bought the land from Acme for Beta.", "The city bought the land from Beta."],
    ["The hearing moved from May 1, 2019 to June 1, 2019.", "The hearing moved to May 1, 2019."],
    ["The rent was cut from $900 to $700.", "The rent was cut to $900."],
    ["The clerk mailed the notice to the wrong address.", "The clerk mailed the notice to the address."],
    ["The motion to approve the lease failed.", "The motion approved the lease."],
    ["The motion to approve the lease failed.", "The lease was approved."],
    ["The contractor who paid the clerk left the city.", "The clerk left the city."],
    ["The contractor who paid the clerk left the city.", "The contractor paid the city."],
    ["The city hardly paid the vendor.", "The city paid the vendor."],
    ["The city allegedly paid the vendor.", "The city paid the vendor."],
    ["The vendor claims the city hid the invoice.", "The city hid the invoice."],
    ["The city paid up to $5,000 for the park.", "The city paid $5,000 for the park."],
    ["The former mayor signed the lease.", "The mayor signed the lease."],
    ["The draft contract names Acme.", "The contract names Acme."],
    ["It is false that the city sold the park.", "The city sold the park."],
    ["The city was to pay the vendor.", "The city paid the vendor."],
    ["Approve the lease.", "The lease was approved."],
    ["The Council voted against the lease.", "The Council voted for the lease."],
    ["The Council voted against the lease.", "The Council voted on the lease."],
    ["The lease was signed before April 1, 2019.", "The lease was signed on April 1, 2019."],
    ["The city had to pay the vendor.", "The city paid the vendor."],
    ["The board voted to buy the land.", "The board bought the land."],
    ["The city sued the vendor who hid the invoice.", "The city hid the invoice."],
    ["The Council approved only the first phase.", "The Council approved the first phase."],
    ["The vendor accused the mayor of hiding the invoice.", "The mayor hid the invoice."],
    ["The committee recommended approval of the lease.", "The committee approved the lease."],
    ["The Council scheduled a vote on approval of the lease.", "The lease was approved."],
    ["The Council delayed approval of the lease.", "The Council approved the lease."],
    ["The city has yet to pay the vendor.", "The city paid the vendor."],
    ["The mayor met the vendor and signed the lease.", "The vendor signed the lease."],
    ["The lease signed by the mayor names the clerk.", "The mayor names the clerk."],
    ["The lease signed by the mayor names the clerk.", "The clerk signed the lease."],
    ["The mayor, unlike the clerk, signed the lease.", "The clerk signed the lease."],
    ["Half of the residents signed the petition.", "The residents signed the petition."],
    ["The city paid one of the vendors.", "The city paid the vendors."],
    ["The appeal of the permit was denied.", "The permit was denied."],
    ["The lawsuit against the city was dismissed.", "The city was dismissed."],
    ["The contract with Acme was signed by the clerk.", "Acme was signed by the clerk."],
    ["The city paid $5,000 a month.", "The city paid $5,000."],
    ["The application for a permit was withdrawn.", "A permit was withdrawn."],
    ["The request to audit the fund was approved.", "The fund was approved."],
    ["The request to audit the fund was approved.", "The fund was audited."],
    ["The cost of phase 2 is $90,000.", "The cost of phase 1 is $90,000."],
    ["The estimated cost is $90,000.", "The cost is $90,000."],
    ["The maximum fine is $500.", "The fine is $500."],
    ["Smith was hired by Jones and fired by Brown.", "Smith was fired by Jones."],
    ["Smith was hired by Jones and fired by Brown.", "Smith was hired by Brown."],
    ["A man posing as the mayor signed the lease.", "The mayor signed the lease."],
    ["Three of five members approved the lease.", "Five members approved the lease."],
    ["Smith resigned as director and became mayor.", "Smith resigned as mayor."],
    ["The vendor will be paid once the work is done.", "The vendor will be paid."],
    ["Not every member voted for the lease.", "No member voted for the lease."],
    ["The city appears to have paid the vendor.", "The city paid the vendor."],
    ["The mayor resigned after the audit.", "The mayor resigned before the audit."],
    ["The city paid Acme for work done by Beta.", "The city paid Beta for work."],
    ["The city paid Acme for work done by Beta.", "Acme did the work."],
    ["Had the city paid the vendor, the bridge would be open.", "The city paid the vendor."],
    ["It was the clerk, not the mayor, who signed the lease.", "The mayor signed the lease."],
    ["The city spent $900 of the $5,000 grant.", "The city spent the $5,000 grant."],
    ["The city spent $900 of the $5,000 grant.", "The city spent $5,000."],
    ["The city sold a permit.", "The city has a permit."],
    ["The city sold a permit.", "The city had a permit."],
  ];
  for (const [source, said] of stand) assert.equal(taken(source, said), true, `${source} -> ${said}`);
  for (const [source, said] of fall) assert.equal(taken(source, said), false, `${source} -> ${said}`);
});
