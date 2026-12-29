import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import {
  type BodyHeld,
  type LanguageWord,
  languageWords,
  ruleList,
  ruleListFor,
  ruleListKnown,
  ruleListsOf,
  sameRuleText,
  type View,
} from "../contract.ts";
import { heldLists } from "../src/lists/held.ts";
import { type PastList, pastLists } from "../src/lists/past.ts";
import { knownAmong, mayCite } from "../src/rule-lists.ts";
import { combine, get, list as profiles, validate } from "./support.ts";

const TEST_PLACE = "test-port-ellery";
const CONTRACTS = "port-ellery-contracts-over-50000";
const ANSWERS = "port-ellery-answers-to-complaints";
const FIRST = profiles().find(({ test }) => !test).id;
const minimal = (rest: object) => ({ id: "sample", name: "Sample", covers: ["Sample"], test: true, ...rest });
const hasError = (r: any, code: string, path?: string) =>
  r.errors.some((e: any) => e.code === code && (path === undefined || e.path === path));
const view: View = combine([TEST_PLACE]).view;
const body = (name: string, entry: string | null = null, profile = TEST_PLACE): BodyHeld => ({
  name,
  seeded: entry === null ? null : { profile, entry: `counterparties/${entry}` },
});
const TOWN = [body("Works Department"), body("City of Port Ellery")];

const inOrder = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(inOrder)
    : value !== null && typeof value === "object"
      ? Object.fromEntries(
          Object.entries(value)
            .sort(([a], [b]) => (a < b ? -1 : 1))
            .map(([key, one]) => [key, inOrder(one)]),
        )
      : value;
const digest = (value: unknown): string =>
  createHash("sha256")
    .update(JSON.stringify(inOrder(value)))
    .digest("hex");

// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
test("a list's digest is that of its data, a profile names those of its own place alone, and each version before it has its line, the last with what the list corrects", () => {
  for (const { id } of profiles())
    for (const { list } of get(id)?.rule_lists ?? [])
      assert.equal((ruleList(list)?.holds as { place: string }).place, id, list);
  for (const { holds, sha256 } of heldLists) {
    assert.equal(sha256, digest(holds), `${holds.list}: a list once shipped is changed by a new version alone`);
    const named = get(holds.place)?.rule_lists ?? [];
    assert.ok(
      named.some(({ list }: { list: string }) => list === holds.list),
      `${holds.list}: its own place names it`,
    );
    const before = pastLists.filter(({ list }) => list === holds.list).sort((a, b) => a.version - b.version);
    assert.deepEqual(
      before.map(({ version }) => version),
      Array.from({ length: holds.version - 1 }, (_, i) => i + 1),
      holds.list,
    );
    const { why, changed } = (holds.corrects ?? {}) as { why?: string; changed?: string[] };
    assert.deepEqual(before.at(-1)?.corrected, holds.corrects === null ? undefined : { why, changed }, holds.list);
  }
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("a vote or an order of any day since the bylaw was made is looked for before the contracts list says there was none", () => {
  const { rule, questions } = ruleList(CONTRACTS)?.holds as unknown as {
    rule: { stood: { from: string; to: string } };
    questions: { takes: { absence?: { from: { count: number; unit: string } } } }[];
  };
  const froms = questions.flatMap(({ takes }) => (takes.absence ? [takes.absence.from] : []));
  assert.equal(froms.length, 2);
  for (const { count, unit } of froms) {
    assert.equal(unit, "years");
    assert.ok(`${Number(rule.stood.to.slice(0, 4)) - count}${rule.stood.to.slice(4)}` < rule.stood.from);
  }
});

// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
test("a rule's list is found by its words, whole, in its text or a printing; its citation alone finds none", () => {
  const { rule } = ruleList(CONTRACTS)?.holds as { rule: { text: string; citation: string; printings: string[] } };
  const found = (words: string, citation: string = rule.citation, bodies: readonly BodyHeld[] = TOWN) => {
    const one = ruleListFor(view, { words, citation, bodies });
    return one.found === "list" ? one.held.list : one;
  };
  assert.equal(found(rule.text), CONTRACTS);
  assert.equal(found(rule.printings[0] ?? ""), CONTRACTS);
  assert.equal(found(rule.text, "Port Ellery Bylaws, s 21"), CONTRACTS);
  assert.equal(
    found(rule.text.replace("public sitting", "pub-\n  lic\nsitting"), "Port Ellery Bylaws, s. 21"),
    CONTRACTS,
  );
  for (const others of [
    "Marlow County Code § 9-3",
    "Marlow County Code § 4-21",
    "Marlow Code § 21A",
    "Bylaw 21, § 9",
    "Port Ellery Bylaw 21 of 2004, section 9",
    "Port Ellery Bylaw 21, s 9",
    "the purchasing bylaw",
    "",
  ])
    assert.deepEqual(found(rule.text, others), { found: "other_citation", lists: [CONTRACTS] }, others);
  const amended = rule.text.replace("£50,000", "£60,000");
  assert.deepEqual(found(amended, "P.E.B.L. §21"), { found: "other_wording", lists: [CONTRACTS] });
  assert.deepEqual(found(amended, "PEBL 21"), { found: "other_wording", lists: [CONTRACTS] });
  assert.deepEqual(found(amended, "Marlow County Code § 21"), { found: "none" });
  assert.deepEqual(found(amended, ""), { found: "none" });
  assert.deepEqual(found(`${rule.text} And more.`), { found: "other_wording", lists: [CONTRACTS] });
  assert.deepEqual(found("", rule.citation), { found: "other_wording", lists: [CONTRACTS] });
  assert.deepEqual(ruleListFor(combine([FIRST]).view, { words: rule.text, citation: rule.citation, bodies: TOWN }), {
    found: "none",
  });
  assert.deepEqual(ruleListFor(null as never, null as never), { found: "none" });
});

// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
test("a rule's list is found for a body whose records it names, and another's rule in the same words is told so", () => {
  const { rule } = ruleList(CONTRACTS)?.holds as { rule: { text: string; citation: string } };
  const found = (bodies: readonly BodyHeld[], words = rule.text) =>
    ruleListFor(view, { words, citation: rule.citation, bodies }).found;
  for (const bodies of [
    TOWN,
    [body("city of port ellery")],
    [body("The Selectboard", "Selectboard/Port Ellery Selectboard")],
    [body("Purchasing"), body("Clerk", "Town Clerk/City of Port Ellery")],
    [body("Works Department", "Works/Works Department", FIRST), body("City of Port Ellery")],
  ])
    assert.equal(found(bodies), "list", JSON.stringify(bodies));
  for (const bodies of [
    [],
    [body("Works Department")],
    [body("Works Department"), body("City of Marlow")],
    [body("Audit", "Examiner of Accounts/Marlow County Audit Office"), body("Marlow County")],
    [body("The Selectboard", "Selectboard/Port Ellery Selectboard", FIRST)],
    [body("City of Port Ellery", "City/City of Port Ellery", FIRST)],
  ])
    assert.equal(found(bodies), "other_body", JSON.stringify(bodies));
  assert.equal(found([body("City of Marlow")], rule.text.replace("£50,000", "£60,000")), "none");

  // A list for a part of the city alone: the part's name is any place's, and tells only beside the city's.
  const ofPart = {
    ...view,
    rule_lists: [{ list: CONTRACTS, whose: ["Port Ellery Selectboard"], bases: [{ profile: TEST_PLACE }] }],
  } as unknown as View;
  const part = (...bodies: BodyHeld[]) =>
    ruleListFor(ofPart, { words: rule.text, citation: rule.citation, bodies }).found;
  const board = body("Port Ellery Selectboard");
  assert.equal(part(board), "other_body");
  assert.equal(part(board, body("City of Marlow")), "other_body");
  assert.equal(part(body("City of Port Ellery")), "other_body");
  assert.equal(part(board, body("City of Port Ellery")), "list");
  assert.equal(part(body("The board", "Selectboard/Port Ellery Selectboard")), "list");
});

test("a citation may stop at the section, and names no other part of it", () => {
  const own = "Cal. Gov. Code § 54954.2(a)(1)";
  for (const given of [own, "Gov. Code, § 54954.2, subd. (a)(1)", "Government Code section 54954.2", "§ 54954.2(a)"])
    assert.ok(mayCite(own, given), given);
  for (const given of [
    "Gov. Code § 54954.2(a)(2)",
    "Gov. Code § 54954.2(b)",
    "Gov. Code § 54954.2(b)(1)",
    "Gov. Code § 54954.2, subdivision b",
    "Gov. Code § 54954.2.b",
    "Gov. Code § 54954.25",
    "Gov. Code § 54954",
    "the Brown Act",
  ])
    assert.ok(!mayCite(own, given), given);
  assert.ok(!mayCite("City Charter, preamble", "Marlow Charter § 4"));
});

test("two texts are one but for spacing, a hyphen at a line's end and how a mark is drawn", () => {
  for (const [a, b] of [
    ["the town's “public” sitting — first", 'the  town’s\n"public" sitting – first'],
    ["a by-law of the well-known town", "a by-\nlaw of the well-\r\nknown town"],
    ["a vote", "a vo\u00ad\nte"],
    ["§ 5(a) , and £50,000", "§5 (a), and £ 50,000"],
    ["within 10–12 days", "within 10-\n12 days"],
    ["No officer shall", "No o\ufb03cer shall"],
  ] as const) {
    assert.ok(sameRuleText(a, b), a);
    assert.ok(sameRuleText(b, a), b);
  }
  for (const [a, b] of [
    ["a public sitting", "a Public sitting"],
    ["a vote.", "a vote"],
    ["now here", "nowhere"],
    ["days 1 2", "days 12"],
    ["section 5. 5 members", "section 5.5 members"],
    ["re-sign", "resign"],
    ["within 10-\n12 days", "within 1012 days"],
    ["the members' vote", "the member's vote"],
  ] as const) {
    assert.ok(!sameRuleText(a, b), a);
    assert.ok(!sameRuleText(b, a), b);
  }
});

// canon:3j86ah — A team never changes a shipped layer: it corrects a calendar fact, reports a law or deadline, and adds its own rules beside
test("a profile names the lists held, each once; a view has its profiles' together, each the caller's own copy", () => {
  const named = (...rule_lists: unknown[]) => validate(minimal({ rule_lists }));
  const one = { list: CONTRACTS, whose: ["Sample"], basis: "TEST" };
  assert.deepEqual(named(one), { ok: true, errors: [] });
  assert.ok(hasError(named(one, one), "value_invalid", "rule_lists[1].list"));
  assert.ok(hasError(named({ ...one, list: "a-list-of-their-own" }), "value_invalid", "rule_lists[0].list"));
  assert.ok(hasError(named({ ...one, whose: [] }), "value_invalid", "rule_lists[0].whose"));
  assert.ok(hasError(named({ ...one, whose: ["Elsewhere"] }), "value_invalid", "rule_lists[0].whose[0]"));
  assert.ok(hasError(named({ list: CONTRACTS, whose: ["Sample"] }), "basis_missing"));
  assert.ok(hasError(named({ ...one, version: 1 }), "unknown_section", "rule_lists[0].version"));

  const both = combine([minimal({ rule_lists: [one] }), TEST_PLACE]);
  assert.deepEqual(
    ruleListsOf(both.view).map(({ list }) => list),
    [ANSWERS, "port-ellery-contracts-harbour-board", CONTRACTS],
  );
  // What another place's profile says of a list gives it to nobody.
  const { rule } = ruleList(CONTRACTS)?.holds as { rule: { text: string; citation: string } };
  const asked = { words: rule.text, citation: rule.citation };
  assert.equal(ruleListFor(both.view, { ...asked, bodies: [body("Sample")] }).found, "other_body");
  assert.equal(ruleListFor(both.view, { ...asked, bodies: TOWN }).found, "list");
  const mine = ruleList(CONTRACTS) as unknown as { holds: { questions: unknown[] } };
  mine.holds.questions.length = 0;
  assert.notDeepEqual(ruleList(CONTRACTS), mine);
  assert.equal(ruleList("a-list-of-their-own"), null);
});

// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
test("a list named in a file is current, corrected by each version since, or not known", () => {
  const held = ruleList(CONTRACTS);
  assert.ok(held);
  const { list, version, sha256 } = held;
  assert.deepEqual(ruleListKnown({ list, version, sha256 }), { is: "current" });
  for (const other of [{ sha256: "0".repeat(64) }, { version: version + 1 }, { list: "a-list-of-their-own" }])
    assert.deepEqual(ruleListKnown({ list, version, sha256, ...other }), { is: "not_known" });

  const line = (version: number): PastList => ({
    list: "x",
    version,
    sha256: `d${version}`,
    corrected: { why: `why ${version + 1}`, changed: [`q${version + 1}`] },
  });
  const known = knownAmong((id) => (id === "x" ? { version: 3, sha256: "d3" } : null), [line(2), line(1)]);
  assert.deepEqual(known({ list: "x", version: 1, sha256: "d1" }), {
    is: "corrected",
    by: 3,
    corrections: [
      { version: 2, why: "why 2", changed: ["q2"] },
      { version: 3, why: "why 3", changed: ["q3"] },
    ],
  });
  assert.deepEqual(known({ list: "x", version: 1, sha256: "d2" }), { is: "not_known" });
});

/** Whether one of the words stands in a text, as whoever reads by them matches them. */
const reads = (words: readonly LanguageWord[]) => {
  const patterns = words.map(
    ({ pattern: { re, flags } }) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${re})(?![\\p{L}\\p{N}])`, `${flags}u`),
  );
  return (text: string): boolean => patterns.some((one) => one.test(text));
};

// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
test("the accusing words of English: each form of them, and not the plain words of what was done", () => {
  const words = languageWords(view);
  assert.ok(words.ok);
  const accuses = reads(words.words.words.accusing_words);
  for (const text of [
    "The council violated the charter.",
    "This was in violation of § 12.",
    "Repeated violations of the Act followed.",
    "The city breached its own policy.",
    "The clerk broke the city's own purchasing rules.",
    "The law was broken twice.",
    "A law-breaking contract.",
    // A rule cited in short, as the record writes it.
    "The council ignored Cal. Gov. Code § 54954.2.",
    "The vote was inconsistent with Oakland Mun. Code § 2.20.080.",
    "The mayor failed to post the agenda.",
    "Its failure to answer cost us months.",
    "The board neglected to ask.",
    "The clerk failed in her duty.",
    "Staff did not comply with the order.",
    "The office didn’t comply.",
    "The department is not in compliance with the policy.",
    "A noncompliant contract.",
    "They refused to comply.",
    "The council did not follow its own procurement policy.",
    "The office hasn't met the standard.",
    "The contract was signed without following the procedure.",
    "The rule was not followed.",
    "The requirements were never met.",
    "The board ignored the rule.",
    "The mayor flouted the ordinance.",
    "It acted in defiance of a court order.",
    "The award was contrary to law.",
    "That was illegal.",
    "The lease was unlawfully signed.",
    "The meeting wasn't lawful.",
    "The staff report ignored state law.",
    "The department infringed the Act.",
    "The council did not adhere to its own standards.",
    "The board contravened the bylaw.",
    "The director breached her duty.",
    "The city broke one of its rules.",
    "The policy has not been followed.",
    "It never obeyed the injunction.",
    "That is against the law.",
    "dereliction of duty",
    "The lease shows non-conformance with the code.",
    "An unconstitutional order.",
    "The city is not following its own policy.",
    "The city has not been following the law.",
    "The department hasn't been complying.",
    "The council isn't abiding by its rules.",
    "The rules are not being followed.",
    "The purchasing rules were ignored.",
    "The sale was not in accordance with the charter.",
    "The clerk did not follow § 2.20.080.",
    "The award was contrary to § 21.",
    "The mayor broke Section 5.",
    "The clerk has failed repeatedly to answer.",
    "The chair never kept the rules.",
    "The city erred by not following the law.",
    "It was fined for not complying with the Act.",
    "The rule is being ignored.",
    "The law is being broken.",
    "The rules were being broken every week.",
    "The office never kept the records law.",
    "The clerk did not keep the records retention policy.",
    "The rules for purchasing were not followed.",
    "The clerk ignored the Ralph M. Brown Act.",
    "The mayor went against the charter.",
    "The shooting was out of policy.",
    "The stop was outside department policy.",
    "The council did not do what the charter requires.",
    "The city did not follow Measure Z.",
    // Behind "whether" with more than a plain subject between, and where nothing is left open.
    "Whether or not she knew it, the mayor violated the charter.",
    "Whether or not she knew it the mayor violated the charter.",
    "Whether the council knew or not the award violated the charter.",
    "Whether by design or by accident the clerk violated the Act.",
    "We asked whether it was posted and the mayor violated the charter.",
    "We asked whether the mayor knew the contract violated the charter.",
    "We asked whether the vote was held. The mayor violated the charter.",
    "There is no doubt whether the mayor violated the charter.",
    "The question is not whether the mayor violated the charter but when.",
  ])
    assert.ok(accuses(text), text);
  for (const text of [
    "The council did not vote on the contract before 3 March.",
    "The clerk posted the agenda 56 hours before the meeting.",
    "The council broke for lunch. Gov. Code § 54954.2 came next.",
    "The motion failed to pass.",
    "The motion failed for want of a second.",
    "The defendant failed to appear.",
    "A warrant for failure to appear was issued.",
    "The council failed to agree on a date.",
    "The chair could not keep order.",
    "The chair had not kept order.",
    "The clerk did not keep a copy of the order.",
    "The office did not keep any records of the orders.",
    "The office did not keep records of orders.",
    "The clerk never kept copies of policies.",
    "The rule is being broken into two parts.",
    "The code was broken up in 2019.",
    "The camera recorded 300 red light violations.",
    "The council did not discuss Section 12.",
    "The motion failed to receive a second.",
    "The committee did not meet in August.",
    "Staff did not follow up.",
    "The council did not follow the staff's recommendation.",
    "The clerk broke the tie.",
    "The company broke down the costs in order of size.",
    "The mayor broke the news that the law had changed.",
    "A data breach exposed 4,000 records.",
    "The storm breached the levee.",
    "The city issued 412 parking violations.",
    "The inspector counted housing code violations.",
    "The notice of violation is dated 3 May.",
    "Crews cleared illegal dumping.",
    "The landlord filed an unlawful detainer.",
    "Residents were against the ordinance.",
    "The council followed the rule.",
    "The city complied with the order.",
    "The office sent no answer.",
    "The board voted against the ordinance.",
    "The reply came after 212 days.",
    "The law requires a vote.",
    "The council met the requirement.",
    "The board broke for lunch and the rules committee met.",
    "Unmet needs grew.",
    "The lease ends in May.",
    "The rules changed.",
    "The contract was not approved.",
    "The vote went against the ordinance.",
    "The memo was outside the policy manual.",
    "The council did not vote on Measure A.",
    "It isn't known whether the mayor violated the charter.",
    "It is not known whether or not the mayor violated the charter.",
    "The records don't show whether the clerk failed to post the agenda.",
    "Whether the proposed contract violated the ordinance isn't known.",
    "Whether the clerk or the mayor violated the charter can't be told.",
    "The audit looks at whether the mayor and the council have knowingly violated or ignored the charter.",
  ])
    assert.ok(!accuses(text), text);
});

// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
test("the words of English that a rule was followed: each form of them, and not what only came after or is owed", () => {
  const words = languageWords(view);
  assert.ok(words.ok);
  const absolves = reads(words.words.words.followed_words);
  for (const text of [
    "The council followed its own procurement policy.",
    "The city complied with the ordinance.",
    "The mayor abided by the charter.",
    "The board adhered to its bylaws.",
    "The rules were followed by the clerk.",
    "The rules for purchasing were followed.",
    "The rule that applies was followed.",
    "The requirements were met.",
    "The office met its obligations.",
    "The clerk did her duty.",
    "The office is in full compliance.",
    "The department was found compliant.",
    "The contract was awarded in accordance with the charter.",
    "In accordance with the charter, the council voted twice.",
    "We found that the council awarded it in accordance with the charter.",
    "The award was consistent with § 2.04.",
    "The council acted consistently with its policy.",
    "The award was made according to the rules.",
    "The council complied with the Ralph M. Brown Act.",
    "The council complied with Gov. Code § 54954.2.",
    "The clerk followed O.M.C. § 2.20.080.",
    "The agency complied with Cal. Const. art. XI, § 5.",
    "The city complied with Fed. R. Civ. P. 26(a).",
    "The city complied with Measure Q.",
    "The office complied with Government Code section 54954.2.",
    "The city complied with the order of the court.",
    "The council did follow the charter.",
    "The city is following the law.",
    "The records show the policy was being followed.",
    "The contract meets the standard.",
    "The mayor acted within the law.",
    "The clerk played by the rules.",
    "The sale was lawful.",
    "The award was a lawful one.",
    "The council acted lawfully.",
    "The contract was legally awarded.",
    "According to the minutes the council followed the charter.",
    "The clerk had to post it and followed the rule.",
    "The council not only followed the charter but praised it.",
    "The city appears to have followed the law.",
    "If asked, the clerk followed the rule.",
    "The city complied.",
    "The department has fully complied, and the file was closed.",
    "The city did comply.",
    "The council acted by following the charter.",
    "The agenda was posted as required by the Brown Act.",
    "The council voted twice, as the charter requires.",
    "The board did what the law requires.",
    "The shooting was within policy.",
    "The contract was awarded legally.",
    "The council vetted the bidder and followed the policy.",
    "The contract complied with the ordinance.",
  ])
    assert.ok(absolves(text), text);
  for (const text of [
    "The mayor met Gov. Newsom. The rule was read.",
    "We ask that you comply with Gov. Code § 54954.2.",
    "The council followed the usual procedure.",
    "The vote followed a hearing on the ordinance.",
    "The hearing followed the ordinance's adoption.",
    "The debate followed the policy change.",
    "The ordinance was followed by a resolution.",
    "The office complied with our request.",
    "The council followed the staff's recommendation.",
    "The council followed up on the policy.",
    "Contracts must be awarded in accordance with the charter.",
    "The council asked the clerk to award contracts in accordance with the policy.",
    "The city must comply with the Act.",
    "The clerk should have followed the rule.",
    "The council voted to comply with the order.",
    "We asked whether the council followed the rule.",
    "The report asks whether the office is in compliance with the policy.",
    "If the council followed the rule, two votes are in the minutes.",
    "We can't tell if the rule was followed.",
    "The rules committee met.",
    "The council met on 3 March and discussed the policy.",
    "The council met with the law school's dean.",
    "We asked for a report on compliance with the Act.",
    "The office has legal counsel.",
    "The cost was legal fees.",
    "The court upheld the ordinance.",
    "The board observed that the law had changed.",
    "According to the policy, the council must vote twice.",
    "In accordance with the California Public Records Act, I request copies of the contract.",
    "Please send them in accordance with the Act.",
    "We complied with section 911.",
    // Those who are no office, and what only comes after.
    "The bidder met the requirements.",
    "Bidders who met the requirements were interviewed.",
    "The company met its obligations under the lease.",
    "Residents complied.",
    "The protest followed the court's order.",
    "We could not find out whether the city complied.",
    "The clerk must post the agenda in the lobby three days before any meeting as required by the Brown Act.",
    "As required by the charter, the council must vote twice.",
    "The council collected as many signatures as the charter requires.",
    "As the ordinance requires a permit, we asked for a copy of it.",
    "The memo describes what the law requires.",
    "The office can save money by following the policy.",
    "The lot is within the policy area.",
  ])
    assert.ok(!absolves(text), text);
});
