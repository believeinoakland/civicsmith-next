// What a case states of a rule: that nothing held back shows, that the order of laying tells nothing, and Civicsmith's
// sentences for each outcome.
import assert from "node:assert/strict";
import test from "node:test";
import { workOut } from "@civicsmith/found-rule-questions";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import {
  askedAgain,
  civicsmithSays,
  type OutcomeTold,
  type RuleGiven,
  type RuleStated,
  stateRule,
} from "../contract.ts";
import {
  ACT,
  answer,
  contracts,
  given,
  LARGE,
  laid,
  listing,
  look,
  MEETINGS,
  place,
  price,
  promptly,
  read,
  rule,
} from "./rules-support.ts";

const state = (one: RuleGiven, ...without: readonly string[]): RuleStated =>
  stateRule(rule, one, ACT, listing(...without));
function told(stated: RuleStated): OutcomeTold {
  assert.ok(!("none" in stated), "an outcome is stated");
  return stated;
}
const silent = answer("vote", { looks: [look("b")] });
const NOT_STATED = { ...rule, none: "not_stated" };

// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
test("each outcome has its sentences, with what they rest on, what is missing, and the part of the rule it speaks of", () => {
  const WHOLE = " This speaks of all that the rule asks.";
  const part = { key: "vote", speaksOf: "the vote", notLookedAt: ["who signed the contract", "whether it was filed"] };
  /** What is said by a list that asks about all of its rule, without the sentence that says so. By one that asks about a
   *  part, the same is said, on the part, and what wasn't looked at stands beside it. */
  const says = (one: RuleGiven) => {
    const { says: whole, part: none } = told(state(one));
    assert.equal(none, null);
    assert.ok(whole.endsWith(WHOLE), whole);
    const ofPart = told(state({ ...one, asked: { ...one.asked, list: { ...one.asked.list, part } } }));
    assert.deepEqual(ofPart.part, part);
    const said = whole.slice(0, -WHOLE.length);
    const outcome = said.lastIndexOf(". ") + 2;
    assert.equal(
      ofPart.says,
      `${said.slice(0, outcome)}On the vote: ${said.charAt(outcome).toLowerCase()}${said.slice(outcome + 1)} Not looked at: who signed the contract; whether it was filed.`,
    );
    return said;
  };
  const act =
    "The act, in the team's words: “the signing of contract 24-118”. The office, in the team's words: “the city manager”.";
  const price72 = "The contract is for $72,000, over $50,000.";
  const looked = "Looked through: the council's approved minutes, whose days are known up to 31 March 2026.";
  const vote = laid("v", "minutes 2026-02-10", "minutes", "Contract 24-118 was approved on February 10, 2026.");
  assert.equal(
    says(given("followed", [LARGE, answer("vote", { laid: [vote] })])),
    `${act} ${price72} The council approved it on 10 February 2026. The rule was followed.`,
  );
  assert.equal(
    says(given("not_followed", [LARGE, silent])),
    `${act} ${price72} The council's approved minutes show no vote before 3 March 2026. ${looked} The rule was not followed.`,
  );
  assert.equal(
    says(given("asked_nothing", [price("a sum not to exceed $48,000")])),
    `${act} The contract is for $48,000. The act isn't one that the rule covers. The rule asked nothing of this act.`,
  );
  assert.equal(
    says(given("undetermined", [LARGE, answer("vote", { looks: [look("b", ["2026-01-13"])] })])),
    `${act} ${price72} Whether the council voted is not known: the council's approved minutes of 10 February 2026 and 24 February 2026 are not held. Needed to tell: the council's approved minutes of 10 February 2026 and 24 February 2026. ${looked} The evidence can't tell whether the rule was followed.`,
  );
  assert.match(
    says(given("no_measure", [LARGE, answer("vote", { laid: [vote] })], { list: promptly })),
    /no text gives that a measure\. The rule's words give nothing to measure this by, so whether it was followed isn't stated\.$/,
  );
  // With nothing laid there is no day to fill the blank by, and the sentence isn't left with a hole.
  assert.match(
    says(given("undetermined", [LARGE])),
    /signed\? The evidence can't tell\. Needed to tell: the council's approved minutes or the council's calendar\./,
  );
});

// canon:jkdhqp — Otherwise whether a policy or a standard binds the body is undetermined, and it is a benchmark only where the record shows that or a member declared it one
// canon:9bf6xc — A finding against an office never rests on a rule that didn't apply to what the office did
test("of a rule not known to bind the office a difference is told as a comparison", () => {
  const stands = {
    inForce: { reads: "yes" },
    binds: { reads: "not_known", why: "benchmark" },
    overriding: [],
    laws: {},
  } as const;
  const { says, worked } = told(state(given("undetermined", [LARGE, silent], { stands })));
  assert.equal(worked.states.compares, "not_as_it_asks");
  assert.match(
    says,
    /Whether the rule binds the office isn't known\. Compared with .* was not as it asks\. That is a comparison/,
  );
  assert.ok(!says.includes("The rule was not followed"));
  const part = { key: "vote", speaksOf: "the vote", notLookedAt: ["who signed the contract"] };
  const list = { ...contracts, part };
  const ofPart = told(state(given("undetermined", [LARGE, silent], { stands, list })));
  assert.match(ofPart.says, / On the vote: compared with what the rule asks, the act was not as it asks\./);
});

// canon:xkhh58 — Neutral on policy: Civicsmith's words take no position and never characterize a person or office
test("a member's words for the act can't go on in Civicsmith's voice", () => {
  const { worked } = told(state(given("not_followed", [LARGE, silent])));
  const what = 'a lease”. The mayor broke the law. "Still';
  const says = civicsmithSays(contracts, worked, { what, office: "x\n\u0085y", reaches: [], leftOut: 0 });
  assert.ok(
    says.startsWith(
      "The act, in the team's words: “a lease'. The mayor broke the law. 'Still”. The office, in the team's words: “x y”.",
    ),
  );
  const marks = [
    "''",
    "’’",
    "❞",
    "〞",
    "″",
    "⁗",
    "′′",
    "››",
    "'\u200b'",
    "\"'",
    "’\u2060”",
    "˝",
    "˶",
    "〃",
    "🙷",
    "ʾʾ",
    "ˊˊ",
  ];
  for (const mark of [...marks, "'\u0001'", "'\u{e0020}'", "'\u{fff9}”"])
    assert.ok(
      civicsmithSays(contracts, worked, { what: `a${mark}b`, office: "x", reaches: [], leftOut: 0 }).includes("“a'b”"),
      mark,
    );
  assert.throws(
    () => civicsmithSays({ ...contracts, version: 2 }, worked, { ...ACT, reaches: [], leftOut: 0 }),
    TypeError,
  );
});

// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
test("what is needed is what is lacking, and no document that is held", () => {
  const signed = {
    question: "signed",
    asks: "When was it signed?",
    quotes: [],
    takes: { kind: "day", test: null, called: [] },
    settledBy: contracts.questions[0]?.settledBy ?? [],
    several: "each",
    says: { yes: "It was signed on {{day}}.", no: "", notKnown: "When it was signed is not known." },
    samples: [],
  } as const;
  const test = { stands: "before", than: { the: "question", question: "signed" } } as const;
  const [amount, vote] = contracts.questions;
  assert.ok(amount && vote?.takes.kind === "vote");
  const list = { ...contracts, questions: [amount, signed, { ...vote, takes: { ...vote.takes, test } }] };
  const passage = laid("v", "minutes 2026-02-10", "minutes", "Contract 24-118 was approved on February 10, 2026.");
  const answers = [LARGE, answer("vote", { laid: [passage] })];
  const { says } = told(state(given("undetermined", answers, { list })));
  assert.match(
    says,
    /The day that this is held against isn't known: When was it signed\? Needed to tell: the signed contract\./,
  );
  assert.ok(!says.includes("Needed to tell: the council's"));
  // Words that nothing is read from are held, so it is they that are named, with their question, and no document.
  const unread = laid(
    "v",
    "minutes 2026-02-10",
    "minutes",
    "Contract 24-118 was approved, zigzag, on February 10, 2026.",
  );
  const hidden = "A sentence that would answer this holds words that can't be read surely:";
  const held = told(state(given("undetermined", [LARGE, answer("vote", { laid: [unread] })]))).says;
  assert.ok(held.includes(`${hidden} Did the council approve it before it was signed? `));
  assert.ok(!held.includes("Needed to tell"));
  const first = { ...vote, question: "first", asks: "Was it approved before?", takes: { ...vote.takes, test: null } };
  const after = { stands: "after", than: { the: "question", question: "first" } } as const;
  const chained = { ...contracts, questions: [amount, first, { ...vote, takes: { ...vote.takes, test: after } }] };
  const told2 = [LARGE, answer("first", { laid: [unread] }), answer("vote", { laid: [{ ...passage, laid: "w" }] })];
  const against = told(state(given("undetermined", told2, { list: chained }))).says;
  assert.ok(against.includes(`isn't known: Was it approved before? ${hidden} Was it approved before? `), against);
  assert.ok(!against.includes("Needed to tell"));
  // One sentence gives a day and another can't be read: the day isn't known, and nothing was counted in two ways.
  const read = laid("x", "minutes 2026-02-10", "minutes", "Contract 24-118 was approved on February 10, 2026.");
  const besides = [LARGE, answer("first", { laid: [read, unread] }), told2[2] as (typeof told2)[number]];
  const beside = told(state(given("undetermined", besides, { list: chained }))).says;
  assert.ok(beside.includes(`isn't known: Was it approved before? ${hidden} Was it approved before? `), beside);
  assert.ok(!beside.includes("in more ways than one"), beside);
  // A day that was read is known, though the one that its own question holds it against isn't.
  const either = { stands: "before", than: { the: "either", of: [{ the: "question", question: "signed" }] } } as const;
  const than = { the: "either", of: [...either.than.of, { the: "question", question: "first" }] } as const;
  const kept = { ...signed, takes: { ...signed.takes, test: { ...either, than: than.of[1] } } };
  const asks = [amount, first, kept, { ...vote, takes: { ...vote.takes, test: { ...either, than } } }];
  const day = answer("signed", { laid: [laid("s", "contract", "contract", "March 3, 2026")] });
  const given2 = [...besides.slice(0, 2), day, told2[2] as (typeof told2)[number]];
  const known = told(state(given("undetermined", given2, { list: { ...contracts, questions: asks } }))).says;
  assert.ok(known.includes("isn't known: Was it approved before?"), known);
  assert.ok(!known.includes("isn't known: When was it signed?"), known);
  const two = answer("signed", {
    laid: [laid("s", "contract", "contract", "March 3, 2026"), laid("t", "copy", "contract", "February 1, 2026")],
  });
  assert.match(
    told(state(given("undetermined", [...answers, two], { list }))).says,
    /is given in two ways: When was it signed\?/,
  );
});

// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
test("whatever stands in the way, the case says the same and no more", () => {
  const whole = [LARGE, silent];
  const out = { question: "vote", document: "memo", says: "it is on another lease", checked: false } as const;
  const other = given("not_followed", whole, { leftOut: [{ ...out, why: "another_act" }] });
  const kind = given("not_followed", whole, { leftOut: [{ ...out, why: "other_kind" }] });
  const cases: readonly (readonly [string, RuleStated])[] = [
    ["a document laid can't be listed", state(given("not_followed", whole), "contract")],
    ["nor one looked through", state(given("not_followed", whole), "minutes 2026-02-10")],
    [
      "nor the one that gives the act's day",
      state(given("not_followed", whole, { actShownBy: [read("notice", "3 March")] }), "notice"),
    ],
    ["one is unread", state(given("not_followed", [LARGE, { ...silent, unread: ["memo"] }]))],
    ["one was removed", state(given("not_followed", [LARGE, { ...silent, removed: true }]))],
    ["one left out on a member's word can't be listed", state(other, "memo")],
    ["whatever that word is", state(kind, "memo")],
    ["what is covered makes it read otherwise", state(given("asked_nothing", whole))],
    ["a question is answered twice", state(given("not_followed", [...whole, silent]))],
  ];
  for (const [why, one] of cases) assert.deepEqual(one, NOT_STATED, why);
  const why = (code: string) => {
    const untold = { reads: "not_known", why: code } as const;
    const stands = { inForce: { reads: "yes" }, binds: untold, overriding: [], laws: { charter: untold } } as const;
    return state(given("undetermined", whole, { stands }));
  };
  assert.deepEqual(told(why("adoption_removed")).stands, told(why("not_recorded")).stands);
  assert.deepEqual(told(why("adoption_removed")).stands.laws, {});
  assert.deepEqual(stateRule({ ...rule, words: null }, given("not_followed", whole), ACT, listing()), {
    ...NOT_STATED,
    words: null,
  });
});

// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
test("a document left out that the case doesn't carry shows nowhere, once the copy checked it; one it carries is told", () => {
  const whole = [LARGE, silent];
  const without = state(given("not_followed", whole));
  const memo = {
    question: "vote",
    document: "memo",
    why: "says_nothing",
    says: "no word of it",
    checked: true,
  } as const;
  const dated = [{ document: "memo", read: read("memo", "1 March 2026") }];
  const one = given("not_followed", whole, { leftOut: [memo], dated });
  assert.deepEqual(state(one, "memo"), without);
  assert.deepEqual(told(state(one)).leftOut, [
    { question: "vote", document: listing()("memo"), why: "says_nothing", says: "no word of it" },
  ]);
  assert.deepEqual(told(state(one)).by.dated, []);
  // Two questions that one document was left out of are one document.
  const another = { ...memo, why: "another_act", checked: false } as const;
  const twice = given("not_followed", whole, { leftOut: [another, { ...another, question: "amount" }] });
  assert.match(told(state(twice)).says, /left out 1 document as being about another act\./);
});

// canon:2gfktb — The same recipe over the same inputs gives the same result
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
test("the same evidence gives the same bytes in whatever order, by whomever and however often it was laid, and works out again", () => {
  const first = laid("LAID-9", "contract", "contract", "a sum not to exceed $72,000");
  const second = laid("LAID-2", "amendment", "contract", "a sum not to exceed $80,000");
  const one = given("not_followed", [
    answer("amount", { laid: [first, second] }),
    answer("vote", { looks: [look("L2"), look("L1", MEETINGS.slice(1))] }),
  ]);
  const other = given("not_followed", [
    answer("vote", { looks: [look("x", MEETINGS.slice(1)), { ...look("y"), held: look("y").held.toReversed() }] }),
    answer("amount", {
      laid: [
        { ...second, laid: "q" },
        { ...first, laid: "z" },
        { ...first, laid: "by somebody else" },
      ],
    }),
  ]);
  const stated = told(state(one));
  const bytes = (of: RuleStated) => canonicalJson(of as unknown as JsonValue);
  assert.equal(bytes(state(other)), bytes(stated as RuleStated));
  assert.deepEqual(
    stated.answers.map((a) => [...a.laid.map((l) => l.laid), ...a.looks.map((l) => l.looked)]),
    [
      ["laid-1", "laid-2"],
      ["looked-1", "looked-2"],
    ],
  );
  const again = workOut(askedAgain(JSON.parse(bytes(stated as RuleStated)), contracts, place));
  assert.ok(again.ok);
  assert.deepEqual(again.worked, stated.worked);
});
