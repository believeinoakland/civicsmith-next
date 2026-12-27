// What a whole answer comes to: its form, what is kept of it, words that rest on nothing named, and what is proposed.

import assert from "node:assert/strict";
import test from "node:test";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { answerForm, checkAnswer, checkJoiningWords, checkProposed, type RunResult } from "../contract.ts";
import { accuses, against, answered, answerOf, document, finder, look, looked, says, words } from "./support.ts";

const REPORT = document(
  "DOC-report",
  "The Council approved the paving contract with Acme Paving on March 3, 2019. The price is $4,200,000.",
);
const READ = [REPORT, look("documents", false)];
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
        says("not_held", "No audit was found.", looked("documents", false)),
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
    ["It says “The Council approved the paving contract”.", "No audit was found."],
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
