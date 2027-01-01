// What a sentence of a case may cite, told so that one is known from another: a calculation by what it works out, and a
// search by what it was for, or that its words aren't here.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Look } from "@civicsmith/slice-looks";
import { keysIn } from "@civicsmith/ui-shell";
import { citeNamed } from "../src/case-citing.ts";
import type { CaseView } from "../src/case-seen.ts";
import { beside, copy, draft, evidence, part, question, refused, sentence } from "./a-draft.ts";
import { AT, yes } from "./drawn.ts";

/** An id as its owner's type has it. */
const id = <T>(text: string): T => text as unknown as T;
const named = (readings: object, cite: object) =>
  citeNamed({ readings } as unknown as CaseView, draft() as never, cite as never);
const text = (view: ReturnType<typeof named>): string => JSON.stringify(view);

// canon:yh42e8 — A result carries its ids and its full provenance, not ids alone
test("a calculation is called by what it works out, its id beside it, and one that isn't read by its id alone", () => {
  const [ONE, TWO, ASKS] = ["CALC-2027-one", "CALC-2027-two", "How many reports closed in time?"];
  const cite = (calculation: string) => ({ to: "calculation", calculation });
  const worked = { id: ONE, question: ASKS };
  const byLeg = {
    worked: beside({}, [{ given: question("INQ-1"), each: [yes(worked), refused("calculation_unknown")] }]),
  };
  const bySentence = { workedCited: beside(draft({ account: part([sentence("In 40.", [cite(ONE)])]) }), [worked]) };
  const calculations = [{ calculation: ONE, question: ASKS }];
  const byCopy = { copy: copy({ copy: { evidence: { facts: evidence({ calculations }), undrawn: [] } } }) };
  for (const readings of [byLeg, bySentence, byCopy]) {
    const one = text(named(readings, cite(ONE)));
    assert.ok(one.includes(ASKS) && one.includes(ONE));
    const two = text(named(readings, cite(TWO)));
    assert.ok(two.includes(TWO) && !two.includes(ASKS));
  }
  assert.ok(text(named({}, cite(ONE))).includes(ONE), "while it is still being read");
});

type Of = Pick<Look, "subject" | "authority">;
const step: Look["authority"] = { kind: "step", act: id("STEP-1") };
const read: Look["authority"] = { kind: "extraction", document: id("INFO-7") };
const searched = (of: Of) => {
  const latest = { id: "L1", level: "meaning", at: AT, ...of };
  const entries = { items: [{ looked: true, latest }], next: null };
  const view = named({ looks: beside({}, [{ entries }]) }, { to: "look", look: "L1" });
  return { keys: keysIn(view) as readonly string[], text: text(view) };
};

// canon:arfq6z — What each level's looks record
test("a search is called by the words it was made with, and one that a document names by its words there and the document", () => {
  const WORDS = "payments to Acme";
  assert.ok(searched({ subject: { kind: "described", words: WORDS }, authority: step }).text.includes(WORDS));
  const named = searched({
    ...{ subject: { kind: "reference", reference: WORDS, document: id("INFO-7") }, authority: read },
  });
  assert.ok(named.text.includes(WORDS) && named.text.includes("INFO-7"));
  const [ADDRESS, address] = ["https://port.example.gov/a", "address"] as const;
  assert.ok(searched({ subject: { kind: address, address: ADDRESS }, authority: step }).text.includes(ADDRESS));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("one whose words aren't here says so, why, and for what it was made", () => {
  const why = (of: Of): readonly string[] => searched(of).keys.filter((key) => key.startsWith("screen.case.look-"));
  const made = "screen.case.look-made-for";
  const none: Of = { subject: { kind: "web_search", engine: null }, authority: { kind: "run", act: id("RUN-1") } };
  assert.deepEqual(why(none), ["screen.case.look-words-none", made]);
  assert.ok(searched(none).keys.includes(codeWord("looks", "run")));
  const gone: Of = { subject: { kind: "described", words: null }, authority: step };
  assert.deepEqual(why(gone), ["screen.case.look-words-gone", made]);
  const held: Of = {
    subject: { kind: "address", address: null, withheld: true },
    authority: { kind: "link", document: id("INFO-7") },
  };
  assert.deepEqual(why(held), ["screen.case.look-words-held", made]);
  assert.ok(searched(held).text.includes("INFO-7"), "with the document it was made for");
});
