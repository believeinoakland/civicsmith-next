// An act that the office itself undid, as a case states it: read back whole, refused where it isn't of its form, and told
// on the page as the act undone, with the document's own words, and never as the rule followed.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { WordsRead } from "@civicsmith/found-rule-questions";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { fixedWords } from "@civicsmith/slice-case-words";
import {
  CASE_FORMAT,
  type CaseDocument,
  type CaseOutcome,
  caseEvidence,
  readCaseDocument,
  writeCaseDocument,
} from "../contract.ts";
import { byRules, told } from "./rules-support.ts";
import { caseOf, extent, MINUTES, withFacts } from "./support.ts";

const HARM = "HARM-2026-2k7m2p9qa3xtn6bw" as Id<"HARM">;
const OTHER = "DETR-2026-3k7m2p9qa3xtn6bw" as Id<"DETR">;
type Undone = Extract<CaseOutcome, { is: "undone" }>;
const words = fixedWords(CASE_FORMAT);
const read = (page: number, said: string): WordsRead<Sha256Hex> => ({
  passage: { document: MINUTES, extent: extent({ kind: "pdf-page", ref: `page ${page + 1}`, page }) },
  words: said,
  text: "own",
});
const SHOWS = read(4, "The lease of pier four is canceled");
const DATED = read(0, "Given on August 4, 2026");
const UNDONE: Undone = {
  is: "undone",
  on: "2026-08-04",
  says: "The Port canceled the lease",
  shownBy: [{ to: "material", material: MINUTES }],
  carriedBy: { level: "name", name: "ana" },
  carriedAt: "2026-08-30T10:00:00Z" as Undone["carriedAt"],
  breach: { determination: 0, norm: 0 },
  shows: SHOWS,
  dated: DATED,
};
const stating = (over: object = {}): CaseDocument =>
  caseOf({ determinations: [byRules([told()])], outcomes: [{ ...UNDONE, ...over } as CaseOutcome] });

// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
test("an act undone is read back whole, and told by its document of that day with the words that show both", () => {
  const document = stating();
  const page = writeCaseDocument(document);
  assert.deepEqual(readCaseDocument(page), { ok: true, value: document });
  const order = [
    "The office undid the act: The Port canceled the lease",
    "The rule that was not followed:",
    "The office's own document of 2026-08-04, by the team's word, says:",
    "The lease of pier four is canceled",
    words["outcome.undone_dated"],
    "Given on August 4, 2026",
    words["outcome.undone_is_not"],
  ].map((said) => page.indexOf(said));
  assert.equal(order.includes(-1), false, JSON.stringify(order));
  assert.deepEqual(
    order,
    [...order].sort((a, b) => a - b),
  );
  assert.equal(page.includes("The rule was followed later"), false);
  // The day is the document's, which says nothing of being that on which the act was undone.
  assert.equal(page.includes("2026-08-04. The office undid"), false);
  assert.equal(page.includes("A member recorded this on"), false);
  // Where one place shows both it is given once.
  assert.equal(writeCaseDocument(stating({ dated: SHOWS })).includes(words["outcome.undone_dated"]), false);
});

// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
test("at the act and at the finding against its office the undoing is said, and not that nothing is stated of it", () => {
  const readable = (document: CaseDocument): string =>
    writeCaseDocument(document)
      .split("\n")
      .filter((line) => !line.startsWith("{"))
      .join("\n");
  const SAID =
    "What came of it: the office undid the act. Its own document of 2026-08-04, by the team's word, shows it (outcome 1).";
  const page = readable(stating());
  assert.equal(page.split(SAID).length - 1, 2);
  for (const none of ["What came of it is not stated.", "Effect: not stated"]) assert.equal(page.includes(none), false);
  // Of an edition that states none it says so, as before.
  const before = readable(caseOf({ determinations: [byRules([told()])] }));
  assert.ok(before.includes("What came of it is not stated.") && before.includes("Effect: not stated"));
  // An undoing is of the whole act; harm addressed is of the one rule that was not followed.
  const other = { determination: 0, norm: 1 };
  const two = { determinations: [byRules([told(), told({ is: "followed" })])] };
  const { shows: _, dated: __, ...carried } = UNDONE;
  const addressed = { ...carried, is: "harm_addressed", consequence: HARM, how: null, breach: other } as const;
  const page2 = readable(caseOf({ ...two, outcomes: [addressed] }));
  assert.ok(page2.includes("Effect: not stated") && !page2.includes("What came of it is not stated."));
  assert.equal(readable(caseOf({ ...two, outcomes: [{ ...UNDONE, breach: other }] })).split(SAID).length - 1, 2);
  // Of two determinations whose act is told alike, the one without the outcome leads to it, and says nothing is missing of neither.
  const twice = { determinations: [byRules([told()]), byRules([told()], { determination: OTHER })] };
  const page3 = readable(caseOf({ ...twice, outcomes: [UNDONE] }));
  const ALIKE =
    "What came of an act told in the same words as this one, which may be another act, is stated in outcome 1.";
  assert.equal(page3.split(SAID).length - 1, 2);
  assert.ok(page3.includes(ALIKE) && !page3.includes("What came of it is not stated."));
  assert.equal(page3.includes("Effect: not stated"), false);
  // Two that the case tells apart are never alike: by their hours on one day, or since the one cured the other.
  const at = (value: string) => ({ value, precision: "minute", zone: "America/Los_Angeles" }) as const;
  const [first, second] = [byRules([told()]), byRules([told()], { determination: OTHER })];
  const hours = [
    { ...first, act: { ...first.act, when: at("2026-06-03T10:00") } },
    { ...second, act: { ...second.act, when: at("2026-06-03T15:00") } },
  ];
  const page4 = readable(caseOf({ determinations: hours, outcomes: [UNDONE] }));
  assert.ok(!page4.includes(ALIKE) && page4.includes("What came of it is not stated."));
  const anew = [
    { ...first, act: { ...first.act, when: null } },
    { ...byRules([told({ is: "followed" })], { determination: OTHER }), act: { ...second.act, when: null } },
  ];
  const cure = { ...carried, is: "cure", curedBy: { determination: 1, norm: 0 } } as const;
  const page5 = readable(caseOf({ determinations: anew, outcomes: [cure] }));
  assert.ok(page5.includes("What came of it: another act of the office followed ") && !page5.includes(ALIKE));
});

// canon:gvzb94 — An action uses five kinds of link, from a closed list
test("at the act a later act is told as the later one only where the dates the case gives show it", () => {
  const { shows: _, dated: __, ...carried } = UNDONE;
  const cure = { ...carried, is: "cure", curedBy: { determination: 1, norm: 0 } } as const;
  const on = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" }) as const;
  const of = (later: string): string => {
    const [first, second] = [byRules([told()]), byRules([told({ is: "followed" })], { determination: OTHER })];
    const broke = { ...first, act: { ...first.act, when: on("2026-06-03") } };
    const cured = { ...second, act: { ...second.act, what: "It put the new lease to a vote", when: on(later) } };
    return writeCaseDocument(caseOf({ determinations: [broke, cured], outcomes: [cure] }));
  };
  const UNORDERED = "The dates this case gives do not show that it came after this one";
  assert.ok(of("2026-07-08").includes("What came of it: another act of the office followed "));
  assert.equal(of("2026-07-08").includes(UNORDERED), false);
  assert.ok(of("2026-06-03").includes(UNORDERED));
});

// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
test("without its document's words or their day, or with another field, it is refused by its place", () => {
  const place = "outcomes[0]";
  type Row = Record<string, unknown>;
  for (const [change, at] of [
    [(one: Row) => delete one["shows"], `${place}.shows`],
    [(one: Row) => Object.assign(one, { dated: null }), `${place}.dated`],
    [(one: Row) => Object.assign(one, { on: "2026-02-30" }), `${place}.on`],
    [(one: Row) => Object.assign(one, { shows: { ...SHOWS, text: "typed" } }), `${place}.shows.text`],
    [(one: Row) => Object.assign(one, { curedBy: { determination: 0, norm: 0 } }), `${place}.curedBy`],
  ] as const) {
    const made = readCaseDocument(
      withFacts(stating(), (facts) => {
        change((facts as { readonly outcomes: readonly [Row] }).outcomes[0]);
      }),
    );
    assert.deepEqual(made.ok ? null : [made.code, made.at], ["case_malformed", at]);
  }
});

// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
test("a sentence may rest on what the document says of the undoing, but on nothing that a machine alone read there", () => {
  const textsOf = (document: CaseDocument) => {
    const { of } = caseEvidence(document);
    return [of({ to: "material", material: MINUTES }), of({ to: "outcome", item: 0 })].map(
      (one) => one?.texts.some((text) => text.includes("pier four is canceled")) ?? false,
    );
  };
  assert.deepEqual(textsOf(stating()), [true, true]);
  assert.deepEqual(textsOf(stating({ shows: { ...SHOWS, text: "machine" } })), [false, false]);
});

// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
test("the day on which a member recorded a later act or a harm put right is told as that, and not as the day of either", () => {
  const { shows: _, dated: __, ...carried } = UNDONE;
  const later = byRules([told({ is: "followed" })], {
    determination: "DETR-2026-3k7m2p9qa3xtn6bw" as never,
  });
  const cure = { ...carried, is: "cure", curedBy: { determination: 1, norm: 0 } } as const;
  const harm = { ...carried, is: "harm_addressed", consequence: "HARM-2026-2k7m2p9qa3xtn6bw", how: null } as never;
  for (const [outcome, said] of [
    [cure, "The rule was followed later: The Port canceled the lease"],
    [harm, "Harm that came of it was addressed: The Port canceled the lease"],
  ] as const) {
    const page = writeCaseDocument(caseOf({ determinations: [byRules([told()]), later], outcomes: [outcome] }));
    assert.ok(page.includes(said), said);
    assert.equal(page.includes(`2026-08-04. ${said}`), false);
    assert.ok(page.includes("A member recorded this on 2026-08-04."));
  }
});
