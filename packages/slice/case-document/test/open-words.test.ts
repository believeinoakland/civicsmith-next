// What a case says of words that a rule leaves open: read back whole, refused where it isn't of its form, and told on
// the page as the team's word with what shows each statement.

import assert from "node:assert/strict";
import { test } from "node:test";
import { fixedWords } from "@civicsmith/slice-case-words";
import {
  CASE_FORMAT,
  type CaseDocument,
  type CaseRule,
  caseEvidence,
  type OpenWords,
  readCaseDocument,
  writeCaseDocument,
} from "../contract.ts";
import { byRules, none, told } from "./rules-support.ts";
import { caseOf, MINUTES } from "./support.ts";

const words = fixedWords(CASE_FORMAT);
const minutes = [{ to: "material", material: MINUTES }] as const;
const OPEN: OpenWords = {
  words: ["before the council approves it", "over $50,000"],
  says: [
    { is: "bore", says: "The shops paid the fee", shownBy: minutes },
    { is: "office_reads", says: "The clerk reads them as the day of the vote", shownBy: minutes },
    { is: "did", says: "The office signed on the day of the vote", shownBy: [{ to: "finding", finding: "lease" }] },
  ],
  unsettledOn: "2026-08-30",
};
const saying = (open: OpenWords, rule = none("no_list")): CaseDocument =>
  caseOf({ determinations: [byRules([{ ...rule, open } as CaseRule])] });

// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
test("what is said of a rule's open words is read back beside an outcome and beside none, and told as the team's", () => {
  for (const rule of [told(), none("no_list"), none("held_back")]) {
    const document = saying(OPEN, rule);
    const page = writeCaseDocument(document);
    assert.deepEqual(readCaseDocument(page), { ok: true, value: document });
    const at = (said: string): number => {
      assert.ok(page.includes(said), said);
      return page.indexOf(said);
    };
    // What the office did and how it reads the words stand together, whatever order they were written in.
    const order = [
      "leave open what they ask: “before the council approves it”; “over $50,000”",
      words["rule.open.whose"],
      "What the office did under them: The office signed on the day of the vote",
      "How the office reads them: The clerk reads them as the day of the vote",
      "Who bore the cost of it: The shops paid the fee",
      "The team says that, on 2026-08-30, its record held no binding text or court decision that settles these words.",
    ].map(at);
    assert.deepEqual(
      order,
      [...order].sort((a, b) => a - b),
    );
    assert.equal(page.includes(words["rule.open.no_reading"]), false);
  }
  const page = writeCaseDocument(saying({ ...OPEN, says: OPEN.says.slice(2), unsettledOn: null }));
  assert.ok(page.includes(words["rule.open.no_reading"]));
  assert.equal(page.includes("its record held no binding text"), false);
  assert.equal(writeCaseDocument(caseOf({ determinations: [byRules([told()])] })).includes("leave open"), false);
});

// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
test("a form without words, without the rule's own, or shown by what the case doesn't carry is refused by its place", () => {
  const rule = "determinations[0].rules[0]";
  const [one] = OPEN.says;
  const shownBy = (by: object) => ({ ...OPEN, says: [{ ...one, shownBy: [by] }] }) as unknown as OpenWords;
  for (const [open, of, at] of [
    [{ ...OPEN, words: [] }, none("no_list"), "open.words"],
    [OPEN, none("no_list", { words: null }), "open"],
    [OPEN, none("words_unread", { words: null, heldIn: [] }), "open"],
    [shownBy({ notCarried: true }), none("no_list"), "open.says[0].shownBy[0].to"],
    [shownBy({ to: "action", item: 0 }), none("no_list"), "open.says[0].shownBy[0].to"],
    [{ ...OPEN, unsettledOn: "2026-02-30" }, none("no_list"), "open.unsettledOn"],
    [{ ...OPEN, spirit: "It is for the shops" }, none("no_list"), "open.spirit"],
  ] as const) {
    const read = readCaseDocument(writeCaseDocument(saying(open as OpenWords, of)));
    assert.deepEqual(read.ok ? null : [read.code, read.at], ["case_malformed", `${rule}.${at}`]);
  }
});

// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
test("a sentence may rest on what is said of the words, and on what the team says of its record as the team's word", () => {
  const evidence = caseEvidence(saying(OPEN)).of({ to: "determination", item: 0 });
  assert.ok(evidence?.texts.includes("The shops paid the fee"));
  assert.equal(
    evidence?.texts.some((one) => one.includes("2026-08-30")),
    false,
  );
  assert.deepEqual(evidence?.membersWords, [words["rule.open.unsettled"].replace("{day}", "2026-08-30")]);
  assert.equal(
    caseEvidence(saying({ ...OPEN, unsettledOn: null })).of({ to: "determination", item: 0 })?.membersWords,
    undefined,
  );
});
