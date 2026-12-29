// Whether a list is whole: a list with a fault is refused by the fault's code, and one without is taken.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, list as heldProfiles, ruleList, ruleListsOf } from "@civicsmith/found-jurisdictions";
import * as rq from "../contract.ts";
import { outsideQuotes } from "../src/accuse.ts";
import { contracts, faults, kind, place, usd } from "./support.ts";

type Loose = any;
const changed = (change: (l: Loose) => void): string[] => {
  const l = structuredClone(contracts()) as Loose;
  change(l);
  return faults(l);
};

test("a whole list is taken, and each fault of one is told by its code", () => {
  assert.deepEqual(faults(contracts()), []);
  const day = {
    ...contracts().questions[0],
    question: "day",
    takes: { kind: "day", test: null, called: [] },
    samples: [],
    says: { yes: "{{day}}", no: "-", notKnown: "-" },
  };
  const law = { ...contracts().rule, law: "act" };
  const part = { key: "vote", speaksOf: "the vote", notLookedAt: ["who signed the contract"] };
  const cases: [string, (l: Loose) => void][] = [
    ["form form_unknown", (l) => (l.form = "civicsmith-rule-list/9")],
    ["extra field_invalid", (l) => (l.extra = 1)],
    ["disputed field_invalid", (l) => delete l.disputed],
    ["place field_invalid", (l) => (l.place = "oakland-alameda")],
    ["questions[0].takes field_invalid", (l) => (l.questions[0].takes.kind = "opinion")],
    [
      "questions[0].takes.limits[0].limit field_invalid",
      (l) => (l.questions[0].takes.limits[0].limit = { ...usd("1"), currency: undefined }),
    ],
    [
      "questions[0].takes.limits[1].from field_invalid",
      (l) => l.questions[0].takes.limits.push(l.questions[0].takes.limits[0]),
    ],
    ["questions[1].question field_invalid", (l) => (l.questions[1].question = "amount")],
    ["excepted[0].exception field_invalid", (l) => (l.excepted[0].exception = "amount")],
    ["questions[0].question field_invalid", (l) => (l.questions[0].question = "binds")],
    ["questions[1].takes.absence field_invalid", (l) => (l.questions[1].takes.test.stands = "after")],
    ["questions[1].takes.absence.terms field_invalid", (l) => (l.questions[1].takes.absence.terms[0].needed = false)],
    ["questions[1].takes.absence.from field_invalid", (l) => (l.questions[1].takes.absence.from = { the: "act" })],
    ["questions[2].takes.absence.yearly field_invalid", (l) => (l.questions[2].takes.absence.yearly = true)],
    ["questions[1].takes.once field_invalid", (l) => (l.questions[1].takes.once = true)],
    ["questions[1].takes.absence.samples example_missing", (l) => l.questions[1].takes.absence.samples.pop()],
    [
      "questions[2].takes.absence.samples[0] sample_differs",
      (l) => (l.questions[2].takes.absence.samples[0].as = "order"),
    ],
    ["questions[2].samples example_missing", (l) => l.questions[2].samples.pop()],
    [
      "questions[1].takes.test.than field_invalid",
      (l) => (l.questions[1].takes.test.than = { the: "deadline", rule: { units: "moons" }, from: { the: "act" } }),
    ],
    ["rule.printings[0] printing_differs", (l) => (l.rule.printings = ["§ 12 No contract over $5,000"])],
    ["questions[0].quotes[0] quote_not_in_text", (l) => (l.questions[0].quotes[0].words = "Contract over $50,000")],
    ["rule.text text_not_covered", (l) => (l.parts[0].words = l.parts[0].words.slice(1))],
    [
      "parts[1] exception_unplaced",
      (l) => (l.parts[1] = { of: "rule", words: l.parts[1].words, is: "asks_nothing", why: "" }),
    ],
    ["part field_invalid", (l) => delete l.part],
    ["part part_untold", (l) => (l.part = part)],
    [
      "part part_untold",
      (l) => (l.parts[1] = { of: "rule", words: l.parts[1].words, is: "not_looked_at", why: "Another duty." }),
    ],
    [
      "parts[1] exception_unplaced",
      (l) => (l.parts[1] = { of: "rule", words: l.parts[1].words, is: "not_looked_at", why: "" }),
    ],
    ["part.notLookedAt field_invalid", (l) => (l.part = { ...part, notLookedAt: [] })],
    ["part.speaksOf word_accuses", (l) => (l.part = { ...part, speaksOf: "how the council violated the bylaw" })],
    ["parts[0].by[0] name_unknown", (l) => (l.parts[0].by[0] = "weight")],
    ["kept.question name_unknown", (l) => (l.kept.question = "weight")],
    ["covers.question name_unknown", (l) => ((l.questions[3] = day), (l.covers = { question: "day" }))],
    ["excepted[0].by name_unknown", (l) => (l.excepted[0].by = "act")],
    [
      "questions[1].takes.test.than name_unknown",
      (l) => (l.questions[1].takes.test.than = { the: "question", question: "amount" }),
    ],
    ["questions[3] question_unused", (l) => (l.questions[3] = day)],
    [
      "laws[0] question_unused",
      (l) => ((l.laws = [law]), l.parts.push({ of: { law: "act" }, words: law.text, is: "asks_nothing", why: "x" })),
    ],
    [
      "questions[1].takes days_circular",
      (l) => (l.questions[1].takes.test.than = { the: "question", question: "vote" }),
    ],
    ["questions[0].says.no blank_unknown", (l) => (l.questions[0].says.no = "On {{day}}")],
    ["questions[0].says.yes blank_unknown", (l) => (l.questions[0].says.yes = "For {{sum}}")],
    ["questions[0].samples[0] sample_differs", (l) => (l.questions[0].samples[0].reads.figure.value = "7200")],
    ["examples[2] example_differs", (l) => (l.examples[2].comes = "followed")],
    ["examples[0].reads.weight name_unknown", (l) => (l.examples[0].reads.weight = "yes")],
    ["examples example_missing", (l) => l.examples.splice(4, 1)],
    ["excepted[0] example_missing", (l) => l.examples.splice(3, 1)],
    ["readings reading_missing", (l) => (l.readings[0].reader = "ada  example")],
    ["readings reading_missing", (l) => (l.disputed = "what a contract is")],
    ["readings reading_missing", (l) => ((l.version = 2), (l.corrects = { version: 1, why: "x", changed: ["kept"] }))],
    ["corrects correction_unsaid", (l) => (l.version = 2)],
  ];
  for (const [fault, change] of cases) assert.ok(changed(change).includes(fault), `${fault}: ${changed(change)}`);
  // One key is one kind of document through the whole list.
  assert.deepEqual(
    changed((l) => l.questions[2].settledBy.push(kind("minutes", "other papers"))),
    ["questions[2].settledBy[1] field_invalid"],
  );
});

test("no value makes the check throw", () => {
  let deep: Loose = { question: "amount" };
  for (let i = 0; i < 5000; i++) deep = { not: deep };
  for (const v of [null, 1, "x", [], {}, { form: 1 }, { ...contracts(), kept: deep }, { ...contracts(), kept: {} }])
    assert.equal(rq.readList(v as Loose, place).ok, false);
  const none = combine([]);
  assert.ok(none.ok);
  assert.equal(rq.readList(contracts() as Loose, { view: none.view, conflicts: [] }).ok, false);
});

test("an example must reach each outcome that the list can state, a judgment and an open reading told apart", () => {
  const add = (takes: Loose) => (l: Loose) => {
    l.questions[3] = {
      ...l.questions[0],
      question: "fair",
      takes,
      settledBy: [],
      samples: [],
      says: { yes: "-", no: "-", notKnown: "Whether it was fair is not known." },
    };
    l.kept = { all: [{ question: "vote" }, { question: "fair" }] };
    l.examples[0].reads.emergency = "no";
    l.examples[0].comes = takes.kind === "judgment" ? "no_measure" : "undetermined";
  };
  // With either, "followed" can never be stated, so no example of it is asked for, and the list is refused.
  // canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
  assert.deepEqual(changed(add({ kind: "judgment", beside: [], span: null })), ["kept one_way"]);
  assert.deepEqual(changed(add({ kind: "open", because: "form", ways: ["the hour"] })), ["kept one_way"]);
  assert.deepEqual(changed(add({ kind: "open", because: "readings", ways: ["one"] })), [
    "questions[3].takes.ways field_invalid",
    "kept one_way",
  ]);
  // Such words are asked about where the rule turns on them altogether, and where an exception does. The exceptions that
  // they alone keep from ever being seen to hold need no example; and that they stand in an exception frees none in
  // what is asked beside what can be checked.
  // canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
  const [vote, fair, needed] = ["vote", "fair", "needed"].map((question) => ({ question }));
  const turning = (kept: Loose, excusing: Loose, comes: object) => (l: Loose) => {
    add({ kind: "judgment", beside: ["vote"], span: null })(l);
    l.kept = kept;
    if (excusing === needed) l.questions.push({ ...l.questions[3], ...needed });
    if (excusing) l.excepted.push({ ...l.excepted[0], exception: "in_need", when: excusing });
    for (const [i, one] of Object.entries(comes)) l.examples[i].comes = one;
  };
  const none = "no_measure";
  assert.deepEqual(changed(turning(fair, null, { 1: none, 3: none })), []);
  assert.deepEqual(changed(turning(vote, fair, { 0: "followed", 1: none })), []);
  assert.deepEqual(changed(turning({ all: [vote, fair] }, needed, { 1: none })), ["kept one_way"]);
  // Nor where the exception rests on the very same words. And one that a document can show has its example, though the
  // words stand in when the rule applies.
  assert.deepEqual(changed(turning({ all: [vote, fair] }, fair, { 1: none })), ["kept one_way"]);
  const covered = (l: Loose) => {
    turning(vote, null, { 0: none, 1: none, 3: "asked_nothing" })(l);
    l.covers = { all: [{ question: "amount" }, fair] };
  };
  assert.deepEqual(changed(covered), []);
  assert.ok(changed((l) => (covered(l), l.examples.splice(3, 1))).includes("excepted[0] example_missing"));
});

test("words that accuse are found outside quotations alone", () => {
  const words = [
    { pattern: { re: "violat(?:ed|ion)" }, basis: "TEST" },
    { pattern: { re: "violated the law" }, basis: "TEST" },
  ];
  const found = (text: string) => outsideQuotes(text, words).map((f) => f.words);
  assert.deepEqual(found('The auditor wrote that the city "violated the law".'), []);
  assert.deepEqual(found("The mayor's aide VIOLATED the law, and the “violation” stands."), ["VIOLATED the law"]);
  assert.deepEqual(found('He said "the city violated it.'), ["violated"]);
  assert.deepEqual(found("inviolated"), []);
});

test("a quotation passes only where its words are found in what is given", () => {
  const found = (text: string, ...given: string[]) =>
    rq.accusingUnlessGiven(text, place, () => given)?.map((f) => f.words);
  const ruling =
    "The court finds that the mayor violated the\ncharter, and that notice was in accordance with the Act.";
  assert.deepEqual(found("The mayor “violated” the code.", ruling), []);
  assert.deepEqual(found("The mayor “violated” the code."), ["violated"]);
  assert.deepEqual(found("It says: “the mayor  Violated the charter.”", ruling), []);
  assert.deepEqual(found("It says: “the clerk violated the charter”.", ruling), ["violated"]);
  assert.deepEqual(found('Notice was "in accordance with the Act".', ruling), []);
  assert.deepEqual(found('Notice was "in accordance with the Act".', "the charter"), ["in accordance with the Act"]);
  // Marks around a part of what is said.
  const auditor = "The mayor broke the law, and the council was in compliance.";
  assert.deepEqual(found('The mayor "broke" the law.', ruling), ['broke" the law']);
  assert.deepEqual(found('The mayor "broke" the law.', auditor), []);
  assert.deepEqual(found("The council followed “the charter”.", auditor), ["followed “the charter"]);
  assert.deepEqual(found("The council was  “in compliance”  with the Act.", auditor), []);
  assert.deepEqual(found("It broke the law “of the sea”.", "of the sea"), ["broke the law"]);
  // Marks around a word between, a mark that nothing closes, and what stands outside the marks.
  assert.deepEqual(found("It “broke the ‘sunshine’ law”.", ruling), ["broke the ‘sunshine’ law"]);
  assert.deepEqual(found("It “violated the charter.", ruling), ["violated"]);
  assert.deepEqual(found("It violated   the charter, “violated”.", ruling), ["violated"]);
  // One quotation inside another is given by itself.
  assert.deepEqual(found("“They wrote ‘the mayor violated the charter’ twice”", ruling), []);
  // The text is given as it stands, whatever its spacing.
  const [one] = rq.accusingWords("It\n\n  broke   the \t law.", place) ?? [];
  assert.deepEqual(one, { start: 6, end: 23, words: "broke   the \t law" });
  // What others wrote is asked for only where a quotation holds such words.
  const never = () => assert.fail("asked for");
  assert.deepEqual(rq.accusingUnlessGiven("The mayor violated the “charter”.", place, never)?.length, 1);
});

test("every list that is shipped is whole", () => {
  // The lists are `found/jurisdictions`' data, which can't depend on this package; so they are held to it here.
  let read = 0;
  for (const { id } of heldProfiles()) {
    const view = combine([id]);
    assert.ok(view.ok);
    for (const { list } of ruleListsOf(view.view)) {
      const one = rq.readList(ruleList(list)?.holds as Loose, view);
      assert.deepEqual(one.ok ? [] : one.faults, [], list);
      read++;
    }
  }
  assert.ok(read > 0);
});
