import assert from "node:assert/strict";
import { test } from "node:test";
import { get, profileId } from "@civicsmith/found-jurisdictions";
import type { ActNamed } from "@civicsmith/found-rule-questions";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CaseRule } from "@civicsmith/slice-case-document";
import { actCalled, type OutcomeTold } from "@civicsmith/slice-case-facts";
import { type CheckerWords, runProgram, sameActs } from "../contract.ts";
import {
  ACT,
  altered,
  byCalendar,
  NAMED,
  PAGES,
  PLACE_TEXT,
  REGISTER,
  read,
  ruled,
  SHAS,
  STATED,
} from "./rules-support.ts";
import { checkOf, codes, keep, of, pack, results } from "./support.ts";

const told = STATED as CaseRule & OutcomeTold;
const AT = { determination: 0, norm: 0 };

// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
test("a stranger works a rule out again from the file alone, and what is the team's word is told every time", async () => {
  const check = await checkOf(ruled());
  assert.deepEqual([check.differs, check.missing], [[], []]);
  assert.deepEqual([of(check, "lease").differs, of(check, "lease").missing], [[], []]);
  assert.equal(results(check)["lease"], "recreated");
  const [rule, ...more] = check.rules;
  assert.ok(rule && "reads" in rule && more.length === 0);
  const { limits, ...came } = rule;
  assert.deepEqual(came, { at: AT, reads: "not_followed", part: told.part, agrees: true, list: { is: "current" } });
  assert.equal(told.part?.key, "approval");
  assert.equal(limits.length, 6);
  assert.deepEqual(await checkOf(ruled()), check);
});

// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
test("a false statement of a rule counts against the findings it rests on, and tells what is false", async () => {
  const forged = await checkOf(ruled([altered({ says: "The rule was followed." })]));
  assert.deepEqual(codes(of(forged, "lease").differs), ["stated_fails"]);
  assert.equal(results(forged)["lease"], "did_not_recreate");
  assert.equal("agrees" in (forged.rules[0] ?? {}) && (forged.rules[0] as { agrees: boolean }).agrees, false);
  const pages = { contract: [...PAGES.contract, "The Town shall pay a sum not to exceed £48,000."] };
  const passed = of(await checkOf(ruled([STATED], {}, pages)), "lease").differs;
  assert.deepEqual(
    passed.map((one) =>
      one.code === "stated_fails" ? [one.fault.check, one.fault.question, one.fault.material] : one,
    ),
    [["answer_words_differ", "over_limit", SHAS.contract]],
  );
  // A member's words in a claim are that finding's; anywhere else they are the case's.
  const doc = ruled();
  const claim = "The board violated its charter";
  const accused = await checkOf({ ...doc, chain: doc.chain.map((one) => ({ ...one, claim })) });
  assert.ok(of(accused, "lease").differs.some((one) => one.code === "stated_fails"));
  assert.deepEqual(codes((await checkOf({ ...doc, area: claim })).differs), ["stated_fails"]);
});

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
test("a case that calls an act otherwise than its details make doesn't recreate what rests on it", async () => {
  const others = [
    { what: "the signing of contract 24-119" },
    { named: { ...NAMED, concerned: [] } },
    { named: { ...NAMED, office: { ...NAMED.office, name: "The Port Board" } } },
  ];
  for (const other of others) {
    const act = { ...ACT, named: NAMED, when: null, actedBy: [], ...other };
    const { differs } = of(await checkOf(ruled([STATED], { act })), "lease");
    assert.ok(differs.some((one) => one.code === "act_words_differ" && one.determination === 0));
  }
});

// canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
test("which acts of two cases are one is told by the numbers that both give", () => {
  const by = (its: Partial<ActNamed>, what?: string) => {
    const named = { ...NAMED, ...its };
    return ruled([STATED], { act: { ...act, named, what: what ?? actCalled(named) } });
  };
  const act = { ...ACT, when: null, actedBy: [] };
  const award = { kind: "award" };
  assert.deepEqual(sameActs(by(award), by(award)), [{ first: 0, second: 0 }]);
  assert.deepEqual(sameActs(by(award), by({ ...award, settles: false })), []);
  // Of a case that wasn't checked, numbers that stand beside the words for another act make no act the same.
  assert.deepEqual(sameActs(by(award), by(award, "An award of 2026-03-03 to Acme Paving")), []);
});

// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
test("a list this checker doesn't know, one it can't read, and another calendar leave a finding in part", async () => {
  const list = { ...told.list, sha256: keep("{}") };
  const check = await checkOf(ruled([altered({ list })]));
  assert.deepEqual(codes(of(check, "lease").missing), ["rule_list_not_known", "rule_not_worked_out"]);
  assert.deepEqual(of(check, "lease").differs, []);
  assert.equal(results(check)["lease"], "recreated_in_part");
  assert.deepEqual(check.rules[0], {
    ...check.rules[0],
    reads: null,
    part: null,
    agrees: null,
    list: { is: "not_known" },
  });

  const pages = { minutes: [PAGES.minutes[0], REGISTER] };
  const by = async (profile: string) => {
    const made = await checkOf(ruled([byCalendar(profile)], {}, pages));
    assert.deepEqual(of(made, "lease").differs, []);
    return codes(of(made, "lease").missing);
  };
  assert.deepEqual(await by(PLACE_TEXT), []);
  // A longer weekend in the file's own calendar makes the late answer one in time.
  const id = profileId("test-port-ellery");
  const shipped = get(id as NonNullable<typeof id>) as unknown as { weekend: { days: string[] } };
  const weekend = { ...shipped.weekend, days: ["fri", ...shipped.weekend.days] };
  const profile = canonicalJson({ ...shipped, weekend } as unknown as JsonValue);
  assert.deepEqual(await by(profile), ["rule_calendar_differs"]);

  // A profile that puts the month first makes a sitting in January one in May, which nobody would miss.
  const sha256 = keep(canonicalJson({ ...shipped, locale: { value: "en-US", basis: "TEST" } } as unknown as JsonValue));
  const may = { day: "2026-05-01", read: read("calendar", 2, "5/1/2026") };
  const answers = told.answers.map((one) => ({
    ...one,
    looks: one.looks.map((look) => ({ ...look, listed: look.listed.map((l) => ({ ...l, days: [...l.days, may] })) })),
  }));
  const sitting = { calendar: [...PAGES.calendar, "5/1/2026"] };
  const hidden = altered({ answers, by: { ...told.by, place: { ...told.by.place, sha256 } } });
  const made = await checkOf(ruled([hidden], {}, sitting));
  assert.deepEqual(of(made, "lease").differs, []);
  assert.deepEqual(codes(of(made, "lease").missing), ["rule_calendar_differs"]);
});

// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
test("of a rule with no outcome the reason that the case gives is said, and nothing more", async () => {
  const { norm, title, citedAs, portion, words, inForce, binding } = told;
  const named = { norm, title, citedAs, portion, words, heldIn: [], inForce, binding };
  const none = { ...named, none: "held_back", rows: [] } as CaseRule;
  const check = await checkOf(ruled([none]));
  assert.deepEqual(check.rules, [{ at: AT, none: "held_back" }]);
  // Its papers were laid before no question the case tells of, so nothing gives a reason for them to be there.
  assert.ok(!canonicalJson(of(check, "lease") as unknown as JsonValue).includes("rule_"));
});

// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
test("the program prints as Civicsmith's only what came out the same, and of no outcome the format's words alone", async () => {
  const { norm, title, citedAs, words, inForce, binding } = told;
  const none = {
    norm,
    title,
    citedAs,
    portion: "b",
    words,
    heldIn: [],
    inForce,
    binding,
    none: "held_back",
    rows: [],
  };
  const forged = altered({ portion: "a", says: "The rule was followed." });
  const printed = async (...packing: Parameters<typeof pack>) => {
    const packed = await pack(...packing);
    const lines: string[] = [];
    const host = { open: async () => packed.parts[0] ?? null, print: (line: string) => void lines.push(line) };
    assert.equal(await runProgram(["a.zip"], host, keyed), 1);
    return lines;
  };
  const keyed = new Proxy({} as CheckerWords, { get: (_, key) => `<${String(key)} {determination}.{rule}> {says}` });
  const lines = await printed(ruled([STATED, forged, none as unknown as CaseRule]));
  const starting = (at: string) => lines.filter((line) => line.startsWith(`<rule.none ${at}>`));
  assert.deepEqual(starting("1.1"), [`<rule.none 1.1> - Civicsmith states what the evidence shows: ${told.says}\n`]);
  assert.deepEqual(starting("1.2"), ["<rule.none 1.2> - <rule.case_states -.-> The rule was followed.\n"]);
  assert.deepEqual(starting("1.3"), [
    "<rule.none 1.3> - Civicsmith states no outcome here: the team holds something it can't publish.\n",
  ]);
  assert.equal(lines.filter((line) => line.startsWith("<rule.limit.")).length, 6);
  const { speaksOf, notLookedAt } = told.part ?? assert.fail();
  for (const line of lines.filter((one) => /^ +<rule\.(agrees|differs) /.test(one)))
    assert.ok(line.endsWith(` It speaks of ${speaksOf}. Not looked at: ${notLookedAt.join("; ")}.\n`), line);
  // What comes out the same from words that don't stand in the document is nothing that Civicsmith says.
  const pages = { contract: PAGES.contract.map((page) => page.replace("72,000", "27,000")) };
  const unshown = await printed(ruled([STATED], {}, pages));
  assert.ok(unshown.some((line) => line.startsWith("<rule.none 1.1> - <rule.case_states")));
  // Nor from one of which the case says that no text is carried.
  const doc = ruled();
  const materials = doc.materials.map((one) => (one.sha256 === SHAS.contract ? { ...one, text: null } : one));
  const bare = await printed({ ...doc, materials });
  assert.ok(bare.some((line) => line.startsWith("<rule.none 1.1> - <rule.case_states")));
  // Nor from a document whose text isn't in the file.
  const gone = await printed(ruled(), {
    files: (files) => void files.delete(`materials/${SHAS.contract}/extracted-text.json`),
  });
  assert.ok(gone.some((line) => line.startsWith("<rule.none 1.1> - <rule.case_states")));
});
