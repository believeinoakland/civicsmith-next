// Nothing in a case tells the hour an unnamed source's material came in: what is found, what is let stand, and what a
// reader is told of a timestamp left out. The letter of `unnamed` came in on March 9, 2024.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type Attestation,
  CASE_FORMAT,
  type CaseDocument,
  type CaseMoment,
  caseEvidence,
  dayOf,
  fixedWords,
  type Material,
  writeCaseDocument,
  writeFinding,
} from "../contract.ts";
import {
  ANA,
  caseOf,
  contentLeg,
  day,
  digest,
  document,
  everyForm,
  facts,
  faultsOf,
  finding,
  instant,
  level,
  MINUTES,
  MINUTES_ID,
  unnamed,
  workbook,
} from "./support.ts";

const LETTER = digest("the letter");
const NOON = instant("2024-03-09T12:00:00Z");
const NINTH = day("2024-03-09");
const words = fixedWords(CASE_FORMAT);

const [minutes, lease] = caseOf().materials as [Material, Material];
/** A case with a letter from an unnamed source, and what else of the case is changed. */
const beside = (over: Partial<CaseDocument> = {}, letter: Material = unnamed(LETTER)) =>
  caseOf({ materials: [minutes, lease, letter], ...over });
const told = (doc: CaseDocument) => faultsOf(doc, "hour_told");
const withLetter = (over: Parameters<typeof unnamed>[1]) => beside({}, unnamed(LETTER, over));

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("an instant on the day an unnamed source's material came in is found wherever a case states one, and its day is not", () => {
  const { stakes, acknowledgments, searched } = caseOf();
  const bar = { capture: "B", connection: "C", reason: "Others must check it" } as const;
  const says = "We rent a berth";
  const places: [string, (at: CaseMoment) => Partial<CaseDocument>, object][] = [
    ["prepared", (preparedAt) => ({ preparedAt }), {}],
    ["searched", (at) => ({ searched: { ...searched, at } }), {}],
    [
      "last looked",
      (lastLooked) => ({
        searched: { ...searched, levels: { ...searched.levels, documents: { ...level(), lastLooked } } },
      }),
      {},
    ],
    [
      "a look",
      (at) => ({ searched: { ...searched, looks: [{ level: "internet", asked: "a", outcome: "b", at }] } }),
      {},
    ],
    ["the bar", (declaredAt) => ({ bar: { ...bar, declaredAt } }), {}],
    ["a stake", (since) => ({ stakes: { ...stakes, matter: { says, since } } }), {}],
    ["a reading", (at) => ({ acknowledgments: { ...acknowledgments, read: [{ by: ANA, at }] } }), {}],
    ["a draft tied", (at) => ({ acknowledgments: { ...acknowledgments, draft: { tiedBy: ANA, at } } }), {}],
    ["a tie", (at) => ({ ties: [{ by: ANA, at, signs: true, ties: [] }] }), {}],
    ["a comment", (at) => ({ comments: [{ by: ANA, at, text: "Good" }] }), {}],
    [
      "a set of reasons",
      (at) => ({ chain: [finding({ grounds: [{ label: "a", assertedBy: ANA, at, statement: null }] })] }),
      { finding: "lease" },
    ],
    [
      "a falsifier not stated",
      (acceptedAt) => ({ chain: [finding({ falsifier: { none: true, acceptedBy: ANA, acceptedAt } })] }),
      { finding: "lease" },
    ],
    [
      "a workbook recomputed",
      (at) => ({
        calculations: [workbook({}, { recompute: { at, outcome: "not_recomputed_here", why: "no_worker" } })],
      }),
      { calculation: workbook().calculation },
    ],
    [
      "a workbook checked",
      (at) => ({ calculations: [workbook({}, { checks: [{ outcome: "agrees", at }] })] }),
      { calculation: workbook().calculation },
    ],
    [
      "another document's custody",
      (at) => ({
        materials: [document(MINUTES, MINUTES_ID, { custody: [{ who: "unrecorded", did: "x", at }] }), unnamed(LETTER)],
      }),
      { material: MINUTES },
    ],
    [
      "another document's voucher",
      (at) => ({
        materials: [document(MINUTES, MINUTES_ID, { attestations: [{ by: "project", at }] }), unnamed(LETTER)],
      }),
      { material: MINUTES },
    ],
    [
      "another document's writer",
      (asOf) => ({
        materials: [
          document(MINUTES, MINUTES_ID, { author: { undetermined: true, asOf, basis: "No name" } }),
          unnamed(LETTER),
        ],
      }),
      { material: MINUTES },
    ],
  ];
  for (const [name, make, place] of places) {
    assert.deepEqual(told(beside(make(NOON))), [place], name);
    assert.deepEqual(told(beside(make(dayOf(NOON)))), [], `${name}, by the day`);
    assert.deepEqual(told(beside(make(instant("2024-03-12T12:00:00Z")))), [], `${name}, on another day`);
    // With every source named there is no hour to keep.
    const { materials = [minutes, lease], ...rest } = make(NOON);
    assert.deepEqual(told(caseOf({ ...rest, materials: materials.filter((one) => one.sha256 !== LETTER) })), [], name);
  }
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("the days are those of its receipts, its custody and the project's record, and an edition before is not judged", () => {
  const custody = [{ who: { member: { level: "team" } }, did: "took it in", day: day("2024-05-01") }] as const;
  const from = withLetter({ custody }).materials[2] as Material;
  for (const at of ["2024-03-09T01:00:00Z", "2024-05-01T23:59:59Z"])
    assert.deepEqual(told(beside({ preparedAt: instant(at) }, from)), [{}], at);
  const vouched = unnamed(LETTER, { attestations: [{ by: "project", day: day("2024-06-01") }] });
  assert.deepEqual(told(beside({ preparedAt: instant("2024-06-01T10:00:00Z") }, vouched)), [{}]);

  const { previous } = everyForm();
  assert.ok(previous !== null && "preparedAt" in previous);
  assert.deepEqual(told(beside({ previous: { ...previous, preparedAt: NOON } })), []);
});

// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
test("a timestamp of the material dated on the day it came in is found, and one dated after is not", () => {
  const dated = (on: string, over: Parameters<typeof unnamed>[1] = {}) =>
    told(
      withLetter({
        attestations: [{ by: "timestamp", authority: "An authority", day: day(on), token: digest("a token") }],
        ...over,
      }),
    );
  const at = [{ material: LETTER }];
  assert.deepEqual(dated("2024-03-09"), at);
  assert.deepEqual(dated("2024-03-08"), at);
  assert.deepEqual(dated("2024-03-10"), []);
  // Handed over twice, it has one from after the first day, which may be the second.
  const receipts = [NINTH, day("2024-03-10")].map((one) => ({ fingerprint: digest(one), day: one }));
  const twice = { source: { withheld: true, reason: "They fear", receipts } } as const;
  assert.deepEqual(dated("2024-03-10", twice), []);
  // A source who came another way has no receipt, and an old hop of the custody is no day it came in on.
  const custody = [
    { who: { named: "The clerk" }, did: "wrote it", day: day("2019-01-05") },
    { who: { member: { level: "team" } }, did: "took it in", day: NINTH },
  ] as const;
  const none = { source: { withheld: true, reason: "They fear", receipts: [] }, custody } as const;
  assert.deepEqual(dated("2024-03-09", none), at);
  assert.deepEqual(dated("2024-03-10", none), []);
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("a timestamp and an archive's address of another document tell the time of that day, whatever is stated of them", () => {
  const other = (over: Partial<Extract<Material, { origin: string | null }>>) =>
    told(beside({ materials: [document(MINUTES, MINUTES_ID, over as never), lease, unnamed(LETTER)] }));
  const token = (at: CaseMoment): Attestation => ({ by: "timestamp", authority: "A", at, token: digest("t") });
  const at = [{ material: MINUTES }];
  assert.deepEqual(other({ attestations: [token(NINTH)] }), at, "its file tells the second");
  assert.deepEqual(other({ attestations: [token(day("2024-03-10"))] }), []);
  const archived = (address: string) => other({ archivedCopy: address });
  assert.deepEqual(archived("https://web.archive.org/web/20240309140503/https://example.org/a"), at);
  assert.deepEqual(archived("https://archive.ph/2024.03.09-140503/https://example.org/a"), at);
  assert.deepEqual(archived("https://web.archive.org/web/20240310140503/https://example.org/a"), []);
  assert.deepEqual(archived("https://web.archive.org/web/20240309/https://example.org/a"), []);
  const locator = "https://web.archive.org/web/20240309140503/https://example.org/a";
  assert.deepEqual(other({ attestations: [{ by: "archive", locator, at: NINTH }] }), at);
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("a time in the material's title, in what was done with it or in an account signed for it is found", () => {
  const at = [{ material: LETTER }];
  for (const title of [
    "Scan 2024-03-09 14.05.11.pdf",
    "IMG_20240309_140511.jpg",
    "Screenshot 2024-03-09 at 2.05.11 PM",
    "Handed over March 9, 2024 at 2:05 pm",
    "Received 9 March, 14:05",
  ])
    assert.deepEqual(told(withLetter({ title })), at, title);
  for (const title of ["Scan 2024-03-09.pdf", "The 10:30 agenda", "Letter of March 9, 2024", "IMG_20240311_140511.jpg"])
    assert.deepEqual(told(withLetter({ title })), [], title);
  const custody = (did: string) => told(withLetter({ custody: [{ who: "unrecorded", did, day: NINTH }] }));
  assert.deepEqual(custody("handed it over at 2:05 pm"), at);
  assert.deepEqual(custody("handed it over"), []);
  const signed = (statement: string) =>
    told(
      withLetter({
        attestations: [
          {
            by: "member",
            day: day("2024-04-01"),
            credit: { level: "name", name: "Ana Ruiz" },
            signed: { statement, signature: "a signature" },
          },
        ],
      }),
    );
  assert.deepEqual(signed("They gave it to me on March 9, 2024 at 2:05 pm."), at);
  assert.deepEqual(signed("They gave it to me on March 9, 2024."), []);
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("a time of day of the team's own acts near that day is found, and one of what others did is left to a reader", () => {
  const when = (value: string, precision: "minute" | "day" = "minute") =>
    ({ value, precision, zone: "America/Los_Angeles" }) as const;
  const item = (at: ReturnType<typeof when>) =>
    ({ when: at, what: "It was asked for", source: "team_record" }) as const;
  const lane = (at: ReturnType<typeof when>) => beside({ timeline: { theyDid: [], weDid: [item(at)] } });
  // Late on the eighth in Oakland is the ninth by UTC.
  for (const value of ["2024-03-09T10:00", "2024-03-08T23:00"]) assert.deepEqual(told(lane(when(value))), [{}], value);
  assert.deepEqual(told(lane(when("2024-03-09", "day"))), []);
  assert.deepEqual(told(lane(when("2024-03-14T10:00"))), []);
  const act = { is: "act", what: "We wrote to the board", when: when("2024-03-09T10:00") } as const;
  assert.deepEqual(told(beside({ actions: [act] })), [{}]);
  assert.deepEqual(told(beside({ timeline: { theyDid: [item(when("2024-03-09T10:00"))], weDid: [] } })), []);
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("a receipt's id is found anywhere in a case, since its fingerprint and the id give the hour", () => {
  const id = "INBX-2026-7h3k9m2x5q8d4w6r";
  assert.deepEqual(told(beside({ title: `What ${id} told us` })), [{}]);
  assert.deepEqual(told(beside({ title: `What inbx\u200b-2026-7h3k9m2x5q8d4w6r told us` })), [{}], "hidden or not");
  assert.deepEqual(told(caseOf({ title: `What ${id} told us` })), [{}], "with every source named too");
  const custody = [{ who: "unrecorded", did: `came as ${id}`, day: NINTH }] as const;
  assert.deepEqual(told(withLetter({ custody })), [{ material: LETTER }]);
});

/** A member's account that relays somebody who asked not to be named. */
const relayed: Extract<Material, { is: "observation"; earlierTimestamp: unknown }> = {
  is: "observation",
  sha256: LETTER,
  document: "OBS-2026-0002-at-the-gate" as never,
  title: null,
  text: null,
  custody: [{ who: { member: ANA }, did: "wrote it", day: NINTH }],
  travels: { as: "whole", container: null },
  author: null,
  source: { withheld: true, reason: "They fear for their job" },
  origin: null,
  archivedCopy: null,
  attestations: [{ by: "member", day: NINTH, credit: ANA, signed: null }],
  earlierTimestamp: "none",
};

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:qbvmsv — Evidence from a source whose identity is withheld counts one letter lower in a published case than from a named source
test("an account that relays an unnamed source says so, is graded as from one, and tells when by the day", () => {
  const leg = contentLeg(LETTER, relayed.document, "The gate was locked.", {
    facts: facts({ own: { capture: [], connection: [{ kind: "edge", letter: "B" }] } }),
  });
  const on = (source: object) =>
    caseOf({ chain: [finding({ legs: [leg] })], materials: [{ ...relayed, ...source } as Material] });
  const page = writeCaseDocument(on({}));
  assert.ok(page.includes(words["source.relayed"].replace("{reason}", "They fear for their job")));
  assert.ok(!writeCaseDocument(on({ source: null })).includes("Withheld"));
  // At the lowest letter there is none below, so it counts only where something independent bears it out.
  assert.equal(on({ source: null }).findings[0]?.strength.testimony.letter, "D");
  assert.notEqual(on({}).findings[0]?.strength.testimony.state, "graded");
  assert.deepEqual(faultsOf(on({}), "anonymous_uncorroborated"), [{ finding: "lease", leg: 0 }]);
  assert.deepEqual(told({ ...on({}), preparedAt: NOON }), [{}], "it may have been written as they met");
});

// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
test("a reader is told of an earlier timestamp left out, and of none that can be shown, each only where it is so", () => {
  const { attestations } = unnamed(LETTER);
  const stamp = attestations.filter(({ by }) => by === "timestamp");
  for (const [earlierTimestamp, held, expected] of [
    ["left_out", stamp, ["timestamp.left_out"]],
    ["left_out", [], ["timestamp.left_out", "timestamp.none_shown"]],
    ["none", stamp, []],
    ["none", [], ["timestamp.none_shown"]],
  ] as const) {
    const page = writeCaseDocument(withLetter({ earlierTimestamp, attestations: held }));
    const said = (["timestamp.left_out", "timestamp.none_shown"] as const).filter((key) => page.includes(words[key]));
    assert.deepEqual(said, expected);
  }
  const named = writeCaseDocument(caseOf());
  assert.ok(!named.includes(words["timestamp.none_shown"]), "of a named source's document nothing is said");
});

test("a day alone is said to be some time on that day, and is what a sentence may state", () => {
  const doc = caseOf({
    preparedAt: NINTH,
    materials: [document(MINUTES, MINUTES_ID, { attestations: [{ by: "project", at: NINTH }] })],
  });
  const some = words["label.some_time_on"].replace("{day}", NINTH);
  const page = writeCaseDocument(doc);
  assert.ok(page.includes(words["label.prepared"].replace("{credit}", "Ana Ruiz").split("{at}")[1] ?? ""));
  assert.ok(page.includes(`since ${some}`) && page.includes(`at ${some}`));
  assert.ok(caseEvidence(doc).of({ to: "material", material: MINUTES })?.texts.includes(NINTH));
});

// canon:wk1jx6 — Publishing writes nothing on a finding; what a case says of it is stated once, in the case document
test("a finding's own text is the same whether a case gives an instant or its day", () => {
  const at = (when: CaseMoment) =>
    writeFinding(
      finding({
        falsifier: { none: true, acceptedBy: ANA, acceptedAt: when },
        grounds: [{ label: "a", assertedBy: ANA, at: when, statement: null }],
      }),
      CASE_FORMAT,
    );
  assert.equal(at(NOON), at(NINTH));
  assert.notEqual(at(NOON), at(day("2024-03-10")));
  assert.ok(!at(NOON).includes("12:00"));
});
