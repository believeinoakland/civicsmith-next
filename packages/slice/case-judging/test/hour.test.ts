// Nothing in a case tells the hour an unnamed source's material came in: what is found, and what is let stand. The letter of `unnamed` came in on March 9, 2024.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type CaseDocument, type Sentence } from "@civicsmith/slice-case-document";
import {
  type AcceptedWork,
  type Attestation,
  type CaseMoment,
  dayOf,
  type Material,
  type UnnamedSource,
} from "@civicsmith/slice-case-facts";
import type { HourToldBy } from "../contract.ts";
import {
  ANA,
  calculation,
  caseOf,
  contentLeg,
  day,
  determination,
  digest,
  document,
  everyForm,
  extract,
  facts,
  faultsOf,
  finding,
  graded,
  inOrder,
  instant,
  judged,
  level,
  MINUTES,
  MINUTES_ID,
  passage,
  REGISTER,
  RELIED_ON,
  register,
  said,
  standard,
  statement,
  success,
  target,
  unnamed,
  workbook,
} from "./support.ts";

const LETTER = digest("the letter");
const NOON = instant("2024-03-09T12:00:00Z");
const NINTH = day("2024-03-09");
const [minutes, lease] = caseOf().materials as [Material, Material];
const listed = (doc: CaseDocument): CaseDocument => ({ ...doc, materials: inOrder(doc.materials) });
/** A case with a letter from an unnamed source, and what else of the case is changed. */
const beside = (over: Partial<CaseDocument> = {}, letter: Material = unnamed(LETTER)) =>
  listed(caseOf({ materials: [minutes, lease, letter], ...over }));
/** Each place something tells the hour, once, whatever tells it there. */
const told = (doc: CaseDocument) => {
  const places = faultsOf(doc, "hour_told").map(({ hour: _, ...place }) => place);
  return [...new Map(places.map((one) => [JSON.stringify(one), one])).values()];
};
const toldBy = (doc: CaseDocument) => faultsOf(doc, "hour_told").map(({ hour }) => hour);
/** An unnamed source who came with no receipt, unless some are given. */
const source = (receipts: UnnamedSource["receipts"] = []) =>
  ({ withheld: true, reason: "They fear", knows: { notSafeToSay: true }, genuine: null, receipts }) as const;
const withLetter = (over: Parameters<typeof unnamed>[1]) => beside({}, unnamed(LETTER, over));

/** A leg on another team's finding that this team accepted. */
const acceptedLeg = (accepted: AcceptedWork["accepted"]) =>
  ({
    role: "supports",
    ground: null,
    facts: facts(),
    target: target({ kind: "imported_finding", imported: "IMP-2026-0001-pier-watch", edition: 1, finding: "f1" }),
    accepted: {
      manifest: digest("manifest"),
      address: "https://example.org/case",
      strength: graded("B", "C"),
      team: "Pier Watch",
      case: "CASE-9",
      edition: 1,
      shownTheirs: true,
      recreated: "recreated",
      missing: [],
      unconfirmed: [],
      accepted,
      openIssues: [],
    },
  }) as const;

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("an instant on the day an unnamed source's material came in is found wherever a case states one, and its day is not", () => {
  const { stakes, acknowledgments, searched } = caseOf();
  const bar = { capture: "B", connection: "C", reason: "Others must check it" } as const;
  const says = "We rent a berth";
  const letter = unnamed(LETTER);
  const { file } = extract();
  const places: [string, (at: CaseMoment) => Partial<CaseDocument>, object][] = [
    ["prepared", (preparedAt) => ({ preparedAt }), {}],
    ["searched", (at) => ({ searched: { ...searched, at } }), {}],
    ...(["meaning", "content", "documents", "internet"] as const).map((at): (typeof places)[number] => [
      `last looked at the level of ${at}`,
      (lastLooked) => ({ searched: { ...searched, levels: { ...searched.levels, [at]: { ...level(), lastLooked } } } }),
      {},
    ]),
    [
      "a look",
      (at) => ({ searched: { ...searched, looks: [{ level: "internet", asked: "a", outcome: "b", at }] } }),
      {},
    ],
    ["the bar", (declaredAt) => ({ bar: { ...bar, declaredAt } }), {}],
    ["a stake", (since) => ({ stakes: { ...stakes, matter: { says, since } } }), {}],
    ["a stake of the team", (since) => ({ stakes: { ...stakes, team: { says, since } } }), {}],
    [
      "another team's work accepted",
      (at) => ({ chain: [finding({ legs: [acceptedLeg({ by: ANA, at, reason: "It recreated" })] })] }),
      { finding: "lease", leg: 0 },
    ],
    [
      "a register's file read",
      (at) => ({
        materials: [register(extract({ file: { ...file, origin: { came: "given", at, published: null } } })), letter],
      }),
      { material: REGISTER },
    ],
    [
      "a register's row gone",
      (since) => ({ materials: [register(extract({ standing: { standing: "gone", since } })), letter] }),
      { material: REGISTER },
    ],
    ["a reading", (at) => ({ acknowledgments: { ...acknowledgments, read: [{ by: ANA, at }] } }), {}],
    ["a draft tied", (at) => ({ acknowledgments: { ...acknowledgments, draft: { tiedBy: ANA, at } } }), {}],
    ["a tie", (at) => ({ ties: [{ by: ANA, at, signs: true, ties: [] }] }), {}],
    [
      "a contradiction acknowledged",
      (at) => ({
        contradictions: [
          {
            findings: [],
            standing: "not_shown",
            acknowledged: { by: ANA, at },
            sides: [{ at: { to: "leg", finding: "lease", leg: 0 }, says: "x" }],
            publisherSays: null,
          },
        ],
      }),
      {},
    ],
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
    const known = caseOf({ ...rest, materials: materials.filter((one) => one.sha256 !== LETTER) });
    assert.deepEqual(told(known), [], name);
  }
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("the days are those of its receipts, its custody and the project's record, and an edition before is not judged", () => {
  const custody = [{ who: { member: { level: "team" } }, did: "took it in", day: day("2024-05-01") }] as const;
  const from = unnamed(LETTER, { custody });
  for (const at of ["2024-03-09T01:00:00Z", "2024-05-01T23:59:59Z"])
    assert.deepEqual(told(beside({ preparedAt: instant(at) }, from)), [{}], at);
  const vouched = unnamed(LETTER, { attestations: [{ by: "project", day: day("2024-06-01") }] });
  assert.deepEqual(told(beside({ preparedAt: instant("2024-06-01T10:00:00Z") }, vouched)), [{}]);

  // The day a member vouched for it, or its author was judged unknown, may be the day it came.
  const none = source();
  const undated = [{ who: { member: { level: "team" } }, did: "took it in", day: null }] as const;
  const attested = [{ by: "member", day: NINTH, knowsSource: true, credit: { level: "team" }, signed: null }] as const;
  const unknown = { undetermined: true, day: NINTH, basis: "No name is on it" } as const;
  for (const over of [{ attestations: attested }, { attestations: [], author: unknown }])
    assert.deepEqual(told(beside({ preparedAt: NOON }, unnamed(LETTER, { source: none, custody: undated, ...over }))), [
      {},
    ]);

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
  const twice = { source: source(receipts) };
  assert.deepEqual(dated("2024-03-10", twice), []);
  // Handed over again days later, one dated that day may be the one asked as it came in again.
  const again = [NINTH, day("2024-03-12")].map((one) => ({ fingerprint: digest(one), day: one }));
  const later = { source: source(again) };
  assert.deepEqual(dated("2024-03-12", later), at);
  assert.deepEqual(dated("2024-03-13", later), []);
  // A source who came another way has no receipt, and an old hop of the custody is no day it came in on.
  const custody = [
    { who: { named: "The clerk" }, did: "wrote it", day: day("2019-01-05") },
    { who: { member: { level: "team" } }, did: "took it in", day: NINTH },
  ] as const;
  const none = { source: source(), custody } as const;
  assert.deepEqual(dated("2024-03-09", none), at);
  assert.deepEqual(dated("2024-03-10", none), []);
  // With no day stated on which it may have come in, nobody can judge any, with a timestamp or without one.
  const undated = { ...none, custody: [{ who: "unrecorded", did: "took it in", day: null }] } as const;
  assert.deepEqual(dated("2024-03-10", undated), at);
  assert.deepEqual(told(withLetter({ ...undated, attestations: [] })), at);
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
  // The same address wherever else a case may give one.
  assert.deepEqual(other({ origin: locator }), at);
  assert.deepEqual(other({ source: { named: "Bo Chen", basis: "already_public", citation: locator } }), at);
  assert.deepEqual(told(beside({ relatedWork: [{ team: "Pier Watch", title: "The pier", address: locator }] })), [{}]);
  assert.deepEqual(
    other({ origin: "https://example.org/agenda/2024-03-09-1400" }),
    [],
    "a meeting's, not an archive's",
  );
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
    // By a clock in Oakland, where the evening of the eighth is the ninth by UTC.
    "IMG_20240308_203000.jpg",
    "Handed over March 8, 2024 at 8:30 pm",
    "FB_IMG_1709993111000.jpg",
    "1709993111.jpg",
    "Scan 2024-3-9 14:05",
    "Scan 09.03.2024 14:05",
    "140511_20240309.jpg",
    "IMG_20240309_140511.123.jpg",
    "Scan 2024\u201103\u201109 14.05",
    "March 9, 2024 at noon",
    "March 9, 2024, half past two",
    "1405 on 2024-03-09",
    "1405 hours, March 9, 2024",
    // Four digits after a day with no year.
    "It came that Saturday, March 9th, 1430 hours",
    "Taken in March 9, 1430",
    "Taken in 9 March 2030 hours",
    // An hour, or a part of the day, in words.
    "March 9, 2024 at 2 in the afternoon",
    "Taken in at two on March 9, 2024",
    "March 9, 2024, around 2",
    "March 9, 2024 at two thirty p.m.",
    "Ten minutes to three, March 9, 2024",
    "The morning of March 9, 2024",
    "March 9, 2024, evening",
    "Saturday night, March 9, 2024",
    "Late on March 9, 2024",
  ])
    assert.deepEqual(told(withLetter({ title })), at, title);
  for (const title of [
    "Scan 2024-03-09.pdf",
    "The 10:30 agenda",
    "Letter of March 9, 2024",
    "IMG_20240311_140511.jpg",
    "FB_IMG_1710252311000.jpg",
    "Notes of 2024-03-09 to 2024-03-12",
    "9 March (2024)",
    "Resolution 1405 of March 9, 2024",
    "Letter of March 9, 1987",
    "The evening edition of March 9, 2024",
    "March 9, 2024, about 4 leases",
  ])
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
            knowsSource: true,
            credit: { level: "name", name: "ana-ruiz" },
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
test("the hour in the team's own words of what it did is found wherever a case holds such words, and not in another's", () => {
  const { searched, stakes, timeline } = caseOf();
  const [ninth, april] = [
    { value: "2024-03-09", precision: "day", zone: "America/Los_Angeles" },
    "2024-04-01",
  ] as const;
  const bar = { capture: "B", connection: "C", declaredAt: instant() } as const;
  const ofLease = { finding: "lease" };
  const kept = (did: string, at: CaseMoment | null): Partial<CaseDocument> => ({
    materials: [document(MINUTES, MINUTES_ID, { custody: [{ who: "unrecorded", did, at }] }), unnamed(LETTER)],
  });
  const places: [(text: string) => Partial<CaseDocument>, object][] = [
    [(text) => ({ exclusions: [{ what: "A letter", why: text }] }), {}],
    [(text) => ({ exclusions: [{ what: text, why: "Its writer asked us to" }] }), {}],
    [(text) => ({ comments: [{ by: ANA, at: day(april), text }] }), {}],
    [
      (outcome) => ({ searched: { ...searched, looks: [{ level: "internet", asked: "a", outcome, at: day(april) }] } }),
      {},
    ],
    [(what) => ({ timeline: { ...timeline, weDid: [{ when: null, what, source: "team_record" }] } }), {}],
    [(what) => ({ actions: [{ is: "act", what, when: null }] }), {}],
    [
      (reason) => ({
        actions: [{ is: "stopped_pursuing", what: "The older lease", when: { ...ninth, value: april }, reason }],
      }),
      {},
    ],
    [(says) => ({ stakes: { ...stakes, team: { says, since: day(april) } } }), {}],
    [(reason) => ({ bar: { ...bar, reason } }), {}],
    [(text) => ({ thinking: [{ is: "question", text }] }), {}],
    [(why) => ({ thinking: [{ is: "ruled_out", text: "A slip", why, by: ANA, at: day(april) }] }), {}],
    [
      (reason) => ({
        materials: [
          document(MINUTES, MINUTES_ID, { selfAttested: { ...RELIED_ON, at: day(april), reason } }),
          unnamed(LETTER),
        ],
      }),
      { material: MINUTES },
    ],
    [
      (reason) => ({
        materials: [
          document(MINUTES, MINUTES_ID, {
            releases: [{ how: "members", day: day("2024-03-20"), found: [], reasons: ["It is safe", reason] }],
          }),
          unnamed(LETTER),
        ],
      }),
      { material: MINUTES },
    ],
    [(text) => ({ ties: [{ by: ANA, at: day(april), signs: true, ties: [text] }] }), {}],
    [
      (publisherSays) => ({
        contradictions: [
          {
            findings: [],
            standing: "in_tension",
            acknowledged: { by: ANA, at: day(april) },
            sides: [{ at: { to: "leg", ...ofLease, leg: 0 }, says: "x" }, { notCarried: true }],
            publisherSays,
          },
        ],
      }),
      {},
    ],
    [(disclosed) => ({ calculations: [workbook({ disclosed })] }), { calculation: workbook().calculation }],
    [
      (statement) => ({ chain: [finding({ grounds: [{ label: "a", assertedBy: ANA, at: day(april), statement }] })] }),
      ofLease,
    ],
    [
      (reason) => ({ chain: [finding({ legs: [acceptedLeg({ by: ANA, at: day(april), reason })] })] }),
      { ...ofLease, leg: 0 },
    ],
    [(did) => kept(did, null), { material: MINUTES }],
    [
      (basis) => ({
        materials: [
          document(MINUTES, MINUTES_ID, { author: { undetermined: true, asOf: day(april), basis } }),
          unnamed(LETTER),
        ],
      }),
      { material: MINUTES },
    ],
    ...(["text", "justification"] as const).map((of): (typeof places)[number] => [
      (words) => ({ lens: { ...caseOf().lens, statements: [statement({ [of]: words })] } }),
      {},
    ]),
    [(stated) => ({ chain: [finding({ falsifier: { stated } })] }), ofLease],
    ...(["missing", "openIssues"] as const).map((of): (typeof places)[number] => {
      const leg = acceptedLeg({ by: ANA, at: day(april), reason: "It recreated" });
      return [
        (words) => ({ chain: [finding({ legs: [{ ...leg, accepted: { ...leg.accepted, [of]: [words] } }] })] }),
        { ...ofLease, leg: 0 },
      ];
    }),
    [
      (because) => ({
        chain: [
          finding({
            legs: [
              {
                role: "supports",
                ground: null,
                facts: facts(),
                target: target({ kind: "standard", norm: "STD-2026-0001-port-rules", portion: "s. 4" }),
                standard: standard({ binding: { answer: "binds", body: "The Port Board", because } }),
              },
            ],
          }),
        ],
      }),
      { ...ofLease, leg: 0 },
    ],
    [(methodNote) => ({ calculations: [calculation({ methodNote })] }), { calculation: calculation().calculation }],
    [
      (steps) => ({
        calculations: [workbook({ methodNote: { purpose: "a", sources: "b", steps, limitations: "c" } })],
      }),
      { calculation: workbook().calculation },
    ],
    [
      (counts) => ({ calculations: [workbook({ terms: { ...workbook().terms, counts } })] }),
      { calculation: workbook().calculation },
    ],
    [
      (because) => ({
        determinations: [determination({ norms: [judged({ inForce: { answer: "in_force", because } })] })],
      }),
      { determination: 0 },
    ],
    [
      (because) => ({
        determinations: [
          determination({ norms: [judged({ binding: { answer: "binds", body: "The Port Board", because } })] }),
        ],
      }),
      { determination: 0 },
    ],
  ];
  for (const [make, place] of places) {
    const name = JSON.stringify(make(""));
    assert.deepEqual(told(beside(make("It came on March 9, 2024 at 2:05 pm"))), [place], name);
    assert.deepEqual(told(beside(make("It came on March 9, 2024"))), [], name);
    assert.deepEqual(told(beside(make("It came on March 14, 2024 at 2:05 pm"))), [], name);
  }
  // Where the thing told of is itself of that day, the time alone is enough.
  const weDid = (what: string) =>
    beside({ timeline: { ...timeline, weDid: [{ when: ninth, what, source: "team_record" }] } });
  assert.deepEqual(told(weDid("We took it in at 2:05 pm")), [{}]);
  assert.deepEqual(told(weDid("We took it in")), []);
  assert.deepEqual(told(beside(kept("scanned it at 2:05 pm", NINTH))), [{ material: MINUTES }]);

  const titled = (title: string) =>
    told(beside({ materials: [document(MINUTES, MINUTES_ID, { title }), unnamed(LETTER)] }));
  assert.deepEqual(titled("Scan 2024-03-09 14.05.11.pdf"), [{ material: MINUTES }], "as a device names a file");
  // What others did, in a document's own title, a claim or words quoted, is for a reader to judge.
  assert.deepEqual(titled("Agenda for March 9, 2024, 2:00 pm"), []);
  const claim = "The Board met on March 9, 2024 at 2:00 pm with no agenda";
  const quoting = contentLeg(MINUTES, MINUTES_ID, claim, { passages: [passage(MINUTES, claim)] });
  assert.deepEqual(told(beside({ title: claim, chain: [finding({ claim, legs: [quoting] })] })), []);
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("a sentence that gives that day with a time is found, unless what it cites gives the time", () => {
  const [ofLetter, ofLeg] = [
    { to: "material", material: LETTER },
    { to: "leg", finding: "lease", leg: 0 },
  ] as const;
  const met = "The Board met at 2:00 pm.";
  const chain = [finding({ legs: [contentLeg(MINUTES, MINUTES_ID, met)] })];
  const on = (text: string, cites: Sentence["cites"], as: Sentence["as"] = "fact") =>
    told(beside({ chain, account: [said(met, { cites: [ofLeg] }), said(text, { cites, as })] }));
  const at = [{ part: "account", sentence: 1 }];
  assert.deepEqual(on("The letter was handed to us on 2024-03-09 at 14:05.", [ofLetter]), at);
  assert.deepEqual(on("We were handed it at noon on March 9, 2024.", [], "opinion"), at);
  assert.deepEqual(on("The letter was handed to us on March 9, 2024.", [ofLetter]), []);
  assert.deepEqual(on("The Board met on March 9, 2024 at 2 pm.", [ofLeg]), [], "what others did, as the minutes say");
  // A time that what it cites gives of another day alone is no time of this one.
  const disclosing = (at: CaseMoment): Partial<CaseDocument> => ({
    contradictions: [
      {
        findings: ["lease"],
        standing: "not_shown",
        acknowledged: { by: ANA, at },
        sides: [{ at: ofLeg, says: "x" }],
        publisherSays: null,
      },
    ],
    account: [
      said("On March 9, 2024 at 14:05 a letter came to us.", { cites: [{ to: "contradiction", item: 0 }, ofLetter] }),
    ],
  });
  for (const at of ["2026-09-01T14:05:00Z", "2026-09-01T10:00:00Z"])
    assert.deepEqual(told(beside(disclosing(instant(at)))), [{ part: "account", sentence: 0 }], at);
  const meeting = (words: string) =>
    told(
      beside({
        chain: [finding({ legs: [contentLeg(MINUTES, MINUTES_ID, words)] })],
        account: [said("The Board met on March 9, 2024 at 2 pm.", { cites: [ofLeg] })],
      }),
    );
  assert.deepEqual(meeting("The Board met on April 2, 2024 at 2:00 pm."), [{ part: "account", sentence: 0 }]);
  assert.deepEqual(meeting("The Board met on March 9 at 2:00 pm, and not on April 2, 2024."), []);
  assert.deepEqual(meeting("The Board met at 2:00 pm, in 2024."), []);
  // The part of the day is given by the hour, and not the hour by it.
  const metIn = (cited: string, words: string) =>
    told(
      beside({
        chain: [finding({ legs: [contentLeg(MINUTES, MINUTES_ID, cited)] })],
        account: [said(`The Board met ${words}.`, { cites: [ofLeg] })],
      }),
    );
  const atFirst = [{ part: "account", sentence: 0 }];
  assert.deepEqual(metIn("The Board met at 7:00 pm.", "on the evening of March 9, 2024"), []);
  assert.deepEqual(metIn("The Board met at 12:05 pm.", "at 12:05 pm on March 9, 2024"), []);
  assert.deepEqual(metIn("The Board met at 7:00 pm.", "on the morning of March 9, 2024"), atFirst);
  assert.deepEqual(metIn("The Board met in the evening.", "at seven in the evening on March 9, 2024"), atFirst);
  assert.deepEqual(metIn("The Board met at half past two.", "on March 9, 2024 at half past three"), atFirst);
  const { statements } = caseOf();
  const says = said("It came on March 9, 2024 at 2:05 pm.", { cites: [], as: "own_reason" });
  assert.deepEqual(told(beside({ statements: { ...statements, scope: [says] } })), [{ part: "scope", sentence: 0 }]);
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:a7ncz0 — The id grammar
test("an unnamed source's material under an id that counts or names, or listed in another order than the digests', is found", () => {
  for (const id of ["INFO-2026-0008-letter-from-jane-doe", "INFO-2026-0008"])
    assert.deepEqual(told(withLetter({ document: id as Material["document"] })), [{ material: LETTER }], id);
  const doc = beside();
  assert.deepEqual(told({ ...doc, materials: [...doc.materials].reverse() }), [{}]);
  const named = caseOf();
  assert.deepEqual(told({ ...named, materials: [...named.materials].reverse() }), [], "with every source named");
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("a receipt's id is found anywhere in a case, since its fingerprint and the id give the hour", () => {
  const id = "INBX-2026-7h3k9m2x5q8d4w6r";
  assert.deepEqual(told(beside({ title: `What ${id} told us` })), [{}]);
  for (const other of [
    "inbx\u200b-2026-7h3k9m2x5q8d4w6r",
    "INBX\u20112026\u20117h3k9m2x5q8d4w6r",
    "INBX\u20132026\u20137h3k9m2x5q8d4w6r",
    "\uff29\uff2e\uff22\uff38-2026-7h3k9m2x5q8d4w6r",
    "INBX_2026_7h3k9m2x5q8d4w6r",
  ])
    assert.deepEqual(told(beside({ title: `What ${other} told us` })), [{}], other);
  assert.deepEqual(told(caseOf({ title: `What ${id} told us` })), [{}], "with every source named too");
  const custody = [{ who: "unrecorded", did: `came as ${id}`, day: NINTH }] as const;
  assert.deepEqual(told(withLetter({ custody })), [{ material: LETTER }]);
  // Words quoted hold it as well as any; what an edition before stated is public, and must be stated again.
  const quoted = finding({ legs: [contentLeg(MINUTES, MINUTES_ID, `Your receipt is ${id}`)] });
  assert.deepEqual(told(caseOf({ chain: [quoted] })), [{ finding: "lease", leg: 0 }]);
  const { previous } = everyForm();
  assert.ok(previous !== null && "title" in previous);
  assert.deepEqual(told(caseOf({ previous: { ...previous, title: `What ${id} told us` } })), []);
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("a time of day is found in the words on how the material came and was kept, with no day beside it", () => {
  const letter = unnamed(LETTER);
  const { source } = letter;
  const ways: Readonly<Record<string, (text: string) => Parameters<typeof withLetter>[0]>> = {
    knows: (words) => ({ source: { ...source, knows: { words } } }),
    reason: (reason) => ({ source: { ...source, reason } }),
    author: (basis) => ({ author: { undetermined: true, day: NINTH, basis } }),
    self_attested: (reason) => ({ attestations: [], selfAttested: { by: ANA, day: NINTH, reason } }),
    release: (reason) => ({
      releases: [{ how: "members", day: day("2024-03-20"), found: [], reasons: ["It is safe", reason] }],
    }),
    left_visible: (reason) => ({ leftVisible: [{ what: "home_address", reason }] }),
  };
  for (const [name, on] of Object.entries(ways)) {
    assert.deepEqual(told(withLetter(on("It was in our hands at 9:40 pm"))), [{ material: LETTER }], name);
    assert.deepEqual(told(withLetter(on("It was in our hands that evening"))), [{ material: LETTER }], name);
    assert.deepEqual(told(withLetter(on("It was in our hands that day"))), [], name);
    assert.deepEqual(told(withLetter(on("They sat in the meeting of April 2, 2024 at 7:00 pm"))), [], name);
  }
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
test("when something was determined or carried here, and the words of why and what came of it, tell no hour, and a day tells none", () => {
  const at = "March 9, 2024 at 9:40 pm";
  const [breach, came] = [{ determination: 0 }, { outcome: 0 }];
  const of = (over: Parameters<typeof determination>[0]) => beside({ determinations: [determination(over)] });
  const carrying = (over: Parameters<typeof success>[0]) => beside({ outcomes: [success(over)] });
  const cause = (says: string) => ({ says, shownBy: success().shownBy });
  assert.deepEqual(told(of({ at: NOON })), [breach]);
  assert.deepEqual(told(of({ at: NINTH })), []);
  assert.deepEqual(told(of({ cause: cause(`It was settled on ${at}`) })), [breach]);
  // What an office did, and when, only a reader can judge.
  assert.deepEqual(told(of({ act: { ...determination().act, what: `It met on ${at}` } })), []);
  assert.deepEqual(told(carrying({ carriedAt: NOON })), [came]);
  for (const over of [
    { says: `We heard on ${at}` },
    // The day the outcome itself is dated stands beside a time in its words.
    { on: "2024-03-09", says: "We heard at 9:40 pm" },
  ])
    assert.deepEqual(told(carrying(over)), [came]);
  assert.deepEqual(told(carrying({ says: "We heard at 9:40 pm" })), []);
  // A named source's file released near that day, its reason giving a time.
  const release = { how: "members", day: NINTH, found: [], reasons: ["It is safe", "We looked at 9:40 pm"] } as const;
  const released = document(MINUTES, MINUTES_ID, { releases: [release] });
  assert.deepEqual(told(listed(caseOf({ materials: [released, lease, unnamed(LETTER)] }))), [{ material: MINUTES }]);
  assert.deepEqual(told(withLetter({ releases: [{ ...release, reasons: ["It is safe", "We looked"] }] })), []);
});

/** A member's account that relays somebody who asked not to be named. */
const relayed: Extract<Material, { is: "observation"; earlierTimestamp: unknown }> = {
  is: "observation",
  sha256: LETTER,
  document: "OBS-2026-7h3k9m2x5q8d4w6r" as never,
  title: null,
  text: null,
  custody: [{ who: { member: ANA }, did: "wrote it", day: NINTH }],
  travels: { as: "whole", container: null },
  author: null,
  source: { withheld: true, reason: "They fear for their job", knows: { words: "They hold the key" } },
  origin: null,
  archivedCopy: null,
  attestations: [{ by: "member", day: NINTH, knowsSource: true, credit: ANA, signed: null }],
  earlierTimestamp: "none",
};

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
test("an account that relays an unnamed source is borne out where whoever wrote it down vouches for the source by name, and may have been written as they met", () => {
  const leg = contentLeg(LETTER, relayed.document, "The gate was locked.", {
    facts: facts({ own: { capture: [], connection: [{ kind: "edge", letter: "B" }] } }),
  });
  const on = (source: object) =>
    caseOf({ chain: [finding({ legs: [leg] })], materials: [{ ...relayed, ...source } as Material] });
  assert.deepEqual(faultsOf(on({}), "anonymous_uncorroborated"), []);
  // Whoever wrote it down and does not know who spoke, or is not named, leaves nobody a reader could ask.
  const [written] = relayed.attestations;
  for (const attestation of [
    { ...written, knowsSource: false },
    { ...written, credit: { level: "project" } },
  ]) {
    const alone = on({ attestations: [attestation] });
    assert.notEqual(alone.findings[0]?.strength.testimony.state, "graded");
    assert.deepEqual(faultsOf(alone, "anonymous_uncorroborated"), [{ finding: "lease", leg: 0 }]);
  }
  assert.deepEqual(told({ ...on({}), preparedAt: NOON }), [{}], "it may have been written as they met");
});

// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("each fault says what tells the hour, so that whoever prepares the case knows what to do", () => {
  const at = "March 9, 2024 at 2:05 pm";
  const [, , voucher] = unnamed(LETTER).attestations;
  const other = (over: Parameters<typeof document>[2]) =>
    beside({ materials: [document(MINUTES, MINUTES_ID, over), unnamed(LETTER)] });
  const signed = { statement: `It came on ${at}`, signature: "a signature" };
  const ways: Readonly<Record<HourToldBy, readonly CaseDocument[]>> = {
    timestamp: [
      other({ attestations: [{ by: "timestamp", authority: "An authority", at: NOON, token: digest("a token") }] }),
      withLetter({ attestations: [{ by: "timestamp", authority: "An authority", day: NINTH, token: digest("t") }] }),
    ],
    archived_copy: [
      other({ archivedCopy: "https://archive.example/web/20240309140503/https://example.org/minutes" }),
      other({ attestations: [{ by: "archive", locator: "https://archive.example/1", at: NOON }] }),
    ],
    signed_account: [withLetter({ attestations: [{ ...voucher, credit: ANA, signed } as never] })],
    older_id: [withLetter({ document: "INFO-2026-0003-the-letter" as never })],
    no_day: [
      withLetter({
        source: source(),
        custody: [{ who: "unrecorded", did: "took it in", day: null }],
        attestations: [],
        author: { named: "The clerk" },
      }),
    ],
    receipt_id: [beside({ title: "What INBX-2026-0004 told us" })],
    instant: [beside({ preparedAt: NOON })],
    order: [{ ...beside(), materials: [...beside().materials].reverse() }],
    draft_words: [
      beside({ exclusions: [{ what: "A note", why: `It came on ${at}` }] }),
      beside({ account: [said(`It came on ${at}.`, { cites: [{ to: "material", material: LETTER }] })] }),
      withLetter({ source: { ...source(), knows: { words: `They told us on ${at}` } } }),
      other({ selfAttested: { ...RELIED_ON, reason: `It came on ${at}` } }),
      other({ leftVisible: [{ what: "home_address", reason: `Seen on ${at}` }] }),
      withLetter({ leftVisible: [{ what: "home_address", reason: `Seen on ${at}` }] }),
    ],
    record_words: [
      withLetter({ title: `Taken in ${at}` }),
      beside({ bar: { capture: "B", connection: "C", declaredAt: instant(), reason: `Set on ${at}` } }),
    ],
  };
  for (const [hour, docs] of Object.entries(ways))
    for (const doc of docs) assert.deepEqual([...new Set(toldBy(doc))], [hour]);
});
