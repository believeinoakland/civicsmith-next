// An opened week beside the case it was opened for.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Id, parseTeamSlug, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { CaseLeg } from "@civicsmith/slice-case-facts";
import { checkSeals } from "../contract.ts";
import { openingOf } from "./openings.ts";
import {
  calculated,
  calculation,
  caseOf,
  DREDGED,
  digest,
  finding,
  instant,
  LEASE_ID,
  LOCKED,
  legOn,
  MINUTES_ID,
  said,
  target,
} from "./support.ts";

const doc = caseOf();
/** Every one, whatever agrees: what an answer must never leave out. */
const LIMITS = [
  "authority_not_checked",
  "case_and_edition_not_sealed",
  "work_is_the_teams_word",
  "other_lists_not_shown",
  "maker_not_shown",
  "cited_is_not_worked_on",
  "openings_not_compared",
];

// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
test("an opening of the case's own records agrees, each line told as worked on or cited, with every limit", () => {
  const lease = doc.chain[0]?.inquiry as string;
  const opening = openingOf(doc, [lease, MINUTES_ID], [MINUTES_ID]);
  assert.deepEqual(checkSeals(doc, [opening]), [
    {
      given: 0,
      week: opening.week,
      part: 1,
      parts: 1,
      lines: [
        { record: lease, as: "itself" },
        { record: MINUTES_ID, as: "cited" },
      ],
      states: opening.timestamp.states,
      differs: [],
      limits: LIMITS,
    },
  ]);
  assert.deepEqual(checkSeals(doc, []), []);
});

test("an opening of another team, case, edition or project, and a line on a record the case does not name, are told", () => {
  const sound = openingOf(doc, [MINUTES_ID, "INFO-2026-0099-another-letter"]);
  const differs = (over: object) => checkSeals(doc, [{ ...sound, ...over }])[0]?.differs;
  const line = { fault: "record_not_in_case", line: 1 };
  assert.deepEqual(differs({}), [line]);
  const other = { fault: "opening_other_case" };
  assert.deepEqual(differs({ case: "CASE-2026-0002-another-case" as Id<"CASE"> }), [other, line]);
  assert.deepEqual(differs({ edition: 2 }), [other, line]);
  const slug = parseTeamSlug("pier-watch");
  assert.ok(slug.ok);
  const team = openingOf({ ...doc, team: { ...doc.team, slug: slug.value } }, [MINUTES_ID]);
  assert.deepEqual(checkSeals(doc, [team])[0]?.differs, [other]);
  const project = openingOf({ ...doc, project: "PROJ-2026-8c5d2f7ha9jkm3wx" as Id<string> }, [MINUTES_ID]);
  assert.deepEqual(checkSeals(doc, [project])[0]?.differs, [other]);
});

test("a line, a root or a timestamp that does not agree with the rest is told by the seal's own check", () => {
  const sound = openingOf(doc, [MINUTES_ID]);
  const faults = (over: object) => checkSeals(doc, [{ ...sound, ...over }])[0]?.differs.map(({ fault }) => fault);
  assert.deepEqual(faults({ root: digest("another root") as Sha256Hex }), ["project_not_in_week", "timestamp_differs"]);
  const [work] = sound.work;
  assert.deepEqual(faults({ work: [{ ...work, salt: digest("another salt") }] }), ["work_not_in_seal"]);
  assert.deepEqual(faults({ timestamp: { ...sound.timestamp, token: "AAAA" } }), ["timestamp_unreadable"]);
  const early = { ...sound.timestamp, states: instant("2026-08-30T08:00:00.000Z") };
  assert.deepEqual(faults({ timestamp: early }), ["timestamp_differs", "timestamp_before_week_ended"]);
});

// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
test("no answer says that the list existed: the limits are the same where the timestamp cannot be read", () => {
  const sound = openingOf(doc, [MINUTES_ID]);
  const [answer] = checkSeals(doc, [{ ...sound, timestamp: { ...sound.timestamp, token: "AAAA" } }]);
  assert.deepEqual(answer?.differs, [{ fault: "timestamp_unreadable" }]);
  assert.deepEqual(answer?.limits, LIMITS);
});

test("an opening of another case or edition retyped as this one's agrees, and the answer says that it is not sealed", () => {
  const other = openingOf({ ...doc, case: "CASE-2026-0002-another-case" as Id<"CASE">, edition: 2 }, [MINUTES_ID]);
  const [answer] = checkSeals(doc, [{ ...other, case: doc.case, edition: doc.edition }]);
  assert.deepEqual(answer?.differs, []);
  assert.ok(answer?.limits.includes("case_and_edition_not_sealed"));
});

test("a case names a record in a field that gives an id, never in a title or a sentence, nor by its project", () => {
  const named = (of: CaseDocument, record: string) =>
    checkSeals(of, [openingOf(of, [record])])[0]?.differs.length === 0;
  const letter = "INFO-2026-0099-another-letter";
  for (const title of [letter, `See ${letter}`]) assert.equal(named({ ...doc, title }, letter), false, title);
  assert.equal(named({ ...doc, account: [said(letter)] }, letter), false);
  assert.equal(named(doc, doc.project), false);
  assert.equal(named(doc, doc.case), true);
  assert.equal(named(doc, LEASE_ID), true);

  const [cited, relied] = ["CASE-2026-0007-pier-rent" as Id<"CASE">, "INQ-2026-0070-pier-rent" as Id<"INQ">];
  const targets = [
    target({ kind: "published_case", case: cited, edition: 1, finding: relied }),
    target({ kind: "standard", norm: "STD-2026-0001-open-votes", portion: null }),
    target({ kind: "imported_finding", imported: "IMP-2026-0001-their-case", edition: 1, finding: "rent" }),
    target({ kind: "occurrence", obligation: "DUT-2026-0001-yearly-report", occurrence: "2026" }),
  ];
  const [parent, sibling] = [LOCKED, "INQ-2026-0009-divided-too" as Id<"INQ">];
  const chain = [
    finding({
      dividedFrom: { parent, siblings: [sibling], othersNotPublished: false },
      legs: [legOn(DREDGED), ...targets.map((one) => legOn(DREDGED, { target: one } as Partial<CaseLeg>))],
    }),
  ];
  const order = { withheldBy: { case: "CASE-2026-0008-ordered" as Id<"CASE">, entry: 1 } };
  const before = "INQ-2026-0071-asked-before" as Id<"INQ">;
  const rich: CaseDocument = {
    ...calculated(calculation()),
    chain,
    previous: {
      ...{ edition: 1, document: digest("first"), preparedAt: instant(), title: order },
      findings: [{ inquiry: before, claim: "It was asked", role: "supporting", strength: order }],
    },
  };
  const all = [
    ...[DREDGED, cited, relied, "STD-2026-0001-open-votes", "IMP-2026-0001-their-case"],
    ...["DUT-2026-0001-yearly-report", parent, sibling, calculation().calculation, before, order.withheldBy.case],
  ];
  for (const one of all) assert.equal(named(rich, one), true, one);
});

test("each opening is judged alone and told by its place, and two of one week that cannot be one list are not compared", () => {
  const first = { ...openingOf(doc, [MINUTES_ID]), parts: 2 };
  const second = { ...openingOf(doc, [LEASE_ID]), part: 2, parts: 2 };
  assert.notEqual(first.root, second.root);
  const answers = checkSeals(doc, [first, { ...second, edition: 2 }, second]);
  assert.deepEqual(
    answers.map(({ given, part, differs }) => [given, part, differs.length]),
    [
      [0, 1, 0],
      [1, 2, 1],
      [2, 2, 0],
    ],
  );
  assert.ok(answers.every(({ limits }) => limits.includes("openings_not_compared")));
});
