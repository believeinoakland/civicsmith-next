// The published specification against what the format has: a stranger builds a checker from its text alone.

import assert from "node:assert/strict";
import { test } from "node:test";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import {
  CASE_LIMITS,
  type CaseDetermination,
  type CaseOutcome,
  type ContradictionStanding,
  type DisclosedContradiction,
  type OpenedThinking,
  writeCaseDocument,
} from "@civicsmith/slice-case-document";
import { type HowTheyKnow, type ReleasedFromHold, type ShownGenuine } from "@civicsmith/slice-case-facts";
import { type CaseFileEntry, CHECKS, MANIFEST_PATH, type ManifestFaultCode } from "@civicsmith/slice-case-judging";
import { gradingMethodText } from "@civicsmith/slice-case-words";
import { CHECKER_VERSIONS, caseFileSpecification } from "../contract.ts";
import {
  at,
  calculated,
  calculation,
  caseOf,
  day,
  digest,
  instant,
  MINUTES,
  minutes,
  OWNER,
  PAGE_3,
  pack,
  passage,
  photo,
  registerRow,
  SIGNED,
  unnamedMinutes,
  workbook,
} from "./support.ts";

/** What a document released from a hold and a project's opened thinking state. */
const OPENED: readonly (ReleasedFromHold | OpenedThinking | ShownGenuine | HowTheyKnow)[] = [
  { how: "members", day: day("2026-09-01"), found: [{ engine: "a", is: "warned", name: "b" }], reasons: ["c", "d"] },
  { how: "second_engine", day: day("2026-09-01"), found: [], engine: "a" },
  { is: "taken_back", text: "a", why: "b", by: { level: "team" }, at: instant() },
  { is: "ruled_out", text: "a", why: { leftOut: "says_of_a_rule" }, by: { level: "team" }, at: instant() },
  { is: "withheld", for: "limited_material" },
  { by: "public_copy", who: "a", how: "b" },
  { notSafeToSay: true },
];
const SHOWN = { says: "a", shownBy: [{ notCarried: true }] } as const;
const REF = { determination: 0, norm: 0 } as const;
const READ = { passage: { document: MINUTES, extent: PAGE_3 }, words: "a", text: "own" } as const;
const CARRIED = { on: "2026-09-01", ...SHOWN, carriedBy: { level: "team" }, carriedAt: instant() } as const;
/** What a determination and each kind of outcome state. */
const THING = { name: "b", numbers: [{ scheme: "s", value: "1" }] };
const JUDGED: readonly (CaseDetermination | CaseOutcome)[] = [
  {
    determination: "DETR-2026-7h3k9m2x5q8d4w6r" as Id<"DETR">,
    act: {
      what: "a",
      named: {
        ...{ kind: "vote", days: { first: "2026-01-01", last: "2026-01-02" } },
        ...{ office: THING, concerned: [THING], parties: [THING], rows: THING.numbers, settles: true },
        within: { kind: "meeting", days: null, rows: THING.numbers },
      },
      ...{ office: "b", when: null, actedBy: ["c"] },
    },
    rests: [
      { from: "this_case", finding: "lease" },
      {
        from: "accepted",
        finding: "f1",
        claim: "a",
        accepted: {
          manifest: digest("a manifest"),
          address: "a",
          strength: caseOf().findings[0]?.strength ?? assert.fail(),
          team: "a",
          case: "b",
          edition: 1,
          shownTheirs: true,
          recreated: "recreated",
          missing: [],
          unconfirmed: [],
          accepted: { by: { level: "team" }, at: instant(), reason: "c" },
          openIssues: [],
        },
        stake: { says: "a" },
        publishedOn: null,
      },
    ],
    norms: [
      {
        norm: "STD-2026-0001-port-rules" as Id<string>,
        title: "a",
        citedAs: "b",
        portion: null,
        inForce: { answer: "in_force", because: "c" },
        binding: { answer: "binds", body: "d", because: "e" },
        outcome: "noncompliant",
        asked: SHOWN,
        done: SHOWN,
        questions: [],
      },
    ],
    cause: "not_established",
    by: { level: "team" },
    at: instant(),
  },
  {
    ...CARRIED,
    is: "success",
    success: "GAIN-2026-7h3k9m2x5q8d4w6r" as Id<"GAIN">,
  },
  {
    ...CARRIED,
    is: "harm_addressed",
    consequence: "HARM-2026-7h3k9m2x5q8d4w6r" as Id<"HARM">,
    breach: REF,
    how: "remedied",
  },
  { ...CARRIED, is: "cure", breach: REF, curedBy: REF },
  { ...CARRIED, is: "undone", breach: REF, shows: READ, dated: READ },
];
const TEXT = caseFileSpecification("civicsmith-case/1");
const says = (word: string): boolean => TEXT.includes(word);

// canon:ndm7nh — The case file's format is published and versioned, under an open specification
test("every format held has its specification, which names it, its checks and its grading method, and its bounds", () => {
  for (const format of CHECKER_VERSIONS.formats) assert.ok(caseFileSpecification(format).includes(`\`${format}\``));
  for (const version of [...CHECKER_VERSIONS.checks, ...CHECKER_VERSIONS.gradings, ...CHECKER_VERSIONS.calculations])
    assert.ok(says(version), version);
  assert.ok(says(gradingMethodText("civicsmith-grading/1")));
  assert.ok(says(CASE_LIMITS.documentBytes.toLocaleString("en-US")));
  assert.ok(says(CASE_LIMITS.manifestFiles.toLocaleString("en-US")));
  assert.ok(says(`${CASE_LIMITS.nesting} levels`));
  // A part past any of these is not read at all.
  for (const bound of ["10,000 entries", "2,147,483,648 bytes", "16,777,216 bytes", "4,096 bytes"])
    assert.ok(says(bound), bound);
});

// canon:a7ncz0 — The id grammar
test("the ids it shows of a case and a project are opaque, as every one made now is", () => {
  const shown = TEXT.match(/\b(?:CASE|PROJ)-\d{4}-[a-z0-9-]+/g) ?? [];
  assert.ok(shown.length > 0);
  for (const id of shown) assert.match(id, /^(?:CASE|PROJ)-\d{4}-[a-z0-9]{16}$/);
});

test("it states the path of every kind of file", () => {
  const X = digest("x");
  const entries: { readonly [K in CaseFileEntry["is"]]: Extract<CaseFileEntry, { is: K }> | object } = {
    case_document: {},
    case_signature: {},
    complete_edition: {},
    finding: { finding: "lease" },
    finding_signature: { finding: "lease" },
    original: { material: MINUTES },
    extracted_text: { material: MINUTES },
    copy: { material: MINUTES },
    material_signature: { material: MINUTES },
    attestation: { material: MINUTES, sha256: X },
    container: { material: MINUTES, sha256: X },
    calculation_input: { sha256: X },
    workbook: { sha256: X },
    rule_list: { sha256: X },
    place_profile: { sha256: X },
  };
  assert.ok(says(`\`${MANIFEST_PATH}\``));
  for (const [is, named] of Object.entries(entries)) {
    const path = at({ is, ...named } as CaseFileEntry);
    const told = path.replace("/lease/", "/<finding>/").replace(MINUTES, "<material>").replace(X, "<digest>");
    assert.ok(says(`\`${told}\``), told);
  }
});

test("it names every publication check, every departure of a manifest, and every field of a case", async () => {
  for (const check of [...CHECKS.document, ...CHECKS.stated, ...CHECKS.record]) assert.ok(says(`\`${check}\``), check);
  const departures: Readonly<Record<ManifestFaultCode, true>> = {
    manifest_other_case: true,
    path_refused: true,
    part_differs: true,
    file_missing: true,
    file_differs: true,
    file_unexplained: true,
    original_listed: true,
  };
  for (const code of Object.keys(departures)) assert.ok(says(`\`${code}\``), code);

  const doc = calculated(calculation(), workbook());
  const { manifest } = await pack(doc);
  const names = new Set<string>();
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) value.forEach(walk);
    else if (typeof value === "object" && value !== null)
      for (const [name, one] of Object.entries(value)) {
        names.add(name);
        walk(one);
      }
  };
  const unnamed = unnamedMinutes([{ by: "project", day: day("2024-03-05") }]);
  const strength = caseOf().findings[0]?.strength ?? assert.fail("the case has no finding");
  const first = {
    inquiry: "INQ-2026-0071-asked-before" as Id<"INQ">,
    claim: "It was asked",
    role: "supporting",
    strength,
  } as const;
  const previous = {
    edition: 1,
    document: digest("the first"),
    preparedAt: instant(),
    title: "Rent",
    findings: [first],
  };
  const second = caseOf({ edition: 2, previous });
  const side = { at: { to: "leg", finding: "lease", leg: 0 }, says: "Approved" } as const;
  const disclosed = {
    findings: ["lease"],
    acknowledged: { by: { level: "team" }, at: instant() },
    publisherSays: null,
  } as const;
  const contradictions: readonly DisclosedContradiction[] = [
    { ...disclosed, standing: "in_tension", sides: [side, { notCarried: true }] },
    { ...disclosed, standing: "not_shown", sides: [side] },
  ];
  const standings: Readonly<Record<ContradictionStanding, true>> = {
    in_tension: true,
    explained: true,
    held_irreconcilable: true,
    not_shown: true,
  };
  for (const standing of Object.keys(standings)) assert.ok(says(`\`${standing}\``), standing);
  walk(contradictions);
  walk(OPENED);
  walk(JUDGED);
  for (const as of ["shownTheirs", "unconfirmed"]) assert.ok(says(as), as);
  for (const value of [doc, manifest, caseOf({ materials: [minutes(), photo()] }), unnamed, second, registerRow()])
    walk(value);
  // The names a recipe gives its own inputs are its writer's, and the engine's own step fields are the engine's.
  const steps = ["from", "where", "test", "field", "part", "whole", "op", "as", "kind"];
  const untold = [...names].filter((name) => !steps.includes(name) && !new RegExp(`\\b${name}\\b`).test(TEXT));
  assert.deepEqual(untold, []);
});

// canon:31kwke — Attribution level
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
test("it says what a credit's name is at each level, which legs support a source not named, and where every fact of a leg is taken from", () => {
  for (const words of [
    "At `cover` the name is the member's cover",
    "never to be a legal name",
    "A document shown to be genuine needs nobody's word",
    "At `name` it is the handle",
    "has the same `role` as that leg and counts on some axis",
    "from the documents it rests on; and what it inherits, from the finding or the edition it rests on. Of a source not named only",
  ])
    assert.ok(says(words), words);
});

test("its digests and statements, followed by hand, are those of a real case", async () => {
  const doc = caseOf();
  const { manifest, files } = await pack(doc);
  const [part] = manifest.parts;
  const lines = manifest.files.map(({ path, sha256: sha, bytes }) => `${path} ${sha} ${bytes}\n`).join("");
  assert.equal(part?.sha256, sha256(lines));
  const { address } = passage(MINUTES, SIGNED);
  const extent = JSON.stringify({
    kind: "pdf-page",
    page: PAGE_3.kind === "pdf-page" ? PAGE_3.page : null,
    rect: null,
  });
  assert.equal(address, sha256(JSON.stringify({ capture_sha: MINUTES, chain: null, extent, v: 1 })));
  assert.ok(writeCaseDocument(doc).startsWith("civicsmith-case/1\n"));
  // Signed again from the words of the specification alone, the signature is the one the file has: Ed25519 always
  // gives one signature for one message.
  const statement = `bio-ratify-case ${doc.case} 1 ${manifest.document}\n`;
  assert.equal(
    await OWNER.sign(new TextEncoder().encode(statement)),
    Buffer.from(files.get(at({ is: "case_signature" })) ?? []).toString(),
  );
  const key = calculation();
  const inputs = Object.fromEntries(key.inputs.map(({ name, sha256: sha }) => [name, sha]));
  const { canonicalJson } = await import("@civicsmith/kernel-grammar");
  assert.equal(
    key.resultKey,
    sha256(canonicalJson({ recipe: key.recipe as never, inputs, method_version: "bio-calc/1" })),
  );
});
