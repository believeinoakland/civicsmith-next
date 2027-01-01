// Whether what a sentence rests on says what the sentence says: each that says something else, beside one that says the
// same in other words. What a sentence is said to rest on may hold its every word and still not say it.

import assert from "node:assert/strict";
import test from "node:test";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import {
  type AnswerSentence,
  checkAnswer,
  checkJoiningWords,
  checkProposed,
  type ReadInRun,
  type SentenceWithheld,
} from "../contract.ts";
import { accuses, against, answered, document, finder, held, look, looked, says, why, words } from "./support.ts";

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
    [null, says("quote", "The paving contract was not approved by the Council on March 3, 2019.", first)],
    // Of a denial nothing is left out: it may have been approved on another day.
    ["rests_on_nothing", says("quote", "The paving contract was not approved by the Council.", first)],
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

test("a quote given by itself is no part of a figure, nor of what a sentence says otherwise", () => {
  const taken = (source: string, said: string): boolean => {
    const [, inner = said] = /"(.*)"/u.exec(said) ?? [];
    return why(says("quote", said, words("ONE", inner)), [document("ONE", source)]) === null;
  };
  for (const [source, said] of [
    ["The Council approved the lease on May 3, and the mayor left.", '"The Council approved the lease"'],
    ["The Council met, and the mayor signed the lease.", '"the mayor signed the lease"'],
    ["Item 5: the Council approved the lease.", "the Council approved the lease"],
    ["The audit found that the mayor took the money.", '"the mayor took the money"'],
    ["The city paid Acme $5 million in June.", '"The city paid Acme $5 million"'],
  ] as const) {
    assert.equal(taken(source, said), true, `${source} -> ${said}`);
  }
  for (const [source, said] of [
    ["The lease was approved by nobody.", '"The lease was approved"'],
    // What is denied beside it may be what it needed.
    ["The Council approved the lease on May 3, and the mayor did not attend.", '"The Council approved the lease"'],
    ["The city paid the vendor, and the check bounced.", '"The city paid the vendor"'],
    ["The city paid the vendor in counterfeit bills.", '"paid the vendor"'],
    // One that ends on its verb is whole where the verb needs nothing more.
    ["The vendor was paid in counterfeit bills.", '"The vendor was paid"'],
    ["The mayor resigned in the novel.", '"The mayor resigned"'],
    ["The city paid the vendor. This was a lie.", '"The city paid the vendor"'],
    ["The claim that the mayor took the money is false.", '"the mayor took the money"'],
    ["A foe of the mayor took the money.", '"the mayor took the money"'],
    ["The Council approved the lease only if Acme pays.", '"The Council approved the lease"'],
    ["The Council approved the lease on condition that Acme pays.", '"The Council approved the lease"'],
    ["The mayor took the money, the vendor claimed.", '"The mayor took the money"'],
    ["Had the vendor paid, the city would have signed.", '"the city would have signed"'],
    ["The vendor said rain caused the delay.", "rain caused the delay"],
    ['Smith wrote, "The mayor took the money."', "The mayor took the money."],
    ["Rumor: the mayor took the money.", "the mayor took the money"],
    ["The following statement is wrong: the mayor took the money.", "the mayor took the money"],
    ["The city paid Acme $5 million.", '"The city paid Acme $5"'],
    ["The total was 12 percent.", '"The total was 12"'],
    ["The city paid Acme $5,000 a month.", '"The city paid Acme $5,000"'],
  ] as const) {
    assert.equal(taken(source, said), false, `${source} -> ${said}`);
  }
  const two = "The Council approved the lease. Smith took the money.";
  const from = (source: string, said: string): boolean =>
    why(says("quote", said, words("ONE", source)), [document("ONE", source)]) === null;
  assert.equal(from(two, 'It says "The Council approved the lease" and "Smith took the money".'), true);
  assert.equal(from(two, '"The Council" then "took the money".'), false);
  assert.equal(from(two, 'It says that "Smith" "approved the lease".'), false);
  for (const heard of ["was told Smith", "heard Smith had"])
    assert.equal(
      from(`The Council ${heard} approved the lease.`, 'It says "The Council ... approved the lease."'),
      false,
    );
});

test("two sources are no one statement", () => {
  const read = [document("A", "Acme was paid in June."), document("B", "The payment was $9,000.")];
  const both = [words("A", "Acme was paid in June."), words("B", "The payment was $9,000.")];
  assert.equal(why(says("quote", "Acme was paid $9,000 in June.", ...both), read), "rests_on_nothing");
});

test("a thing's figures, dates and names are each of its own field, and what it says no longer is said by nobody", () => {
  const usd = (value: string) => ({ value, currency: "USD" });
  const deal = {
    id: "T",
    budget: usd("9000"),
    spent: usd("5000"),
    approved: false,
    payer: "City of Oakland",
    payee: "Acme",
  };
  const inputs = [
    { name: "Rent", value: usd("100") },
    { name: "Fuel", value: usd("300") },
  ];
  const claim = "The mayor took the money.";
  const of = (thing: JsonValue, said: string): boolean =>
    why(says("figure", said, held("T")), [answered(thing)]) === null;
  for (const [thing, said] of [
    [deal, "The budget is $9,000 and $5,000 was spent."],
    [deal, "The payee is Acme."],
    [{ id: "T", inputs, result: usd("400") }, "Rent was $100."],
    [{ id: "T", start: "2018-01-01", end: "2019-01-01" }, "The start is January 1, 2018."],
    [{ id: "T", isApproved: true }, "It was approved."],
    [{ id: "T", contract: { approved: true } }, "The contract was approved."],
    [{ id: "T", signed: "2019-04-01" }, "It was signed."],
    [{ id: "T", paidBy: "Acme" }, "Acme paid it."],
    [{ id: "T", paidTo: "Acme" }, "Acme was paid."],
    [{ id: "T", label: "Paid to Acme", amount: usd("5000") }, "$5,000 was paid to Acme."],
    [{ id: "T", estimatedCost: usd("9000") }, "The estimated cost is $9,000."],
    [{ id: "T", label: "Paving contract", approved: true, reversed: null }, "The paving contract was approved."],
    [{ id: "T", budget: usd("9000"), status: "bounced" }, "The budget is $9,000, and its status is bounced."],
    [{ id: "T", budget: usd("9000"), status: "paid" }, "The budget is $9,000."],
    [{ id: "T", budget: usd("9000"), note: "The mayor signed the memo." }, "The budget is $9,000."],
  ] as const) {
    assert.equal(of(thing, said), true, said);
  }
  for (const [thing, said] of [
    [deal, "The budget is $5,000."],
    // How it stands, and what is noted beside it, may take it back.
    [{ id: "T", budget: usd("9000"), status: "bounced" }, "The budget is $9,000."],
    [{ id: "T", budget: usd("9000"), note: "The check bounced." }, "The budget is $9,000."],
    [{ id: "T", text: claim, status: "bounced" }, claim],
    [deal, "The budget was approved."],
    [deal, "It was approved."],
    [{ id: "T", approved: "pending" }, "It was approved."],
    [{ id: "T", final: false }, "It is final."],
    [{ id: "T", contract: { notApproved: true } }, "The contract was approved."],
    [{ id: "T", contract: { approved: { required: true } } }, "The contract was approved."],
    [deal, "The payee is City of Oakland."],
    [deal, "Acme was approved."],
    [{ id: "T", inputs, result: usd("400") }, "Rent was $300."],
    [{ id: "T", inputs, result: usd("400") }, "The result is $100."],
    [{ id: "T", start: "2018-01-01", end: "2019-01-01" }, "The start is January 1, 2019."],
    [{ id: "T", status: "open", claim }, claim],
    [{ id: "T", state: "retracted", claim }, claim],
    [{ id: "T", state: "superseded", claim }, claim],
    [{ id: "T", state: "concluded", conclusion: { claim: "The clerk left.", method: claim } }, claim],
    [{ id: "T", state: "concluded", rejected: [{ claim }] }, claim],
    // Who did it is not to whom it was done.
    [{ id: "T", paidBy: "Acme" }, "Acme was paid."],
    [{ id: "T", suedBy: "Acme" }, "Acme was sued."],
    [{ id: "T", sentTo: "Acme" }, "Acme sent it."],
    [{ id: "T", label: "Paid by Acme", amount: usd("5000") }, "$5,000 was paid to Acme."],
    [{ id: "T", label: "Paid to Acme", amount: usd("5000") }, "Acme paid $5,000."],
    // What is planned, asked, refused or undone is not so, whatever other fields there are.
    [{ id: "T", plannedApproval: "2019-06-01" }, "It was approved on June 1, 2019."],
    [{ id: "T", approvalDue: "2019-06-01" }, "It was approved on June 1, 2019."],
    [{ id: "T", expected: "2019-06-01", actual: "2020-06-01" }, "It was June 1, 2019."],
    [{ id: "T", requested: "approved" }, "It was approved."],
    [{ id: "T", recommendation: "approved" }, "It was approved."],
    [{ id: "T", estimatedCost: usd("9000") }, "The cost is $9,000."],
    [{ id: "T", maxCost: usd("9000") }, "The cost is $9,000."],
    [{ id: "T", costOverrun: usd("9000") }, "The cost is $9,000."],
    [{ id: "T", lastYear: { cost: usd("9000") } }, "The cost is $9,000."],
    [{ id: "T", paymentDue: usd("9000") }, "The payment was $9,000."],
    [{ id: "T", paymentRefused: usd("9000") }, "The payment was $9,000."],
    [{ id: "T", paid: "2019-01-01", reversed: "2019-02-01" }, "It was paid."],
    [{ id: "T", isSigned: true, wasVoided: true }, "It is signed."],
    [{ id: "T", label: "Days since the notice to proceed", approved: true }, "The notice was approved."],
  ] as const) {
    assert.equal(of(thing, said), false, `${JSON.stringify(thing)} -> ${said}`);
  }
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
  const ruled = (source: string, said: string): boolean =>
    why(says("rule", said, words("ONE", source)), [document("ONE", source)]) === null;
  const either = "The mayor or the clerk shall sign each contract.";
  assert.equal(ruled(either, either), true);
  assert.equal(ruled("The city shall not disclose the names.", "The names must not be disclosed by the city."), true);
  for (const [source, said] of [
    [either, "The clerk must sign each contract."],
    [either, "The mayor and the clerk shall sign each contract."],
    ["The mayor and the clerk shall sign each contract.", "The mayor or the clerk must sign each contract."],
    ["Contracts over $5,000 require a vote.", "Contracts require a vote."],
    ["Until 2018 the city was required to give notice.", "The city is required to give notice."],
    // A rule is as wide as it says, and no wider.
    [
      "At least 72 hours before a regular meeting, the body shall post an agenda.",
      "An agenda must be posted at least 72 hours before a meeting.",
    ],
    ["Members may inspect public records.", "Records may be inspected by members."],
    ["Members may inspect public records.", "Public records may be inspected."],
    ["No member may accept a cash gift.", "No member may accept a gift."],
    ["City officers may not own stock.", "Officers may not own stock."],
  ] as const) {
    assert.equal(ruled(source, said), false, `${source} -> ${said}`);
  }
});

// canon:ej0xnp — The assistant answers only from what the team holds
test("that something was not found is borne out by no look where nothing that it was for is named", () => {
  const none = looked("documents", false);
  table([
    ["absence_not_looked", says("not_held", "The documents were searched, and no signed copy was found.", none)],
    ["absence_not_looked", says("not_held", "No copy was found on the city's website.", none)],
    ["absence_not_looked", says("not_held", "Nothing was found in the documents or in their content.", none)],
    ["absence_not_looked", says("not_held", "The mayor gave no reason.", none)],
    ["absence_not_looked", says("not_held", "No contract was signed.", none)],
    // Whether a meeting was held, or where a person is, no look can tell.
    ...["No meeting was held.", "The hearing was not held.", "Smith was not held.", "The mayor was not found."].map(
      (said): Row => ["absence_not_looked", says("not_held", said, none)],
    ),
    ["absence_not_looked", says("not_held", "The team has no money.", none)],
    ["absence_not_looked", says("not_held", "No agenda was found, and the mayor pocketed the money.", none)],
    ["absence_not_looked", says("quote", "Nobody signed the lease.", first)],
    ["absence_not_looked", says("not_held", "No signed copy was found for the lease.", none)],
    ["absence_not_looked", says("not_held", "Nothing was found on the lease.", none)],
    ["absence_not_looked", says("not_held", "No report on the site was found.", none)],
    ["absence_not_looked", says("not_held", "The record does not hold the invoice.", none)],
    ["absence_not_looked", says("not_held", "No report was found on the site.", none)],
    ["absence_not_looked", says("not_held", "No contract was found online", none)],
  ]);
  const web = looked("internet", false);
  for (const said of ["No contract was found online.", "Nothing was found online"])
    assert.equal(why(says("not_held", said, web), [look("internet", false)]), "absence_not_looked", said);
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
  const of = (text: string, asked: string[] = []) => checkJoiningWords(text, { read: READ, asked, accuses });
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
  // One sentence of what was read says it all, by the same measure as any other.
  assert.equal(
    checkJoiningWords("The city paid the vendor.", {
      read: [document("ONE", "The city paid the vendor, and the check bounced.")],
      asked: [],
      accuses,
    }),
    "rests_on_nothing",
  );
  // Nothing is told of what is named, in passing or by a word that only ties others together.
  for (const text of [
    "The mayor did this.",
    "It was the mayor.",
    "The mayor and the clerk are one and the same.",
    "The lease ends first.",
    "Did the clerk, who took the money, sign?",
    "Are you asking about the money the clerk took?",
    "Would you like to see how the mayor and the clerk spent the money?",
  ]) {
    assert.equal(of(text), "rests_on_nothing", text);
  }
  // Nor is whoever asked answered, or told that they are right.
  const asked = ["Did the mayor take the money?"];
  assert.equal(of("You asked whether the mayor took the money.", asked), null);
  for (const text of [
    "Yes.",
    "Yes, he did.",
    "He did.",
    "He has it.",
    "It was him.",
    "It is so.",
    "The answer is yes.",
    "It is established.",
    "As you say.",
    "All of it matches what you said.",
    "You said the mayor took the money, and so he did.",
  ]) {
    assert.equal(of(text, asked), "rests_on_nothing", text);
  }
  // Who did a thing is asked only where it was done.
  for (const text of ["Which clerk took the money?", "Who else took money?", "Who has paid the mayor?"])
    assert.equal(of(text), "rests_on_nothing", text);
  for (const text of [
    "Who approved the lease with Acme?",
    "Who paid the vendor?",
    "Which office approved it?",
    "Which office did you speak to?",
  ])
    assert.equal(of(text), null, text);
  assert.equal(of("Here is what the documents say of the lease."), null);
  assert.equal(of("Do you want to see the lease?"), null);
  const proposed = (text: string) => checkProposed([text], { read: READ, contacts: finder, accuses });
  assert.deepEqual(proposed("The mayor stole the money in secret."), ["rests_on_nothing"]);
  for (const text of [
    "Perhaps the strike caused the delay.",
    "Hypothesis: rain caused the delay.",
    "The hypothesis is that rain caused the delay.",
    "Suppose rain caused the delay.",
    "Did the mayor close the park?",
    "The clerk may have signed the lease.",
  ]) {
    assert.deepEqual(proposed(text), [], text);
  }
  // What is put as supposed bears nothing that is stated beside it.
  for (const text of [
    "The clerk took money, and the mayor may know.",
    "The clerk could sign, and the mayor took the money.",
    "The mayor took money, if you ask the clerk.",
    "The mayor took the money from the city, as could be seen.",
    "The clerk who took the money may sign.",
  ]) {
    assert.deepEqual(proposed(text), ["rests_on_nothing"], text);
  }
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
  asked.push("She hit me.", "He paid me $500.", "My neighbor says the mayor lied.", "I called the clerk.");
  assert.equal(kept("She hit me. I called the clerk."), 1);
  for (const text of ["I hit her.", "I paid him $500.", "I say the mayor lied.", "They called the clerk."])
    assert.equal(kept(text), 0, text);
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
    ["The rent is $900 and the fee is $50.", "The fee is $50."],
    ["In 2018 turnout was 40 percent, and in 2020 60 percent.", "In 2018 turnout was 40 percent."],
    ["The rent was cut from $900 to $700.", "The rent was cut to $700."],
    ["The city paid $5,000 monthly.", "The city paid $5,000 monthly."],
    ["Three members voted for the sale.", "Three members voted."],
    ["The bridge was closed in 2019.", "The bridge was closed."],
    ["The city has paid Acme.", "The city paid Acme."],
    // What it says in its own words it says.
    [
      "The fund had a balance of $1.2 million at the end of 2019.",
      "The report says that the fund had a balance of $1.2 million at the end of 2019.",
    ],
    ["The city's share is one third of the cost.", "The report says that the city's share is one third of the cost."],
    [
      "The city approved a contract of $5,000 for repairs.",
      "Also, the city approved a contract of $5,000 for repairs.",
    ],
    ["The clerk, Jane Brown, signed the lease.", "The clerk signed the lease."],
    ["The bridge, built in 1935, was closed in 2019.", "The bridge was closed in 2019."],
    ["The city has 12 parks and 5 pools.", "The city has 5 pools."],
    // What is less than all of it, and as true.
    ["The committee met on June 3, 2019 and approved the lease.", "The committee approved the lease."],
    ["The clerk opened the bids, read the minutes, and left.", "The clerk opened the bids."],
    ["The City Council unanimously approved the lease.", "The City Council approved the lease."],
    ["Acme was paid $5,000 by the city.", "The city paid Acme $5,000."],
    ["The bridge was closed in 2019 for repairs.", "The bridge was closed."],
    ["After the audit, the clerk resigned.", "The clerk resigned after the audit."],
    ["Jane Brown is the city clerk.", "The city clerk is Jane Brown."],
    ["The library is open on Mondays and Tuesdays.", "The library is open on Mondays."],
    ["The delay was caused by heavy rain, not by the vendor.", "The delay was caused by heavy rain."],
    ["The delay was caused by heavy rain, not by the vendor.", "The delay was not caused by the vendor."],
    ["Heavy rain, not the vendor, caused the delay.", "The vendor did not cause the delay."],
    [
      "The delay was caused by heavy rain on March 3, 2019, not by the vendor.",
      "The delay was not caused by the vendor.",
    ],
    ["The delay was not caused by the vendor or the city.", "The delay was not caused by the vendor."],
    ["It was not the vendor but heavy rain that caused the delay.", "The vendor did not cause the delay."],
    ["The cause of the delay was heavy rain, not the vendor.", "The delay was not caused by the vendor."],
    ["After the mayor left, the clerk signed the lease.", "The mayor left."],
    ["After the bids were opened, the contract was awarded to Acme.", "The bids were opened."],
    ["The vendor was written to on March 3, 2019.", "The vendor was written to."],
    ["The clerk quickly read the lease he asked for.", "The clerk read the lease he asked for."],
    ["The city paid for the roof.", "The roof was paid for."],
    ["The clerk signed the lease with the", "The clerk signed the lease with the"],
    // What is known to leave the rest whole.
    ["The city paid the vendor, and the mayor visited the park.", "The city paid the vendor."],
    ["The city paid the vendor; the mayor visited the park.", "The city paid the vendor."],
    ["The city paid the vendor; the check bounced.", "The city paid the vendor; the check bounced."],
    ["The city paid Acme and Beta, and the clerk signed the lease.", "The city paid Acme and Beta."],
    ["The city bought the land in 2010 and built a library.", "The city bought the land."],
    ["The clerk signed the lease before the mayor left.", "The clerk signed the lease."],
    ["The lease was signed by the city manager.", "The lease was signed."],
    ["The city owned the park until 2015.", "The city owned the park."],
    ["The bids were opened, and the clerk read the minutes.", "The bids were opened."],
    ["The city paid the vendor. This was false.", "The city paid the vendor. This was false."],
    ["The city paid the vendor. This was approved by the council.", "The city paid the vendor."],
    ["Paving contract\n\nThe city paid the vendor.", "The city paid the vendor."],
    ["Smith said that the city sold the park.", "According to Smith, the city sold the park."],
    ["The audit found that the city sold the park.", "The city sold the park."],
    ["Smith replaced Jones.", "Smith replaced Jones."],
    ["Smith resigned.", "Smith resigned."],
    ...[
      "The mayor signed it.",
      "It was $5,000.",
      "The mayor said that the road was closed.",
      "The road that was closed is on the hill.",
      "This year, the council met.",
    ].map((next): [string, string] => [`The council approved the lease. ${next}`, "The council approved the lease."]),
    ["The city paid the vendor. The mayor denied it.", "The city paid the vendor. The mayor denied it."],
  ];
  const fall: [string, string][] = [
    ["The city bought the land from Acme for Beta.", "The city bought the land from Beta."],
    // What may be left out is listed, and nothing else: not what turns a finding, nor what an aside makes of a thing.
    ["No audit found that the city sold the park.", "The city sold the park."],
    ["The retracted study found that the clerk took money.", "The clerk took money."],
    ["The lease (forged) was signed by the clerk.", "The lease was signed by the clerk."],
    ["The city, on paper, sold the park.", "The city sold the park."],
    ["Smith imagined the clerk who took the money.", "The clerk took the money."],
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
    // Who, how many and for whom.
    ["Nobody but the clerk signed the lease.", "Nobody signed the lease."],
    ["Smith or Jones signed the lease.", "Smith signed the lease."],
    ["Either Smith or Jones signed the lease.", "Jones signed the lease."],
    ["The Council approved the lease on condition that Acme repair the roof.", "The Council approved the lease."],
    ["Few members voted for the sale.", "The members voted for the sale."],
    ["Some members voted for the sale.", "The members voted for the sale."],
    ["Three members voted for the sale.", "The members voted for the sale."],
    ["At least one member voted for the sale.", "The members voted for the sale."],
    ["The bridge was closed to trucks.", "The bridge was closed."],
    ["The library was closed on Mondays.", "The library was closed."],
    ["The clerk, not the mayor, signed the lease.", "The mayor signed the lease."],
    ["The mayor and the clerk signed the lease.", "The mayor is the clerk."],
    // When.
    ["The lease expires in 2025.", "The lease expired in 2025."],
    ["The mayor was a member of the board until 2015.", "The mayor is a member of the board."],
    ["The hearing was due on March 4, 2019.", "The hearing was on March 4, 2019."],
    // Which figure or date is whose, and what bounds it.
    ["The rent and the fee are $900 and $50.", "The rent is $50."],
    ["The rent and the fee were $900.", "The fee was $900."],
    ["$900 rent, $50 fee, $10 tax.", "Rent $50."],
    ["In 2018 turnout was 40 percent, and in 2020 60 percent.", "In 2020 turnout was 40 percent."],
    ["The first bid was $900 and the second $800.", "The first bid was $800."],
    ["The budget grew $50 to $900.", "The budget grew to $50."],
    ["The lease was approved in 2018 and signed in 2019.", "The lease was approved in 2019."],
    ["The permit was issued in June 2019 for the year 2018.", "The permit was issued in 2018."],
    ["The bridge, built in 1935, was closed in 2019.", "The bridge was closed in 1935."],
    ...["$5,000/month", "$5,000 per vendor", "$5,000 or more", "$5,000 plus tax", "$5,000 over the budget"].map(
      (paid): [string, string] => [`The city paid ${paid}.`, "The city paid $5,000."],
    ),
    ["The city paid between $5,000 and $9,000.", "The city paid $5,000."],
    ["The city paid an average of $5,000.", "The city paid $5,000."],
    ["The city hired five or six clerks.", "The city hired five clerks."],
    ["The city hired five more clerks.", "The city hired five clerks."],
    // Somebody else's words, and what is only claimed.
    ["The vendor claims the mayor took the money.", "The mayor took the money."],
    ['Smith wrote: "I left. The mayor took the money. He hid it."', "The mayor took the money."],
    ...["complained", "warned", "doubted", "joked", "was sure", "pointed out"].map((how): [string, string] => [
      `Smith ${how} that the city sold the park.`,
      "The city sold the park.",
    ]),
    ["Smith's theory is that the city sold the park.", "The city sold the park."],
    ["Few believe that the city sold the park.", "The city sold the park."],
    ["The city sold the park, Smith complained.", "The city sold the park."],
    ["Smith claimed the city paid Acme and sold the park.", "Smith sold the park."],
    ...["Smith:", "Public comment:", "For Smith,", "In Smith's telling,", "In a draft,"].map((by): [string, string] => [
      `${by} the city sold the park.`,
      "The city sold the park.",
    ]),
    // What is denied is denied of all that stands with it.
    ["The clerk did not sign the lease.", "The lease was not signed."],
    ["The clerk did not sign the lease.", "The clerk never signed the lease."],
    ["The clerk did not sign the lease.", "Nobody signed the lease."],
    ["The bridge was not inspected by the city.", "The bridge was not inspected."],
    ["The city did not pay Acme $5,000.", "The city did not pay Acme."],
    ["The bridge was not closed in 2019.", "The bridge was not closed."],
    ["The mayor did not resign before the audit.", "The mayor did not resign."],
    ["The clerk never signed the first lease.", "The clerk never signed the lease."],
    ["The city has no outside lawyers.", "The city has no lawyers."],
    // Who it is that isn't named, and who or what is another.
    ["The clerk signed the lease. The mayor hid the deed.", "The clerk signed the lease, and it hid the deed."],
    ["The clerk signed the lease.", "Others signed the lease."],
    ["The clerk signed the lease.", "It signed the lease."],
    ["The clerk signed the lease.", "The clerk and others signed the lease."],
    ["The clerk signed the lease.", "The clerks signed the lease."],
    ["The city paid Acme.", "The city paid for Acme."],
    ["Acme was paid for by the city.", "Acme was paid."],
    ...["retired mayor", "outgoing mayor", "mayor of Berkeley"].map((who): [string, string] => [
      `The ${who} signed the lease.`,
      "The mayor signed the lease.",
    ]),
    ["The clerk signed the mock lease.", "The clerk signed the lease."],
    ["The members who voted for the lease resigned.", "The members resigned."],
    // What bounds it, or undoes it.
    ...["in part", "with changes", "by mistake", "on paper", "in principle", "at a loss"].map(
      (how): [string, string] => [`The Council approved the lease ${how}.`, "The Council approved the lease."],
    ),
    ["The Council approved the lease, and the court voided it.", "The Council approved the lease."],
    ["The mayor called off the vote.", "The mayor called the vote."],
    ["The fine was reduced to $500 and later waived.", "The fine was $500."],
    ["The grant covers 40 percent of the cost.", "The grant covers 40 percent."],
    ...["When", "Once", "As soon as"].map((when): [string, string] => [
      `${when} Acme pays, the city signs the lease.`,
      "The city signs the lease.",
    ]),
    ["On rainy days, the city closes the park.", "The city closes the park."],
    // A cause is denied only by a source that denies it, and of all that it denies it of.
    ["The delay was caused by heavy rain.", "The delay was not caused by the vendor."],
    ["The delay was caused by heavy rain, not by the vendor alone.", "The delay was not caused by the vendor."],
    ["The auditor doubted that the delay was caused by the vendor.", "The delay was not caused by the vendor."],
    ["The delay was not caused by the vendor or the city acting together.", "The delay was not caused by the vendor."],
    ["The delay was not caused by the vendor or the city alone.", "The delay was not caused by the vendor."],
    ["Heavy rain caused the delay, not the closure.", "The closure did not cause the delay."],
    // Whoever's word the first part is, the rest may be theirs too; and what is left out may bound what is told.
    ["The vendor swore the roof leaked and the city sold the park.", "The city sold the park."],
    [
      "The vendor swore the roof leaked and the delay was caused by heavy rain, not by the vendor.",
      "The delay was not caused by the vendor.",
    ],
    ["The clerk took the money and the mayor left in the play.", "The clerk took the money."],
    // Nothing leaves a statement whole that isn't known to, in whatever words it takes it back or empties it.
    ["The city paid the vendor, and the check bounced.", "The city paid the vendor."],
    ["The city paid the vendor, and the story was made up.", "The city paid the vendor."],
    ["The city paid the vendor, and the witness lied.", "The city paid the vendor."],
    ["The witness lied, and the city paid the vendor.", "The city paid the vendor."],
    ["The city paid the vendor; the check bounced.", "The city paid the vendor."],
    ["The city paid the vendor and kept the money.", "The city paid the vendor."],
    ["The clerk opened the bids, read them aloud, and rejected one.", "The clerk opened the bids."],
    ["The city paid the vendor, although the check bounced.", "The city paid the vendor."],
    ["The city paid the vendor who was invented.", "The city paid the vendor."],
    ["The city paid the vendor $0.", "The city paid the vendor."],
    ["The lease was signed by an impostor.", "The lease was signed."],
    ["The lease was signed by Impostors.", "The lease was signed."],
    ["Impostors signed the lease.", "The lease was signed."],
    ["The Council approved the contract with Conditions.", "The Council approved the contract."],
    ["The lease is valid until 2015.", "The lease is valid."],
    ["The lease is valid in 2015.", "The lease is valid."],
    ["The city paid the vendor; Mr. Smith made it up.", "The city paid the vendor."],
    ["The city paid the vendor; no. 5 was a lie.", "The city paid the vendor."],
    // Nor is one told without the next where that speaks of it, or without a heading that makes it no fact.
    ["The city paid the vendor. This was a lie.", "The city paid the vendor."],
    ["The city paid the vendor. It never happened.", "The city paid the vendor."],
    ["The city paid the vendor. But the check bounced.", "The city paid the vendor."],
    ...[
      "Unfortunately, this was a lie.",
      "The mayor denied this.",
      "The mayor denied that payment.",
      "The mayor said that was a lie.",
      "The mayor never said so.",
      "The court voided it.",
      "It was reversed.",
      "That's false.",
    ].map((next): [string, string] => [`The city paid the vendor. ${next}`, "The city paid the vendor."]),
    ["Made-up stories\n\nThe city paid the vendor.", "The city paid the vendor."],
    // Nor does what was done leave whole what is so, or another act on the same thing.
    ["The seat is vacant, and the council appointed Smith.", "The seat is vacant."],
    ["The city sold the park, and the council bought the park.", "The city sold the park."],
    ["The city did not pay the vendor, and the city paid Acme.", "The city did not pay the vendor."],
    ["The city paid Acme, and the mayor and the clerk signed the lease.", "The clerk signed the lease."],
    ["The report requires that the vendor pay the city $5,000.", "The vendor pays the city $5,000."],
    ["In Smith's account, the mayor fired the clerk who took the money.", "The clerk took the money."],
    ["Smith was the clerk who took the money.", "Smith was the clerk."],
    ["The city did not sue the vendor who hid the invoice.", "The city did not sue the vendor."],
    ["The city called the vendor who hid the invoice a hero.", "The city called the vendor."],
    ["Smith, the story goes, took the money.", "Smith took the money."],
    // What opens a sentence is told by itself only where it was so.
    ["After the clerk took the money, the mayor left in Smith's account.", "The clerk took the money."],
    ["After the mayor signed the lease, the council met and set aside the lease.", "The mayor signed the lease."],
    [
      "After the vendor swore the roof leaked and the clerk took the money, the mayor left.",
      "The clerk took the money.",
    ],
    ["Once the mayor left, the clerk signed the lease.", "The mayor left."],
    ["After the mayor was asked to leave, the clerk signed the lease.", "The mayor left."],
    ["After the mayor left, supposedly, the clerk signed the lease.", "The mayor left."],
    // A sentence or a quote that breaks off may stand for what was left out.
    ["The clerk signed the lease.", "The clerk signed the lease with the."],
    ["The clerk signed the lease.", "The clerk signed the lease at."],
    ["The clerk signed the lease, and the mayor left.", "The clerk signed the lease with the, and the mayor left."],
    ["The clerk signed the lease with the city.", '"The clerk signed the lease with the"'],
    ["The library is being closed.", "The library is closed."],
    ["The library is being closed.", "The library was closed."],
    ["The bid was $5,000 lower than the estimate.", "The bid was $5,000."],
    ["The rent rose to $5,000.", "The rent rose $5,000."],
    ["The lease runs from June 3, 2019 to June 3, 2024.", "The lease runs from June 3, 2024."],
    ["The city spends more on police than on parks.", "The city spends more on parks."],
    // A colon between two statements says why.
    ["Heavy rain flooded the site. The roof collapsed.", "The roof collapsed: heavy rain flooded the site."],
    ["Heavy rain flooded the site. The roof collapsed.", '"Heavy rain flooded the site" and so "The roof collapsed".'],
  ];
  for (const [source, said] of stand) assert.equal(taken(source, said), true, `${source} -> ${said}`);
  for (const [source, said] of fall) assert.equal(taken(source, said), false, `${source} -> ${said}`);
});
