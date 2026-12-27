// Whether a list is whole: a list with a fault is refused by the fault's code, and one without is taken.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, list as heldProfiles } from "@civicsmith/found-jurisdictions";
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
  // With either, "followed" can never be stated, so no example of it is asked for.
  assert.deepEqual(changed(add({ kind: "judgment", beside: [], span: null })), []);
  assert.deepEqual(changed(add({ kind: "open", because: "form", ways: ["the hour"] })), []);
  assert.deepEqual(changed(add({ kind: "open", because: "readings", ways: ["one"] })), [
    "questions[3].takes.ways field_invalid",
  ]);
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

test("every list that is shipped is whole", async () => {
  // The lists are `found/jurisdictions`' data, which can't depend on this package; so they are held to it here.
  const lists = (await import("@civicsmith/found-jurisdictions")) as Loose;
  for (const { id } of heldProfiles()) {
    const view = combine([id]);
    assert.ok(view.ok);
    for (const { list } of lists.ruleListsOf?.(view.view) ?? []) {
      const read = rq.readList(lists.ruleList(list).holds, view);
      assert.deepEqual(read.ok ? [] : read.faults, [], list);
    }
  }
});
