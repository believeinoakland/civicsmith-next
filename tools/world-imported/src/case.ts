// Another team's case as that team's copy publishes it: a sound case of three findings with real bytes and real
// signatures by throwaway keys, the archives it is packed in, and what the cases change in it.
import assert from "node:assert/strict";
import { evaluate, type Recipe, type TableInput } from "@civicsmith/found-calc";
import { contentAddress, readExtent } from "@civicsmith/found-passages";
import {
  caseRatifyStatement,
  NS_RATIFY,
  normalizeKey,
  ratifyStatement,
  type SshPublicKey,
  sha256Hex,
} from "@civicsmith/found-signatures";
import { type Id, type Instant, type Outcome, type Sha256Hex, sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
import { freezeStrength, gradeFinding, readLegTarget } from "@civicsmith/slice-basis";
import {
  CASE_FORMAT,
  type CaseDocument,
  CHECKS_VERSION,
  chainFacts,
  type LensStatement,
  lensFingerprint,
  type Sentence,
  writeCaseDocument,
  writeCompleteEdition,
  writeFinding,
} from "@civicsmith/slice-case-document";
import {
  type CaseLeg,
  type CaseLegFacts,
  type ChainFinding,
  calculationKey,
  calculationResults,
  type Material,
  type RecipeCalculation,
  writeCalculationInput,
} from "@civicsmith/slice-case-facts";
import {
  type CaseFileEntry,
  caseFilePath,
  MANIFEST_PATH,
  type Manifest,
  type ManifestFile,
  partDigest,
  writeExtractedText,
  writeManifest,
} from "@civicsmith/slice-case-judging";
import { zipped } from "./zip.ts";

function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${JSON.stringify(outcome)}`);
  return outcome.value;
}

// ---- keys ----

const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);
const joined = (...all: readonly Uint8Array[]): Uint8Array => new Uint8Array(all.flatMap((one) => [...one]));
const u32 = (n: number): Uint8Array => new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const field = (given: string | Uint8Array): Uint8Array => {
  const its = typeof given === "string" ? bytes(given) : given;
  return joined(u32(its.length), its);
};
const base64 = (given: Uint8Array): string => btoa(String.fromCharCode(...given));

export type Key = { readonly key: SshPublicKey; readonly wire: Uint8Array; readonly priv: CryptoKey };

export async function newKey(): Promise<Key> {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const raw = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  const wire = joined(field("ssh-ed25519"), field(raw));
  const key = normalizeKey(base64(wire));
  assert.ok(key !== null);
  return { key, wire, priv: pair.privateKey };
}

export async function sign(by: Key, namespace: string, message: Uint8Array): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-512", message));
  const over = joined(bytes("SSHSIG"), field(namespace), field(""), field("sha512"), field(hash));
  const signature = new Uint8Array(await crypto.subtle.sign("Ed25519", by.priv, over));
  const blob = joined(
    bytes("SSHSIG"),
    u32(1),
    field(by.wire),
    field(namespace),
    field(""),
    field("sha512"),
    field(joined(field("ssh-ed25519"), field(signature))),
  );
  return `-----BEGIN SSH SIGNATURE-----\n${base64(blob).replace(/(.{70})/g, "$1\n")}\n-----END SSH SIGNATURE-----\n`;
}

export const overDigest = (digest: string) => {
  const read = sha256Hex(digest);
  assert.ok(read !== null);
  return read;
};

// ---- the evidence ----

const EVIDENCE = new Map<Sha256Hex, Uint8Array>();
export function keep(given: string | Uint8Array): Sha256Hex {
  const its = typeof given === "string" ? bytes(given) : given;
  const digest = sha256(its);
  EVIDENCE.set(digest, its);
  return digest;
}
export const bytesOf = (digest: Sha256Hex): Uint8Array => EVIDENCE.get(digest) ?? assert.fail("bytes of no fixture");

const read = readExtent({ kind: "pdf-page", ref: "page 4", page: 3 });
const PAGE = read.ok ? read.extent : assert.fail("no extent");
export const APPROVED = "The Board approved the lease on March 3, 2024, for $4,200.";
export const SIGNED = "Signed for the Port of Oakland.";
export const MINUTES = keep("the minutes of the Port Board, as they were published");
const MINUTES_TEXT = keep(writeExtractedText([{ extent: PAGE, text: `Item 7. ${APPROVED} Adjourned.` }]));
export const LEASE = keep("the lease, as it was signed");
const LEASE_TEXT = keep(writeExtractedText([{ extent: PAGE, text: SIGNED }]));
/** A document this case only names, by its digest. */
export const LETTER_BYTES = bytes("a letter the case names and does not carry");
export const LETTER = sha256(LETTER_BYTES);

export const AT = "2026-09-01T10:00:00Z" as Instant;
export const ANA = { level: "name", name: "ana-ruiz" } as const;
const target = (given: Record<string, unknown>) => {
  const made = readLegTarget(given);
  return made.ok ? made.value : assert.fail(JSON.stringify(made));
};
const facts = (over: Partial<CaseLegFacts> = {}): CaseLegFacts =>
  ({
    own: { capture: [{ kind: "document_capture", letter: "B" }], connection: [{ kind: "edge", letter: "B" }] },
    hunch: false,
    independentOf: [],
    applied: [],
    ...over,
  }) as CaseLegFacts;
export const leg = (capture: Sha256Hex, document: string, quoted: string, over: Partial<CaseLeg> = {}): CaseLeg => {
  const address = contentAddress(capture, PAGE, null, sha256);
  return {
    target: target({ kind: "content", document, address }),
    version: { capture },
    passages: [{ capture, extent: PAGE, chain: null, quoted, address }],
    role: "supports",
    ground: null,
    facts: facts(),
    ...over,
  } as CaseLeg;
};
const legOn = (inquiry: string): CaseLeg =>
  ({
    target: target({ kind: "inquiry", inquiry }),
    role: "supports",
    ground: null,
    facts: facts({ own: { capture: [], connection: [{ kind: "edge", letter: "B" }] } } as never),
  }) as CaseLeg;

const MINUTES_ID = "INFO-2026-2b8d4k6m9p3r5t7w";
const LEASE_ID = "INFO-2026-0002-port-lease";
const LETTER_ID = "INFO-2026-0003-port-letter";
export const material = (sha: Sha256Hex, id: string, title: string, text: Sha256Hex | null): Material =>
  ({
    is: "document",
    sha256: sha,
    document: id,
    title,
    text,
    custody: [{ who: { named: "City Clerk" }, did: "published it", at: "2024-03-04T09:00:00Z" }],
    travels: text === null ? { as: "fingerprint" } : { as: "whole", container: null },
    author: { named: "City Clerk" },
    source: { named: "Port of Oakland", basis: "published_it" },
    origin: `https://example.org/${id}`,
    cutFromServed: false,
    archivedCopy: null,
    attestations: [{ by: "project", at: AT }],
    selfAttested: { by: ANA, at: AT, reason: "The page takes no archive" },
    captureGrade: "B",
    releases: [],
    sealed: false,
  }) as unknown as Material;

// ---- the case ----

export const LEASED = "INQ-2026-0001-harbor-lease" as Id<"INQ">;
export const DREDGED = "INQ-2026-0002-dredging-cost" as Id<"INQ">;
export const LOCKED = "INQ-2026-0003-gate-locked" as Id<"INQ">;
export const CASE = "CASE-2026-4k7m2p9qa3xtn6bw" as Id<"CASE">;
export const TEAM = "harbor-watch" as TeamSlug;

export const finding = (over: Partial<ChainFinding> = {}): ChainFinding => ({
  key: "lease",
  inquiry: LEASED,
  question: "Was the harbor lease put to a vote?",
  version: "first",
  claim: "The lease was approved without a vote",
  againstOffice: null,
  falsifier: { stated: "Minutes that record a vote" },
  legs: [leg(MINUTES, MINUTES_ID, APPROVED), legOn(LOCKED)],
  grounds: [],
  independence: { state: "not_asked", shared: [] },
  appliedToClaim: [],
  concludedUnder: "in_force",
  dividedFrom: null,
  ...over,
});
export const dredging = (over: Partial<ChainFinding> = {}): ChainFinding =>
  finding({
    key: "dredging",
    inquiry: DREDGED,
    question: "What did the dredging cost?",
    claim: "The dredging was paid by the tenant",
    legs: [leg(LEASE, LEASE_ID, SIGNED), legOnShare],
    ...over,
  });
/** The finding the first rests on, which the case publishes no strength of. */
export const gate = (over: Partial<ChainFinding> = {}): ChainFinding =>
  finding({
    key: "gate",
    inquiry: LOCKED,
    question: "Was the gate locked?",
    claim: "The gate was locked",
    legs: [leg(MINUTES, MINUTES_ID, APPROVED)],
    ...over,
  });
/** A leg on the letter that the case names by its digest alone. */
export const legOnLetter = (): CaseLeg => leg(LETTER, LETTER_ID, "The clerk wrote on March 5.");
/** A leg on a finding of an edition of the team's that is being brought its case. */
export const legOnOurs = (ours: {
  readonly case: string;
  readonly edition: number;
  readonly finding: string;
}): CaseLeg =>
  ({
    target: target({
      kind: "imported_finding",
      imported: "IMPE-2026-4k7m2p9qa3xtn6bw",
      edition: ours.edition,
      finding: ours.finding,
    }),
    accepted: {
      manifest: sha256("the manifest of another case"),
      address: "https://oakland.example.org/public/cases",
      strength: {
        capture: { state: "graded", letter: "B", sourceWithheld: false },
        connection: { state: "graded", letter: "B", sourceWithheld: false },
        testimony: { state: "unrated", letter: null },
      },
      team: "oakland-team",
      case: ours.case,
      edition: ours.edition,
      shownTheirs: true,
      recreated: "recreated",
      missing: [],
      unconfirmed: [],
      accepted: { by: ANA, at: AT, reason: "It recreated" },
      openIssues: [],
    },
    role: "supports",
    ground: null,
    facts: facts({ own: { capture: [], connection: [{ kind: "edge", letter: "B" }] } } as never),
  }) as unknown as CaseLeg;

const RENTS: TableInput = {
  fields: [
    { name: "berth", type: "string" },
    { name: "waived", type: "boolean" },
    { name: "amount", type: "number", currency: "USD", locale: "en-US" },
  ],
  rows: [
    { berth: "1", waived: true, amount: "1,050,000" },
    { berth: "2", waived: false, amount: "3,000,000" },
  ],
};
const SHARE: Recipe = {
  method: "bio-calc/1",
  inputs: [{ name: "rents", kind: "table" }],
  steps: [
    { as: "waived", op: "select", from: "rents", where: [{ field: "waived", test: "eq", value: true }] },
    { as: "share", op: "share", part: "waived", whole: "rents", field: "amount" },
  ],
  output: "share",
};
const RENTS_FILE = keep(writeCalculationInput(RENTS));
export const CALCULATION = "CALC-2026-0001-lease-share" as Id<"CALC">;
const legOnShare: CaseLeg = {
  target: target({ kind: "calculation", calculation: CALCULATION }),
  role: "supports",
  ground: null,
  facts: facts(),
} as CaseLeg;
function share(): RecipeCalculation {
  const evaluation = evaluate(SHARE, { rents: RENTS }, {});
  const made = {
    calculation: CALCULATION,
    question: "What share of the rent was waived?",
    terms: { counts: "The rent of each berth", population: null, definition: null, measuresOn: null },
    period: { value: "2024", precision: "edtf", zone: "America/Los_Angeles" },
    kind: "share",
    recipe: SHARE,
    methodNote: null,
    settings: { calendar: null, identifiers: [] },
    moneyFacts: null,
    inputs: [
      {
        name: "rents",
        readFrom: [LEASE],
        people: false,
        is: "table",
        figure: null,
        sha256: RENTS_FILE,
        carried: true,
      },
    ],
    results: evaluation.ok ? calculationResults(evaluation) : assert.fail(),
    workbook: null,
    method: "bio-calc/1",
    recomputed: "agrees",
    disclosed: null,
  } as unknown as RecipeCalculation;
  return { ...made, resultKey: calculationKey(made.recipe, made.inputs, made.method) };
}

export const statement = (id: string, text = `Read the Port's summaries closely (${id}).`): LensStatement => ({
  id,
  kind: "scrutiny",
  subject: "the Port",
  text,
  justification: "Two were corrected last year.",
  citations: [],
  withheld: 0,
});
export const lens = (...statements: readonly LensStatement[]): CaseDocument["lens"] => ({
  sets: statements.length === 0 ? [] : [{ set: "port", revision: 1, scope: "team" }],
  statements,
  fingerprint: lensFingerprint(statements),
  pinsNotAdopted: [],
});

const said = (text: string): Sentence => ({ text, cites: [{ to: "finding", finding: "lease" }], as: "fact" });
const own = (text: string): Sentence => ({ text, cites: [], as: "own_reason" });

export type Changes = Partial<Omit<CaseDocument, "findings">>;
/** The case, with what a test changes in it; the edition before it, where there was one. */
export function caseOf(over: Changes = {}, previous: CaseDocument | null = null): CaseDocument {
  const searched = {
    outcome: "searched",
    subjects: 1,
    looked: 1,
    neverLooked: 0,
    undetermined: 0,
    unidentified: 0,
    lastLooked: AT,
  } as const;
  const made: CaseDocument = {
    format: CASE_FORMAT,
    language: "en",
    method: { grading: "civicsmith-grading/1", checks: CHECKS_VERSION },
    team: { slug: TEAM, address: "https://harbor.example.org/" },
    case: CASE,
    edition: previous === null ? 1 : previous.edition + 1,
    project: "PROJ-2026-4k7m2p9qa3xtn6bw" as Id<string>,
    title: "The harbor lease",
    addressed: { to: "the Port Board", for: "a public vote" },
    area: "Port and harbor",
    risk: "undetermined",
    stakes: { team: null, matter: null },
    relatedWork: [],
    previous:
      previous === null
        ? null
        : {
            edition: previous.edition,
            document: sha256(writeCaseDocument(previous)),
            preparedAt: previous.preparedAt,
            title: previous.title,
            findings: previous.findings.map(({ key, role, strength }) => {
              const { inquiry, claim } = previous.chain.find((one) => one.key === key) ?? assert.fail();
              return { inquiry, claim, role, strength };
            }),
          },
    publisher: ANA,
    preparedAt: AT,
    statementWriter: { by: ANA, from: "draft" },
    acknowledgments: { read: [], leftOut: { writer: 1, publisher: 0, undetermined: 0 }, draft: null },
    statements: {
      says: [said("The lease was approved without a vote.")],
      why_this_subject: [own("Nobody else was looking at it.")],
      scope: [own("It covers one lease.")],
      left_out: [own("We left out what we could not check.")],
      acknowledgment: [own("We went in expecting carelessness.")],
      what_changed: previous === null ? [] : [own("We corrected the date of the vote.")],
    },
    account: [
      {
        text: "The Board approved the lease on March 3, 2024.",
        cites: [{ to: "leg", finding: "lease", leg: 0 }],
        as: "fact",
      },
    ],
    machineDrafts: [],
    exclusions: [],
    bar: { capture: "B", connection: "C", declaredAt: AT, reason: "Others must be able to check it" },
    findings: [],
    chain: [finding(), dredging(), gate()],
    materials: [
      material(MINUTES, MINUTES_ID, "Minutes of the Port Board", MINUTES_TEXT),
      { ...material(LEASE, LEASE_ID, "Lease 12", LEASE_TEXT), selfAttested: null } as Material,
    ],
    calculations: [share()],
    searched: {
      at: AT,
      levels: { meaning: searched, content: searched, documents: searched, internet: searched },
      looks: [],
    },
    timeline: { theyDid: [], weDid: [] },
    actions: [],
    determinations: [],
    outcomes: [],
    lens: lens(),
    contradictions: [],
    people: [],
    ties: [{ by: ANA, at: AT, signs: true, ties: [] }],
    comments: [],
    thinking: [],
    ...over,
  };
  const inChain = (key: string) => made.chain.find((one) => one.key === key);
  const members = [
    ["lease", "relied_on"],
    ["dredging", "supporting"],
  ] as const;
  return {
    ...made,
    findings: members.flatMap(([key, role]) => {
      const one = inChain(key);
      if (one === undefined) return [];
      const graded = gradeFinding(made.method.grading, chainFacts(made), key);
      assert.ok(graded.ok);
      return [
        {
          key,
          role,
          edition: 1,
          sha256: sha256(writeFinding(one, made.format)),
          strength: freezeStrength(graded.value),
        },
      ];
    }),
  };
}
/** The material of the letter, named by its digest alone. */
export const letter = (): Material =>
  ({ ...material(LETTER, LETTER_ID, "A letter of the clerk's", null), selfAttested: null }) as Material;
/** A document larger than one piece of a file, and a leg on it. */
export function survey(): { readonly material: Material; readonly leg: CaseLeg } {
  const [id, says] = ["INFO-2026-0004-port-survey", "The survey found nine berths."];
  const digest = keep(new Uint8Array(9 * 1024 * 1024).fill(65));
  const text = keep(writeExtractedText([{ extent: PAGE, text: says }]));
  return {
    material: { ...material(digest, id, "The survey of the berths", text), selfAttested: null } as Material,
    leg: leg(digest, id, says),
  };
}

// ---- the case file ----

export type Packed = {
  readonly document: CaseDocument;
  readonly text: string;
  readonly manifest: Manifest;
  readonly manifestText: string;
  readonly files: ReadonlyMap<string, Uint8Array>;
  /** The archives, a file to its part. */
  readonly parts: readonly Uint8Array[];
};
export const pathOf = (entry: CaseFileEntry): string => caseFilePath(entry);
export type Packing = {
  /** Which part a file is in, from one. */
  readonly partOf?: (path: string) => number;
  /** The keys the manifest lists, the signer's alone where not given. */
  readonly keys?: readonly SshPublicKey[];
};

export async function pack(document: CaseDocument, by: Key, { partOf = () => 1, keys = [by.key] }: Packing = {}) {
  const text = writeCaseDocument(document);
  const files = new Map<string, Uint8Array>([[pathOf({ is: "case_document" }), bytes(text)]]);
  const put = async (entry: CaseFileEntry, statement: Uint8Array) =>
    files.set(pathOf(entry), bytes(await sign(by, NS_RATIFY, statement)));
  await put({ is: "case_signature" }, caseRatifyStatement(document.case, document.edition, overDigest(sha256(text))));
  for (const one of document.chain) {
    const written = writeFinding(one, document.format);
    files.set(pathOf({ is: "finding", finding: one.key }), bytes(written));
    await put({ is: "finding_signature", finding: one.key }, ratifyStatement(one.inquiry, overDigest(sha256(written))));
  }
  for (const { sha256: sha, text: extracted, document: id, travels } of document.materials) {
    if (travels.as === "whole") {
      files.set(pathOf({ is: "original", material: sha }), bytesOf(sha));
      if (extracted !== null) files.set(pathOf({ is: "extracted_text", material: sha }), bytesOf(extracted));
      if (travels.container !== null)
        files.set(pathOf({ is: "container", material: sha, sha256: travels.container }), bytesOf(travels.container));
    }
    await put({ is: "material_signature", material: sha }, ratifyStatement(id, overDigest(sha)));
  }
  for (const { inputs } of document.calculations)
    for (const { sha256: sha } of inputs)
      if (sha !== null) files.set(pathOf({ is: "calculation_input", sha256: sha }), bytesOf(sha));
  for (const { rules = [] } of document.determinations)
    for (const rule of rules)
      if (!("none" in rule))
        for (const entry of [
          { is: "rule_list", sha256: rule.list.sha256 },
          { is: "place_profile", sha256: rule.by.place.sha256 },
        ] as const)
          files.set(pathOf(entry), bytesOf(entry.sha256));
  files.set(
    pathOf({ is: "complete_edition" }),
    bytes(writeCompleteEdition(document, sha256(text), keys, "Harbor Watch")),
  );
  const listed = [...files]
    .map(([path, its]): ManifestFile => ({ path, sha256: sha256(its), bytes: its.length, part: partOf(path) }))
    .sort((a, b) => (a.path < b.path ? -1 : 1));
  const count = Math.max(...listed.map(({ part }) => part));
  const manifest: Manifest = {
    format: CASE_FORMAT,
    team: document.team.slug,
    displayName: "Harbor Watch",
    case: document.case,
    edition: document.edition,
    document: sha256(text),
    keys,
    parts: Array.from({ length: count }, (_, n) => partDigest(listed.filter(({ part }) => part === n + 1))),
    files: listed,
  };
  return packed(document, manifest, files);
}
async function packed(document: CaseDocument, manifest: Manifest, files: ReadonlyMap<string, Uint8Array>) {
  const manifestText = writeManifest(manifest);
  const parts: Uint8Array[] = [];
  for (const [n] of manifest.parts.entries()) {
    const inPart = manifest.files.flatMap(({ path, part }) => {
      const its = files.get(path);
      return part === n + 1 && its !== undefined ? [[path, its] as const] : [];
    });
    parts.push(zipped([[MANIFEST_PATH, bytes(manifestText)] as const, ...inPart]));
  }
  return { document, text: writeCaseDocument(document), manifest, manifestText, files, parts } satisfies Packed;
}
/** The same case file with some of its files other than they were, or gone, and the manifest as it was. */
export function tampered(given: Packed, changes: Readonly<Record<string, string | null>>): Promise<Packed> {
  const files = new Map(given.files);
  for (const [path, now] of Object.entries(changes)) {
    assert.ok(files.has(path), `${path} is in the case file`);
    if (now === null) files.delete(path);
    else files.set(path, bytes(now));
  }
  return packed(given.document, given.manifest, files);
}
