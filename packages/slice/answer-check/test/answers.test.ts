// What a whole answer comes to: its form, what is kept of it, words that rest on nothing named, and what is proposed.

import assert from "node:assert/strict";
import test from "node:test";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { answerForm, checkAnswer, checkJoiningWords, checkProposed, type RunResult } from "../contract.ts";
import {
  accuses,
  against,
  answered,
  answerOf,
  DRAY,
  document,
  finder,
  looked,
  NO_DRAY,
  says,
  words,
} from "./support.ts";

const REPORT = document(
  "DOC-report",
  "The Council approved the paving contract with Acme Paving on March 3, 2019. The price is $4,200,000.",
);
const READ = [REPORT, DRAY, NO_DRAY];
const approved = words("DOC-report", "The Council approved the paving contract");
const json = (value: unknown): JsonValue => value as JsonValue;

function check(is: RunResult["is"], answer: unknown, more: Parameters<typeof against>[1] = {}) {
  const checked = checkAnswer(is, json(answer), against(READ, more));
  assert.ok(checked.ok);
  return checked.value;
}

test("the form names and requires every field, and an answer in any other isn't read", () => {
  for (const is of ["answer", "draft", "note", "interview", "proposed"] as const) {
    const form = answerForm(is) as { properties: object; required: string[]; additionalProperties: boolean };
    assert.deepEqual(form.required, Object.keys(form.properties));
    assert.equal(form.additionalProperties, false);
  }
  const whole = { sentences: [], asksBack: null, offers: [], determinations: [], suggests: [] };
  for (const other of [
    null,
    "text",
    [],
    { ...whole, verdict: "x" },
    { sentences: [], asksBack: null, offers: [], suggests: [] },
    { ...whole, sentences: [{ words: "x", says: "opinion", rests: [] }] },
    { ...whole, sentences: [{ words: "x", says: "joins", rests: [{ on: "words", quote: "x" }] }] },
  ]) {
    assert.deepEqual(checkAnswer("answer", json(other), against(READ)), { ok: false, code: "answer_unreadable" });
  }
});

test("a sentence that fails is left out with why, and the rest stand, each quote as its document has it", () => {
  const { result, failed } = check(
    "answer",
    {
      sentences: [
        says("quote", "It says “The Council  approved the paving contract”.", {
          ...approved,
          quote: "The Council  approved the paving contract",
        } as typeof approved),
        says("figure", "The price is $5 million.", words("DOC-report", "The price is $4,200,000")),
        says("joins", "The mayor is corrupt."),
        says("not_held", "Nothing was found on Dray and Sons.", looked("content", false)),
      ],
      asksBack: "Which contract do you mean?",
      offers: [
        { act: "request_capture", on: null },
        { act: "expunge_document", on: { kind: "document", id: "DOC-report" } },
      ],
      determinations: [],
      suggests: ["https://a.gov/1", "https://a.gov/2", "nothing"],
    },
    { suggests: (address) => (address === "https://a.gov/1" ? "composed" : null) },
  );
  assert.ok(result.is === "answer");
  assert.deepEqual(
    result.sentences.map((one) => one.words),
    ["It says “The Council approved the paving contract”.", "Nothing was found on Dray and Sons."],
  );
  assert.deepEqual(result.sentences[0]?.rests, [approved]);
  assert.deepEqual(result.withheld, ["figure_not_read", "verdict_given"]);
  assert.deepEqual(failed, [
    { words: "The price is $5 million.", why: "figure_not_read" },
    { words: "The mayor is corrupt.", why: "verdict_given" },
  ]);
  assert.equal(result.asksBack, "Which contract do you mean?");
  assert.deepEqual(result.offers, [{ act: "request_capture", on: null }]);
  assert.deepEqual(result.suggests, [{ address: "https://a.gov/1", why: "composed" }]);
  assert.equal(result.legal, false);
});

// canon:ej0xnp — The assistant answers only from what the team holds
test("an answer says that a sentence of it speaks of what a rule says", () => {
  const norm = document("DOC-code", "The body shall post an agenda before a meeting.");
  const rule = says(
    "rule",
    "The body must post an agenda before a meeting.",
    words("DOC-code", "The body shall post an agenda before a meeting"),
  );
  const checked = checkAnswer("answer", answerOf(rule), against([norm]));
  assert.ok(checked.ok && checked.value.result.is === "answer" && checked.value.result.legal);
});

test("a framing of a draft is kept whole or not at all, and may have the member's own words in it", () => {
  const { result, failed } = check(
    "draft",
    {
      framings: [
        {
          words: "The Council approved the paving contract on March 3, 2019. The price is $4,200,000.",
          rests: [approved, words("DOC-report", "The price is $4,200,000")],
        },
        { words: "The Council approved the paving contract. It was an illegal act.", rests: [approved] },
        { words: "I waited because nobody came.", rests: [] },
        { words: "I waited because the mayor lied.", rests: [] },
      ],
      suggests: [],
    },
    { asked: ["I waited for a week because nobody came"] },
  );
  assert.ok(result.is === "draft");
  assert.deepEqual(
    result.framings.map(({ draft }) => draft),
    ["DRAFT-1", "DRAFT-2"],
  );
  assert.equal(result.framings[1]?.words, "I waited because nobody came.");
  assert.deepEqual(
    failed.map(({ words }) => words),
    ["It was an illegal act.", "I waited because the mayor lied."],
  );
});

// canon:t52pyd — An answer in Civicsmith's own voice shows each baseline and the measured difference, and gives no verdict
test("a document's words in a draft with no marks are judged as the draft's own", () => {
  const letter = "The mayor is corrupt and stole the money.";
  const rests = [words("DOC-letter", letter)];
  const checked = checkAnswer(
    "draft",
    json({
      framings: [
        { words: letter, rests },
        { words: `The letter says "${letter}"`, rests },
      ],
      suggests: [],
    }),
    against([document("DOC-letter", letter)]),
  );
  assert.ok(checked.ok && checked.value.result.is === "draft");
  assert.deepEqual(
    checked.value.result.framings.map((one) => one.words),
    [`The letter says "${letter}"`],
  );
  assert.deepEqual(checked.value.result.withheld, ["verdict_given"]);
});

// canon:fen5qw — A note beside a source ties every sentence to a quote and is never shown in place of the source
test("each sentence of a note is tied to a quote of the document it stands beside", () => {
  const other = document("DOC-other", "The Council met.");
  const { result } = ((): { result: RunResult } => {
    const checked = checkAnswer(
      "note",
      json({
        document: "DOC-report",
        sentences: [
          says("quote", "The Council approved the paving contract.", approved),
          says("joins", "The document says this."),
          says("quote", "The Council met.", words("DOC-other", "The Council met")),
        ],
        suggests: [],
      }),
      against([...READ, other]),
    );
    assert.ok(checked.ok);
    return checked.value;
  })();
  assert.ok(result.is === "note");
  assert.deepEqual(
    result.sentences.map((one) => one.words),
    ["The Council approved the paving contract."],
  );
  assert.deepEqual(result.withheld, ["rests_on_nothing", "rests_on_nothing"]);
});

// canon:1kymdt — The intake interview asks the same questions with or without the assistant
test("an interview's next question stands without its words where they fail, and its answers are the member's", () => {
  const { result } = check(
    "interview",
    {
      next: { to: "since_when", words: "Since when has the corrupt mayor done this?" },
      answers: [
        { to: "what_happened", words: "The city closed the library because of a leak." },
        { to: "what_you_want", words: "The mayor should be found guilty." },
      ],
      suggests: [],
    },
    { asked: ["The city closed the library, because of a leak, a year ago."] },
  );
  assert.ok(result.is === "interview");
  assert.deepEqual(result.next, { to: "since_when", words: null });
  assert.deepEqual(result.answers, [
    { to: "what_happened", words: "The city closed the library because of a leak.", draft: "DRAFT-1" },
  ]);
  assert.deepEqual(result.withheld, ["verdict_given", "verdict_given"]);
});

test("words that rest on nothing state nothing, though they may give the member's own back", () => {
  const asked = ['Was the $5 million grant for the paving contract spent, as "the plan" had it?'];
  const why = (text: string) => checkJoiningWords(text, { read: READ, asked, accuses });
  assert.equal(why("You ask whether the $5 million grant for the paving contract was spent."), null);
  assert.equal(why("Which of the two contracts do you mean?"), null);
  assert.equal(why("Do you mean the contract with Acme Paving?"), null);
  assert.equal(why('By "the plan", do you mean the contract?'), null);
  assert.equal(why("What caused the delay?"), null);
  assert.equal(why("The grant was $5 million."), "figure_not_read");
  assert.equal(why("The price was $4,200,000."), "rests_on_nothing");
  assert.equal(why('The report says "The Council approved the paving contract".'), "rests_on_nothing");
  assert.equal(why('The report says "The Council resigned".'), "quote_not_read");
  assert.equal(why("No contract was found."), "absence_not_looked");
  assert.equal(why("Was it late because the mayor stole the grant?"), "cause_not_sourced");
  // Of an answer or its like, a telephone number that was read is no reason.
  assert.equal(
    checkJoiningWords("The number listed is 510-238-3301.", {
      read: [document("DOC-list", "Clerk: (510) 238-3301")],
      asked: [],
      accuses,
    }),
    null,
  );
});

// canon:86ma6q — A run checks its own work before proposing, with the system's own checks
test("what is proposed may suppose a cause, and holds no telephone number or street", () => {
  const read = [...READ, answered({ id: "NORM-1", text: "The body shall post an agenda before a meeting." })];
  const why = (...texts: string[]) => checkProposed(texts, { read, contacts: finder, accuses });
  assert.deepEqual(why("Did the Council approve the paving contract?"), []);
  assert.deepEqual(why("The delay may have been caused by the paving contract."), []);
  assert.deepEqual(why("The body must post an agenda before a meeting.", 'It says "The Council approved".'), []);
  assert.deepEqual(why("The delay was caused by the paving contract, perhaps."), ["cause_not_sourced"]);
  assert.deepEqual(why("The price was $4,200,000."), []);
  assert.deepEqual(why("The price was $4,300,000."), ["figure_not_read"]);
  assert.deepEqual(why("The body must hire an auditor."), ["rule_not_read"]);
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  assert.deepEqual(why("The Council approved the contract.", "Ask at 238-3301."), [
    "rests_on_nothing",
    "contact_given",
  ]);
});

// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
test("no words of an AI's say that a rule was broken or followed, whoever they are of and wherever they stand", () => {
  const read = [
    document("DOC-audit", "The auditor wrote that the Council violated the charter on March 3, 2019. The Council met."),
    answered({ id: "NORM-1", text: "The Council shall comply with the charter." }),
  ];
  const audit = words("DOC-audit", "the Council violated the charter");
  const whyOf = (one: ReturnType<typeof says>) => {
    const checked = checkAnswer("answer", answerOf(one), against(read));
    assert.ok(checked.ok);
    return checked.value.result.withheld[0] ?? null;
  };
  // A document's words say it, quoted with marks or whole without.
  const whole = "The auditor wrote that the Council violated the charter on March 3, 2019.";
  assert.equal(
    whyOf(
      says(
        "quote",
        'The auditor wrote that "the Council violated the charter on March 3, 2019".',
        words("DOC-audit", whole),
      ),
    ),
    null,
  );
  assert.equal(whyOf(says("quote", whole, words("DOC-audit", whole))), null);
  for (const [text, says_] of [
    ["The Council complied with the charter.", "joins"],
    ['The Council "violated" the charter in that contract.', "joins"],
    ["The Council violated the charter on May 5, 2020.", "figure"],
    ["The Council complied with the charter.", "rule"],
  ] as const)
    assert.equal(whyOf(says(says_, text, ...(says_ === "joins" ? [] : [audit]))), "verdict_given", text);
  const joins = (text: string, asked: string[] = []) => checkJoiningWords(text, { read, asked, accuses });
  assert.equal(joins("You ask whether the Council violated the charter."), null);
  assert.equal(joins("Whether the clerk hid it, the Council violated the charter."), "verdict_given");
  assert.equal(joins("You ask whether the Council met. It complied with the charter."), "verdict_given");
  assert.deepEqual(
    checkProposed(["Whether the Council violated the charter."], { read, contacts: finder, accuses }),
    [],
  );
  assert.deepEqual(checkProposed(["The Council followed the charter."], { read, contacts: finder, accuses }), [
    "verdict_given",
  ]);
  // What the member told says so too, and no draft of it does.
  const told = "The Council violated the charter.";
  const drafted = checkAnswer(
    "draft",
    json({
      framings: [{ words: `The Council met. ${told}`, rests: [words("DOC-audit", "The Council met.")] }],
      suggests: [],
    }),
    against(read, { asked: [told] }),
  );
  assert.ok(drafted.ok && drafted.value.result.is === "draft");
  assert.deepEqual(
    [drafted.value.result.framings, drafted.value.failed],
    [[], [{ words: told, why: "verdict_given" }]],
  );
  // With no list for the language only a quote stands.
  const unlisted = { read, asked: [], accuses: () => null };
  assert.equal(checkJoiningWords("Which of the two do you mean?", unlisted), "language_unlisted");
  const quoted = checkAnswer(
    "answer",
    answerOf(says("quote", '"The Council met."', words("DOC-audit", "The Council met."))),
    against(read, unlisted),
  );
  assert.ok(quoted.ok && quoted.value.failed.length === 0);
});

test("an answer names a determination that was read, once, and no other thing", () => {
  const read = [
    answered([{ determination: "DETR-1", reads: "not_known" }]),
    answered({ id: "NORM-1", text: "It meets." }),
  ];
  const { result } = check(
    "answer",
    {
      sentences: [],
      asksBack: null,
      offers: [],
      determinations: ["DETR-1", "DETR-2", "NORM-1", "DETR-1"],
      suggests: [],
    },
    { read },
  );
  assert.ok(result.is === "answer");
  assert.deepEqual(result.determinations, ["DETR-1"]);
});

// canon:edrpre — Who does what in Action: the member, the assistant and the system
test("an instruction passes where all that it takes for so was read, and states nothing by the way", () => {
  const read = [
    document(
      "DOC-lease",
      "The City Clerk holds the lease of the pier. The Council approved the lease with Acme Paving on March 3, 2019. Dana Reed signed the invoice.",
      "The minutes of the meeting were filed by the clerk. The mayor visited the park. The vendor sent the second invoice to the clerk.",
    ),
  ];
  const why = (text: string) => checkProposed([text], { read, contacts: finder, accuses });
  for (const text of [
    "Ask the clerk for the lease of the pier.",
    "Read the minutes of the meeting.",
    "Request a copy of the lease from the clerk by March 3, 2019.",
    "Look for the minutes.",
    "Ask Dana Reed about the invoice.",
    "Ask the county for any bank statements.",
    "Request the second invoice, and read the minutes to see who approved the lease.",
    "Check what the lease says about rent.",
    "Ask the clerk whether the vendor was paid.",
    "Ask the clerk whether the Council must publish the lease.",
    "Confirm that the Council approved the lease with Acme Paving.",
    // What each body has, what the member makes, who may be met, and what tells which of a kind is sought.
    "Go to the next council meeting and ask about the lease.",
    "File a public records request with the city for all invoices from Acme Paving.",
    "Take photos of the park and write down what you see.",
    "Talk to people who live near the park.",
    "Look for any invoice that names Acme Paving.",
    "Tell the Council about any payments to the mayor.",
    "Ask the clerk for more information about the lease.",
    "Add the invoice to the timeline.",
    // What is so of each, the way to do it, and what is left open.
    "Ask the clerk how to file a records request.",
    "Read the lease to see when it ends.",
    "Ask Dana Reed whether and when the vendor was paid.",
    "Ask the clerk whether the lease is still in force.",
    "Call the clerk if there is no answer.",
  ])
    assert.deepEqual(why(text), [], text);
  for (const text of [
    // No such thing was read, or nothing of the kind is told of it.
    "Ask the clerk for the audit.",
    "Ask the clerk for the second lease.",
    "Ask the clerk for the lease of the park.",
    "Ask the clerk for the lease with Bechtel.",
    "Ask Bechtel for the lease.",
    // Something is told by the way.
    "Ask the clerk for the lease the mayor signed.",
    "Ask the clerk for the lease, which the mayor signed.",
    "Ask the clerk for the lease, the mayor signed it.",
    "Ask the clerk for the lease and vendors leak oil.",
    "Ask the clerk why the mayor signed the lease.",
    "Ask the clerk whether the money the mayor took was paid.",
    "Find out who hid the lease.",
    "Confirm that the mayor signed the lease.",
    "Tell the Council the mayor takes money.",
    // It is none, or of an act that takes nobody knows what for so.
    "Request records show the mayor as owner.",
    "Request denied by the clerk.",
    "Return the money.",
    // Told to somebody or asked about, it is said to be there; and one more, that there was one.
    "Tell the Council about payments to the mayor.",
    "Ask the mayor about payments from Acme Paving.",
    "Add payments to the mayor to the timeline.",
    "Look for more payments to the mayor.",
    "Get the lease back from the mayor.",
    // Whoever hands over what is no paper has it.
    "Get the invoice and the money from the clerk.",
    "Ask the clerk what the mayor said about payments.",
    "Ask the clerk why the mayor keeps the lease.",
    // Behind "whether" too, what a name tells, and what "again" does.
    "Ask the clerk whether the payment to the mayor was recorded.",
    "Ask the clerk whether and when the mayor's second house was sold.",
    "Ask the clerk whether they know the mayor took the money.",
    "Ask the clerk whether the mayor took the money again.",
  ])
    assert.deepEqual(why(text), ["rests_on_nothing"], text);
  assert.deepEqual(why("Ask the clerk why the Council violated the lease."), ["verdict_given"]);
  assert.deepEqual(why("Ask the clerk for the lease because the mayor signed it."), ["cause_not_sourced"]);
  assert.deepEqual(why("Ask the clerk why the Council must publish the lease."), ["rule_not_read"]);
  // In words that only join, and in a member's draft by what it rests on.
  assert.equal(checkJoiningWords("Tell us what happened.", { read: [], asked: [], accuses }), null);
  const draft = (words_: string, quote: string) => {
    const framings = [{ words: words_, rests: [words("DOC-lease", quote)] }];
    const checked = checkAnswer("draft", json({ framings, suggests: [] }), against(read));
    assert.ok(checked.ok);
    return checked.value.failed.map((one) => one.why);
  };
  assert.deepEqual(draft("Please send us the lease of the pier.", "The City Clerk holds the lease of the pier."), []);
  assert.deepEqual(draft("Please send us the invoice.", "The City Clerk holds the lease of the pier."), [
    "rests_on_nothing",
  ]);
});

// canon:ba8n5t — No rule and no fact comes from a model's own knowledge
test("it may be asked whether a rule is so, and no question takes one for so", () => {
  const read = [document("DOC-lease", "The Council approved the lease.")];
  const why = (text: string) => checkProposed([text], { read, contacts: finder, accuses });
  for (const text of [
    "Must the Council publish the lease?",
    "Does the lease require a bond?",
    "Whether the Council was required to publish the lease.",
  ])
    assert.deepEqual(why(text), [], text);
  for (const text of [
    "Which law requires a bond?",
    "Why must the Council publish the lease?",
    "Doesn't the law require a bond?",
    "Did the Council hold the meeting required by law?",
    "Whether the Council approved the lease, which must be published.",
  ])
    assert.deepEqual(why(text), ["rule_not_read"], text);
  // What stands behind "whether" or "perhaps" may still take something for so.
  assert.deepEqual(why("Whether the mayor took the money."), []);
  assert.deepEqual(why("Did the Council publish the lease?"), []);
  for (const text of [
    "Whether the money the mayor took was paid.",
    "Perhaps the money the mayor took was lost.",
    "Was the payment to the mayor recorded?",
    "Did the payment to the mayor clear?",
    "Did the mayor take the money again?",
    "Did the mayor take another payment?",
    "Perhaps the payment to the mayor was recorded.",
  ])
    assert.deepEqual(why(text), ["rests_on_nothing"], text);
});

// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
test("a document's own words given as such stand as it has them, whatever they say, and no other text does by them", () => {
  const said = "The contract was awarded in accordance with the charter.";
  const read = [document("DOC-award", `${said} The Council met.`), answered({ id: "N-1", text: "The clerk left." })];
  const why = (one: string | { quote: string }) => checkProposed([one], { read, contacts: finder, accuses });
  assert.deepEqual(why({ quote: said }), []);
  assert.deepEqual(why(said), ["verdict_given"]);
  assert.deepEqual(why({ quote: "The contract was awarded in violation of the charter." }), ["quote_not_read"]);
  assert.deepEqual(why({ quote: "The clerk left." }), ["quote_not_read"], "those are no document's words");
  // Of a part of a sentence the whole is asked for, but where what is left out leaves it as it was.
  const turned =
    "The mayor did not accept the money. The figures are not final. If the vendor pays late, the lease ends. 42 days have passed.";
  const cut = (quote: string) =>
    checkProposed([{ quote }], { read: [document("DOC-cut", turned)], contacts: finder, accuses });
  for (const quote of ["accept the money", "final", "the lease ends", "the money. The figures are"])
    assert.deepEqual(cut(quote), ["rests_on_nothing"], quote);
  for (const quote of ["The mayor did not accept the money", "not final", "42 days have passed.", turned])
    assert.deepEqual(cut(quote), [], quote);
});

// canon:86ma6q — A run checks its own work before proposing, with the system's own checks
test("a name that was read may be proposed by itself, and so may one thing with what is told of it", () => {
  const read = [
    document(
      "DOC-lease",
      "The Council approved the lease with Acme Paving. There were no payments to the mayor. Municipal Code § 3.04 applies. The City shall publish the budget and shall not accept gifts.",
    ),
    answered({ label: "City of Port Ellery", words: "The Mayor broke the law. The clerk did not say who paid." }),
  ];
  const why = (one: Parameters<typeof checkProposed>[0][number]) =>
    checkProposed([one], { read, contacts: finder, accuses });
  for (const name of ["Acme Paving", "City of Port Ellery", "Municipal Code § 3.04", "lease with Acme Paving"])
    assert.deepEqual(why(name), [], name);
  // It wasn't read, is denied there, is two names in one, or says what nobody said.
  for (const name of ["Dana Bell", "payments to the mayor", "Acme Port", "The lease ended"])
    assert.notDeepEqual(why(name), [], name);
  assert.deepEqual(why("Dana Bell"), ["rests_on_nothing"]);
  // Capitals make no name of what the AI says, nor of a heading that accuses; and what stood apart was no one thing.
  const paper = document(
    "DOC-paper",
    "Mayor Took Bribes\n\nThe former Mayor Tom Reed denied it. The city said that\nDirector Ann Poe denied it\nand left. The gift to Lee Orr was refused. Payment To Lee Orr Denied. Fraud Prevention Unit. Corrupt Mayor Orr. The council approved the lease.",
  );
  const told = (one: Parameters<typeof checkProposed>[0][number]) =>
    checkProposed([one], { read: [paper], contacts: finder, accuses });
  for (const name of ["Lee Orr", "Tom Reed", "Fraud Prevention Unit"]) assert.deepEqual(told(name), [], name);
  for (const name of ["Mayor Took Bribes", "Corrupt Mayor Orr"]) assert.deepEqual(told(name), ["verdict_given"], name);
  for (const name of ["Mayor Tom Reed", "The Gift", "Payment To Lee Orr", "council lease"])
    assert.notDeepEqual(told(name), [], name);
  // A name is whole, and not cut from another's, in a field for one, by itself or within a sentence.
  const names = document(
    "DOC-names",
    "Mary Jones Smith signed the lease. John Smith Elementary School closed. Acme Paving 9,000\nPaid $5 million to the City's Fire Department for Permit No. B-2024-11. Deputy Mayor Kim Dale and Bo Yu spoke. On Tuesday Tom Reed left. 42 U.S.C. § 1983 applies.\n\nMayor Took Bribes\n\nThere were no payments to the mayor.",
  );
  const named = (one: Parameters<typeof checkProposed>[0][number]) =>
    checkProposed([one], { read: [names], contacts: finder, accuses });
  for (const name of [
    "Acme Paving",
    "$5 million",
    "Fire Department",
    "Permit No. B-2024-11",
    "Kim Dale",
    "Bo Yu",
    "Tom Reed",
    "42 U.S.C. § 1983",
  ])
    assert.deepEqual(named({ name }), [], name);
  for (const name of ["Jones Smith", "John Smith", "Acme", "Globex", "5 million", "2024-11", "payments to the mayor"])
    assert.deepEqual(named({ name }), ["rests_on_nothing"], name);
  assert.deepEqual(named({ name: "Mayor Took Bribes" }), ["verdict_given"]);
  for (const text of ["John Smith", "Ask John Smith for any audit.", "It may show whether Jones Smith was paid."])
    assert.deepEqual(named(text), ["rests_on_nothing"], text);
  assert.deepEqual(named("Ask Mary Jones Smith for any audit."), []);
  // The words by which a question of a norm's list knows its answer answer nothing.
  const form = { lookedFor: ["The motion was carried"] };
  const list = [answered({ norm: { answers: [{ question: "vote", form, reads: null }] } })];
  assert.deepEqual(checkProposed(["The motion was carried."], { read: list, contacts: finder, accuses }), [
    "rests_on_nothing",
  ]);
  // A cell is cut from its line, where a row's cells are given with it.
  const table = document("DOC-table", "Police services 400,000 350,000\nPaid to Acme 9,000");
  const cells = (...given: string[]) =>
    checkProposed(
      given.map((words) => ({ cell: words })),
      { read: [table, paper], contacts: finder, accuses },
    );
  assert.deepEqual(cells("Police services", "400,000", "350,000", "Paid to Acme", "9,000"), []);
  assert.deepEqual(cells("Fire services"), ["quote_not_read"]);
  // Words cut from a line are no cell of it, and a line of prose is none.
  for (const cut of ["to Acme", "Director Ann Poe denied it"]) assert.deepEqual(cells(cut), ["rests_on_nothing"], cut);
  // What an answer gave is said again by the sentence, and is no document's words.
  assert.deepEqual(why({ repeats: "The Mayor broke the law." }), []);
  assert.deepEqual(why({ quote: "The Mayor broke the law." }), ["quote_not_read"]);
  assert.deepEqual(why({ repeats: "The Council approved the lease with Acme Paving." }), ["quote_not_read"]);
  assert.deepEqual(why({ repeats: "say who paid" }), ["rests_on_nothing"]);
});
