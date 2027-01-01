import assert from "node:assert/strict";
import { test } from "node:test";
import { OUTCOME_KINDS } from "@civicsmith/found-rule-questions";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CaseDocument, CaseRule } from "@civicsmith/slice-case-document";
import type { OutcomeTold } from "@civicsmith/slice-case-facts";
import {
  CHECKS,
  caseFilePath,
  checkAnswerWords,
  checkCaseDocument,
  checkStated,
  type DocumentCheck,
  readCaseFilePath,
  type StatedFault,
  writeExtractedText,
} from "../contract.ts";
import {
  ANSWERS,
  altered,
  contractLaid,
  FILES,
  LIST,
  LIST_AT,
  look,
  type Named,
  PAGES,
  type Pages,
  PLACE,
  PLACE_AT,
  partsOf,
  read,
  ruled,
  SHAS,
  STATED,
  SUMS,
  stated,
  statedIfSo,
  textOf,
} from "./rules-support.ts";
import { ANA, complied, cure, digest, extent, faultsOf, inOrder, instant, said, unnamed } from "./support.ts";

const told = STATED as CaseRule & OutcomeTold;
const without = (one: StatedFault): object =>
  Object.fromEntries(Object.entries(one).filter(([, value]) => value !== null));
const judged = (doc: CaseDocument, files = FILES) => checkStated(doc, partsOf(doc, files)).map(without);
/** What the texts of the case's documents show against it. */
const searched = (doc: CaseDocument, pages: Partial<Pages> = {}) =>
  (Object.keys(SHAS) as Named[]).flatMap((of) =>
    checkAnswerWords(doc, partsOf(doc), SHAS[of], textOf(pages[of] ?? PAGES[of])).faults.map(without),
  );
const AT = { determination: 0, rule: 0 };
const OVERSTATED = { check: "determination_overstated", ...AT };
const differs = (of: Named, question: string) => ({
  check: "answer_words_differ",
  ...AT,
  question,
  material: SHAS[of],
});
/** The answers with that to one question in the place of the one there. */
const answering = (question: string, over: object) =>
  ANSWERS.map((one) => (one.question === question ? { ...one, ...over } : one));

// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:2gfktb — The same recipe over the same inputs gives the same result
test("a case that states a rule truly has no fault, as often as it is asked", () => {
  assert.equal(told.worked.states.is, "not_followed");
  const doc = ruled();
  assert.deepEqual(partsOf(doc).lacking, []);
  for (let time = 0; time < 2; time++) {
    assert.deepEqual(judged(doc), []);
    assert.deepEqual(searched(doc), []);
  }
  const plain = new Set(checkCaseDocument(ruled([], { rules: undefined as never })).map(({ check }) => check));
  // The case beneath it has none of its own but that its determination has neither norms nor rules, and its papers no reason.
  assert.deepEqual([...plain], ["evidence_unreached", "self_attested_undisclosed", "determination_unsupported"]);
  assert.deepEqual(checkCaseDocument(doc), []);
});

// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
test("a rule set beside an act on an earlier edition's finding brings its papers where this edition answers the question", () => {
  const doc = ruled();
  const [first] = doc.chain;
  assert.ok(first);
  const published = { manifest: digest("m"), address: "https://team.example/1", strength: doc.findings[0]?.strength };
  const on = (finding: string) => {
    const rests = [{ from: "published", case: doc.case, edition: 1, finding, claim: "As it was", published }];
    return checkCaseDocument({ ...ruled([STATED], { rests } as never), edition: 2 }).map(({ check }) => check);
  };
  const unreached = (checks: readonly string[]) => checks.filter((one) => /unreached|self_attested/.test(one));
  assert.deepEqual(unreached(on(first.inquiry)), []);
  assert.ok(unreached(on("INQ-2026-another")).includes("evidence_unreached"));
});

// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
test("whatever is stated otherwise than from its answers is found", () => {
  const [first, ...rest] = told.answers;
  const twice = first?.laid.flatMap((one) => [one, { ...one, laid: "laid-2" }]);
  const cases: readonly (readonly [string, object])[] = [
    ["another outcome", { worked: { ...told.worked, states: { ...told.worked.states, is: "followed" } } }],
    ["other sentences", { says: `${told.says} The Town Clerk knew it.` }],
    ["another question", { questions: told.questions.map((one) => ({ ...one, asks: "Was it dear?" })) }],
    // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
    ["all of the rule", { part: null }],
    ["another last day", { reaches: [{ record: "the Selectboard's minute book", to: "2026-12-31" }] }],
    ["the record's order", { answers: [...told.answers].reverse() }],
    ["one thing laid twice", { answers: [{ ...first, laid: twice }, ...rest] }],
    ["a law the list hasn't", { stands: { ...told.stands, laws: { ...told.stands.laws, other: { reads: "yes" } } } }],
    ["another place", { by: { ...told.by, place: { ...told.by.place, profile: "us-ca-oakland" } } }],
  ];
  for (const [why, over] of cases) assert.deepEqual(judged(ruled([altered(over)])), [OVERSTATED], why);
});

// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
test("a cure followed the part that was broken, or all of the rule, and no part is named by blanks", () => {
  const doc = ruled();
  const [broke] = doc.determinations;
  assert.ok(broke !== undefined && told.part !== null);
  const follows = (part: OutcomeTold["part"], breach = told.part) => {
    const states = { ...told.worked.states, is: "followed" };
    const later = altered({ part, worked: { ...told.worked, states } });
    const determinations = [
      { ...broke, rules: [altered({ part: breach })] },
      { ...broke, determination: complied().determination, rules: [later] },
    ];
    return new Set(checkCaseDocument({ ...doc, determinations, outcomes: [cure()] }).map(({ check }) => check));
  };
  const other = { ...told.part, key: "copy" };
  assert.deepEqual(
    [follows(told.part), follows(null), follows(other), follows(told.part, null)].map((one) =>
      one.has("outcome_unsupported"),
    ),
    [false, false, true, true],
  );
  assert.ok(follows({ ...told.part, notLookedAt: [" "] }).has("determination_unsupported"));
  assert.ok(!follows(told.part).has("determination_unsupported"));
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("a day that the words shown for it don't give is found: of the act, of a document, of a record and of a copy", () => {
  const on = (first: string) => ({ actShownBy: [read("contract", 3, first)] });
  assert.deepEqual(judged(ruled([stated(on("Signed on 4 March 2026"))])), [OVERSTATED]);
  const unchecked = [{ ...read("contract", 3, "Signed on 3 March 2026"), text: "machine" as const }];
  assert.deepEqual(judged(ruled([stated({ actShownBy: unchecked })])), [OVERSTATED]);
  // A calendar gives a day by its own words, and that its copy was taken on one is no word of its own.
  const calendar = (question: string) => ({ ...OVERSTATED, question, material: SHAS.calendar });
  const both = [calendar("approved_first"), calendar("named_in_order")];
  assert.deepEqual(judged(ruled([stated({ dated: [] })])), both);
  const [listed] = look().listed;
  const days = [{ day: "2026-02-10", read: read("calendar", 1, "24 February 2026") }];
  const looks = [look({ listed: [{ ...listed, days }] as never })];
  assert.deepEqual(judged(ruled([restated(answering("approved_first", { looks }))])), [calendar("approved_first")]);
});
const restated = (answers: typeof ANSWERS): CaseRule =>
  stated({ asked: { ...askedOf(), answers }, comes: "not_followed" });
const askedOf = () => {
  const [list] = partsOf(ruled()).lists.values();
  const [place] = partsOf(ruled()).places.values();
  assert.ok(list && place);
  return { list, stands: told.stands, by: { ...told.by, place }, answers: ANSWERS };
};

// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
test("the rule's words are its list's, stand where they are said to, and hold each piece set beside the act", () => {
  const words = { check: "rule_words_differ", ...AT };
  assert.deepEqual(judged(ruled([altered({ words: "No officer shall sign a contract." })])), [words]);
  const heldIn = [read("minutes", 1, "").passage];
  const doc = ruled([altered({ heldIn })]);
  assert.deepEqual(searched(doc), [{ ...words, material: SHAS.minutes }]);
  assert.deepEqual(searched(doc, { minutes: [PAGES.minutes[0], `Bylaws. ${told.words} Item 2.`] }), []);
  const { title, citedAs, portion, norm, inForce, binding } = told;
  const none = (requires: string) =>
    ({
      ...{ title, citedAs, portion, norm, inForce, binding, words: told.words, heldIn: [], none: "no_list" },
      rows: [{ requires, did: null }],
    }) as CaseRule;
  assert.deepEqual(judged(ruled([none("The Town Clerk shall keep a copy")])), []);
  const resign = "The Town Clerk shall resign";
  assert.deepEqual(judged(ruled([none(resign)])), [{ ...words, words: resign }]);
});

// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
test("a list nobody shipped is told as that, and a part that isn't here or can't be read is no fault", () => {
  const changed = altered({ list: { ...told.list, sha256: digest("another list") } });
  assert.deepEqual(judged(ruled([changed])), [{ check: "list_not_ours", ...AT }]);
  const doc = ruled();
  for (const [files, lacking] of [
    [new Map([...FILES, [LIST_AT, "{}"]]), [{ path: LIST_AT, why: "not_read" }]],
    [new Map([[PLACE_AT, FILES.get(PLACE_AT) as string]]), [{ path: LIST_AT, why: "not_given" }]],
    [new Map([...FILES, [PLACE_AT, "no profile"]]), [{ path: PLACE_AT, why: "not_read" }]],
  ] as const) {
    assert.deepEqual(partsOf(doc, files).lacking, lacking);
    assert.deepEqual(judged(doc, files), []);
  }
});

// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
test("what a text says besides is found: an amount passed over, one in a table's cell, and an item naming the act", () => {
  const doc = ruled();
  const more = (...pages: readonly string[]) => ({ contract: [...PAGES.contract, ...pages] });
  const over = differs("contract", "over_limit");
  assert.deepEqual(searched(doc, more("In all, a sum not to exceed £48,000.")), [over]);
  // "Contract price" in one cell and the amount in the next stand together in neither.
  assert.deepEqual(searched(doc, more("Contract price", "£48,000")), [over]);
  const cell = { elsewhere: [read("contract", 4, "Contract price"), read("contract", 5, "£48,000")], through: "part" };
  const laid = [contractLaid(2, "The total price of the works is £72,000.", cell as never)];
  const part = ruled([{ ...told, answers: told.answers.map((one, i) => (i === 0 ? { ...one, laid } : one)) } as never]);
  assert.deepEqual(searched(part, more("Contract price", "£48,000")), []);

  const item = "Item 2. The quay, with Dray and Sons, was approved.";
  const both = [differs("minutes", "approved_first"), differs("minutes", "named_in_order")];
  for (const pages of [[item], ["Item 2. The quay, with Dray", "and Sons: approved."]])
    assert.deepEqual(searched(doc, { minutes: [...PAGES.minutes, ...pages] }), both);
  assert.deepEqual(searched(doc, { minutes: ["Minutes of the sitting of 24 February 2026, confirmed."] }), both);
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("where a text is cut into units hides nothing, and makes no honest answer false", () => {
  const both = [differs("minutes", "approved_first"), differs("minutes", "named_in_order")];
  // An item that names the act whole, and the next that begins at its end: what was given of the one isn't of the other.
  const [first, next] = ["Item 2. Dray and Sons came. Item 3. Dray", "and Sons: approved."];
  const named = [read("minutes", 2, first)];
  const answers = told.answers.map((one) => ({
    ...one,
    looks: one.looks.map((l) => ({ ...l, held: l.held.map((h) => ({ ...h, named })) })),
  }));
  const doc = ruled([altered({ answers })]);
  assert.deepEqual(searched(doc, { minutes: [...PAGES.minutes, first, next] }), both);
  assert.deepEqual(searched(doc, { minutes: [...PAGES.minutes, first, "Adjourned."] }), []);
  // Minutes laid in a look by other words name the act by those of another look.
  const party = { looked: "b", terms: [{ term: "other_party", read: read("contract", 0, "Dray and Sons") }] };
  const looks = [look({ held: [] }), look(party)];
  const apart = told.answers.map((one) => (one.question === "approved_first" ? { ...one, looks } : one));
  const item = { minutes: [...PAGES.minutes, "Item 2. 24-118: approved."] };
  assert.deepEqual(searched(ruled([altered({ answers: apart })]), item), both);
  // A sitting whose month ends one unit and whose day begins the next, in the calendar and in its own minutes.
  const sitting = { calendar: [...PAGES.calendar, "FEBRUARY", "24, 2026"] };
  assert.deepEqual(searched(ruled(), sitting), [
    differs("calendar", "approved_first"),
    differs("calendar", "named_in_order"),
  ]);
  assert.deepEqual(searched(ruled(), { calendar: [...PAGES.calendar, "24", "February 10, 2026"] }), []);
  const heading = (day: string) => {
    const held = [{ ...look().held[0], of: { ...look().held[0]?.of, marks: [] } }];
    const looks = told.answers.map((one) => ({ ...one, looks: one.looks.map((l) => ({ ...l, held })) }));
    return searched(ruled([altered({ answers: looks })]), { minutes: ["Minutes. FEBRUARY", `${day}, 2026`] });
  };
  assert.deepEqual(heading("10"), []);
  assert.deepEqual(heading("24"), both);
  // A day that can't be told, by itself or where two units meet, leaves a calendar read in part, and minutes that name
  // one are of the day they are held for only where it may be that.
  const sittings = [differs("calendar", "approved_first"), differs("calendar", "named_in_order")];
  for (const more of [["FEBRUARY", "24"], ["24 and", "28 February 2026"], ["10 and 24 February 2026"]])
    assert.deepEqual(searched(ruled(), { calendar: [...PAGES.calendar, ...more] }), sittings, more[0]);
  const of = (...minutes: readonly string[]) => {
    const held = [{ ...look().held[0], of: { ...look().held[0]?.of, marks: [] } }];
    const looks = told.answers.map((one) => ({ ...one, looks: one.looks.map((l) => ({ ...l, held })) }));
    return searched(ruled([altered({ answers: looks })]), { minutes });
  };
  for (const day of ["10 February", "February 2026", "Feb. 10"]) assert.deepEqual(of(`Minutes, ${day}`), [], day);
  assert.deepEqual(of("Minutes, FEBRUARY", "10"), []);
  for (const day of ["10 March", "March 2026", "Mar. 10"]) assert.deepEqual(of(`Minutes, ${day}`), both, day);
  // White space at a unit's end is no part of what stands there.
  const cells = ["Contract price ", " £72,000. "];
  const elsewhere = [read("contract", 4, "Contract price"), read("contract", 5, "£72,000.")];
  const laid = [contractLaid(2, "The total price of the works is £72,000.", { elsewhere })];
  const given = altered({ answers: told.answers.map((one, i) => (i === 0 ? { ...one, laid } : one)) });
  const spanning = { ...read("contract", 4, "Contract price £72,000."), passage: read("contract", 4, "").passage };
  const whole = { ...spanning, passage: { ...spanning.passage, extent: extent({ kind: "document", ref: "-" }) } };
  const over = altered({
    answers: told.answers.map((one, i) => (i === 0 ? { ...one, laid: [{ ...laid[0], elsewhere: [whole] }] } : one)),
  });
  assert.deepEqual(searched(ruled([given]), { contract: [...PAGES.contract, "Contract price: £72,000. "] }).length, 1);
  assert.deepEqual(searched(ruled([over]), { contract: [...PAGES.contract, ...cells] }), []);
});

// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
test("a text too long to be gone through is told as that, and nothing is found false by it", () => {
  const long = "x ".repeat(2 ** 23 + 1);
  const [listed] = look().listed;
  const year = read("calendar", 0, PAGES.calendar[0]);
  const looks = [look({ listed: [{ ...listed, year }] as never })];
  const answers = told.answers.map((one) => (one.looks.length > 0 ? { ...one, looks } : one));
  const doc = ruled([altered({ answers })]);
  for (const one of ["contract", "calendar", "minutes"] as const) {
    const text = textOf([...PAGES[one], long]);
    assert.deepEqual(checkAnswerWords(doc, partsOf(doc), SHAS[one], text), { faults: [], searched: "too_long" }, one);
  }
});

// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
test("what is carried as a document's text and is none hides nothing", () => {
  const leftOut = [{ question: "over_limit", document: SHAS.minutes, why: "says_nothing", checked: false }];
  const held = [{ ...look().held[0], of: { ...look().held[0]?.of, marks: [] } }];
  const answers = told.answers.map((one) => ({ ...one, looks: one.looks.map((l) => ({ ...l, held })) }));
  const faults = (over: object) => {
    const doc = ruled([altered(over)]);
    return checkAnswerWords(doc, partsOf(doc), SHAS.minutes, "{}").faults.map(without);
  };
  assert.deepEqual(faults({ answers }), [differs("minutes", "approved_first"), differs("minutes", "named_in_order")]);
  const alone = { answers: told.answers.slice(0, 1), leftOut };
  assert.deepEqual(faults(alone), [differs("minutes", "over_limit")]);
});

const amount = (over: object) =>
  restated(answering("over_limit", { laid: [contractLaid(2, "The total price of the works is £72,000.", over)] }));

// canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
test("a sum of money that the case tells nothing of is found, whatever it is called", () => {
  const more = (...pages: readonly string[]) => ({ contract: [...PAGES.contract, ...pages] });
  const over = differs("contract", "over_limit");
  const page = "The price in all is £90,000.";
  const inPart = { sums: { ...SUMS, through: "part" } } as const;
  const partly = told.answers.map((one, i) =>
    i === 0 ? { ...one, laid: one.laid.map((l) => ({ ...l, ...inPart })) } : one,
  );
  assert.deepEqual(searched(ruled(), more(page)), [over]);
  // The same sum again needs no answer, and one that is told of has been answered for or the question isn't known.
  assert.deepEqual(searched(ruled(), more("Paid to date: £72,000.00.")), []);
  const said = { read: read("contract", 4, "£90,000"), said: "The price of the quay's repair" };
  const telling = ruled([amount({ sums: { ...SUMS, each: [...SUMS.each, said] } })]);
  assert.deepEqual(searched(telling, more(page)), []);
  assert.deepEqual(judged(telling), []);
  // One that no amount can be read from, and one that runs over two units.
  assert.deepEqual(searched(ruled(), more("Fee: £3.4567.")), [over]);
  assert.deepEqual(searched(ruled(), more("Fee, £", "90,000")), [over]);
  // Said to be read in part, a document may hold one that runs from a cell to the next, and one in a unit it may not.
  const part = ruled([altered({ answers: partly })]);
  assert.deepEqual(searched(part, more("Fee, £", "90,000")), []);
  assert.deepEqual(searched(part, more("Fee, £", "90,000", page)), [over]);
  // Why it is another sum is in a member's words, which are judged as any.
  const accusing = ruled([
    amount({ sums: { ...SUMS, each: [...SUMS.each, { ...said, said: "The mayor broke the law" }] } }),
  ]);
  assert.deepEqual(
    judged(accusing).map((one) => (one as { check: string }).check),
    ["words_accuse"],
  );
});

// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
test("a document left out as saying nothing that says what is asked is found", () => {
  const leaving = (question: string, why: string) =>
    ruled([
      stated({ leftOut: [{ question, document: SHAS.minutes, why, says: "Nothing on it", checked: false } as never] }),
    ]);
  const pages = { minutes: [...PAGES.minutes, "Item 2. The contract price is now £48,000."] };
  assert.deepEqual(searched(leaving("over_limit", "says_nothing"), pages), [differs("minutes", "over_limit")]);
  assert.deepEqual(searched(leaving("over_limit", "says_nothing")), []);
  // One whose text isn't carried wasn't searched, and that is told.
  const leftOut = leaving("over_limit", "says_nothing");
  const about = { ...leftOut.determinations[0]?.rules?.[0], answers: told.answers.slice(0, 1) } as CaseRule;
  const only = ruled([about]);
  assert.equal(checkAnswerWords(only, partsOf(only), SHAS.minutes, null).searched, "not_carried");
  // That it is about another act nobody can tell from its text, nor what a paper of a record is left out for.
  assert.deepEqual(searched(leaving("over_limit", "another_act"), pages), []);
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("what a member says of a sum of money doesn't tell the hour an unnamed source's document came in", () => {
  const saying = (said: string) => {
    const each = [...SUMS.each, { read: read("contract", 0, "£9"), said }];
    const doc = ruled([amount({ sums: { ...SUMS, each } })]);
    return faultsOf({ ...doc, materials: inOrder([...doc.materials, unnamed(digest("a letter"))]) }, "hour_told");
  };
  assert.deepEqual(saying("The harbour fee"), []);
  assert.deepEqual(saying("The fee in the letter that came at 12:00 on 9 March 2024"), [
    { determination: 0, hour: "record_words" },
  ]);
});

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("a list of a record's days that says more than the look tells is found, and so is one said to reach further", () => {
  const both = [differs("calendar", "approved_first"), differs("calendar", "named_in_order")];
  const calendar = (page: string) => ({ calendar: [...PAGES.calendar, page] });
  assert.deepEqual(searched(ruled(), calendar("24 February 2026")), both);
  assert.deepEqual(searched(ruled(), calendar("24 February")), both);
  const [listed] = look().listed;
  assert.ok(listed);
  const at = { ...OVERSTATED, question: "approved_first", material: SHAS.calendar };
  const listing = (over: object, dated?: readonly never[]) => {
    const answers = answering("approved_first", { looks: [look({ listed: [{ ...listed, ...over }] as never })] });
    const asked = { ...askedOf(), answers: answers.filter(({ question }) => question !== "named_in_order") };
    const given = { asked, ...(dated === undefined ? {} : { dated }) };
    const rule = OUTCOME_KINDS.map((comes) => statedIfSo({ ...given, comes })).find((one) => one !== null);
    assert.ok(rule);
    return judged(ruled([rule]));
  };
  assert.deepEqual(listing({}), []);
  assert.deepEqual(listing({ begins: "2016-01-01" }), [at]);
  assert.deepEqual(listing({ days: [] }), [at]);
  assert.deepEqual(listing({ reaches: "2026-05-01" }), [at]);
  // One said to give no day of its own reaches no further than the day its copy was taken, which its material states.
  const later = [...listed.days, { day: "2099-01-01", read: read("calendar", 1, "1 January 2099") }];
  const undated = { of: { ...listed.of, dated: null }, days: later };
  assert.deepEqual(listing({ ...undated, reaches: "2099-01-01" }, []), [at]);
  assert.deepEqual(listing({ ...undated, reaches: "2026-04-01" }, []), []);
  // A day that a machine read counts for nothing already, and isn't told as false.
  const days = listed.days.map((one) => ({ ...one, read: { ...one.read, text: "machine" } }));
  assert.deepEqual(listing({ days }), []);
});

test("minutes of another day are no minutes of this one, though a day in them can't be told", () => {
  const both = [differs("minutes", "approved_first"), differs("minutes", "named_in_order")];
  const minutes = (when: string) => ({ minutes: [`Minutes of the sitting of ${when}, confirmed.`] });
  const found = (when: string) =>
    searched(ruled(), minutes(when)).filter((one) => (one as { material: string }).material === SHAS.minutes);
  assert.deepEqual(found("24 February"), both);
  const named = (when: string) => {
    const held = [{ ...look().held[0], of: { ...look().held[0]?.of, marks: [] } }];
    const answers = told.answers.map((one) => ({ ...one, looks: one.looks.map((l) => ({ ...l, held })) }));
    return searched(ruled([altered({ answers })]), minutes(when));
  };
  assert.deepEqual(named("10 February"), []);
  assert.deepEqual(named("24 February"), both);
});

// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
test("words given as one document's that are another's are found, and so is an act's day from a member's own account", () => {
  const shows = read("minutes", 1, "The total price of the works is £72,000.");
  assert.deepEqual(judged(ruled([amount({ shows, sums: { ...SUMS, each: [] } })])), [
    { ...OVERSTATED, question: "over_limit", material: SHAS.contract },
  ]);
  const dated = [{ document: SHAS.calendar, read: read("contract", 0, "made on 1 April 2026") }];
  assert.deepEqual(judged(ruled([stated({ dated })])), [{ ...OVERSTATED, material: SHAS.calendar }]);
  const ofAct = (over: object) => judged(ruled([STATED], {}, { contract: over }));
  assert.deepEqual(ofAct({ captureGrade: null }), [OVERSTATED]);
  // A document's own words give its day alone.
  const two = [{ document: SHAS.calendar, read: read("calendar", 0, "from 1 January 2017, made on 1 April 2026") }];
  assert.deepEqual(
    judged(ruled([stated({ dated: two })])).map((one) => (one as { material: string }).material),
    [SHAS.calendar, SHAS.calendar],
  );
});

// canon:kjhgd2 — Every edition after the first states what changed in it, and why
test("what an earlier edition read of a rule is no part of what is worked out", () => {
  const before = { edition: 1, at: { determination: 0, norm: 0 }, reads: "undetermined" };
  assert.deepEqual(judged(ruled([altered({ before })])), []);
});

test("a term that runs over three units is found, and a passage cut out of a sentence that runs over two", () => {
  const both = [differs("minutes", "approved_first"), differs("minutes", "named_in_order")];
  assert.deepEqual(
    searched(ruled(), { minutes: [...PAGES.minutes, "Item 2. With Dray", "and", "Sons: approved."] }),
    both,
  );
  const laid = [
    {
      ...contractLaid(0, ""),
      of: { ...look().held[0]?.of, as: "confirmed_minutes" },
      shows: { ...read("minutes", 1, ""), words: "The contract\nwas approved" },
      through: null,
    },
  ];
  const answers = told.answers
    .map((one) => (one.question === "approved_first" ? { ...one, laid, looks: [] } : one))
    .filter(({ question }) => question !== "named_in_order");
  const whole = {
    ...read("minutes", 1, "").passage,
    extent: extent({ kind: "document", ref: "-" }),
  };
  const doc = ruled([
    {
      ...told,
      answers: answers.map((one) => ({
        ...one,
        laid:
          one.question === "approved_first"
            ? one.laid.map((l) => ({ ...l, shows: { ...l.shows, passage: whole } }))
            : one.laid,
      })),
    } as never,
  ]);
  const text = writeExtractedText([
    { extent: extent({ kind: "doc-para", ref: "0", para: 0 }), text: PAGES.minutes[0] },
    { extent: extent({ kind: "doc-para", ref: "1", para: 1 }), text: "The contract" },
    {
      extent: extent({ kind: "doc-para", ref: "2", para: 2 }),
      text: "was approved, 5 votes to 0, if the auditor agrees.",
    },
  ]);
  const found = checkAnswerWords(doc, partsOf(doc), SHAS.minutes, text).faults.map(without);
  assert.deepEqual(found, [differs("minutes", "approved_first")]);
});

// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
test("a passage cut out of its sentence is found", () => {
  const page = "The contract was approved, 5 votes to 0, if the auditor agrees.";
  const by = (words: string) => {
    const of = { ...look().held[0]?.of, as: "confirmed_minutes" };
    const laid = [{ ...contractLaid(0, ""), of, shows: read("minutes", 1, words), through: null }];
    const answers = told.answers.map((one) => (one.question === "approved_first" ? { ...one, laid, looks: [] } : one));
    const doc = ruled([{ ...told, answers: answers.filter(({ question }) => question !== "named_in_order") } as never]);
    return searched(doc, { minutes: [PAGES.minutes[0], page] });
  };
  assert.deepEqual(by("The contract was approved"), [differs("minutes", "approved_first")]);
  assert.deepEqual(by(page), []);
});

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
test("words that aren't where they are said to be are found, and how far a text could be searched is told", () => {
  const doc = ruled();
  const moved = PAGES.contract.map((page) => page.replace("private", "public"));
  assert.deepEqual(searched(doc, { contract: moved }), [differs("contract", "with_public_body")]);
  const far = (one: CaseDocument, text: string | null, of: Named = "contract") =>
    checkAnswerWords(one, partsOf(one), SHAS[of], text);
  assert.deepEqual(far(doc, null), { faults: [], searched: "not_carried" });
  assert.deepEqual(far(doc, null, "minutes").searched, "not_carried");
  assert.equal(far(doc, textOf(PAGES.contract)).searched, "whole");
  const covered = { as: "covered_copy", copy: digest("a copy"), covered: ["home_address"], leftOut: [] };
  assert.equal(
    far(ruled([STATED], {}, { contract: { travels: covered } }), textOf(PAGES.contract)).searched,
    "in_part",
  );
  assert.equal(far(doc, "not a text").faults.length, 5);
});

// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
test("a member's words that accuse are found wherever they stand, and quotation marks spare only what the case quotes", () => {
  const doc = ruled();
  const accused = (over: Partial<CaseDocument>) =>
    judged({ ...doc, ...over }).map((one) => (one as { at: string; words: string }).at);
  assert.deepEqual(judged({ ...doc, title: "How the mayor violated the charter" }), [
    { check: "words_accuse", at: "title", words: "violated" },
  ]);
  const account = (text: string, as: "fact" | "opinion" | "question" = "fact") => ({
    account: [said("The lease was signed."), said(text, { as })],
  });
  assert.deepEqual(accused(account("The clerk broke the law, I think.", "opinion")), ["account[1].text"]);
  assert.deepEqual(accused(account("The mayor “violated” the charter.")), ["account[1].text"]);
  // The finding's question asks and says nothing; the rule's own words are nobody's here.
  const [one] = doc.chain;
  assert.ok(one);
  assert.deepEqual(accused({ chain: [{ ...one, question: "Did the board violate the charter?" }] }), []);
  const thought = (is: string) =>
    ({ thinking: [{ is, text: "Did the mayor violate the charter?", why: null }] }) as never;
  assert.deepEqual(accused(thought("question")), []);
  assert.deepEqual(accused(thought("ruled_out")), []);
  assert.deepEqual(accused(thought("concluded")), ["thinking[0].text"]);
  // What was said of a rule stands left out, the question's words in place of such a claim; put back by hand it is refused.
  const question = { is: "question", text: "Did the mayor violate the charter?" };
  const accuses = "The mayor violated the charter.";
  const opened = (over: object) =>
    accused({ thinking: [question, { ...question, is: "concluded", by: ANA, at: instant(), ...over }] as never });
  const leftOut = { why: { leftOut: "says_of_a_rule" } };
  assert.deepEqual(opened(leftOut), []);
  assert.deepEqual(opened({ is: "taken_back", ...leftOut }), []);
  assert.deepEqual(opened({ is: "taken_back", why: accuses }), ["thinking[1].why"]);
  assert.deepEqual(opened({ why: null }), ["thinking[1].text"]);
  assert.deepEqual(opened({ ...leftOut, text: accuses }), ["thinking[1].text"]);
  const comment = (by: object) => [{ by, at: instant(), text: "The board violated its charter." }] as never;
  assert.deepEqual(accused({ comments: comment({ recipient: "The Port Board" }) }), ["comments[0].text"]);
  assert.deepEqual(accused({ comments: comment(ANA) }), ["comments[0].text"]);
  // A document's words spare the same words quoted, and a member's own account spares none and is judged itself.
  const [leg] = one.legs;
  assert.ok(leg && "passages" in leg);
  const quoting = (is: "document" | "observation") => ({
    ...account("It says that the board “violated its charter.”"),
    chain: [
      { ...one, legs: [{ ...leg, passages: leg.passages.map((p) => ({ ...p, quoted: "It violated its charter" })) }] },
    ],
    materials: doc.materials.map((m) => (m.sha256 === leg.passages[0]?.capture ? { ...m, is } : m)) as never,
  });
  assert.deepEqual(accused(quoting("document")), []);
  assert.deepEqual(accused(quoting("observation")), ["account[1].text", "chain[0].legs[0].passages[0].quoted"]);
  // Civicsmith's own sentence stays, and a determination's place is told with a member's words in it.
  const cause = { says: "The clerk ignored the rule", shownBy: [] };
  const ofCause = { check: "words_accuse", determination: 0, at: "determinations[0].cause.says" };
  assert.deepEqual(judged(ruled([STATED], { cause })), [{ ...ofCause, words: "ignored the rule" }]);
});

// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
test("the checks of the document judge a determination by its rules as by its norms", () => {
  const holds = (doc: CaseDocument, check: DocumentCheck, at: object = { determination: 0 }) =>
    assert.deepEqual(faultsOf(doc, check), [at], check);
  const caused = { says: "The agenda left it out", shownBy: [{ to: "material", material: SHAS.minutes }] } as const;
  assert.deepEqual(checkCaseDocument(ruled([STATED], { cause: caused, effect: caused })), []);
  const { title, citedAs, portion, norm, inForce, binding, words } = told;
  const none = { title, citedAs, portion, norm, inForce, binding, words, heldIn: [], none: "held_back", rows: [] };
  // Beside a rule of which nothing is stated, either would tell that there was an outcome.
  holds(ruled([none as CaseRule], { cause: caused }), "determination_overstated");
  holds(ruled([none as CaseRule], { effect: caused }), "determination_overstated");
  const why = (code: string) => ({
    worked: { ...told.worked, reads: told.worked.reads.map((one) => ({ ...one, why: [code] })) },
  });
  for (const code of ["held_unread", "evidence_removed"])
    holds(ruled([altered(why(code))]), "determination_overstated");
  holds(
    ruled([altered({ binding: { answer: "benchmark", body: "Port Ellery", because: "it says so" } })]),
    "determination_overstated",
  );
  holds(ruled([STATED, STATED]), "determination_unsupported");
  holds(ruled([{ ...none, none: "no_list" } as CaseRule]), "determination_unsupported");
  // A rule whose words may not be given has none to set beside what was done.
  assert.deepEqual(
    faultsOf(ruled([{ ...none, none: "no_list", words: null } as CaseRule]), "determination_unsupported"),
    [],
  );
  holds(ruled([{ ...none, none: "overridden", overriddenBy: [] } as never]), "determination_unsupported");
  holds(ruled([altered({ answers: [{ ...told.answers[0], question: "other" }] })]), "determination_unsupported");
  assert.deepEqual(faultsOf(ruled([none as CaseRule]), "determination_overstated"), []);
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  const other = { at: 0, norm: "LAW-2026-0099-other" as typeof norm, title, citedAs, portion, part: null };
  const NOTHING = {
    ...{ rules: [], evidence: [], suggestions: [], events: [], ends: [] },
    ...{ others: false, othersAside: false },
  };
  const leftOut = (named: readonly object[], of = ruled([STATED])) =>
    ({ ...of, leftOut: { ...NOTHING, rules: named } }) as CaseDocument;
  assert.deepEqual(faultsOf(leftOut([other]), "determination_unsupported"), []);
  for (const one of [
    leftOut([{ ...other, norm, portion }]),
    leftOut([other, other]),
    leftOut([{ ...other, title: " " }]),
    leftOut([{ ...other, part: { key: "vote", speaksOf: "the vote", notLookedAt: [" "] } }]),
    leftOut([other], ruled([none as CaseRule])),
  ])
    holds(one, "determination_unsupported");
  holds(leftOut([{ ...other, at: 3 }]), "determination_unsupported", { determination: 3 });
  // What is said to be left out against a finding is none of its own legs, and of a finding that the case has.
  const { key: finding } = ruled([STATED]).chain[0] ?? { key: "" };
  const leg = ruled([STATED]).chain[0]?.legs.find((one) => "passages" in one && one.passages.length > 0);
  const passage = leg !== undefined && "passages" in leg ? leg.passages[0] : undefined;
  if (passage === undefined) assert.fail("the case has a leg on a passage");
  const memo = { is: "document", title: "Memo", sha256: "ab".repeat(32), place: null };
  const against = (over: object) => ({ ...ruled([STATED]), leftOut: { ...NOTHING, ...over } }) as CaseDocument;
  const evidence = { finding, thing: memo };
  const aside = { finding, by: "ai", claim: null, things: [{ thing: memo, says: null }], reason: null };
  assert.deepEqual(faultsOf(against({ evidence: [evidence], suggestions: [aside] }), "left_out_inconsistent"), []);
  const its = { ...memo, sha256: passage.capture, place: passage.extent };
  for (const over of [
    { evidence: [evidence, evidence] },
    { evidence: [{ finding, thing: its }] },
    { evidence: [{ finding, thing: { ...memo, title: " " } }] },
    { suggestions: [{ ...aside, things: [] }] },
    { suggestions: [{ ...aside, reason: " " }] },
  ])
    holds(against(over), "left_out_inconsistent", { finding });
  holds(against({ evidence: [{ ...evidence, finding: "none" }] }), "left_out_inconsistent", {});
  // All of a document may be left out though a place in it is cited as support, and not where that is cited against.
  const whole = against({ evidence: [{ finding, thing: { ...its, place: null } }] });
  const cited = (role: "supports" | "cuts_against") => ({
    ...whole,
    chain: whole.chain.map((one) => ({ ...one, legs: one.legs.map((each) => ({ ...each, role })) })),
  });
  assert.deepEqual(faultsOf(cited("supports"), "left_out_inconsistent"), []);
  holds(cited("cuts_against"), "left_out_inconsistent", { finding });

  const ofContract = { determination: 0, material: SHAS.contract };
  const papers = (over: object) => ruled([STATED], {}, { contract: over });
  holds(papers({ captureGrade: "C" }), "capture_grade_differs", ofContract);
  holds(papers({ travels: { as: "fingerprint" } }), "material_not_presentable", ofContract);
  holds(papers({ text: null }), "material_not_presentable", ofContract);
  holds(papers({ selfAttested: null }), "self_attested_undisclosed", { material: SHAS.contract });
  const doc = ruled();
  const listed = (contract: readonly CaseDocument["materials"][number][]) => ({
    ...doc,
    materials: doc.materials.flatMap((one) => (one.sha256 === SHAS.contract ? contract : [one])),
  });
  holds(listed([]), "material_unlisted", ofContract);
  const secret = (genuine: object | null) =>
    listed([
      unnamed(SHAS.contract, {
        source: { withheld: true, reason: "Asked not to be named", knows: { words: "Saw it" }, genuine, receipts: [] },
      } as never),
    ]);
  holds(secret(null), "anonymous_uncorroborated", ofContract);
  assert.deepEqual(
    faultsOf(secret({ by: "issuer", who: "The clerk", how: "It is on its page" }), "anonymous_uncorroborated"),
    [],
  );
});

// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
test("a harm is of a rule that reads not followed", () => {
  const harm = {
    is: "harm_addressed",
    consequence: "HARM-2026-2k7m2p9qa3xtn6bw",
    breach: { determination: 0, norm: 0 },
    how: null,
    on: "2026-08-01",
    says: "The board said sorry",
    shownBy: [{ to: "finding", finding: "lease" }],
    carriedBy: ANA,
    carriedAt: instant(),
  };
  const of = (rule: CaseRule) => ({ ...ruled([rule]), outcomes: [harm] }) as unknown as CaseDocument;
  assert.deepEqual(faultsOf(of(STATED), "outcome_unsupported"), []);
  const kept = altered({ worked: { ...told.worked, states: { ...told.worked.states, is: "followed" } } });
  assert.deepEqual(faultsOf(of(kept), "outcome_unsupported"), [{ outcome: 0 }]);
});

// canon:ndm7nh — The case file's format is published and versioned, under an open specification
test("a rule's list and its place's profile have one path each", () => {
  const sha: Sha256Hex = PLACE;
  for (const [is, path] of [
    ["place_profile", PLACE_AT],
    ["rule_list", `lists/${sha}.json`],
  ] as const) {
    assert.equal(caseFilePath({ is, sha256: sha }), path);
    assert.deepEqual(readCaseFilePath(path), { is, sha256: sha });
  }
  for (const path of [`lists/${sha}`, "lists/x.json", `lists/${sha}.json/x`])
    assert.equal(readCaseFilePath(path), null);
  assert.equal(CHECKS.stated.length, 5);
  assert.equal(LIST_AT, `lists/${LIST.sha256}.json`);
});
