// The publication checks judged from the document alone: each finds its own fault where it is, and a sound case has none.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Recipe, TableInput } from "@civicsmith/found-calc";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import {
  type CaseDocument,
  CHECKS_VERSION,
  type DisclosedContradiction,
  lensFingerprint,
  type NormJudged,
  type Sentence,
} from "@civicsmith/slice-case-document";
import type {
  AcceptedWork,
  AttestationByDay,
  CaseLeg,
  ChainFinding,
  CitedStandard,
  Credit,
  CustodyHopByDay,
  Material,
  MemberAttestation,
  RecipeCalculation,
} from "@civicsmith/slice-case-facts";
import { CHECKS, checkCaseDocument, type DocumentCheck, wordsToCheck } from "../contract.ts";
import {
  ANA,
  CALCULATION,
  CLAIM,
  calculation,
  caseOf,
  complied,
  contentLeg,
  cure,
  DREDGING,
  day,
  determination,
  digest,
  document,
  everyForm,
  extent,
  facts,
  faultsOf,
  finding,
  graded,
  harmAddressed,
  input,
  instant,
  judged,
  LEASE,
  LEASE_ID,
  level,
  MINUTES,
  MINUTES_ID,
  member,
  passage,
  processorTime,
  RELIED_ON,
  RENTS,
  resultsOf,
  SUPPLIED_SHEET,
  said,
  standard,
  statement,
  success,
  target,
  unnamed,
  workbook,
} from "./support.ts";

const legs = (...all: CaseLeg[]): Partial<CaseDocument> => ({ chain: [finding({ legs: all })] });
const [minutesLeg, leaseLeg] = finding().legs as [CaseLeg, CaseLeg];
const MEMO = digest("a memo");
const MEMO_ID = "INFO-2026-0009-memo";
const memoLeg = (over: Parameters<typeof contentLeg>[3] = {}) => contentLeg(MEMO, MEMO_ID, "Skip the vote.", over);
const base = caseOf().materials;
const withMemo = (over: Parameters<typeof document>[2] = {}): Material[] => [...base, document(MEMO, MEMO_ID, over)];
const dredging = (over: Partial<ChainFinding> = {}): ChainFinding =>
  finding({
    key: "dredging",
    inquiry: DREDGING,
    question: "What did it cost?",
    claim: "It cost nine million",
    ...over,
  });
const onDredging: CaseLeg = {
  target: target({ kind: "inquiry", inquiry: DREDGING }),
  role: "supports",
  ground: null,
  facts: facts({ own: { capture: [], connection: [{ kind: "edge", letter: "B" }] } }),
};
const onCalculation: CaseLeg = {
  target: target({ kind: "calculation", calculation: calculation().calculation }),
  role: "supports",
  ground: null,
  facts: facts(),
};
const onStandard = (over: Partial<CitedStandard> = {}): CaseLeg => ({
  target: target({ kind: "standard", norm: "STD-2026-0001-port-rules", portion: null }),
  role: "supports",
  ground: null,
  facts: facts(),
  standard: standard(over),
});
const attested = (credit: MemberAttestation["credit"]): MemberAttestation =>
  ({ by: "member", at: instant(), credit, signed: null }) as MemberAttestation;
/** A member's attestation of a withheld source's document, which states its day alone. */
const attestedByDay = (credit: MemberAttestation["credit"]) =>
  ({ by: "member", day: "2024-04-10", knowsSource: true, credit, signed: null }) as Extract<
    AttestationByDay,
    { by: "member" }
  >;
const withheld = { withheld: true, reason: "They fear for their job" } as const;
const unnamedSource = { ...withheld, knows: { words: "They wrote it" }, genuine: null, receipts: [] } as const;
const fromWithheld = {
  source: unnamedSource,
  author: withheld,
  origin: null,
  archivedCopy: null,
  custody: [{ who: withheld, did: "handed it over", day: null }],
};

/** Asserts that a case has a check's fault at these places and at no others. */
const has = (check: DocumentCheck, over: Partial<CaseDocument>, ...places: object[]): void =>
  assert.deepEqual(faultsOf(caseOf(over), check), places, check);
const clean = (check: DocumentCheck, over: Partial<CaseDocument>): void => has(check, over);

// canon:36t8tj — The checks before signing
test("a sound case has no fault, and the faults of an unsound one come in the order the checks are listed", () => {
  assert.deepEqual(checkCaseDocument(caseOf()), []);
  const doc = caseOf({
    title: "",
    ties: [],
    findings: [],
    machineDrafts: [{ part: { finding: "x" }, then: "adopted" }],
  });
  const found = [...new Set(checkCaseDocument(doc).map(({ check }) => check))];
  assert.deepEqual(found, [
    "no_relied_on_finding",
    "evidence_unreached",
    "self_attested_undisclosed",
    "machine_drafts_inconsistent",
    "metadata_missing",
    "tie_unattested",
  ]);
  assert.deepEqual(
    found,
    CHECKS.document.filter((check) => found.includes(check)),
  );
});

// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
test("the version names one set of checks, each once and in one of the two lists", () => {
  const all: string[] = [...CHECKS.document, ...CHECKS.record];
  assert.equal(new Set(all).size, all.length);
  // Written out: a check that comes, goes or is renamed is a new version, whose list stands here beside this one.
  assert.equal(CHECKS_VERSION, "civicsmith-checks/1");
  assert.deepEqual(all, LISTED.trim().split(/\s+/));
});
const LISTED = `
  no_relied_on_finding finding_below_bar finding_unsupported strength_differs chain_incomplete evidence_unreached grounds_malformed finding_text_differs
  hunch_uncleared anonymous_uncorroborated independence_overstated material_unlisted passage_misstated
  material_not_presentable original_carried original_fingerprint_told cover_unexplained private_list_told extract_differs standard_text_carried standard_passage_unrelied benchmark_called_violation
  office_finding_unsupported calculation_incomplete custody_incomplete withheld_source_unexplained self_attested_undisclosed
  capture_grade_differs acceptance_incomplete left_out_inconsistent determination_unsupported determination_overstated outcome_unsupported hour_told calculation_not_borne_out searched_inconsistent
  lens_inconsistent machine_drafts_inconsistent reference_unlisted person_fact_not_quoted metadata_missing previous_edition_missing
  statement_missing tie_unattested sentence_framed claim_not_shown words_not_shown sentence_unsupported sentence_fact_not_cited sentence_contradicted
  counsel_matter finding_moved contradiction_undisclosed material_not_in_use source_not_consented withheld_source_misstated
  self_attested_misstated withdrawal_waiting
  person_without_basis acceptance_lapsed statement_unconfirmed copy_outdated home_details_unchecked home_detail_told person_fact_unsaid unpublished_reference independence_misstated
  edition_misstated tie_undisclosed standard_misstated stake_misstated extract_misstated calculation_misstated actions_misstated determination_misstated left_out_misstated conclusion_contradicted outcome_misstated lens_misstated marking_unconfirmed
  searched_misstated machine_drafts_misstated framing_carried`;

// canon:jy8w2s — A case has at least one load-bearing finding
// canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
test("a case relies on a finding, and each it relies on meets the bar on every axis the bar sets", () => {
  has("no_relied_on_finding", { findings: [member(caseOf(), "lease", "supporting")] }, {});
  const bar = (capture: "A" | "B" | "C" | null, connection: "A" | "B" | "C" | "D") =>
    ({ capture, connection, declaredAt: instant(), reason: "r" }) as CaseDocument["bar"];
  has(
    "finding_below_bar",
    { bar: bar("A", "A") },
    { finding: "lease", axis: "capture" },
    { finding: "lease", axis: "connection" },
  );
  has("finding_below_bar", { bar: bar(null, "A") }, { finding: "lease", axis: "connection" });
  clean("finding_below_bar", { bar: bar("B", "B") });
  clean("finding_below_bar", { bar: null });
  clean("finding_below_bar", { bar: bar("A", "A"), findings: [member(caseOf(), "lease", "supporting")] });
  // An axis with nothing graded on it falls short.
  const none = facts({ own: { capture: [], connection: [] } });
  has(
    "finding_below_bar",
    { ...legs({ ...minutesLeg, facts: none } as CaseLeg), bar: bar("C", "D") },
    { finding: "lease", axis: "capture" },
    { finding: "lease", axis: "connection" },
  );
  // A strength overstated does not carry a finding past the bar.
  const stated = { ...member(caseOf(), "lease"), strength: graded("A", "A") };
  has(
    "finding_below_bar",
    { bar: bar("A", "A"), findings: [stated] },
    { finding: "lease", axis: "capture" },
    { finding: "lease", axis: "connection" },
  );
});

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
test("a strength that is not what the facts give differs on each axis it is misstated on, and so does a signed text's digest", () => {
  const lease = member(caseOf(), "lease");
  has(
    "strength_differs",
    { findings: [{ ...lease, strength: graded("A", "B") }] },
    { finding: "lease", axis: "capture" },
  );
  const testimony = { state: "undetermined", letter: null } as const;
  has(
    "strength_differs",
    { findings: [{ ...lease, strength: { ...graded("B", "B"), testimony } }] },
    { finding: "lease", axis: "testimony" },
  );
  has("finding_text_differs", { findings: [{ ...lease, sha256: digest("another") }] }, { finding: "lease" });
});

// canon:fp4kz9 — What the case file holds
test("a finding, a question or a calculation that is not in the document leaves the chain incomplete", () => {
  has("chain_incomplete", { findings: [{ ...member(caseOf(), "lease"), key: "other" }] }, { finding: "other" });
  has(
    "chain_incomplete",
    legs(minutesLeg, onDredging, onCalculation),
    { finding: "lease", leg: 1 },
    { finding: "lease", leg: 2 },
  );
  clean("chain_incomplete", {
    chain: [finding({ legs: [minutesLeg, onDredging, onCalculation] }), dredging()],
    calculations: [calculation()],
  });
  has("chain_incomplete", { chain: [finding(), finding({ key: "again" })] }, { finding: "again" });
});

// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:md8pv8 — Nothing crosses to the public outside a signed case
test("what no finding of the case comes to rest on is not in the document, whatever else names it", () => {
  const check = "evidence_unreached";
  const memo = { materials: withMemo() };
  has(check, { chain: [finding(), dredging()] }, { finding: "dredging" });
  has(check, memo, { material: MEMO });
  has(check, { calculations: [calculation()] }, { calculation: CALCULATION });
  // Reached at any depth, by any leg, whatever the role of the finding or of the leg.
  const beneath = {
    ...memo,
    chain: [finding({ legs: [minutesLeg, leaseLeg, onDredging] }), dredging({ legs: [memoLeg()] })],
  };
  clean(check, beneath);
  clean(check, { ...beneath, findings: [member(caseOf(beneath), "lease", "supporting")] });
  clean(check, { ...memo, ...legs(minutesLeg, leaseLeg, memoLeg({ role: "cuts_against" })) });
  // A finding that nothing reaches carries nothing in with it.
  has(
    check,
    { ...memo, chain: [finding(), dredging({ legs: [memoLeg()] })] },
    { finding: "dredging" },
    { material: MEMO },
  );
  // A leg that can name no capture names its document, and a calculation the documents it was read from.
  const undated = contentLeg(MEMO, MEMO_ID, "", { version: "undetermined", passages: [] });
  clean(check, { ...memo, ...legs(minutesLeg, leaseLeg, undated) });
  clean(check, {
    ...memo,
    ...legs(minutesLeg, leaseLeg, onCalculation),
    calculations: [calculation({ inputs: [input({ readFrom: [MEMO] })] })],
  });
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  const item = { when: null, what: "It was written", source: { material: MEMO } };
  has(check, { ...memo, timeline: { theyDid: [item], weDid: [] } }, { material: MEMO });
});

// canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
// canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
test("a set of reasons is declared once and holds a supporting leg, and no leg names one undeclared or cuts against in one", () => {
  const ground = (label: string) => ({ label, assertedBy: ANA, at: instant(), statement: null });
  const inGround = (leg: CaseLeg, label: string, role: CaseLeg["role"] = "supports"): CaseLeg => ({
    ...leg,
    ground: label,
    role,
  });
  const on = (grounds: string[], ...all: CaseLeg[]) => ({
    chain: [finding({ grounds: grounds.map(ground), legs: all })],
  });
  clean("grounds_malformed", on(["g"], inGround(minutesLeg, "g"), leaseLeg));
  has("grounds_malformed", on([], inGround(minutesLeg, "g")), { finding: "lease", leg: 0 });
  has("grounds_malformed", on(["g"], inGround(minutesLeg, "g"), inGround(leaseLeg, "g", "cuts_against")), {
    finding: "lease",
    leg: 1,
  });
  has("grounds_malformed", on(["g", "g"], inGround(minutesLeg, "g")), { finding: "lease" });
  has("grounds_malformed", on(["g", "h"], inGround(minutesLeg, "g")), { finding: "lease" });
});

// canon:h3n85m — A case cannot be published while a hunch it leans on is uncleared
test("a hunch anywhere in the chain is uncleared, whatever finding holds it", () => {
  const hunch = { ...minutesLeg, facts: facts({ hunch: true }) } as CaseLeg;
  has(
    "hunch_uncleared",
    { chain: [finding({ legs: [leaseLeg, onDredging] }), dredging({ legs: [hunch] })] },
    { finding: "dredging", leg: 0 },
  );
});

// canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
// canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
test("an anonymous attestation, or a withheld source nobody named vouches for, needs independent evidence beside it at any depth", () => {
  const alone = (attestations: Material["attestations"], over: object, legFacts = facts()) => ({
    materials: withMemo({ attestations, ...over } as never),
    ...legs(minutesLeg, memoLeg({ facts: legFacts })),
  });
  const check = "anonymous_uncorroborated";
  for (const credit of [{ level: "team" }, { level: "project" }] as const) {
    has(check, alone([attestedByDay(credit)], fromWithheld), { finding: "lease", leg: 1 });
    clean(check, alone([attestedByDay(credit)], fromWithheld, facts({ independentOf: [0] })));
  }
  clean(check, alone([attestedByDay(ANA)], fromWithheld));
  clean(check, alone([attestedByDay({ level: "cover", name: "Heron" })], fromWithheld));
  // Of two who vouch for it, the one who is named is enough.
  clean(check, alone([attestedByDay({ level: "team" }), attestedByDay(ANA)], fromWithheld));

  // Whatever its letter, but where it is shown to be genuine: what shows that is itself the independent evidence.
  const lowest = { own: { capture: [], connection: [{ kind: "edge", letter: "D" }] } } as const;
  const genuine = { by: "public_copy", who: "https://example.org/memo", how: "It is the same file" } as const;
  const shown = { ...fromWithheld, source: { ...unnamedSource, genuine } };
  const [knows, opened] = [attestedByDay(ANA), { ...attestedByDay(ANA), knowsSource: false }];
  for (const legFacts of [facts(lowest), facts()]) {
    for (const nobody of [[], [opened]] as never[][]) {
      has(check, alone(nobody, fromWithheld, legFacts), { finding: "lease", leg: 1 });
      clean(check, alone(nobody, fromWithheld, { ...legFacts, independentOf: [0] }));
      clean(check, alone(nobody, shown, legFacts));
    }
    clean(check, alone([knows], fromWithheld, legFacts));
    for (const credit of [{ level: "team" }, { level: "project" }] as const)
      clean(check, alone([attestedByDay(credit)], shown, legFacts));
  }
  // The finding then has the document's own letter, where one nobody vouches for has none.
  const capture = (from: object) => caseOf(alone([], from)).findings[0]?.strength.capture;
  assert.deepEqual(capture(shown), { state: "graded", letter: "B", sourceWithheld: true });
  assert.deepEqual(capture(fromWithheld), { state: "graded", letter: "B", sourceWithheld: false });
  // An account of somebody not named has nothing that shows it genuine.
  const account: Material = {
    ...(everyForm().materials.find(({ is }) => is === "observation") as Extract<Material, { is: "observation" }>),
    source: { withheld: true, reason: "They fear for their job", knows: { words: "They were there" } },
    custody: [],
    earlierTimestamp: "none",
    attestations: [attestedByDay({ level: "team" })],
  } as Material;
  const onAccount = contentLeg(account.sha256, account.document, "The gate was locked.");
  has(check, { materials: [...base, account], ...legs(minutesLeg, onAccount) }, { finding: "lease", leg: 1 });
  clean(check, alone([], {}, facts(lowest)));
  // With no letter at all it is still what the finding rests on.
  has(check, alone([attested({ level: "team" })], {}, facts({ own: { capture: [], connection: [] } })), {
    finding: "lease",
    leg: 1,
  });

  const beneath = {
    materials: withMemo({ attestations: [attested({ level: "team" })] }),
    chain: [finding({ legs: [minutesLeg, onDredging] }), dredging({ legs: [memoLeg()] })],
  };
  has(check, beneath, { finding: "dredging", leg: 0 });
  // Under a supporting finding alone it may stand.
  clean(check, { ...beneath, findings: [member(caseOf(beneath), "dredging", "supporting")] });
  // What a leg that cuts against rests on is not what the finding rests on.
  clean(check, { ...beneath, chain: [finding({ legs: [minutesLeg, memoLeg({ role: "cuts_against" })] })] });
});

// canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
test("legs that share a document, a capture, an address, a calculation or one person's word are not independent evidence", () => {
  const check = "independence_overstated";
  const beside = (materials: Material[], first: CaseLeg, second: CaseLeg, people: CaseDocument["people"] = []) => ({
    materials,
    people,
    calculations: [calculation()],
    ...legs(first, { ...second, facts: { ...second.facts, independentOf: [0] } } as CaseLeg),
  });
  const fault = { finding: "lease", leg: 1 };
  clean(check, beside(withMemo(), minutesLeg, memoLeg()));
  has(check, beside(withMemo(), minutesLeg, minutesLeg), fault);
  has(check, beside(withMemo({ origin: `https://example.org/${MINUTES_ID}` }), minutesLeg, memoLeg()), fault);
  has(check, beside([...base, document(MEMO, MINUTES_ID)], minutesLeg, contentLeg(MEMO, MINUTES_ID, "x")), fault);
  has(check, beside(withMemo(), onCalculation, onCalculation), fault);
  // Two of one office's documents may be two pieces of evidence, and two of one person's are not.
  const both = [
    document(MINUTES, MINUTES_ID, { author: { named: "Bo Chen" } }),
    document(MEMO, MEMO_ID, { author: { named: "bo  chen" } }),
  ];
  clean(check, beside(both, minutesLeg, memoLeg()));
  has(check, beside(both, minutesLeg, memoLeg(), [{ name: "Bo Chen", basis: "consent", cites: [] }]), fault);
  const one = [attested(ANA)];
  has(
    check,
    beside(
      [document(MINUTES, MINUTES_ID, { attestations: one }), document(MEMO, MEMO_ID, { attestations: one })],
      minutesLeg,
      memoLeg(),
    ),
    fault,
  );
  // A place that is the leg's own, or no leg's.
  for (const place of [1, 7])
    has(check, legs(minutesLeg, { ...leaseLeg, facts: facts({ independentOf: [place] }) } as CaseLeg), fault);
});

// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
test("a leg's document, and one that holds its standard, occurrence or connection, is listed and is the one it names", () => {
  has("material_unlisted", { materials: base.slice(0, 1) }, { finding: "lease", leg: 1, material: LEASE });
  has(
    "material_unlisted",
    { materials: [document(MINUTES, "INFO-2026-0099-another"), ...base.slice(1)] },
    { finding: "lease", leg: 0, material: MINUTES },
  );
  const standard = everyForm().chain[0]?.legs[9] as Extract<CaseLeg, { standard: unknown }>;
  has("material_unlisted", legs(minutesLeg, { ...standard, standard: { ...standard.standard, heldIn: [MEMO] } }), {
    finding: "lease",
    leg: 1,
    material: MEMO,
  });
  // One that names no document rests on nothing the case holds.
  const [, , , , , , , , , onStandard, onOccurrence, onConnection] = everyForm().chain[0]?.legs ?? [];
  assert.ok(onStandard && "standard" in onStandard && onOccurrence && "occurrence" in onOccurrence);
  assert.ok(onConnection && "connection" in onConnection);
  for (const leg of [
    { ...onStandard, standard: { ...onStandard.standard, heldIn: [] } },
    { ...onOccurrence, occurrence: { ...onOccurrence.occurrence, heldIn: [] } },
    { ...onConnection, connection: { ...onConnection.connection, heldIn: [] } },
  ])
    has("material_unlisted", legs(minutesLeg, leg), { finding: "lease", leg: 1 });
  const undated = contentLeg(MEMO, MEMO_ID, "", { version: "undetermined", passages: [] });
  has("material_unlisted", legs(minutesLeg, undated), { finding: "lease", leg: 1 });
  clean("material_unlisted", { ...legs(minutesLeg, undated), materials: withMemo() });
});

// canon:gmvnb7 — Each citation states the document version it was made against, or "undetermined"
test("a leg on a document quotes the passage it is on, of the version it cites, at that passage's own address", () => {
  const check = "passage_misstated";
  const fault = { finding: "lease", leg: 1 };
  const at = passage(LEASE, "Signed.");
  const on = (over: Parameters<typeof contentLeg>[3]) => legs(minutesLeg, contentLeg(LEASE, LEASE_ID, "Signed.", over));
  clean(check, on({}));
  clean(check, on({ version: "undetermined" }));
  has(check, on({ passages: [] }), fault);
  has(check, on({ passages: [passage(LEASE, " ")] }), fault);
  has(check, on({ passages: [{ ...at, address: digest("elsewhere") as never }] }), fault);
  has(check, on({ version: { capture: MINUTES } }), fault);
  has(
    check,
    {
      chain: [
        finding({ legs: [minutesLeg, { ...leaseLeg, target: (minutesLeg as typeof leaseLeg).target } as CaseLeg] }),
      ],
    },
    fault,
  );
  // Under a supporting finding a leg may quote none.
  const supporting = on({ passages: [] });
  clean(check, { ...supporting, findings: [member(caseOf(supporting), "lease", "supporting")] });
});

// canon:mcngya — Publication is refused while a relied-on finding rests on material that is not presentable
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
test("what a relied-on finding rests on is presentable at any depth, and what only a supporting one does need not be", () => {
  const materials = withMemo({ travels: { as: "fingerprint" } });
  const chain = [finding({ legs: [minutesLeg, onDredging] }), dredging({ legs: [memoLeg()] })];
  has("material_not_presentable", { materials, chain }, { finding: "dredging", leg: 0, material: MEMO });
  clean("material_not_presentable", { materials, chain: [finding(), dredging({ legs: [memoLeg()] })] });
});

// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a document this team fetched and a member's account travel as themselves, and what is quoted with its text", () => {
  const check = "material_not_presentable";
  const copy = digest("copy");
  const [minutes, lease] = base as [Material, Material];
  const account = everyForm().materials[5] as Material;
  for (const travels of [
    { as: "cleaned_copy", copy, nothingToClean: false },
    { as: "photo_copy", copy, pixels: digest("p"), covered: false },
  ] as const) {
    has(check, { materials: [{ ...minutes, travels }, lease] }, { material: MINUTES });
    has(check, { materials: [...base, { ...account, travels }] }, { material: account.sha256 });
  }
  const bare = { materials: [minutes, { ...lease, text: null }] };
  has(check, bare, { finding: "lease", leg: 1, material: LEASE });
  has(
    check,
    { ...bare, findings: [member(caseOf(bare), "lease", "supporting")] },
    { finding: "lease", leg: 1, material: LEASE },
  );
  // Nothing is quoted of a picture cited as itself, and a cleaned copy says that its text is not carried.
  const image = passage(LEASE, "", { extent: extent({ kind: "image", ref: "the seal", part: "seal.png" }) });
  clean(check, { ...bare, ...legs(minutesLeg, contentLeg(LEASE, LEASE_ID, "", { passages: [image] })) });
  clean(check, {
    materials: [
      minutes,
      {
        ...lease,
        is: "member_document",
        text: null,
        travels: { as: "cleaned_copy", copy, nothingToClean: false },
      } as Material,
    ],
  });
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a photo travels as its covered copy and a member's document as its cleaned one, never as they came", () => {
  const copy = { copy: digest("copy") };
  const photo = { as: "photo_copy", ...copy, pixels: digest("p"), covered: false } as const;
  const cleaned = { as: "cleaned_copy", ...copy, nothingToClean: false } as const;
  const whole = { as: "whole", container: null } as const;
  for (const [is, travels, sound] of [
    ["photo", photo, true],
    ["photo", { as: "fingerprint" }, true],
    ["photo", whole, false],
    ["photo", cleaned, false],
    ["member_document", cleaned, true],
    // The copy is the file itself where it held nothing to clean, and where that is said.
    ["member_document", { ...cleaned, copy: MEMO, nothingToClean: true }, true],
    ["member_document", { ...cleaned, copy: MEMO }, false],
    ["member_document", { ...cleaned, nothingToClean: true }, false],
    ["member_document", whole, false],
    ["document", whole, true],
  ] as const)
    has("original_carried", { materials: withMemo({ is, travels }) }, ...(sound ? [] : [{ material: MEMO }]));
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
test("a calculation's input is carried unless it would publish what the case does not, and then named by what it was read from", () => {
  const copy = digest("copy");
  const on = (
    travels: Material["travels"],
    over: Parameters<typeof input>[0],
    is: "photo" | "member_document" = "member_document",
    text: Material["text"] = null,
  ) => ({
    materials: withMemo({ is, text, travels }),
    calculations: [calculation({ inputs: [input({ readFrom: [MEMO], ...over })] })],
  });
  const whole = { as: "whole", container: null } as const;
  const print = { as: "fingerprint" } as const;
  const cleaned = { as: "cleaned_copy", copy, nothingToClean: false } as const;
  const photo = (covered: boolean) => ({ as: "photo_copy", copy, pixels: digest("pixels"), covered }) as const;
  const passages = { as: "passages_only", citedAs: "Code 1", access: "paywalled", howToRead: "Buy it" } as const;
  for (const travels of [print, cleaned, passages]) {
    const named = on(travels, { carried: { notCarried: MEMO } });
    clean("original_carried", named);
    clean("reference_unlisted", named);
    // Under any name it is the original, or its text, whose digest alone would tell a short one.
    has("original_carried", on(travels, { sha256: MEMO }), { material: MEMO });
    const text = digest("memo text");
    for (const over of [{ sha256: text }, { carried: { notCarried: MEMO } }] as const)
      has("original_carried", on(travels, over, "member_document", text), { material: MEMO });
  }
  // The rows of a table tell what the thing they were read from holds; a figure is one passage of it, as a leg quotes.
  for (const [travels, is, sound] of [
    [print, "member_document", false],
    [passages, "member_document", false],
    [photo(true), "photo", false],
    [photo(false), "photo", true],
    [cleaned, "member_document", true],
  ] as const) {
    has("original_carried", on(travels, {}, is), ...(sound ? [] : [{ material: MEMO }]));
    clean("original_carried", on(travels, { is: "figure" }, is));
  }
  // Not carried, its rows are told all the same by a result that is a table made of them, and by a workbook they are in.
  const sorted = {
    recipe: {
      method: "bio-calc/1",
      inputs: [{ name: "rents", kind: "table" }],
      steps: [{ as: "s", op: "sort", from: "rents", by: "amount", order: "desc" }],
      output: "s",
    },
  } as const;
  for (const [travels, is, sound] of [
    [print, "member_document", false],
    [passages, "member_document", false],
    [photo(true), "photo", false],
    [photo(false), "photo", true],
    [cleaned, "member_document", true],
  ] as const) {
    const kept = { readFrom: [MEMO], carried: { notCarried: MEMO } };
    const { materials } = on(travels, {}, is);
    const table = calculation({
      ...sorted,
      inputs: [input(kept)],
      results: resultsOf(sorted.recipe, { rents: RENTS }),
    });
    const sheet = workbook({ inputs: [input(kept), input({ name: "rate", is: "figure" })] });
    for (const one of [table, sheet])
      has(
        "original_carried",
        { materials, calculations: [one] },
        ...(sound ? [] : [{ material: MEMO, calculation: one.calculation }]),
      );
    // One amount taken from the table is no row of it, and a figure put in a workbook no table.
    clean("original_carried", { materials, calculations: [calculation({ inputs: [input(kept)] })] });
    const figure = input({ ...kept, name: "rate", is: "figure" });
    clean("original_carried", { materials, calculations: [workbook({ inputs: [input(), figure] })] });
  }
  // One the case does not list, one carried whole, and one the input was not read from give no reason.
  const gone = digest("gone");
  for (const [travels, readFrom, notCarried] of [
    [print, gone, gone],
    [whole, MEMO, MEMO],
    [print, LEASE, MEMO],
  ] as const)
    has("reference_unlisted", on(travels, { readFrom: [readFrom], carried: { notCarried } }), { material: notCarried });
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a workbook's copy is another file than the one supplied, which no input is either", () => {
  const { calculation: id } = workbook();
  const has1 = (book: Parameters<typeof workbook>[1], inputs = workbook().inputs) =>
    has("original_carried", { calculations: [workbook({ inputs }, book)] }, { calculation: id });
  clean("original_carried", { calculations: [workbook()] });
  has1({ copy: SUPPLIED_SHEET });
  // Unless it held nothing to clean, and that is said.
  clean("original_carried", { calculations: [workbook({}, { copy: SUPPLIED_SHEET, nothingToClean: true })] });
  has1({ nothingToClean: true });
  has1({}, [input({ sha256: SUPPLIED_SHEET })]);
  // Listed besides as a document that travels whole, it would be carried as that.
  const listed = (travels: Material["travels"]) => ({
    calculations: [workbook()],
    materials: [...base, document(SUPPLIED_SHEET, MEMO_ID, { travels })],
  });
  has("original_carried", listed({ as: "whole", container: null }), { material: SUPPLIED_SHEET });
  clean("original_carried", listed({ as: "fingerprint" }));
});

// canon:fp4kz9 — What the case file holds
// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
test("a calculation states all it needs to be made again: its recipe's inputs, their key, and what a workbook's cells are tied to", () => {
  const check = "calculation_incomplete";
  const recipe = calculation();
  clean(check, { calculations: [recipe, workbook()] });
  const year = { year: 2024, closed: [] };
  const read = { space: "parcel", version: "v1", sha256: digest("readings") };
  const week = { office: null, weekend: ["sat", "sun"] } as const;
  const { results } = recipe;
  const kept = [input({ readFrom: [LEASE], carried: { notCarried: LEASE } })];
  const unread = { ...read, sha256: null };
  clean(check, { calculations: [calculation({ settings: { calendar: null, identifiers: [read] } })] });
  clean(check, { calculations: [calculation({ inputs: kept, settings: { calendar: null, identifiers: [unread] } })] });
  const wrong: Partial<RecipeCalculation>[] = [
    { inputs: [] },
    { inputs: [input({ name: "rent" })] },
    { inputs: [input({ is: "figure" })] },
    { inputs: [input(), input()] },
    { inputs: [input(), input({ name: "more" })] },
    { resultKey: digest("another key") },
    { settings: { calendar: { ...week, years: [year, year] }, identifiers: [] } },
    { settings: { calendar: null, identifiers: [read, read] } },
    { settings: { calendar: null, identifiers: [unread] } },
    { inputs: kept, settings: { calendar: null, identifiers: [read] } },
    { results: { ...results, steps: results.steps.slice(1) } },
    { results: { ...results, steps: [...results.steps].reverse() } },
  ];
  for (const over of wrong) has(check, { calculations: [calculation(over)] }, { calculation: CALCULATION });
  const cells = { sheet: "Paid", range: "B2", agreed: true };
  const [rents, rate] = workbook().workbook.bindings;
  assert.ok(rents && rate);
  for (const bindings of [
    [rents, rate, { ...cells, input: "other", inputRange: "C2" }],
    [rents, rate, { ...cells, input: "rents", inputRange: null }],
    [rents, rate, { ...cells, input: "rate", inputRange: "A1" }],
    // An input no cell is tied to.
    [rents],
  ])
    has(check, { calculations: [workbook({}, { bindings })] }, { calculation: workbook().calculation });
  // One with no cell tied to anything says so, and every one says where its results are read.
  const untied = (recomputed: "agrees" | "unbound") => ({
    calculations: [workbook({ inputs: [], recomputed }, { bindings: [] })],
  });
  clean(check, untied("unbound"));
  has(check, untied("agrees"), { calculation: workbook().calculation });
  has(check, { calculations: [workbook({}, { results: [] })] }, { calculation: workbook().calculation });
  // A figure stated is the one its digest is of.
  const other = input({ name: "rate", is: "figure", figure: { value: "94", sign: "+", precision: "exact" } });
  has(check, { calculations: [workbook({ inputs: [input(), other] })] }, { calculation: workbook().calculation });
});

// canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
test("a calculation by either engine says in words what it works out and what it counts, and leaves no part of its terms blank", () => {
  const check = "calculation_incomplete";
  const { terms } = calculation();
  const full = { ...terms, population: "Every berth", definition: "Rent waived in writing" };
  clean(check, { calculations: [calculation({ terms: full }), workbook({ terms: full })] });
  for (const over of [
    { question: " " },
    { terms: { ...full, counts: "" } },
    { terms: { ...full, population: "\u200b" } },
    { terms: { ...full, definition: " " } },
  ]) {
    has(check, { calculations: [calculation(over)] }, { calculation: CALCULATION });
    has(check, { calculations: [workbook(over)] }, { calculation: workbook().calculation });
  }
});

// canon:zwwx4j — A method note states purpose, sources, steps and limitations, each required, and every note is kept
// canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
test("a method note has no part left blank, and the want of a note, a kind or a second check is no fault", () => {
  const check = "calculation_incomplete";
  const note = { purpose: "To total it", sources: "The ledger", steps: "Summed", limitations: "None known" };
  clean(check, {
    calculations: [
      calculation({ kind: null, methodNote: null }),
      workbook({ methodNote: note }, { checks: [{ outcome: "disagrees", at: instant() }] }),
    ],
  });
  clean(check, { calculations: [calculation({ methodNote: "Summed" }), workbook()] });
  has(check, { calculations: [calculation({ methodNote: " " })] }, { calculation: CALCULATION });
  for (const part of ["purpose", "sources", "steps", "limitations"] as const) {
    const blank = workbook({ methodNote: { ...note, [part]: "\u200b" } });
    has(check, { calculations: [blank] }, { calculation: blank.calculation });
  }
});

// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
test("a result by business days states its calendar and one joined through a space its readings, unless it came to nothing for want of them", () => {
  const check = "calculation_incomplete";
  const table = (...names: string[]): TableInput => ({
    fields: names.map((name) => ({ name, type: "date" })),
    rows: [Object.fromEntries(names.map((name, place) => [name, `2024-07-0${place + 2}`]))],
  });
  const spans: Recipe = {
    method: "bio-calc/1",
    inputs: [{ name: "rents", kind: "table" }],
    steps: [{ as: "took", op: "span", from: "rents", start: "a", end: "b", unit: "business days" }],
    output: "took",
  };
  const joins: Recipe = {
    method: "bio-calc/1",
    inputs: ["rents", "taxes"].map((name) => ({ name, kind: "table" })),
    steps: [
      { as: "both", op: "join", left: "rents", right: "taxes", on: { left: "a", right: "a" }, space: "parcel" },
      { as: "n", op: "count", from: "both" },
    ],
    output: "n",
  };
  const calendar = { office: null, weekend: ["sat"], years: [{ year: 2024, closed: [] }] } as const;
  const jurisdiction = {
    view: { weekend: { days: calendar.weekend }, holidays: [{ year: 2024, days: [] }] },
    conflicts: [],
  } as unknown as Jurisdiction;
  const readings = [{ space: "parcel", version: "v1", sha256: digest("readings") }];
  const none = { calendar: null, identifiers: [] };
  const on = (recipe: Recipe, settings: RecipeCalculation["settings"], options: object) => ({
    calculations: [
      calculation({
        recipe,
        settings,
        inputs: recipe.inputs.map(({ name }) => input({ name })),
        results: resultsOf(recipe, { rents: table("a", "b"), taxes: table("a") }, options),
      }),
    ],
  });
  const resolver = { resolveId: (_: string, value: string) => value };
  clean(check, on(spans, { ...none, calendar }, { jurisdiction }));
  clean(check, on(joins, { ...none, identifiers: readings }, resolver));
  has(check, on(spans, none, { jurisdiction }), { calculation: CALCULATION });
  has(check, on(joins, none, resolver), { calculation: CALCULATION });
  const elsewhere = readings.map((one) => ({ ...one, space: "permit" }));
  has(check, on(joins, { ...none, identifiers: elsewhere }, resolver), { calculation: CALCULATION });
  clean(check, on(spans, none, {}));
  clean(check, on(joins, none, {}));
});

// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
test("a standard whose text is not known to be free travels as the passages relied on, and one whose text is free travels whole", () => {
  const whole = { as: "whole", container: null } as const;
  const passages = { as: "passages_only", citedAs: "Code 1", access: "paywalled", howToRead: "Buy it" } as const;
  const on = (access: CitedStandard["access"], travels: Material["travels"], over: Partial<CitedStandard> = {}) => ({
    ...legs(minutesLeg, leaseLeg, onStandard({ access, heldIn: [MEMO], ...over })),
    materials: withMemo({ travels, text: digest("memo text") }),
  });
  for (const access of ["reading_room", "paywalled", "undetermined"] as const) {
    has("standard_text_carried", on(access, whole), { material: MEMO });
    clean("standard_text_carried", on(access, { ...passages, access }));
    clean("material_not_presentable", on(access, { ...passages, access }));
    // As its fingerprint nothing of it is published, which is not enough for a finding relied on.
    clean("standard_text_carried", on(access, { as: "fingerprint" }));
    has("material_not_presentable", on(access, { as: "fingerprint" }), { finding: "lease", leg: 2, material: MEMO });
  }
  clean("standard_text_carried", on("free", whole));
  // Where the one named is free, another text there that no leg names isn't.
  clean("material_not_presentable", on("free", passages));
  // How its text may be had is said one way by the document and by the leg on the standard it holds.
  // canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
  has("material_not_presentable", on("paywalled", { ...passages, access: "reading_room" }), { material: MEMO });
  // It may be another's there, that a duty rests on; and then too it isn't carried whole.
  const { chain } = everyForm();
  const onOccurrence = chain[0]?.legs.find((leg) => "occurrence" in leg);
  assert.ok(onOccurrence && "occurrence" in onOccurrence);
  const onDuty = { ...onOccurrence, occurrence: { ...onOccurrence.occurrence, heldIn: [MEMO] } };
  const free = onStandard({ access: "free", heldIn: [MEMO] });
  clean("material_not_presentable", { ...legs(minutesLeg, free, onDuty), materials: withMemo({ travels: passages }) });
  const sold = onStandard({ access: "paywalled", heldIn: [MEMO] });
  has("standard_text_carried", { ...legs(minutesLeg, sold, onDuty), materials: withMemo() }, { material: MEMO });
  // With none of its words quoted, a reader has nothing of what the finding relies on.
  has("material_not_presentable", on("paywalled", passages, { text: " " }), {
    finding: "lease",
    leg: 2,
    material: MEMO,
  });
  // How it is cited and how to read it are said in words.
  for (const blank of [{ citedAs: " " }, { howToRead: "" }])
    has("custody_incomplete", on("paywalled", { ...passages, ...blank }), { material: MEMO });
  // A member's account is no standard.
  const [first, second] = base as [Material, Material];
  const own = {
    ...document(MEMO, "OBS-2026-0001-gate", { travels: passages, attestations: [attested(ANA)] }),
    is: "observation",
    ...{ author: null, source: null, origin: null },
  } as unknown as Material;
  has("material_not_presentable", { materials: [first, second, own] }, { material: MEMO });
});

// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
test("no words of a standard that is not free are quoted but those a finding of the case relies on", () => {
  const check = "standard_passage_unrelied";
  const travels = { as: "passages_only", citedAs: "Code 1", access: "paywalled", howToRead: "Buy it" } as const;
  const materials = withMemo({ travels });
  const relied = onStandard({ access: "paywalled", heldIn: [MEMO], text: "Leases go to a vote, always." });
  const on = (says: string, leg: CaseLeg = relied) => ({
    ...legs(minutesLeg, leg),
    materials,
    contradictions: [
      {
        findings: ["lease"],
        standing: "in_tension" as const,
        acknowledged: { by: ANA, at: instant() },
        sides: [{ at: { to: "material", material: MEMO }, says }, { notCarried: true }] as const,
        publisherSays: null,
      },
    ],
  });
  clean(check, on("Leases go to a vote"));
  has(check, on("Leases last ten years."), { material: MEMO });
  clean(check, { ...on("Skip the vote."), ...legs(minutesLeg, memoLeg()) });
  // A document that is no such standard is quoted freely.
  clean(check, { ...on("Leases last ten years.", minutesLeg), materials: withMemo() });
  // A finding nothing of the case rests on relies on nothing for it.
  for (const leg of [relied, memoLeg()])
    has(check, { chain: [finding(), dredging({ legs: [leg] })], materials }, { finding: "dredging", leg: 0 });
});

// canon:v1158f — No result says nonconforming, violated, breach or not met against a norm that does not bind the body measured
// canon:sdy0jj — A departure is called nonconforming or violated only against a norm that binds the body; against a benchmark it is a comparison
test("nothing that rests on a standard that does not bind is called a violation, and what rests on one that does may be", () => {
  const check = "benchmark_called_violation";
  const answers = (answer: CitedStandard["binding"]["answer"]) =>
    onStandard({ binding: { answer, body: "The Port", because: "so found" } });
  const on = (claim: string, ...all: CaseLeg[]) => ({ chain: [finding({ claim, legs: [minutesLeg, ...all] })] });
  for (const answer of ["benchmark", "undetermined"] as const) {
    for (const claim of [
      "The Port violated the peer average",
      "A VIOLATION of the average",
      "The lease is nonconforming",
      "The lease is non-conforming",
      "It was in breach of the average",
      "The average was not met",
      "The average wasn’t met",
      "The Port “violated” the average",
      "The lease did not meet the average",
      "The lease didn't quite meet the average",
      "The lease does not fully meet the average",
      "The lease cannot meet the average",
      "The lease failed to meet the average",
      "A failure to fully meet the average",
      "The average has never been met",
      "The average was not yet fully met",
      "The average went unmet",
      "The lease did not conform to the average",
      "The lease was not conforming",
      "The lease is not in conformity with the average",
      "The lease failed to conform",
      "The lease is non-conformant",
    ])
      has(check, on(claim, answers(answer)), { finding: "lease" });
    for (const claim of [
      "The Port met the average",
      "The Port did not say when it met the board",
      "The Port conformed to the average",
      "The Port failed to answer",
    ])
      clean(check, on(claim, answers(answer)));
    clean(check, on("The Port was slower than the average when the board met", answers(answer)));
  }
  const claim = "The Port violated the rule";
  clean(check, on(claim, answers("binds")));
  clean(check, on(claim, answers("benchmark"), answers("binds")));
  clean(check, on(claim));
  const every = everyForm().chain[0]?.legs ?? [];
  // An obligation binds; and what stands beneath another edition is not told here.
  for (const place of [7, 8, 10]) clean(check, on(claim, answers("benchmark"), every[place] as CaseLeg));
  // No claim rests on what cuts against it.
  clean(check, on(claim, { ...answers("benchmark"), role: "cuts_against" }));
  has(check, on(claim, answers("benchmark"), { ...answers("binds"), role: "cuts_against" }), { finding: "lease" });

  // To any depth, round a circle too, and in each part of a finding against an office.
  const round: CaseLeg = { ...onDredging, target: target({ kind: "inquiry", inquiry: finding().inquiry }) };
  const beneath = {
    chain: [finding({ claim, legs: [onDredging] }), dredging({ legs: [answers("benchmark"), round] })],
  };
  has(check, beneath, { finding: "lease" });
  const office = {
    office: "The clerk",
    criteria: { says: "A vote", legs: [0] },
    condition: { says: "None", legs: [0] },
    cause: "not_established",
    effect: { says: "The average was violated", legs: [0] },
    recommendation: null,
  } as const;
  has(check, { chain: [finding({ againstOffice: office, legs: [answers("benchmark")] })] }, { finding: "lease" });
  // What a side quotes of the legs it is taken from is another's; the rest of it is the case's.
  const notice = "The board was in breach.\n\nThe average was not met.";
  assert.ok("passages" in minutesLeg);
  const passage = minutesLeg.passages[0];
  const benchmark = onStandard({
    citedAs: "Code of Violations",
    text: "A breach is a late vote.",
    binding: { answer: "benchmark", body: "The Port", because: "so found" },
  });
  assert.ok(passage);
  const sided = (criteria: string, condition: string, at = 0) => ({
    chain: [
      finding({
        legs: [{ ...minutesLeg, passages: [{ ...passage, quoted: notice }] }, benchmark],
        againstOffice: {
          ...office,
          criteria: { says: criteria, legs: [1] },
          condition: { says: condition, legs: [at] },
          effect: null,
        },
      }),
    ],
  });
  const asked = "Code of Violations: A breach is a late vote.";
  clean(check, sided(asked, notice));
  clean(check, sided(asked, 'The document "Notice of Violation", as a whole.'));
  has(check, sided(asked, `${notice}\n\nThe clerk violated it.`), { finding: "lease" });
  has(check, sided(asked, `It is so: ${notice}`), { finding: "lease" });
  has(check, sided(asked, notice, 1), { finding: "lease" });

  // The title rests on what the case relies on, and a sentence on what it cites.
  const loose = legs(minutesLeg, answers("benchmark"));
  has(check, { ...loose, title: "How the Port violated the average" }, {});
  clean(check, { ...legs(minutesLeg, answers("binds")), title: "How the Port violated the average" });
  const text = "The Port violated it.";
  for (const cite of [
    { to: "finding", finding: "lease" },
    { to: "leg", finding: "lease", leg: 1 },
  ] as const)
    has(
      check,
      { ...loose, account: [said("It is so."), said(text, { cites: [cite] })] },
      { part: "account", sentence: 1 },
    );
  clean(check, { ...loose, account: [said(text, { cites: [{ to: "leg", finding: "lease", leg: 0 }] })] });
  // A document is every standard held in it, and a calculation those held in what it was read from.
  const read = { ...loose, calculations: [calculation({ inputs: [input({ readFrom: [MINUTES] })] })] };
  const citing = (part: Partial<CaseDocument>, ...cites: Sentence["cites"]) => ({
    ...part,
    account: [said(text, { cites })],
  });
  const fault = { part: "account", sentence: 0 };
  const calculated = { to: "calculation", calculation: CALCULATION } as const;
  has(check, citing(loose, { to: "material", material: MINUTES }), fault);
  has(check, citing(read, calculated), fault);
  has(check, { ...read, ...on(claim, onCalculation, answers("benchmark")) }, { finding: "lease" });
  clean(check, citing(loose, { to: "material", material: LEASE }));
  clean(check, citing({ ...read, calculations: [calculation()] }, calculated));
  const bound = legs(minutesLeg, answers("benchmark"), answers("binds"));
  clean(check, citing(bound, { to: "material", material: MINUTES }));
  clean(check, citing({ ...read, ...bound }, calculated));
  // One that cites nothing it could rest on speaks of what the case relies on, whatever it is given as.
  for (const as of ["opinion", "question", "own_reason"] as const) {
    const { statements } = caseOf();
    const scope = { statements: { ...statements, scope: [said(text, { cites: [], as })] } };
    has(check, { ...loose, ...scope }, { part: "scope", sentence: 0 });
    clean(check, { ...legs(minutesLeg, answers("binds")), ...scope });
  }
  has(check, citing(loose, { to: "level", level: "internet" }), fault);
  // What stands beneath an earlier edition is not told here.
  clean(check, citing(loose, { to: "previous_edition" }));
  // Words a sentence quotes are another's.
  clean(check, { ...loose, account: [said("The minutes say “violated”.")] });
});

test("a long line of findings that each claim a violation is judged in time that grows with the line", () => {
  const question = (place: number) => `INQ-2026-${String(place + 1).padStart(5, "0")}-link` as never;
  const count = 16_000;
  const chain = Array.from({ length: count }, (_, place) =>
    finding({
      key: `f${place}`,
      inquiry: question(place),
      claim: "The Port violated the average",
      legs: [
        place === count - 1
          ? onStandard({ binding: { answer: "benchmark", body: "The Port", because: "so found" } })
          : { ...onDredging, target: target({ kind: "inquiry", inquiry: question(place + 1) }) },
      ],
    }),
  );
  const doc = caseOf({ chain, findings: [] });
  const spent = processorTime();
  assert.equal(faultsOf(doc, "benchmark_called_violation").length, count);
  // Walked again from each finding, the line takes half a minute.
  assert.ok(spent() < 15_000);
});

// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:wbsmnh — A finding against an office names what the office is measured against
test("each part of a finding against an office is in words and taken from legs of that finding", () => {
  const check = "office_finding_unsupported";
  const part = { says: "It was so", legs: [0] };
  const sound: NonNullable<ChainFinding["againstOffice"]> = {
    office: "The clerk",
    criteria: part,
    condition: { says: "It was not", legs: [0, 1] },
    cause: "not_established",
    effect: null,
    recommendation: null,
  };
  const on = (over: Partial<typeof sound>) => ({ chain: [finding({ againstOffice: { ...sound, ...over } })] });
  clean(check, on({}));
  clean(check, on({ cause: part, effect: part, recommendation: "Hold the vote" }));
  for (const over of [
    { office: " " },
    { criteria: { says: "", legs: [0] } },
    { criteria: { says: "It was to be so", legs: [] } },
    { condition: { says: "It was not", legs: [] } },
    { cause: { says: "Haste", legs: [2] } },
    { effect: { says: "Loss", legs: [] } },
    { recommendation: "" },
  ])
    has(check, on(over), { finding: "lease" });

  const binding = (answer: "binds" | "benchmark" | "undetermined", body: string) =>
    onStandard({ binding: { answer, body, because: "It says so" } });
  // What it had to do is taken from a rule that binds it, or may, and never from a benchmark.
  const asked = (leg: CaseLeg) => ({
    chain: [
      finding({ againstOffice: { ...sound, criteria: { says: "It is asked", legs: [1] } }, legs: [minutesLeg, leg] }),
    ],
  });
  for (const answer of ["binds", "undetermined"] as const) clean(check, asked(binding(answer, "The clerk")));
  has(check, asked(binding("benchmark", "The clerk")), { finding: "lease" });
});

// canon:b89akp — The fence sits on the provenance chain, and every hop names who
test("every document states a custody whose every hop says who, a name withheld with its reason among them", () => {
  const hop = (who: CustodyHopByDay["who"]) => ({
    materials: withMemo({ ...fromWithheld, attestations: [], custody: [{ who, did: "kept it", day: null }] } as never),
  });
  clean("custody_incomplete", hop(withheld));
  clean("custody_incomplete", hop({ member: { level: "team" } }));
  for (const who of ["unrecorded", { named: " " }, { withheld: true, reason: "" }] as const)
    has("custody_incomplete", hop(who), { material: MEMO });
  has("custody_incomplete", { materials: withMemo({ custody: [] }) }, { material: MEMO });
});

// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:8v01kw — An undetermined content author is stated, dated and carried into what the public reads
// canon:r6x1v0 — A capture may be published only with its route and authority stated
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
test("a document says where it came from in words: nothing it must give a name or a reason for is blank", () => {
  const check = "custody_incomplete";
  const on = (say: string): Parameters<typeof document>[2][] => [
    { ...fromWithheld, attestations: [], source: { ...unnamedSource, reason: say } },
    { ...fromWithheld, attestations: [], author: { withheld: true, reason: say } },
    { author: { undetermined: true, asOf: instant(), basis: say } },
    { author: { named: say } },
    { source: { named: say, basis: "consent" } },
    { source: { named: "Bo Chen", basis: "already_public", citation: say } },
    { custody: [{ who: { named: "The clerk" }, did: say, at: null }] },
    { attestations: [attested({ level: "cover", name: say })] },
  ];
  for (const over of on("so stated")) clean(check, { materials: withMemo(over) });
  // A mark that is not seen states no more than a space does.
  for (const nothing of ["", " \n", "\u200b", "\u3164"])
    for (const over of on(nothing)) has(check, { materials: withMemo(over) }, { material: MEMO });
});

// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
test("what is said of how an unnamed source knows, and of what shows their document genuine, is not blank", () => {
  const check = "withheld_source_unexplained";
  const on = (say: string) => [
    { ...unnamedSource, knows: { words: say } },
    { ...unnamedSource, genuine: { by: "other", who: say, how: "It holds a copy" } },
    { ...unnamedSource, genuine: { by: "other", who: "The library", how: say } },
  ];
  const from = (source: object) => ({ materials: withMemo({ ...fromWithheld, attestations: [], source }) });
  for (const source of on("so stated")) clean(check, from(source));
  clean(check, from({ ...unnamedSource, knows: { notSafeToSay: true } }));
  for (const source of on("\u200b")) has(check, from(source), { material: MEMO });
});

// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
// canon:a7gg5j — A hold is released by two different members, each with a reason
test("a release from a hold leaves no reason, engine or name for what was found blank", () => {
  const check = "custody_incomplete";
  const on = (say: string) => [
    { how: "members", day: day("2024-04-10"), found: [], reasons: [say, "It is a form's own macro"] },
    { how: "members", day: day("2024-04-10"), found: [], reasons: ["It is a form's own macro", say] },
    {
      how: "members",
      day: day("2024-04-10"),
      found: [{ engine: say, is: "found", name: "Doc.Macro-7" }],
      reasons: ["a", "b"],
    },
    {
      how: "second_engine",
      day: day("2024-04-10"),
      found: [{ engine: "scan-one", is: "warned", name: say }],
      engine: "scan-two",
    },
    { how: "second_engine", day: day("2024-04-10"), found: [], engine: say },
  ];
  for (const one of on("so stated")) clean(check, { materials: withMemo({ releases: [one] }) });
  for (const one of on("\u200b")) has(check, { materials: withMemo({ releases: [one] }) }, { material: MEMO });
});

// canon:jnt858 — A co-attested Grade B is sufficient to publish
// canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
test("an archived copy is given only where an archive's attestation names it", () => {
  const check = "custody_incomplete";
  const at = "https://archive.example/1";
  const saved = (locator: string) => [{ by: "archive", locator, at: instant() }];
  clean(check, { materials: withMemo({ archivedCopy: at, attestations: saved(at) }) });
  clean(check, { materials: withMemo({ attestations: saved(at) }) });
  has(check, { materials: withMemo({ archivedCopy: at }) }, { material: MEMO });
  has(check, { materials: withMemo({ archivedCopy: at, attestations: saved(`${at}2`) }) }, { material: MEMO });
});

// canon:jnt858 — A co-attested Grade B is sufficient to publish
test("a leg states the letter its document does for how that was captured", () => {
  const check = "capture_grade_differs";
  const on = (captureGrade: "A" | "B" | null) => ({
    ...legs(minutesLeg, memoLeg()),
    materials: withMemo({ captureGrade }),
  });
  clean(check, on("B"));
  for (const other of ["A", null] as const) has(check, on(other), { finding: "lease", leg: 1 });
});

// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
test("a relied-on document lacking a timestamp, or an archive's copy of the address it came from, says that an owner relies on it, and why, and no other does", () => {
  const check = "self_attested_undisclosed";
  const at = { material: MEMO };
  const on = (over: Parameters<typeof document>[2]) => ({
    ...legs(minutesLeg, leaseLeg, memoLeg()),
    materials: withMemo(over),
  });
  clean(check, on({}));
  has(check, on({ selfAttested: null }), at);
  has(check, on({ selfAttested: { ...RELIED_ON, reason: " " } }), at);
  has(check, on({ selfAttested: { ...RELIED_ON, by: { level: "cover", name: "" } } }), at);
  const [stamp, saved] = [
    { by: "timestamp", authority: "An authority", at: instant(), token: digest("a token") },
    { by: "archive", locator: "https://archive.example/1", at: instant() },
  ] as const;
  // Either one alone leaves the other lacking.
  for (const one of [stamp, saved]) {
    clean(check, on({ attestations: [one] }));
    has(check, on({ attestations: [one], selfAttested: null }), at);
  }
  clean(check, on({ attestations: [stamp, saved] }));
  has(check, on({ attestations: [stamp, saved], selfAttested: RELIED_ON }), at);
  // What was handed over has no address to archive.
  clean(check, on({ origin: null, attestations: [stamp] }));
  has(check, on({ origin: null, attestations: [stamp], selfAttested: RELIED_ON }), at);
  has(check, on({ origin: null, selfAttested: null }), at);
  // Under a supporting finding alone it is not said, since nobody relied on it, and an account is nobody's copy of anything.
  const beneath = { chain: [finding(), dredging({ legs: [memoLeg()] })], materials: withMemo({ selfAttested: null }) };
  const findings = [member(caseOf(beneath), "lease"), member(caseOf(beneath), "dredging", "supporting")];
  clean(check, { ...beneath, findings });
  has(check, { ...beneath, findings: findings.map((one) => ({ ...one, role: "relied_on" as const })) }, at);
  has(check, { ...beneath, findings, materials: withMemo({}) }, at);
  const own = everyForm().materials.find(({ is }) => is === "observation");
  assert.ok(own !== undefined);
  clean(check, {
    ...legs(minutesLeg, leaseLeg, contentLeg(own.sha256, own.document, "The gate was locked.")),
    materials: [...base, own],
  });
});

// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
test("another team's finding says what was missing where it recreated in part, and nothing said of its acceptance is blank", () => {
  const leg = everyForm().chain[0]?.legs.find((one) => "accepted" in one);
  assert.ok(leg !== undefined && "accepted" in leg);
  const on = (over: Partial<AcceptedWork>) => legs(minutesLeg, { ...leg, accepted: { ...leg.accepted, ...over } });
  const check = "acceptance_incomplete";
  clean(check, on({}));
  clean(check, on({ recreated: "recreated", missing: [], unconfirmed: [], openIssues: [] }));
  for (const over of [
    { missing: [] },
    { missing: ["one letter", ""] },
    { unconfirmed: [" "] },
    { openIssues: [""] },
    { accepted: { ...leg.accepted.accepted, reason: "" } },
  ])
    has(check, on(over), { finding: "lease", leg: 1 });
});

// canon:zx7qjw — A determination rests on published, held or accepted findings
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
// canon:nh6ewp — The published form of an obligation-against-act finding
test("a determination rests on a finding, says all it must, and shows what was asked, what was done and why", () => {
  const check = "determination_unsupported";
  const at = { determination: 0 };
  const on = (over: Parameters<typeof determination>[0] = {}) => ({ determinations: [determination(over)] });
  const { act } = determination();
  const nothing = { says: "Every lease is put to a vote", shownBy: [] };
  const absent = { says: "It was not", shownBy: [{ to: "leg", finding: "lease", leg: 9 }] } as const;
  clean(check, on());
  clean(check, on({ cause: "not_established" }));
  clean(check, on({ norms: [judged(), judged({ portion: "section 4" })] }));
  for (const over of [
    { rests: [] },
    { rests: [{ from: "this_case", finding: "another" }] },
    { norms: [] },
    { norms: [judged(), judged()] },
    { norms: [judged({ title: " " })] },
    { norms: [judged({ inForce: { answer: "undetermined", because: "" } })] },
    { norms: [judged({ asked: nothing })] },
    { norms: [judged({ done: absent })] },
    { act: { ...act, office: "" } },
    { act: { ...act, actedBy: [""] } },
    { cause: nothing },
    // The reader is given nothing of what a cause rests on.
    { cause: { says: "The agenda left it out", shownBy: [{ notCarried: true }] } },
  ] as const)
    has(check, on(over), at);
  has(check, { determinations: [determination(), determination()] }, { determination: 1 });
  // One on no finding of this case is there only for an outcome that names it.
  has(check, { determinations: [determination(), complied()] }, { determination: 1 });
  clean(check, { determinations: [determination(), complied()], outcomes: [cure()] });
  const [elsewhere] = complied().rests;
  assert.ok(elsewhere?.from === "published");
  // Of this case only an edition before this one, which is published, can have been determined on.
  const earlier = (edition: number, on: number) => ({
    edition,
    determinations: [determination({ rests: [{ ...elsewhere, case: caseOf().case, edition: on }] })],
  });
  clean(check, earlier(2, 1));
  for (const [edition, rested] of [
    [1, 1],
    [1, 9],
    [2, 2],
  ] as const)
    has(check, earlier(edition, rested), at);
  const accepted = everyForm().determinations[0]?.rests[1];
  assert.ok(accepted?.from === "accepted");
  const both = (work: Partial<AcceptedWork>) =>
    on({ rests: [...determination().rests, { ...accepted, accepted: { ...accepted.accepted, ...work } }] });
  clean(check, both({}));
  has(check, both({ recreated: "recreated_in_part" }), at);
});

// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
test("no act is found noncompliant with a norm that isn't shown to bind, and an unclear outcome alone names its questions", () => {
  const check = "determination_overstated";
  const on = (over: Partial<NormJudged>) => ({
    determinations: [
      determination({
        norms: [judged(over)],
        // Only an act that fell short has a cause to give.
        ...((over.outcome ?? "noncompliant") === "noncompliant" ? {} : { cause: "not_established" }),
      }),
    ],
  });
  const at = { determination: 0 };
  clean(check, on({}));
  for (const answer of ["benchmark", "undetermined"] as const) {
    const binding = { ...judged().binding, answer };
    has(check, on({ binding }), at);
    clean(check, on({ binding, outcome: "compliant" }));
    clean(check, on({ binding, outcome: "unclear", questions: ["Who adopted it?"], done: null }));
  }
  has(check, on({ done: null }), at);
  has(check, on({ outcome: "unclear" }), at);
  has(check, on({ outcome: "unclear", questions: [""] }), at);
  has(check, on({ questions: ["Who adopted it?"] }), at);
  // Nor is it called a violation of one.
  const loose = { ...judged().binding, answer: "benchmark" } as const;
  const done = { says: "The Board violated it", shownBy: [{ notCarried: true }] } as const;
  const called = (binding: typeof loose | ReturnType<typeof judged>["binding"]) =>
    on({ binding, outcome: "compliant", done });
  has("benchmark_called_violation", called(loose), at);
  clean("benchmark_called_violation", called(judged().binding));
  const sentence = said("The Board violated the rule.", { cites: [{ to: "determination", item: 0 }] });
  const cited = (over: object) => ({ ...over, account: [sentence] });
  has("benchmark_called_violation", cited(on({ binding: loose, outcome: "compliant" })), {
    part: "account",
    sentence: 0,
  });
  clean("benchmark_called_violation", cited(on({})));
});

// canon:nh6ewp — The published form of an obligation-against-act finding
test("a cause is given only where an act was found to fall short of a norm", () => {
  const kept = judged({ outcome: "compliant" });
  const open = judged({ portion: "section 4", outcome: "unclear", questions: ["Who adopted it?"] });
  const on = (norms: readonly NormJudged[]) => ({ determinations: [determination({ norms })] });
  for (const norms of [[kept], [open], [kept, open]]) has("determination_overstated", on(norms), { determination: 0 });
  clean("determination_overstated", on([judged({ portion: "section 5" }), kept, open]));
});

// canon:v1158f — No result says nonconforming, violated, breach or not met against a norm that does not bind the body measured
// canon:sdy0jj — A departure is called nonconforming or violated only against a norm that binds the body; against a benchmark it is a comparison
test("what an act was, in words, and what came of it call nothing a violation of a benchmark alone", () => {
  const check = "benchmark_called_violation";
  const loose = { ...judged().binding, answer: "benchmark" } as const;
  const act = { ...determination().act, what: "It violated the pier code" };
  const against = (...norms: readonly NormJudged[]) => ({
    determinations: [determination({ act, norms, cause: "not_established" })],
  });
  const benchmark = judged({ binding: loose, outcome: "compliant" });
  has(check, against(benchmark), { determination: 0 });
  clean(check, against(benchmark, judged({ portion: "section 4" })));
  // Nor are words it quotes judged, of the act, of what was asked and done, and of the cause.
  const violated = "The clerk wrote \u201cwe violated our own guide\u201d";
  const { cause } = determination();
  assert.ok(cause !== "not_established");
  const quoting = (says: string) => {
    const told = { ...benchmark, asked: { ...benchmark.asked, says }, done: { says, shownBy: [{ notCarried: true }] } };
    return [
      { act: { ...act, what: says }, norms: [benchmark], cause: "not_established" },
      { norms: [{ ...told, done: benchmark.done }], cause: "not_established" },
      { norms: [{ ...told, asked: benchmark.asked }], cause: "not_established" },
      { norms: [benchmark], cause: { ...cause, says } },
    ].map((over) => ({ determinations: [determination(over as Parameters<typeof determination>[0])] }));
  };
  for (const over of quoting(violated)) clean(check, over);
  for (const over of quoting("The clerk violated the guide")) has(check, over, { determination: 0 });

  const measured = legs(minutesLeg, onStandard({ binding: { ...standard().binding, answer: "benchmark" } }));
  const on = (over: Parameters<typeof success>[0]) => ({ ...measured, outcomes: [success(over)] });
  has(check, on({ says: "The violation has ended" }), { outcome: 0 });
  clean(check, on({ says: "Leases now go to a vote" }));
  clean(check, on({ says: "The letter says that \u201cthe violation has ended\u201d" }));
  // Whether what the case doesn't carry is of a norm that binds can't be told from the case; nothing else is judged here.
  clean(check, on({ says: "The violation has ended", shownBy: [{ notCarried: true }] }));
  clean(check, {
    ...measured,
    determinations: [determination()],
    outcomes: [harmAddressed({ says: "The violation has ended" })],
  });
});

// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
// canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
test("an outcome is shown by something, a success by more than the team's own acts, and a harm or a cure is of a breach the case states", () => {
  const check = "outcome_unsupported";
  const on = (...outcomes: CaseDocument["outcomes"]) => ({
    determinations: [determination(), complied()],
    outcomes,
    actions: [{ is: "act", what: "We asked the board", when: null }] as const,
  });
  const at = { outcome: 0 };
  clean(check, on(success(), harmAddressed(), cure()));
  has(check, on(success({ says: "" })), at);
  has(check, on(cure({ shownBy: [] })), at);
  has(check, on(success({ shownBy: [{ to: "action", item: 4 }] })), at);
  has(check, on(success({ shownBy: [{ notCarried: true }] })), at);
  has(check, on(success(), success()), { outcome: 1 });
  // The team's own act shows what it did, and not that anything changed; beside other evidence in the case it may stand.
  const letter = { to: "action", item: 0 } as const;
  has(check, on(success({ shownBy: [letter] })), at);
  has(check, on(success({ shownBy: [letter, { notCarried: true }] })), at);
  clean(check, on(success({ shownBy: [letter, ...success().shownBy] })));
  clean(check, on(harmAddressed({ shownBy: [letter] })));

  has(check, on(harmAddressed({ breach: { determination: 1, norm: 0 } })), at);
  has(check, on(harmAddressed({ breach: { determination: 0, norm: 3 } })), at);
  has(check, on(cure({ curedBy: { determination: 0, norm: 0 } })), at);
  has(check, on(cure({ breach: { determination: 1, norm: 0 }, curedBy: { determination: 0, norm: 0 } })), at);
  const later = (over: Parameters<typeof complied>[0]) => ({
    determinations: [determination(), complied(over)],
    outcomes: [cure()],
  });
  has(check, later({ norms: [judged({ outcome: "compliant", portion: "another" })] }), at);
  has(check, later({ act: { ...complied().act, office: "The harbor court" } }), at);
});

// canon:gvzb94 — An action uses five kinds of link, from a closed list
test("a cure is no act that came before the breach, by the dates of both", () => {
  const on = (broke: string | null, cured: string | null) => {
    const when = (value: string | null) =>
      value === null ? null : ({ value, precision: "day", zone: "America/Los_Angeles" } as const);
    return {
      determinations: [
        determination({ act: { ...determination().act, when: when(broke) } }),
        complied({ act: { ...complied().act, when: when(cured) } }),
      ],
      outcomes: [cure()],
    };
  };
  has("outcome_unsupported", on("2024-03-03", "2020-01-01"), { outcome: 0 });
  has("outcome_unsupported", on("2024-03-03", "2024-03-02"), { outcome: 0 });
  clean("outcome_unsupported", on("2024-03-03", "2024-03-04"));
  // Which came first may be shown by what the case doesn't carry.
  for (const [broke, cured] of [
    ["2024-03-03", "2024-03-03"],
    [null, "2020-01-01"],
    ["2024-03-03", null],
  ] as const)
    clean("outcome_unsupported", on(broke, cured));
});

// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
test("the words of an outcome and of a determination state nothing that what shows them lacks, but what only the record can bear out", () => {
  const [breach, came] = [{ determination: 0 }, { outcome: 0 }];
  const lacking = "sentence_fact_not_cited";
  const outcome = (says: string, shownBy = success().shownBy) => ({ outcomes: [success({ says, shownBy })] });
  clean(lacking, outcome("Leases now go to a vote"));
  has(lacking, outcome("Leases now go to a vote, as Dee Park asked"), came);
  has(lacking, outcome("The Port was paid $9,000 on May 4, 2026"), came);
  // canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
  // What the case doesn't carry shows no word of it.
  has(
    lacking,
    outcome("Leases now go to a vote, as Dee Park asked", [...success().shownBy, { notCarried: true }]),
    came,
  );
  const beyond = [...success().shownBy, { notCarried: true }] as const;
  has("sentence_contradicted", outcome("The lease was not approved without a vote", beyond), came);

  const shownBy = [{ to: "leg", finding: "lease", leg: 0 }] as const;
  const done = (says: string) => ({
    determinations: [determination({ norms: [judged({ done: { says, shownBy } })] })],
  });
  clean(lacking, done("The Port Board approved it on March 3, 2024, and Bo Chen signed"));
  has(lacking, done("The Port Board approved it on March 4, 2024"), breach);
  const cause = { says: "Dee Park left the vote out", shownBy };
  has(lacking, { determinations: [determination({ cause })] }, breach);
  const partly = { ...cause, shownBy: [...shownBy, { notCarried: true }] } as const;
  has(lacking, { determinations: [determination({ cause: partly })] }, breach);
});

// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
// canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
test("a claim states no figure, date, name or quotation that its own legs lack, whatever its question says", () => {
  const check = "claim_not_shown";
  const on = (claim: string, over: Partial<ChainFinding> = {}) => ({ chain: [finding({ claim, ...over })] });
  // By what a leg quotes, and by what the document says of itself.
  clean(check, on("The Board approved the lease on March 3, 2024, for $4,200"));
  clean(check, on("The lease came from Port Counsel"));
  has(check, on("The Port paid $4 million"), { finding: "lease" });
  has(check, on("The Port paid $4 million", { question: "Did the Port pay $4 million?" }), { finding: "lease" });
  has(check, on("The lease was approved for Dee Park"), { finding: "lease" });
  // An amount may say that it is rounded, and then is what the paper has.
  for (const amount of ["about $4,000", "more than $4,000", "almost $4,300"])
    clean(check, on(`The Board approved the lease for ${amount}`));
  has(check, on("The Board approved the lease for about $5,000"), { finding: "lease" });
  // What another edition claims isn't in the case, so a claim that rests on it is told of and not refused.
  const accepted = everyForm().chain[0]?.legs.find((one) => "accepted" in one);
  assert.ok(accepted);
  clean(check, on("The Port paid $4 million", { legs: [...finding().legs, accepted] }));
});

// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
// canon:kz6rn4 — The disclosure is stated and attributed
test("the title, an exclusion, and words on a contradiction and on a calculation are held to what they speak of", () => {
  const check = "words_not_shown";
  clean(check, { title: "A harbor lease for $4,200" });
  has(check, { title: "How the harbor lost $9 million" }, {});
  has(check, { title: "What Dee Park did at the harbor" }, {});
  // In a title all in capitals no name can be told, and a figure can.
  clean(check, { title: "What Dee Park Did" });
  has(check, { title: "What Dee Park Did With $9 Million" }, {});

  const left = (what: string, why: string) => ({ exclusions: [{ what, why }] });
  clean(check, left("A letter", "It bears on nothing here"));
  clean(check, left("An invoice for $2 million", "It bears on nothing here"));
  clean(check, left("An invoice for $2 million", "We never got it"));

  const [side] = [{ at: { to: "leg", finding: "lease", leg: 0 }, says: "Approved" }] as const;
  const disclosed = (publisherSays: string) => ({
    contradictions: [
      {
        findings: ["lease"],
        standing: "not_shown",
        sides: [side],
        publisherSays,
        acknowledged: { by: ANA, at: instant() },
      },
    ] as CaseDocument["contradictions"],
  });
  clean(check, disclosed("We go by the $4,200 that the minutes state"));
  has(check, disclosed("The true rent was $9,999"), { contradiction: 0 });

  const one = calculation({ recomputed: "differs", disclosed: "It is off by $77,777" });
  has(check, { calculations: [one] }, { calculation: one.calculation });
  clean(check, { calculations: [{ ...one, disclosed: "It is off" }] });
});

// canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
test("what no program can tell is not borne out is told to the owner, and refuses nothing", () => {
  const told = (over: Partial<CaseDocument>) => wordsToCheck(caseOf(over)).map(({ says }) => says);
  const quoting = (claim: string, quoted: string) => ({
    chain: [finding({ claim, legs: [contentLeg(MINUTES, MINUTES_ID, quoted)] })],
  });
  const paid = "The council paid Acme $1,200,000 on May 3, 2024, and $813,455 on June 4, 2024";
  for (const [claim, says] of [
    ["The city paid Acme $0.8 million in June 2024", ["$0.8 million"]],
    ["In all the city paid Acme $2,013,455", ["$2,013,455"]],
    ["The second payment was 68% of the first", ["68%"]],
    ["The city paid Acme in 17 parts", ["17"]],
    ["Oakland City Council paid Acme", ["Oakland City Council"]],
    ["The City Attorney saw what was paid to Acme", ["City Attorney"]],
    ["The city paid Acme about $2 million", ["$2 million"]],
    ["The council paid Acme over $1,000,000 in May", []],
  ] as const) {
    const over = quoting(claim, paid);
    assert.deepEqual(told(over), says, claim);
    clean("claim_not_shown", over);
  }
  const wrong = quoting("The city paid Acme $4 million", paid);
  assert.deepEqual(told(wrong), []);
  has("claim_not_shown", wrong, { finding: "lease" });

  const accepted = everyForm().chain[0]?.legs.find((one) => "accepted" in one);
  assert.ok(accepted);
  const resting = [finding({ claim: "The Port paid $4 million", legs: [...finding().legs, accepted] })];
  assert.deepEqual(wordsToCheck(caseOf({ chain: resting })), [{ is: { claim: "lease" }, says: "$4 million" }]);
  const left = (why: string) => ({ exclusions: [{ what: "An invoice for $2 million", why }] });
  assert.deepEqual(wordsToCheck(caseOf(left("It bears on nothing here"))), [
    { is: { exclusion: 0 }, says: "$2 million" },
  ]);
  assert.deepEqual(told(left("We never got it")), ["$2 million"]);
  // In a title in capitals any word may be a name, so its words that nothing shows are told.
  assert.deepEqual(told({ title: "What Dee Park Did" }), ["Dee Park Did"]);
});

// canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
test("a finding of a case, a supporting one too, has a leg for it that counts, with a bar and without", () => {
  const check = "finding_unsupported";
  clean(check, {});
  const against = finding().legs.map((one) => ({ ...one, role: "cuts_against" }) as CaseLeg);
  for (const role of ["relied_on", "supporting"] as const)
    for (const bar of [null, caseOf().bar])
      for (const theirs of [against, []]) {
        const doc = { chain: [finding({ legs: theirs })], bar };
        has(check, { ...doc, findings: [member(caseOf(doc), "lease", role)] }, { finding: "lease" });
      }
  clean(check, { chain: [finding({ legs: [minutesLeg, ...against] })], bar: null });
});

// canon:v9cwcd — A calculation that differs or is tied to no source isn't published, disclosed or not
// canon:s6dgdk — Checks other parts assign to publication run with these
test("a calculation that differs or is unbound is refused, disclosed or not, and one not recomputed isn't", () => {
  for (const recomputed of ["differs", "unbound"] as const) {
    const on = (disclosed: string | null) => ({
      ...legs(minutesLeg, onCalculation),
      calculations: [calculation({ recomputed, disclosed })],
    });
    for (const said of [null, "The sheet was lost"])
      has("calculation_not_borne_out", on(said), { finding: "lease", leg: 1, calculation: calculation().calculation });
  }
  // One that no finding rests on, too.
  has(
    "calculation_not_borne_out",
    { calculations: [calculation({ recomputed: "differs" })] },
    { calculation: calculation().calculation },
  );
  // A workbook differs by any of its bindings, or by what recomputing it found, whatever is said of it as a whole.
  const leg = { ...onCalculation, target: target({ kind: "calculation", calculation: workbook().calculation }) };
  const on = (over: Parameters<typeof workbook>[1], disclosed: string | null = null) => ({
    ...legs(minutesLeg, leg),
    calculations: [workbook({ disclosed }, over)],
  });
  const [binding] = workbook().workbook.bindings;
  const engine = { name: "e", version: "1", agreement: null };
  assert.ok(binding);
  for (const over of [
    { bindings: [{ ...binding, agreed: false }] },
    { recompute: { at: instant(), outcome: "differs", engine } },
  ] as const) {
    for (const said of [null, "One cell is off"])
      has("calculation_not_borne_out", on(over, said), {
        ...{ finding: "lease", leg: 1 },
        calculation: workbook().calculation,
      });
  }
  clean("calculation_not_borne_out", on({}));
  clean(
    "calculation_not_borne_out",
    on({ recompute: { at: instant(), outcome: "not_recomputed_here", why: "no_worker" } }),
  );
});

// canon:6y14ap — It publishes never looked, undetermined and no subjects as first-class answers
// canon:aj2v3q — A leg whose referent cannot be resolved is counted as unidentified, and caps the level at partial
// canon:mfcbfe — At the document level, possession is the look
test("each level's outcome is the one its counts give", () => {
  const on = (counts: Parameters<typeof level>[0], at: "content" | "documents" = "content") => {
    const { searched } = caseOf();
    return { searched: { ...searched, levels: { ...searched.levels, [at]: level(counts) } } };
  };
  const none = { subjects: 0, looked: 0 };
  const sound: Parameters<typeof level>[0][] = [
    { outcome: "no_subjects", ...none },
    { outcome: "partial", ...none, unidentified: 1 },
    { outcome: "searched" },
    { outcome: "partial", unidentified: 1 },
    { outcome: "partial", looked: 1, neverLooked: 1 },
    { outcome: "never_looked", looked: 0, neverLooked: 2 },
    { outcome: "undetermined", looked: 0, neverLooked: 2, unidentified: 1 },
    { outcome: "undetermined", looked: 0, neverLooked: 1, undetermined: 1 },
  ];
  const outcomes = ["searched", "partial", "never_looked", "undetermined", "no_subjects"] as const;
  for (const counts of sound)
    for (const outcome of outcomes)
      has("searched_inconsistent", on({ ...counts, outcome }), ...(outcome === counts?.outcome ? [] : [{}]));
  has("searched_inconsistent", on({ outcome: "partial", looked: 1 }), {});
  has("searched_inconsistent", on({ outcome: "never_looked", looked: 0, neverLooked: 2 }, "documents"), {});
});

// canon:sa8jnn — Every statement in force is printed in the signed case with its reasons
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
test("every statement applied is printed, and the fingerprint is of those printed", () => {
  const lens = (over: Partial<CaseDocument["lens"]> = {}): CaseDocument["lens"] => ({
    sets: [{ set: "port", revision: 1, scope: "team" }],
    statements: [statement()],
    fingerprint: lensFingerprint([statement()]),
    pinsNotAdopted: [],
    ...over,
  });
  const applied = [{ statement: "s1", effect: { did: "lowered", axis: "capture", to: "C" } }] as const;
  const bothApplied = {
    chain: [finding({ appliedToClaim: ["s1"], legs: [{ ...minutesLeg, facts: facts({ applied }) } as CaseLeg] })],
  };
  clean("lens_inconsistent", { lens: lens(), ...bothApplied });
  has("lens_inconsistent", bothApplied, { finding: "lease" }, { finding: "lease", leg: 0 });
  has("lens_inconsistent", { lens: lens({ fingerprint: digest("another") }) }, {});
  has("lens_inconsistent", { lens: lens({ sets: [] }) }, {});
});

// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
test("a part the assistant drafted is listed once, and a finding listed is one of the chain's", () => {
  const drafts = (...parts: CaseDocument["machineDrafts"][number]["part"][]) => ({
    machineDrafts: parts.map((part) => ({ part, then: "adopted" as const })),
  });
  clean("machine_drafts_inconsistent", drafts("title", "says", { finding: "lease" }));
  has("machine_drafts_inconsistent", drafts("title", "title"), {});
  has(
    "machine_drafts_inconsistent",
    drafts({ finding: "lease" }, { finding: "lease" }, { finding: "x" }),
    { finding: "lease" },
    { finding: "x" },
  );
});

// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:277yj4 — Every person a case names has a recorded basis, checked before publication
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
test("what a contradiction, a person's basis or the timeline names is in the document", () => {
  const side = { at: { to: "leg", finding: "lease", leg: 0 }, says: "Approved" } as const;
  const gone = { at: { to: "leg", finding: "lease", leg: 9 }, says: "Not" } as const;
  type Shown = Exclude<DisclosedContradiction, { readonly standing: "not_shown" }>;
  const acknowledged = { by: ANA, at: instant() };
  const contradiction = (findings: string[], sides: Shown["sides"], over: Partial<Shown> = {}) => ({
    contradictions: [{ findings, standing: "in_tension", acknowledged, sides, publisherSays: null, ...over } as const],
  });
  clean("reference_unlisted", contradiction(["lease"], [side, { notCarried: true }]));
  has("reference_unlisted", contradiction(["other"], [side, side]), { finding: "other" });
  has("reference_unlisted", contradiction(["lease"], [gone, side]), {});
  const notShown = (one: typeof side | typeof gone) => ({
    contradictions: [
      { findings: ["lease"], standing: "not_shown", acknowledged, sides: [one], publisherSays: null },
    ] as const,
  });
  clean("reference_unlisted", notShown(side));
  has("reference_unlisted", notShown(gone), {});
  // canon:kz6rn4 — The disclosure is stated and attributed
  has("reference_unlisted", contradiction([], [side, side]), {});
  has("reference_unlisted", contradiction(["lease"], [side, { ...side, says: " " }]), {});
  const under = (by: Credit) => contradiction(["lease"], [side, side], { acknowledged: { by, at: instant() } });
  has("reference_unlisted", under({ level: "cover", name: " " }), {});
  clean("reference_unlisted", under({ level: "team" }));
  has("reference_unlisted", { people: [{ name: "Bo Chen", basis: "act", cites: [gone.at] }] }, {});
  // canon:q9592d — A person outside any official, professional or public role is identified only where their documented act, tie or interest bears on the finding
  const person = (basis: CaseDocument["people"][number]["basis"], cites = [side.at], name = "Bo Chen") => ({
    people: [{ name, basis, cites }],
  });
  for (const basis of ["act", "position", "tie", "interest", "private_party"] as const) {
    clean("reference_unlisted", person(basis));
    has("reference_unlisted", person(basis, []), {});
  }
  for (const basis of ["consent", "already_public"] as const) clean("reference_unlisted", person(basis, []));
  has("reference_unlisted", person("consent", [], " "), {});
  const item = { when: null, what: "It was signed", source: { material: MEMO } };
  has("reference_unlisted", { timeline: { theyDid: [], weDid: [item] } }, { material: MEMO });
  clean("reference_unlisted", {
    timeline: { theyDid: [{ ...item, source: { material: LEASE } }], weDid: [{ ...item, source: "team_record" }] },
  });
});

// canon:2cw2bn — Every published work product carries the standard metadata
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
test("a case has a title, someone it is addressed to for something, an area of government, and words for each stake declared and each outward act", () => {
  const stake = (says: string) => ({ says, since: instant() });
  const act = (what: string) => ({ actions: [{ is: "act", what, when: null } as const] });
  clean("metadata_missing", { stakes: { team: stake("We rent"), matter: null }, ...act("We asked") });
  for (const over of [
    { title: " " },
    { area: "" },
    { addressed: { to: "", for: "a vote" } },
    { addressed: { to: "the Board", for: "\u200b" } },
    { stakes: { team: stake(" "), matter: null } },
    { stakes: { team: null, matter: stake("") } },
    act("\u3164"),
  ])
    has("metadata_missing", over, {});
});

// canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
test("nothing that is opened of the project's thinking is blank", () => {
  const cover = (name: string) => ({ level: "cover", name }) as const;
  const one = {
    is: "ruled_out",
    text: "A slip",
    why: "It was voted twice",
    by: cover("Heron"),
    at: instant(),
  } as const;
  clean("metadata_missing", {
    thinking: [
      one,
      { ...one, why: null },
      { ...one, why: { leftOut: "says_of_a_rule" } },
      { is: "question", text: "Who asked?" },
    ],
  });
  clean("metadata_missing", { thinking: [{ is: "withheld", for: "source" }] });
  for (const blank of [
    { ...one, text: " " },
    { ...one, why: "" },
    { ...one, by: cover("\u200b") },
    { is: "question", text: "" } as const,
  ])
    has("metadata_missing", { thinking: [blank] }, {});
});

// canon:kjhgd2 — Every edition after the first states what changed in it, and why
// canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, and confirmed anew for each edition
// canon:1m777p — The acknowledgment is authored by the publisher, never prefilled
test("every edition after the first states the one before it and what changed, and every edition its other statements", () => {
  const before = (edition: number): Partial<CaseDocument> => ({
    previous: { ...(everyForm().previous as NonNullable<CaseDocument["previous"]>), edition },
  });
  const { statements } = caseOf();
  has("previous_edition_missing", { edition: 2 }, {});
  has("previous_edition_missing", before(1), {});
  has("previous_edition_missing", { edition: 3, ...before(1) }, {});
  clean("previous_edition_missing", { edition: 2, ...before(1) });
  has("statement_missing", { edition: 2, ...before(1) }, { part: "what_changed" });
  for (const part of ["says", "why_this_subject", "scope", "left_out", "acknowledgment"] as const)
    for (const empty of [[], [said("  ")]])
      has("statement_missing", { statements: { ...statements, [part]: empty } }, { part });
});

// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
test("someone who signs attests to their ties", () => {
  has("tie_unattested", { ties: [{ by: ANA, at: instant(), signs: false, ties: ["A brother"] }] }, {});
});

// canon:vkwbhb — Framing under a bias statement stays in drafts and working products
test("a sentence that cites a bias statement is framed by it, but for the acknowledgment's", () => {
  const { statements } = caseOf();
  const framed = said("We read the Port closely.", { cites: [{ to: "lens", statement: "s1" }], as: "opinion" });
  has("sentence_framed", { account: [said("x"), framed] }, { part: "account", sentence: 1 });
  has("sentence_framed", { statements: { ...statements, scope: [framed] } }, { part: "scope", sentence: 0 });
  clean("sentence_framed", { statements: { ...statements, acknowledgment: [framed] } });
});

// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
test("every sentence of the account and of each statement is checked, and a reason in the account is a fact", () => {
  const { statements } = caseOf();
  const cites = [{ to: "finding", finding: "lease" }] as const;
  const sentences = [
    said("Nobody else looked.", { cites: [] }),
    said("It cost $9,999.", { cites }),
    said(`${CLAIM.replace("was", "was not")}.`, { cites }),
  ];
  for (const part of [
    "account",
    "says",
    "why_this_subject",
    "scope",
    "left_out",
    "acknowledgment",
    "what_changed",
  ] as const) {
    const over = part === "account" ? { account: sentences } : { statements: { ...statements, [part]: sentences } };
    has("sentence_unsupported", over, { part, sentence: 0 });
    has("sentence_fact_not_cited", over, { part, sentence: 1 });
    has("sentence_contradicted", over, { part, sentence: 2 });
  }
  const reason = said("Nobody else looked.", { cites: [], as: "own_reason" });
  has("sentence_unsupported", { account: [reason] }, { part: "account", sentence: 0 });
  clean("sentence_unsupported", { statements: { ...statements, says: [reason] } });
});

test("a case given without what its parts name is judged and never throws", () => {
  const bare = caseOf({
    materials: [],
    calculations: [],
    findings: [{ ...member(caseOf(), "lease"), key: "gone" }],
    chain: everyForm().chain,
  });
  assert.ok(checkCaseDocument(bare).length > 0);
  assert.ok(checkCaseDocument(everyForm()).length > 0);
});

// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
test("a stated strength that leaves out that its source is withheld is not what its facts give", () => {
  const { source } = unnamed(MINUTES);
  const genuine = { by: "issuer", who: "The Port", how: "It gave the same letter" } as const;
  const letter = unnamed(MINUTES, { source: { ...source, genuine } });
  const doc = caseOf({
    materials: [letter],
    chain: [finding({ legs: [contentLeg(MINUTES, letter.document, "The vote was skipped.")] })],
  });
  const [stated] = doc.findings;
  assert.ok(stated?.strength.capture.state === "graded" && stated.strength.capture.sourceWithheld);
  const silent = { ...stated.strength, capture: { ...stated.strength.capture, sourceWithheld: false } };
  assert.deepEqual(faultsOf({ ...doc, findings: [{ ...stated, strength: silent }] }, "strength_differs"), [
    { finding: "lease", axis: "capture" },
  ]);
});

// canon:vdjs5z — Bias debt marks the work and never blocks it
test("a finding concluded under another declared bias, or where that cannot be told, blocks nothing", () => {
  for (const concludedUnder of ["in_force", "another", "undetermined"] as const)
    assert.deepEqual(checkCaseDocument(caseOf({ chain: [finding({ concludedUnder })] })), []);
});

test("many legs on one calculation, and a long line of findings, are checked in time that grows with them", () => {
  const made = calculation({
    inputs: [input({ readFrom: Array.from({ length: 20_000 }, (_, at) => digest(`${at}`)) })],
  });
  const leg = {
    target: target({ kind: "calculation", calculation: made.calculation }),
    role: "supports",
    ground: null,
    facts: facts(),
  } as const;
  const wide = caseOf({ calculations: [made], chain: [finding({ legs: Array.from({ length: 4_000 }, () => leg) })] });
  const question = (place: number) => `INQ-2026-${String(place + 1).padStart(4, "0")}-link` as never;
  const chain = Array.from({ length: 4_500 }, (_, place) =>
    finding({
      key: `f${place}`,
      inquiry: question(place),
      legs: [{ ...leg, target: target({ kind: "inquiry", inquiry: question(place + 1) }) }],
    }),
  );
  // With all that the calculation was read from gathered again for each leg, or each finding graded down the whole line,
  // either takes over half a minute.
  for (const doc of [wide, caseOf({ chain, findings: [] })]) {
    const spent = processorTime();
    assert.ok(checkCaseDocument(doc).length > 0);
    assert.ok(spent() < 15_000);
  }
});

// canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
// canon:2d7jtz — A published case names a private person beside their race, ethnicity, sex, age or the like only where that is material to the case and its owners say why
test("a fact about people has a reason and a finding, and nobody is named beside one in a case that gives none", () => {
  const cites = [{ to: "finding", finding: "lease" }] as const;
  const race = { fact: "Race", why: "The rule forbids refusing for it.", cites };
  const people = [{ name: "Bo Chen", basis: "tie", beside: "He asked to be named.", cites }] as const;
  clean("reference_unlisted", { people, personFacts: [race] });
  has("reference_unlisted", { people }, {});
  // canon:23w6jr — A person named for what they did is named without their race, ethnicity, sex, age or the like, unless it is material to the case and the words a finding rests on state it
  // A finding is no document's words: the passage that states the fact is cited.
  has("person_fact_not_quoted", { people, personFacts: [race] }, {});
  const quoted = [{ to: "leg", finding: "lease", leg: 0 }] as const;
  clean("person_fact_not_quoted", { people: [{ ...people[0], cites: quoted }], personFacts: [race] });
  // Nor is a member's own account.
  const [first, ...others] = caseOf().materials as [Material, ...Material[]];
  const seen = { ...everyForm().materials.find(({ is }) => is === "observation"), sha256: first.sha256 } as Material;
  const byAccount = { materials: [seen, ...others], people: [{ ...people[0], cites: quoted }], personFacts: [race] };
  has("person_fact_not_quoted", byAccount, {});
  clean("person_fact_not_quoted", { people: [{ name: "Bo Chen", basis: "tie", cites }], personFacts: [race] });
  for (const wrong of [{ why: " " }, { cites: [] }, { cites: [{ to: "finding", finding: "none" }] }] as const)
    has("reference_unlisted", { personFacts: [{ ...race, ...wrong }] }, {});
});
