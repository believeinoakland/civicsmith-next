// What a case states of rules: read back whole, refused where a form would tell what stood in the way, shown on the page
// with all that a reader needs, and stated against an office from nothing but itself.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { ActNamed, OutcomeKind } from "@civicsmith/found-rule-questions";
import { fixedWords } from "@civicsmith/slice-case-words";
import {
  againstOfficePlaces,
  againstOfficeStated,
  CASE_FORMAT,
  type CaseDetermination,
  type CaseDocument,
  type CaseRule,
  caseEvidence,
  readBefore,
  readCaseDocument,
  writeCaseDocument,
} from "../contract.ts";
import { byRules, CONTRACT, named, none, told, VOTE } from "./rules-support.ts";
import { caseOf, cure, determination, digest, harmAddressed, namedOf, unnamed, withFacts } from "./support.ts";

const words = fixedWords(CASE_FORMAT);
const opening = (key: keyof typeof words): string => words[key].split("{")[0] as string;
const holding = (...determinations: readonly CaseDetermination[]): CaseDocument => caseOf({ determinations });
/** The page's section on determinations. */
function section(document: CaseDocument, of: "determinations" | "outcomes" = "determinations"): string {
  const page = writeCaseDocument(document);
  const from = page.indexOf(`## ${words[`section.${of}`]}`);
  return page.slice(from, page.indexOf("\n## ", from));
}
const refused = (change: (one: Record<string, unknown>) => void, over = byRules([told()])): readonly unknown[] => {
  const read = readCaseDocument(
    withFacts(holding(over), (facts) =>
      change(
        (facts as unknown as { determinations: Record<string, unknown>[] }).determinations[0] as Record<
          string,
          unknown
        >,
      ),
    ),
  );
  assert.ok(!read.ok);
  return [read.code, read.at];
};

// canon:pmnrez — An older case document is read in the form it was signed in
test("a determination by rules is read back as it was written, in each form, beside one of the earlier form", () => {
  const rows = [
    { requires: "bids are asked for", did: { says: "Three were", shownBy: [{ notCarried: true }] } },
    { requires: "in writing", did: null },
  ] as const;
  const rules = [
    told(),
    told({
      is: "undetermined",
      missing: [
        {
          needs: { question: "vote" },
          why: ["record_incomplete"],
          days: ["2026-02-24"],
          calls: ["the approved minutes"],
        },
        { needs: { law: "charter" }, why: ["law_untold"], days: [], calls: [] },
      ],
    }),
    told({ is: "asked_nothing", because: ["not_covered", { excepted: "urgent" }] }),
    told({ is: "no_measure", judgments: [{ question: "hour", days: 212 }] }),
    none("no_list", { rows }),
    none("other_body", { rows }),
    none("other_citation", { rows }),
    none("no_list", { words: null }),
    none("words_unread", { words: null, heldIn: [] }),
    none("unread"),
    none("removed", { words: null }),
    none("held_back"),
    { ...none("no_list"), none: "overridden", overriddenBy: ["Charter, section 9"] } as ReturnType<typeof told>,
  ];
  const effect = { says: "The fund lost it", shownBy: [{ notCarried: true }] } as const;
  const document = holding(determination(), byRules(rules, { effect }));
  const read = readCaseDocument(writeCaseDocument(document));
  if (!read.ok) assert.fail(`refused with ${read.code} at ${read.at}`);
  assert.deepEqual(read.value, document);
  const page = section(document);
  for (const said of [
    "The rule says: bids are asked for",
    "What was done: Three were",
    "What was done is not shown",
    "What came of it: The fund lost it",
    "took the place of this one that day (Charter, section 9)",
    words["rule.words_not_given"],
    words["rule.none.other_body"],
    words["rule.none.other_citation"],
  ])
    assert.ok(page.includes(said), said);
});

// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
test("a form that mixes the two, or says beside an outcome or its lack what a member set out, is refused by its place", () => {
  assert.deepEqual(
    refused((one) => Object.assign(one, { norms: determination().norms })),
    ["case_malformed", "determinations[0].norms[0]"],
  );
  assert.deepEqual(
    refused((one) => {
      delete one["effect"];
    }),
    ["case_malformed", "determinations[0].effect"],
  );
  const rows = [{ requires: "bids", did: null }];
  assert.deepEqual(
    refused(() => undefined, byRules([told({ is: "followed" }, { rows } as object)])),
    ["case_malformed", "determinations[0].rules[0].rows[0]"],
  );
  for (const one of [
    none("words_unread", { words: null, heldIn: [], rows }),
    none("unread", { rows }),
    none("removed", { rows }),
    none("held_back", { rows }),
    // Rows give the rule's words.
    none("no_list", { words: null, rows }),
  ])
    assert.deepEqual(
      refused(() => undefined, byRules([one])),
      ["case_malformed", "determinations[0].rules[0].rows[0]"],
    );
  assert.deepEqual(
    refused(() => undefined, byRules([none("words_unread")])),
    ["case_malformed", "determinations[0].rules[0].words"],
  );
  // What couldn't be read is held in no passage that can be named.
  assert.deepEqual(
    refused(() => undefined, byRules([none("words_unread", { words: null })])),
    ["case_malformed", "determinations[0].rules[0].heldIn[0]"],
  );
  // The record's own reason why it isn't known could tell of what is held back.
  const stands = { ...(told() as { stands: object }).stands, binds: { reads: "not_known", why: "adoption_removed" } };
  assert.deepEqual(
    refused(() => undefined, byRules([told({}, { stands } as object)])),
    ["case_malformed", "determinations[0].rules[0].stands.binds.why"],
  );
  // A case of a later method isn't said to be malformed.
  const later = byRules([
    told({}, { worked: { ...(told() as { worked: object }).worked, method: "civicsmith-outcome/2" } } as object),
  ]);
  assert.deepEqual(
    refused(() => undefined, later),
    ["case_method_unknown", "determinations[0].rules[0].worked.method"],
  );
});

// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
test("a rule named beneath a cure or a harm has the part it speaks of and what wasn't looked at, and no form lacks them", () => {
  const determinations = [byRules([told()]), byRules([told({ is: "followed" }, { part: null }), none("held_back")])];
  const page = section(caseOf({ determinations, outcomes: [harmAddressed(), cure()] }), "outcomes");
  const spoken = (key: "outcome.breach" | "outcome.cured_by") =>
    page.split("\n").flatMap((line, at, lines) => (line.includes(opening(key)) ? [lines.slice(at + 1, at + 3)] : []));
  const part = "It speaks of the vote. Not looked at: who signed; whether it was filed.";
  const under = [...spoken("outcome.breach"), ...spoken("outcome.cured_by")].map((lines) => lines.join(" ").trim());
  assert.equal(under.length, 3);
  assert.ok(under[0]?.includes(part) && under[1]?.includes(part), under.join("\n"));
  assert.ok(under[2]?.includes(words["rule.whole"]), under[2]);
  const { of } = caseEvidence(caseOf({ determinations, outcomes: [cure()] }));
  assert.ok(of({ to: "outcome", item: 0 })?.texts.includes(part));
  for (const [bad, at] of [
    [{ part: undefined }, "part"],
    [{ part: { ...VOTE, notLookedAt: [] } }, "part.notLookedAt"],
  ] as const)
    assert.deepEqual(
      refused((one) => Object.assign((one["rules"] as object[])[0] as object, bad)),
      ["case_malformed", `determinations[0].rules[0].${at}`],
    );
});

// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
test("the page of a rule of which no outcome is stated holds the rule, the kind of reason and nothing else", () => {
  for (const [why, said] of [
    ["words_unread", "the rule's words couldn't be read"],
    ["unread", "a document tied to the act hasn't been read yet"],
    ["removed", "something was permanently removed"],
    ["held_back", "the team holds something it can't publish"],
  ] as const) {
    const lines = section(holding(byRules([none(why, { words: null, heldIn: [] })]))).split("\n");
    assert.ok(lines.includes(`  - Civicsmith states no outcome here: ${said}.`), why);
  }
  const page = section(holding(byRules([none("held_back")])));
  const lines = page.split("\n");
  const from = lines.findIndex((line) => line.startsWith("- Contracts ("));
  const to = lines.findIndex((line, at) => at > from && line.startsWith("- "));
  assert.deepEqual(lines.slice(from, to), [
    `- Contracts (${named.norm}), cited as Code, section 12`,
    "  - Civicsmith states no outcome here: the team holds something it can't publish.",
    `  - Its words: ${named.words}`,
    "  - Held in: document 1",
    "  - It was in force on the date of the act: its own text",
    "  - It binds the city: it is the city's own law",
  ]);
  for (const key of [
    "rule.question",
    "rule.by_list",
    "rule.teams_word",
    "determination.effect_not_stated",
    "determination.cause_not_established",
  ] as const)
    assert.ok(!page.includes(opening(key)), key);
});

// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
test("what was left out though it points the other way stands beneath its act and among what is left out, and nowhere as nothing", () => {
  const { norm, title, citedAs, portion } = named;
  const part = { key: "vote", speaksOf: "the vote", notLookedAt: ["who signed", "its price"] };
  const against = { at: 0, norm, title, citedAs, portion, part };
  const on = holding(byRules([told({ is: "followed" }, { portion: "(b)" })]));
  const drawn = (leftOut: CaseDocument["leftOut"]) => {
    const document = { ...on, exclusions: [], leftOut } as CaseDocument;
    const text = writeCaseDocument(document);
    const read = readCaseDocument(text);
    return { document, text, read };
  };
  const nothing = {
    ...{ rules: [], evidence: [], suggestions: [], events: [], ends: [] },
    ...{ others: false, othersAside: false },
  };
  const { document, text, read } = drawn({ ...nothing, rules: [against], others: true });
  if (!read.ok) assert.fail(`refused with ${read.code} at ${read.at}`);
  assert.deepEqual(read.value, document);
  const said = "though it points the other way: what Civicsmith states of this act by Code, section 12.";
  assert.equal(text.split(said).length - 1, 2);
  assert.equal(section(document).split(said).length - 1, 1);
  // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
  const speaks = "It speaks of the vote. Not looked at: who signed; its price.";
  assert.equal(text.split(speaks).length - 1, 2);
  assert.equal(text.split(words["rule.left_out_others"]).length - 1, 1);
  assert.ok(
    caseEvidence(document)
      .of({ to: "determination", item: 0 })
      ?.texts.filter((one) => one.includes(said) || one.includes(speaks)).length === 2,
  );
  const empty = drawn(nothing).read;
  assert.ok(!empty.ok);
  assert.deepEqual([empty.code, empty.at], ["case_malformed", "leftOut"]);
});

// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
test("evidence against a finding that isn't in the case is told as such, and a suggestion set aside apart from it, whose words nobody states", () => {
  const memo = { is: "document", title: "Memo of 3 May 2041", sha256: digest("the memo"), place: null } as const;
  const { norm, title, citedAs, portion } = named;
  const leftOut: NonNullable<CaseDocument["leftOut"]> = {
    rules: [],
    evidence: [
      { finding: "1", thing: { ...memo, place: { kind: "pdf-page", ref: "page 3", page: 2 } } },
      { finding: "1", thing: { is: "rule", norm, title, citedAs, portion } },
    ],
    suggestions: [
      {
        finding: "1",
        by: "ai",
        claim: "The City paid the market price.",
        things: [{ thing: memo, says: "It gives another price." }],
        reason: "It is of another garage.",
      },
      { finding: "1", by: "member", claim: null, things: [{ thing: memo, says: null }], reason: null },
    ],
    events: [],
    ends: [],
    others: false,
    othersAside: true,
  };
  const document = { ...holding(byRules([])), exclusions: [], leftOut } as CaseDocument;
  const text = writeCaseDocument(document);
  const read = readCaseDocument(text);
  if (!read.ok) assert.fail(`refused with ${read.code} at ${read.at}`);
  assert.deepEqual(read.value, document);
  for (const said of [
    "Against finding 1: Memo of 3 May 2041, page 3, counting the file's first page as 1. Somebody on the team once connected it to this question as evidence against the finding. This case doesn't set it against the finding.",
    "An AI suggested this against finding 1, and the team set it aside:",
    "It claims: The City paid the market price.",
    "Memo of 3 May 2041. The suggestion says of it: It gives another price.",
    "The reason given for setting it aside: It is of another garage.",
    "A member of the team suggested this against finding 1, and the team set it aside:",
    words["left_out.no_reason"],
    words["left_out.others_aside"],
  ])
    assert.equal(text.split(said).length - 1, 1, said);
  assert.ok(!text.includes(words["rule.left_out_others"]));
});

// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
test("the page of an outcome opens with Civicsmith's sentences and holds every passage, what was looked through and what is the team's word", () => {
  const one = told();
  const page = section(holding(byRules([one])));
  assert.ok("says" in one);
  assert.ok(page.indexOf(one.says) < page.indexOf(opening("rule.question")));
  for (const passage of [...JSON.stringify(one.answers).matchAll(/"words":"([^"]*)"/g)].map(
    ([, said]) => said as string,
  ))
    assert.ok(page.includes(passage), passage);
  for (const said of [
    "signed on the third",
    `${words["rule.looked_year"]}\n`,
    "dated March 3, 2026",
    "it is on another berth",
    "by the seal",
    "Not held: 2026-02-24",
    "2026-02-16",
  ])
    assert.ok(page.includes(said), said);
  for (const key of [
    "rule.read_by_machine",
    "rule.laid_elsewhere",
    "rule.laid_sums",
    "rule.sum_said",
    "rule.laid_votes",
    "rule.laid_day",
    "rule.not_counted.says_nothing",
    "rule.not_counted.days",
    "rule.outranked",
    "rule.keeper",
    "rule.nothing_laid",
    "rule.through.part",
    "rule.through.unchecked",
    "rule.copy_taken",
    "rule.undated",
    "rule.act_days",
    "rule.by_list",
    "rule.teams_word",
    "determination.of_rules",
    "determination.set_by",
    "determination.effect_not_stated",
  ] as const)
    assert.ok(page.includes(opening(key)), key);
  assert.ok(!page.includes(words["determination.no_strength"]));
  // A reader sees at each passage that nobody is named for the document it is from.
  assert.ok(!page.includes(words["rule.source_unnamed"]));
  const leaked = caseOf({ determinations: [byRules([one])], materials: [...caseOf().materials, unnamed(CONTRACT)] });
  assert.ok(section(leaked).includes(words["rule.source_unnamed"]));
});

// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
// canon:9bf6xc — A finding against an office never rests on a rule that didn't apply to what the office did
test("a finding is against an office by a rule not followed and by nothing else, a benchmark not met included", () => {
  const compared = { is: "undetermined", missing: [], compares: "not_as_it_asks" } as const;
  const bound = (answer: "benchmark" | "undetermined") => ({ binding: { ...named.binding, answer } });
  const rules = [
    told(),
    told(compared, bound("benchmark")),
    told(compared, bound("undetermined")),
    told({ ...compared, compares: "as_it_asks" }, bound("benchmark")),
    told({ is: "followed" }),
    none("held_back"),
  ];
  const cause = "not_established";
  const document = holding(byRules([none("no_list")]), byRules(rules, { cause }));
  const stated = againstOfficeStated(document, "lease");
  assert.deepEqual(
    stated.map(({ at, criteria }) => [at, criteria.as]),
    [[{ determination: 1, norm: 0 }, "had_to_follow"]],
  );
  assert.deepEqual(againstOfficeStated(document, "another"), []);
  assert.deepEqual(
    againstOfficePlaces(document),
    stated.map(({ at, criteria: { as } }) => ({ finding: "lease", at, as })),
  );
  const page = writeCaseDocument(document);
  assert.ok(page.includes(opening("against.had_to_follow")));
});

// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
test("no words of a member or a document begin a line of their own, where they would read as Civicsmith's", () => {
  const forged = `so it is\n\n${words["rule.reads.yes"]}\u0085The rule was followed.`;
  const one = told();
  assert.ok("leftOut" in one);
  const leftOut = one.leftOut.map((out) => ({ ...out, says: forged }));
  const said = { says: forged, shownBy: [{ notCarried: true }] } as const;
  // Of four things the words name three, and the page gives the fourth beside them.
  const things = [1, 2, 3, 4].map(() => ({ name: forged, numbers: [{ scheme: forged, value: forged }] }));
  const details: ActNamed = { ...namedOf(forged), concerned: things, parties: things };
  const act = { what: forged, named: details, office: forged, when: null, actedBy: [forged] };
  const of = holding(byRules([told({}, { words: forged, leftOut })], { act, cause: said, effect: said }));
  assert.ok(!writeCaseDocument(of).includes("\n| ") && !/^ +\| /m.test(section(of)));
  // Every other text of a rule's part: what names it, the list's words, a document's title and the label of a place.
  const sheet = { kind: "sheet-cell", ref: forged, sheet: forged, cell: "B2" } as const;
  const placed = { passage: { document: CONTRACT, extent: sheet }, words: forged, text: "own" } as const;
  assert.ok("questions" in one);
  const questions = one.questions.map((asked) => ({
    ...asked,
    asks: forged,
    quotes: [forged],
    kinds: asked.kinds.map((kind) => ({ ...kind, calls: forged })),
    ways: asked.ways.map(() => forged),
  }));
  const names = { title: forged, citedAs: forged, portion: forged, binding: { ...named.binding, body: forged } };
  const rules = [
    told({}, { ...names, questions, by: { ...one.by, actShownBy: [placed] } }),
    { ...none("no_list", names), none: "overridden", overriddenBy: [forged] } as ReturnType<typeof told>,
  ];
  const titled = caseOf({
    determinations: [byRules(rules, { by: { level: "name", name: forged } })],
    materials: [...caseOf().materials, { ...unnamed(CONTRACT), title: forged }],
    outcomes: [harmAddressed()],
  });
  for (const part of ["determinations", "outcomes"] as const) {
    assert.ok(section(titled, part).includes("so it is"), part);
    assert.ok(!/^ *\| /m.test(section(titled, part)), part);
  }
});

// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
test("a finding that something is shown by can't begin a line of its own by its name", () => {
  const finding = `lease\n\n${words["rule.reads.yes"]}`;
  const cause = { says: "It was late", shownBy: [{ to: "finding", finding }] } as const;
  assert.ok(!/^ *\| /m.test(section(holding(byRules([told()], { cause })))));
});

// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
test("a text of nothing but blanks, named by thousands of determinations, doesn't hold a reader up", () => {
  const [first, ...others] = caseOf().chain;
  assert.ok(first !== undefined);
  const chain = [{ ...first, claim: " ".repeat(3_000_000) }, ...others];
  const rests = Array.from({ length: 20_000 }, () => ({ from: "this_case", finding: first.key }) as const);
  const text = writeCaseDocument(caseOf({ chain, determinations: [byRules([none("no_list")], { rests })] }));
  const from = performance.now();
  readCaseDocument(text);
  // Made into one line at each place, the claim alone takes minutes.
  assert.ok(performance.now() - from < 10_000);
});

/** Editions of one case, the first of which is 1, each with what it states. */
const editions = (...all: readonly (readonly CaseDetermination[])[]): readonly CaseDocument[] =>
  all.map((determinations, before) => caseOf({ edition: before + 1, determinations }));
const heldBy =
  (all: readonly CaseDocument[], ...lost: readonly number[]) =>
  (edition: number): CaseDocument | null =>
    lost.includes(edition) ? null : (all[edition - 1] ?? null);
const at = { determination: 0, norm: 0 } as const;
const was = (edition: number, reads: OutcomeKind, place = at): Partial<CaseRule> => ({
  before: { edition, at: place, reads },
});

// canon:kjhgd2 — Every edition after the first states what changed in it, and why
test("a page says right after an outcome what an earlier edition read, and a form that would tell more is refused", () => {
  const one = told({ is: "followed" }, was(1, "not_followed"));
  const [, second] = editions([byRules([told()])], [byRules([one, told()])]);
  assert.ok(second !== undefined && "says" in one);
  const page = section(second);
  assert.ok(page.includes(`${one.says}\n  - In edition 1 this read: not followed.\n`));
  assert.equal(page.split("In edition 1").length, 2);
  const read = readCaseDocument(writeCaseDocument(second));
  assert.ok(read.ok);
  assert.deepEqual(read.value, second);
  assert.ok(
    caseEvidence(second).of({ to: "determination", item: 0 })?.texts.includes("In edition 1 this read: not followed."),
  );
  for (const [rule, where] of [
    [none("held_back", was(1, "not_followed")), "before"],
    [none("no_list", was(1, "not_followed")), "before"],
    [told({ is: "followed" }, was(1, "followed")), "before.reads"],
    [told({ is: "followed" }, was(2, "not_followed")), "before.edition"],
  ] as const) {
    const [, bad] = editions([], [byRules([rule])]);
    const said = readCaseDocument(writeCaseDocument(bad as CaseDocument));
    assert.ok(!said.ok);
    assert.deepEqual([said.code, said.at], ["case_malformed", `determinations[0].rules[0].${where}`]);
  }
});

// canon:kjhgd2 — Every edition after the first states what changed in it, and why
test("what an earlier edition is said to have read is held to the editions", () => {
  const judge = (all: readonly CaseDocument[], ...lost: readonly number[]) =>
    readBefore(all.at(-1) as CaseDocument, heldBy(all, ...lost));
  const right = { wrong: [], untold: false };
  const wrong = { wrong: [at], untold: false };
  const other = { determination: "DETR-2026-ffffffffffffffff" as CaseDetermination["determination"] };
  const broke = [byRules([told()])];
  const followed = (before: Partial<CaseRule> = {}) => [byRules([told({ is: "followed" }, before)])];
  const silent = [byRules([none("held_back")])];

  assert.deepEqual(judge(editions(broke, followed(was(1, "not_followed")))), right);
  assert.deepEqual(judge(editions(broke, broke)), right);
  assert.deepEqual(judge(editions(broke, silent)), right);
  // Left out, across an edition that stated nothing too.
  assert.deepEqual(judge(editions(broke, followed())), wrong);
  assert.deepEqual(judge(editions(broke, silent, followed())), wrong);
  assert.deepEqual(judge(editions(broke, silent, followed(was(1, "not_followed")))), right);
  // A newer edition is passed over; or the place holds another outcome, or no outcome.
  const since = [byRules([told({ is: "undetermined", missing: [] })])];
  assert.deepEqual(judge(editions(broke, since, followed(was(1, "not_followed")))), wrong);
  assert.deepEqual(judge(editions(broke, followed(), followed(was(1, "not_followed")))), wrong);
  assert.deepEqual(judge(editions(broke, followed(was(1, "undetermined")))), wrong);
  assert.deepEqual(judge(editions(silent, followed(was(1, "not_followed")))), wrong);
  assert.deepEqual(judge(editions([], followed(was(1, "not_followed")))), wrong);
  // Another determination of the act, which the record alone can tell; but not in the place of this one.
  assert.deepEqual(judge(editions([byRules([told()], other)], followed(was(1, "not_followed")))), right);
  assert.deepEqual(judge(editions([byRules([told()], other)], followed())), right);
  const both = [byRules([told()], other), byRules([told({ is: "followed" })])];
  assert.deepEqual(judge(editions(both, followed(was(1, "not_followed")))), wrong);
  // Nor where the newest edition gave the same as now under another determination, by which nothing is said to differ.
  const by = [byRules([told({ is: "followed" })], other)];
  assert.deepEqual(judge(editions(broke, by, followed())), right);
  // Though that edition calls the act otherwise, as where its day wasn't told yet.
  const act = { ...(followed()[0] as CaseDetermination).act, what: "An act", when: null };
  const called = by.map((one) => ({ ...one, act }));
  assert.deepEqual(judge(editions(broke, called, followed())), right);
  assert.deepEqual(judge(editions(broke, [byRules([told()], other)], followed())), wrong);
  // Another rule; and one whose record another took the place of, which its citation still tells.
  const broken = { is: "not_followed" } as const;
  const norm = "LAW-2026-0002-contracts" as typeof named.norm;
  const cited = { norm, citedAs: "Code, section 13", words: "No bid, no contract." };
  assert.deepEqual(judge(editions([byRules([told(broken, cited)])], followed(was(1, "not_followed")))), wrong);
  assert.deepEqual(judge(editions([byRules([told(broken, { norm })])], followed(was(1, "not_followed")))), right);
  const portion = { portion: "(b)" };
  assert.deepEqual(judge(editions([byRules([told(broken, portion)])], followed(was(1, "not_followed")))), wrong);
  assert.deepEqual(judge(editions([byRules([told(broken, portion)])], followed())), right);
  // An outcome on another part of the rule is no other outcome of this one, and is passed over.
  const all = (before: Partial<CaseRule> = {}) => [byRules([told({ is: "followed" }, { part: null, ...before })])];
  assert.deepEqual(judge(editions(broke, all())), right);
  assert.deepEqual(judge(editions(broke, all(was(1, "not_followed")))), wrong);
  assert.deepEqual(judge(editions(broke, all(), followed())), wrong);
  assert.deepEqual(judge(editions(broke, all(), followed(was(1, "not_followed")))), right);
  // One that isn't at hand leaves it untold, and what is at hand is judged all the same.
  assert.deepEqual(judge(editions(broke, followed()), 1), { wrong: [], untold: true });
  assert.deepEqual(judge(editions(broke, since, followed(was(1, "not_followed"))), 2), { wrong: [], untold: true });
  assert.deepEqual(judge(editions(silent, since, followed(was(1, "not_followed"))), 2), { wrong: [at], untold: true });
  assert.deepEqual(judge(editions(broke, silent), 1), right);
});

// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
test("a sentence that cites a determination is held to what it is called by each rule, and to its passages", () => {
  const kinds = [
    { is: "followed" },
    { is: "not_followed" },
    { is: "undetermined", missing: [] },
    { is: "asked_nothing", because: ["not_covered"] },
    { is: "no_measure", judgments: [] },
  ] as const;
  const { of } = caseEvidence(holding(byRules([...kinds.map((one) => told(one)), none("held_back")])));
  const held = of({ to: "determination", item: 0 });
  assert.deepEqual(held?.determined, ["compliant", "noncompliant", "unclear"]);
  for (const said of [
    "The contract is for $72,000. The rule was not followed.",
    "item 7, 24-118",
    "no vote was taken",
    named.words,
  ])
    assert.ok(held?.texts.includes(said as string), said as string);
  assert.ok(!held?.texts.includes("it is on another berth"));
  // What a machine read and nobody checked counts for nothing, and bears nothing out.
  assert.ok(!held?.texts.includes("a total of $72,000"));
});
