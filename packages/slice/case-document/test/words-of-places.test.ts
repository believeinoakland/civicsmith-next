// What the signed text says of a passage's place, of a paper's own day, of an office stated against and of an amount that
// rests on a figure not found: each true of every case in which it stands.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Extent } from "@civicsmith/found-passages";
import { fixedWords, sayIn } from "@civicsmith/slice-case-words";
import {
  CASE_FORMAT,
  type CarriedSide,
  type CaseDocument,
  caseEvidence,
  type DisclosedContradiction,
  readCaseDocument,
  writeCaseDocument,
  writeCompleteEdition,
} from "../contract.ts";
import { byRules, CONTRACT, told } from "./rules-support.ts";
import { caseOf, digest, everyForm, KEY } from "./support.ts";

const words = fixedWords(CASE_FORMAT);
const count = (text: string, said: string): number => text.split(said).length - 1;
/** A case of one rule, whose act is dated by words that stand at this place. */
const placed = (extent: Extent): CaseDocument => {
  const one = told();
  assert.ok("by" in one);
  const actShownBy = [{ passage: { document: CONTRACT, extent }, words: "signed on the third", text: "own" as const }];
  return caseOf({ determinations: [byRules([{ ...one, by: { ...one.by, actShownBy } }])] });
};

// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
test("a passage read stands at its page, and beneath it what a checker looks by, where the sentence leaves that out", () => {
  const page = { kind: "pdf-page", ref: "page 3", page: 2 } as const;
  const rect = [56.8, 715.839, 338.608, 727.839] as const;
  const area = "the area from 56.8, 715.839 to 338.608, 727.839 in the page's own units";
  for (const [extent, at, exact] of [
    [page, "page 3", "page 3, counting the file's first page as 1"],
    [
      { ...page, rect, space: "user", run: 4 },
      "page 3",
      `page 3, counting the file's first page as 1, ${area}, run 4, counting the first as 0`,
    ],
    [{ kind: "document", ref: "all of it" }, "the whole document", null],
    [{ kind: "doc-para", ref: "¶2", para: 1 }, "paragraph 2, counting the first as 1", null],
  ] as const) {
    const document = placed(extent);
    const text = writeCaseDocument(document);
    assert.equal(count(text, `, at ${at}, labeled ${extent.ref}: signed on the third\n`), 1, at);
    assert.equal(count(text, "To check it, look at "), exact === null ? 0 : 1, at);
    if (exact !== null) assert.equal(count(text, `To check it, look at ${exact}.\n`), 1, at);
    const read = readCaseDocument(text);
    assert.deepEqual(read.ok && read.value, document);
  }
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("of a paper without a day the text says what the case gives, and never that the paper gives none", () => {
  const text = writeCaseDocument(caseOf({ determinations: [byRules([told()])] }));
  assert.ok(text.includes("- No day is given here as this document's own.\n"));
  assert.ok(text.includes("- No day is given here as this document's own; its copy was taken on 2026-02-10.\n"));
  assert.ok(Object.values(words).every((one) => !/gives no day/.test(one)));
});

// canon:wbsmnh — A finding against an office names what the office is measured against
test("an office stated against stands by its name after a colon, bound by a rule or only compared with one", () => {
  const text = writeCaseDocument(caseOf({ determinations: [byRules([told()])] }));
  assert.ok(text.includes("Against: The Port Board. What it had to do, by Code, section 12: No contract over"));
  const fills = { office: "The Port Board", cited_as: "GFOA, 4", words: "A reserve is kept." };
  assert.equal(
    sayIn(CASE_FORMAT)("against.compared_with", fills),
    "Against: The Port Board. Compared with GFOA, 4, and not as something it had to do: A reserve is kept.",
  );
});

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("an amount that rests on a figure not found is told with that figure, and bears out no sentence", () => {
  const SAID = words["contradiction.not_in_text_beneath"];
  const at = { to: "leg", finding: "lease", leg: 0 } as const;
  const resting: CarriedSide = { at, says: "$1,402", beneathNotInText: true };
  const printed: CarriedSide = { at, says: "$9,000" };
  const stating = (...sides: readonly [CarriedSide, CarriedSide]): CaseDocument => {
    const [one] = everyForm().contradictions;
    return {
      ...everyForm(),
      contradictions: [{ ...one, standing: "in_tension", sides } as DisclosedContradiction],
    };
  };
  for (const [document, times] of [
    [stating(resting, printed), 1],
    [stating(printed, resting), 1],
    [stating(printed, printed), 0],
  ] as const) {
    const text = writeCaseDocument(document);
    const edition = writeCompleteEdition(document, digest("the signed text"), [KEY], null).replace(/&#39;/g, "'");
    assert.deepEqual([count(text, SAID), count(edition, SAID)], [times, times]);
    assert.equal(count(text, words["contradiction.not_in_text"]), 0);
    const read = readCaseDocument(text);
    assert.deepEqual(read.ok && read.value, document);
  }
  const held = caseEvidence(stating(resting, printed)).of({ to: "contradiction", item: 0 }) ?? assert.fail("none");
  assert.ok(held.membersWords?.includes("$1,402") && !held.texts.includes("$1,402"));
  assert.ok(held.texts.includes("$9,000"));
  // It is said only where it is so, and never beside what is said of the amount's own words.
  for (const [side, field] of [
    [{ ...resting, beneathNotInText: false }, "beneathNotInText"],
    [{ ...resting, notInText: true }, "beneathNotInText"],
    [{ ...resting, noWords: true }, "noWords"],
  ] as const) {
    const read = readCaseDocument(writeCaseDocument(stating(side as unknown as CarriedSide, printed)));
    assert.deepEqual(!read.ok && [read.code, read.at], ["case_malformed", `contradictions[0].sides[0].${field}`]);
  }
});

// canon:ndm7nh — The case file's format is published and versioned, under an open specification
test("a text in the words that stood before is refused by its page, so that none is signed in them", () => {
  const text = writeCaseDocument(caseOf({ determinations: [byRules([told()])] }));
  const before = text.replaceAll("- No day is given here as this document's own.\n", "- It gives no day of its own.\n");
  assert.notEqual(before, text);
  const read = readCaseDocument(before);
  assert.deepEqual(!read.ok && read.code, "case_page_differs");
});
