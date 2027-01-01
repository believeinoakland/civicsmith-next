// What a case says of words that a rule leaves open is held to the same checks as whatever else it states: the pieces
// stand in the rule, each statement is shown, says no more than what shows it, and calls nothing broken or followed.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { CaseDocument, OpenWords } from "@civicsmith/slice-case-document";
import { checkCaseDocument, checkStated, isMembersText, seemsMismarked, textsMarked } from "../contract.ts";
import { altered, partsOf, ruled, SHAS } from "./rules-support.ts";

type Says = OpenWords["says"][number];
const AT = "determinations[0].rules[0].open.says[0].says";
const lease = [{ to: "finding", finding: "lease" }] as const;
const did = (says: string, over: Partial<Says> = {}): Says => ({ is: "did", says, shownBy: lease, ...over });
const SOUND = did("The Board approved the lease on March 3, 2024");
const OPEN: OpenWords = {
  words: ["shall keep a copy", "at a public sitting"],
  says: [SOUND, did("The minutes give no reading of them", { is: "office_reads" })],
  unsettledOn: "2026-09-01",
};
const saying = (over: Partial<OpenWords> = {}): CaseDocument => ruled([altered({ open: { ...OPEN, ...over } })]);
const faults = (doc: CaseDocument): readonly string[] => [
  ...checkCaseDocument(doc).map(({ check }) => check),
  ...checkStated(doc, partsOf(doc)).map(({ check }) => check),
];

// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
test("what is said of a rule's open words leaves the outcome beside it as it was, and passes where all of it is shown", () => {
  assert.deepEqual(faults(saying()), []);
  // The team's day may be the next one already.
  assert.deepEqual(faults(saying({ unsettledOn: "2026-09-02" })), []);
  assert.deepEqual(faults(saying({ says: [], unsettledOn: null })), []);
});

// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
test("words that aren't the rule's, and statements nothing shows or that say more than what shows them, are faults", () => {
  const unsupported = "determination_unsupported";
  for (const [over, wanted] of [
    [{ words: ["shall resign"] }, "rule_words_differ"],
    [{ words: ["shall keep a copy", "Shall keep a copy"] }, unsupported],
    [{ says: [SOUND, SOUND] }, unsupported],
    [{ says: [did(" ")] }, unsupported],
    [{ says: [did("The Board met", { shownBy: [] })] }, unsupported],
    [{ says: [did("The Board met", { shownBy: [{ to: "finding", finding: "other" }] })] }, unsupported],
    [{ unsettledOn: "2026-09-03" }, unsupported],
    // Not the fourth, the day on which the minutes came out, which the document says of itself.
    [{ says: [did("The Board approved the lease on March 5, 2024")] }, "sentence_fact_not_cited"],
    [{ says: [did("The Board approved the lease for $5,200", { is: "gained" })] }, "sentence_fact_not_cited"],
  ] as const)
    assert.ok(faults(saying(over)).includes(wanted), JSON.stringify(over));
  const asked = { when: null, what: "We asked the Board", source: "team_record" } as const;
  const own = did("The Board was asked", { shownBy: [{ to: "timeline", lane: "we_did", item: 0 }] });
  const doc = saying({ says: [own] });
  assert.ok(faults({ ...doc, timeline: { ...doc.timeline, weDid: [asked] } }).includes(unsupported));
});

// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
test("no statement on open words says that a rule was broken, and one that gives a motive in its own words is shown", () => {
  const accused = saying({ says: [did("The Board broke the law")] });
  const [fault] = checkStated(accused, partsOf(accused)).filter(({ check }) => check === "words_accuse");
  assert.equal(fault?.at, AT);
  const shown = (says: string) =>
    seemsMismarked(saying({ says: [did(says)] })).flatMap(({ at, why }) => (at === AT ? [why] : []));
  assert.deepEqual(shown("The Board waited on purpose"), [["cause_or_motive"]]);
  assert.deepEqual(shown("The minutes say “the Board waited on purpose”"), []);
  assert.deepEqual(shown("The fee was lower because the Board waived it"), []);
  assert.deepEqual(shown("The Board took advantage of these words"), [["cause_or_motive"]]);
  assert.deepEqual(shown("The Board should have asked"), [["reads_as_view"]]);
  assert.deepEqual(shown("The Board went against the spirit of the bylaw"), [["reads_as_view"]]);
  assert.deepEqual(shown("The Board forgot the purpose of the bylaw"), [["reads_as_view"]]);
  assert.deepEqual(shown("The Board forgot the bylaw’s purpose"), [["reads_as_view"]]);
  assert.deepEqual(shown("The minutes say “it is the purpose of the bylaw”"), []);
  const marked = textsMarked(saying()).filter(({ at }) => at.includes(".open."));
  assert.deepEqual(
    marked.map(({ at, as }) => [at, as]),
    [
      [AT, "fact"],
      [AT.replace("says[0]", "says[1]"), "fact"],
    ],
  );
  assert.ok(isMembersText(["determinations", "rules", "open", "says", "says"]));
  assert.ok(!isMembersText(["determinations", "rules", "open", "words"]));
});

// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
test("a statement on open words may rest on a paper that is in the case for the rule alone", () => {
  const minutes = [{ to: "material", material: SHAS.minutes }] as const;
  const read = did("The minutes tell of the harbour lights", { is: "can_be_read", shownBy: minutes });
  assert.deepEqual(faults(saying({ says: [read] })), []);
});
