// Makers of a sound case, of one that uses every form the format has, and of what the tests change in them.
import assert from "node:assert/strict";
import { evaluate, type Figure, type Recipe, type TableInput } from "@civicsmith/found-calc";
import { contentAddress, type Extent, readExtent } from "@civicsmith/found-passages";
import { normalizeKey, type SshPublicKey } from "@civicsmith/found-signatures";
import {
  type Id,
  type Instant,
  parseInstant,
  parseSha256,
  parseTeamSlug,
  type Sha256Hex,
  sha256,
} from "@civicsmith/kernel-grammar";
import {
  type FrozenStrength,
  freezeStrength,
  gradeFinding,
  type LegTarget,
  readLegTarget,
} from "@civicsmith/slice-basis";
import {
  CASE_FORMAT,
  type CalculationInput,
  type CaseDay,
  type CaseDetermination,
  type CaseDocument,
  type CaseLeg,
  type CaseLegFacts,
  type CaseOutcome,
  CHECKS_VERSION,
  type ChainFinding,
  type CheckFault,
  type CitedPassage,
  type CitedStandard,
  calculationKey,
  calculationResults,
  chainFacts,
  checkCaseDocument,
  type DocumentCheck,
  type LensStatement,
  type LevelSearched,
  lensFingerprint,
  type Material,
  type NormJudged,
  type RecipeCalculation,
  type RegisterExtract,
  type SelfAttested,
  type Sentence,
  type UnnamedSource,
  type WorkbookCalculation,
  writeCalculationInput,
  writeCaseDocument,
  writeFinding,
} from "../contract.ts";

export function digest(text: string): Sha256Hex {
  const read = parseSha256(sha256(text));
  assert.ok(read.ok);
  return read.value;
}
export function instant(text = "2026-09-01T10:00:00Z"): Instant {
  const read = parseInstant(text);
  assert.ok(read.ok);
  return read.value;
}
export function extent(value: unknown): Extent {
  const read = readExtent(value);
  assert.ok(read.ok);
  return read.extent;
}
export function target<K extends LegTarget["kind"]>(value: { kind: K } & Record<string, unknown>) {
  const read = readLegTarget(value);
  if (!read.ok) assert.fail(`refused with ${read.code} at ${read.field}`);
  return read.value as Extract<LegTarget, { kind: K }>;
}

export const KEY = normalizeKey("AAAAC3NzaC1lZDI1NTE5AAAAIAABAgMEBQYHCAkKCwwNDg8QERITFBUWFxgZGhscHR4f") as SshPublicKey;

export const MINUTES = digest("the minutes");
export const LEASE = digest("the lease");
export const MINUTES_TEXT = digest("the minutes, as text");
export const LEASE_TEXT = digest("the lease, as text");
export const PAGE_3 = extent({ kind: "pdf-page", ref: "page 4", page: 3 });

export const passage = (capture: Sha256Hex, quoted: string, over: Partial<CitedPassage> = {}): CitedPassage => {
  const made = { capture, extent: PAGE_3, chain: null, quoted, ...over };
  return { ...made, address: over.address ?? contentAddress(made.capture, made.extent, made.chain, sha256) };
};
export const facts = (over: Partial<CaseLegFacts> = {}): CaseLegFacts => ({
  own: { capture: [{ kind: "document_capture", letter: "B" }], connection: [{ kind: "edge", letter: "B" }] },
  hunch: false,
  independentOf: [],
  applied: [],
  ...over,
});
type ContentLeg = Extract<CaseLeg, { passages: unknown }>;
export const contentLeg = (
  capture: Sha256Hex,
  document: string,
  quoted: string,
  over: Partial<Pick<CaseLeg, "role" | "ground" | "facts">> & Partial<Pick<ContentLeg, "version" | "passages">> = {},
): ContentLeg => {
  const passages = over.passages ?? [passage(capture, quoted)];
  return {
    role: "supports",
    ground: null,
    facts: facts(),
    version: { capture },
    ...over,
    passages,
    target: target({ kind: "content", document, address: (passages[0] ?? passage(capture, quoted)).address }),
  };
};
/** That an owner relies on a document that something outside the team does not confirm. */
export const RELIED_ON: SelfAttested = {
  by: { level: "name", name: "ana-ruiz" },
  at: instant(),
  reason: "The clerk's page takes no archive",
};
type Documentary = Extract<Material, { readonly releases: unknown }>;
/** A document that is self-attested only, unless all that would confirm it is given. */
export const document = (
  sha: Sha256Hex,
  id: string,
  over: { readonly [K in Documentary extends infer D ? (D extends unknown ? keyof D : never) : never]?: unknown } = {},
): Documentary => {
  const vouched = (over.attestations ?? []) as readonly { readonly by: string }[];
  const hasOne = (wanted: string): boolean => vouched.some(({ by }) => by === wanted);
  const confirmed = hasOne("timestamp") && (hasOne("archive") || over.origin === null);
  return {
    is: "document",
    sha256: sha,
    document: id as Id<string>,
    title: "Minutes of the Port Board",
    text: null,
    custody: [{ who: { named: "City Clerk" }, did: "published it", at: instant("2024-03-04T09:00:00Z") }],
    travels: { as: "whole", container: null },
    author: { named: "City Clerk" },
    source: { named: "Port of Oakland", basis: "published_it" },
    origin: `https://example.org/${id}`,
    archivedCopy: null,
    attestations: [{ by: "project", at: instant() }],
    selfAttested: confirmed ? null : RELIED_ON,
    captureGrade: "B",
    releases: [],
    ...over,
  } as Documentary;
};

export const said = (text: string, over: Partial<Sentence> = {}): Sentence => ({
  text,
  cites: [{ to: "finding", finding: "lease" }],
  as: "fact",
  ...over,
});
/** Material in the order of its digests, as a case with an unnamed source lists it. */
export const inOrder = (materials: readonly Material[]): readonly Material[] =>
  [...materials].sort((one, other) => (one.sha256 < other.sha256 ? -1 : 1));
/** What says that an edition was deleted, as the next one states it. */
export const DELETED = { entry: 4, on: "2026-09-04", ground: "court_order" } as const;
/** A day by itself, as a case may state one. */
export const day = (written: string): CaseDay => written as CaseDay;
/** A letter from a source the case does not name, which came in on March 9, 2024. */
export const unnamed = (
  sha: Sha256Hex,
  over: Partial<Extract<Material, { readonly source: UnnamedSource }>> = {},
): Extract<Material, { readonly source: UnnamedSource }> => ({
  is: "member_document",
  sha256: sha,
  document: "INFO-2026-7h3k9m2x5q8d4w6r" as Id<string>,
  title: "A letter about the lease",
  text: null,
  custody: [
    { who: { withheld: true, reason: "They fear for their job" }, did: "handed it over", day: day("2024-03-09") },
  ],
  travels: { as: "cleaned_copy", copy: digest("the cleaned letter"), nothingToClean: false },
  author: { withheld: true, reason: "They fear for their job" },
  source: {
    withheld: true,
    reason: "They fear for their job",
    knows: { words: "They kept the file" },
    genuine: null,
    receipts: [{ fingerprint: digest("a receipt"), day: day("2024-03-09") }],
  },
  origin: null,
  archivedCopy: null,
  attestations: [
    { by: "project", day: day("2024-03-09") },
    { by: "timestamp", authority: "An authority", day: day("2024-03-10"), token: digest("a token") },
    {
      by: "member",
      day: day("2024-03-09"),
      knowsSource: true,
      credit: { level: "cover", name: "Heron" },
      signed: null,
    },
  ],
  selfAttested: null,
  captureGrade: "B",
  releases: [],
  earlierTimestamp: "left_out",
  ...over,
});
export const MINUTES_ID = "INFO-2026-0001-port-minutes";
export const LEASE_ID = "INFO-2026-0002-port-lease";
export const QUESTION = "INQ-2026-0001-harbor-lease" as Id<"INQ">;
export const DREDGING = "INQ-2026-0002-dredging-cost" as Id<"INQ">;
export const CLAIM = "The lease was approved without a vote";
export const ANA = { level: "name", name: "ana-ruiz" } as const;

export const finding = (over: Partial<ChainFinding> = {}): ChainFinding => ({
  key: "lease",
  inquiry: QUESTION,
  question: "Was the harbor lease put to a vote?",
  version: "first",
  claim: CLAIM,
  againstOffice: null,
  falsifier: { stated: "Minutes that record a vote" },
  legs: [
    contentLeg(MINUTES, MINUTES_ID, "The Board approved the lease on March 3, 2024, for $4,200."),
    contentLeg(LEASE, LEASE_ID, "Signed for the Port of Oakland."),
  ],
  grounds: [],
  independence: { state: "not_asked", shared: [] },
  appliedToClaim: [],
  concludedUnder: "in_force",
  dividedFrom: null,
  ...over,
});
export const level = (over: Partial<LevelSearched> = {}): LevelSearched => ({
  outcome: "searched",
  subjects: 2,
  looked: 2,
  neverLooked: 0,
  undetermined: 0,
  unidentified: 0,
  lastLooked: instant(),
  ...over,
});
const never = level({ outcome: "never_looked", subjects: 1, looked: 0, neverLooked: 1, lastLooked: null });

/** A case with the digests and strengths its own facts give, where it does not state others. */
export function caseOf(over: Partial<CaseDocument> = {}): CaseDocument {
  const slug = parseTeamSlug("harbor-watch");
  assert.ok(slug.ok);
  const made: CaseDocument = {
    format: CASE_FORMAT,
    language: "en",
    method: { grading: "civicsmith-grading/1", checks: CHECKS_VERSION },
    team: { slug: slug.value, address: "https://example.org/harbor-watch" },
    case: "CASE-2026-0001-harbor-lease" as Id<"CASE">,
    edition: 1,
    project: "PROJ-2026-4k7m2p9qa3xtn6bw" as Id<string>,
    title: "The harbor lease",
    addressed: { to: "the Port Board", for: "a public vote" },
    area: "Port and harbor",
    risk: "undetermined",
    stakes: { team: null, matter: null },
    relatedWork: [],
    previous: null,
    publisher: ANA,
    preparedAt: instant(),
    statementWriter: { by: ANA, from: "draft" },
    acknowledgments: { read: [], leftOut: { writer: 1, publisher: 0, undetermined: 0 }, draft: null },
    statements: {
      says: [said("The lease was approved without a vote.")],
      why_this_subject: [said("Nobody else was looking at it.", { cites: [], as: "own_reason" })],
      scope: [said("It covers one lease.", { cites: [], as: "own_reason" })],
      left_out: [said("We left out what others told us and we could not check.", { cites: [], as: "own_reason" })],
      acknowledgment: [said("We went in expecting carelessness.", { cites: [], as: "own_reason" })],
      what_changed: [],
    },
    account: [
      said("The Board approved the lease on March 3, 2024.", { cites: [{ to: "leg", finding: "lease", leg: 0 }] }),
    ],
    machineDrafts: [],
    exclusions: [],
    bar: { capture: "B", connection: "C", declaredAt: instant(), reason: "Others must be able to check it" },
    findings: [],
    chain: [finding()],
    materials: [
      document(MINUTES, MINUTES_ID, { text: MINUTES_TEXT }),
      document(LEASE, LEASE_ID, { title: "Lease 12", text: LEASE_TEXT, author: { named: "Port Counsel" } }),
    ],
    calculations: [],
    searched: {
      at: instant(),
      levels: { meaning: never, content: level(), documents: level(), internet: never },
      looks: [],
    },
    timeline: { theyDid: [], weDid: [] },
    actions: [],
    determinations: [],
    outcomes: [],
    lens: { sets: [], statements: [], fingerprint: lensFingerprint([]), pinsNotAdopted: [] },
    contradictions: [],
    people: [],
    ties: [{ by: ANA, at: instant(), signs: true, ties: [] }],
    comments: [],
    thinking: [],
    ...over,
  };
  if (over.findings !== undefined) return made;
  return { ...made, findings: [member(made, "lease")] };
}

/** A finding of a case as its own facts give it. */
export function member(doc: CaseDocument, key: string, role: "relied_on" | "supporting" = "relied_on") {
  const found = doc.chain.find((one) => one.key === key);
  assert.ok(found);
  const read = gradeFinding(doc.method.grading, chainFacts(doc), key);
  assert.ok(read.ok);
  return {
    key,
    role,
    edition: 1,
    sha256: sha256(writeFinding(found, doc.format)),
    strength: freezeStrength(read.value),
  };
}

/** Whether a check found a fault, and each fault's place without what it leaves `null`. */
export const faultsOf = (doc: CaseDocument, check: DocumentCheck): Partial<CheckFault>[] =>
  checkCaseDocument(doc)
    .filter((one) => one.check === check)
    .map(({ check: _, ...at }) => Object.fromEntries(Object.entries(at).filter(([, value]) => value !== null)));

/** The facts beneath a case's page, to be changed and put back under it. */
export function withFacts(doc: CaseDocument, change: (facts: Record<string, unknown>) => void): string {
  const text = writeCaseDocument(doc);
  const at = text.lastIndexOf("\n", text.length - 2) + 1;
  const parsed = JSON.parse(text.slice(at)) as Record<string, unknown>;
  change(parsed);
  return `${text.slice(0, at)}${JSON.stringify(parsed)}\n`;
}

export const statement = (over: Partial<LensStatement> = {}): LensStatement => ({
  id: "s1",
  kind: "scrutiny",
  subject: "the Port",
  text: "Read the Port's own summaries closely.",
  justification: "Two were corrected last year.",
  citations: ["https://example.org/corrections"],
  withheld: 1,
  ...over,
});
export const CALCULATION = "CALC-2026-0001-lease-share" as Id<"CALC">;
/** The rents of four berths, one of them waived: a quarter of 4,200,000 dollars. */
export const RENTS: TableInput = {
  fields: [
    { name: "berth", type: "string" },
    { name: "waived", type: "boolean" },
    { name: "amount", type: "number", currency: "USD", locale: "en-US" },
  ],
  rows: [
    { berth: "1", waived: true, amount: "1,050,000" },
    { berth: "2", waived: false, amount: "3,000,000" },
    { berth: "3", waived: false, amount: "150,000" },
    { berth: "4", waived: false, amount: "0" },
  ],
};
export const SHARE: Recipe = {
  method: "bio-calc/1",
  inputs: [{ name: "rents", kind: "table" }],
  steps: [
    { as: "waived", op: "select", from: "rents", where: [{ field: "waived", test: "eq", value: true }] },
    { as: "share", op: "share", part: "waived", whole: "rents", field: "amount" },
  ],
  output: "share",
};
export const RENTS_FILE = writeCalculationInput(RENTS);
export const RATE: Figure = { value: "93.5", sign: "+", precision: "exact", currency: "USD", asRead: "$93.50 a yard" };
export const RATE_FILE = writeCalculationInput(RATE);
/** An input of a calculation: with no more said the table of rents, or the rate where it is a figure; and with neither
 *  its digest nor its figure where it is not carried. */
export const input = (
  over: {
    readonly [K in keyof CalculationInput]?: CalculationInput[K];
  } = {},
): CalculationInput => {
  const figure = over.is === "figure";
  const carried = over.carried === undefined || over.carried === true;
  return {
    name: "rents",
    is: "table",
    figure: figure && carried ? RATE : null,
    sha256: carried ? digest(figure ? RATE_FILE : RENTS_FILE) : null,
    readFrom: [],
    people: false,
    carried: true,
    ...over,
  } as CalculationInput;
};
/** What a recipe comes to over these tables and figures, as a case states it. */
export function resultsOf(recipe: Recipe, bindings: Parameters<typeof evaluate>[1], options = {}) {
  const evaluation = evaluate(recipe, bindings, options);
  if (!evaluation.ok) assert.fail(`refused with ${evaluation.code}`);
  return calculationResults(evaluation);
}
const terms = { counts: "The rent of each berth", population: null, definition: null, measuresOn: null } as const;
const period = { value: "2024", precision: "edtf", zone: "America/Los_Angeles" } as const;
/** A calculation by recipe, under the key its own recipe and inputs give. */
export const calculation = (over: Partial<RecipeCalculation> = {}): RecipeCalculation => {
  const made: RecipeCalculation = {
    calculation: CALCULATION,
    question: "What share of the rent was waived?",
    terms,
    period,
    kind: "share",
    recipe: SHARE,
    methodNote: null,
    settings: { calendar: null, identifiers: [] },
    moneyFacts: null,
    inputs: [input()],
    results: resultsOf(SHARE, { rents: RENTS }),
    resultKey: digest("none yet"),
    workbook: null,
    method: "bio-calc/1",
    recomputed: "agrees",
    disclosed: null,
    ...over,
  };
  return { ...made, resultKey: over.resultKey ?? calculationKey(made.recipe, made.inputs, made.method) };
};
export const SHEET = digest("the cleaned workbook");
export const SUPPLIED_SHEET = digest("the workbook as supplied");
/** A calculation by workbook, whose cells are tied to a table and to a figure. */
export const workbook = (
  over: Partial<Omit<WorkbookCalculation, "workbook">> = {},
  book: Partial<WorkbookCalculation["workbook"]> = {},
): WorkbookCalculation => ({
  calculation: "CALC-2026-0003-by-sheet" as Id<"CALC">,
  question: "What was paid for dredging?",
  terms,
  period,
  kind: null,
  recipe: null,
  methodNote: null,
  inputs: [input(), input({ name: "rate", is: "figure" })],
  method: "bio-calc/1",
  recomputed: "agrees",
  disclosed: null,
  workbook: {
    copy: SHEET,
    original: SUPPLIED_SHEET,
    nothingToClean: false,
    bindings: [
      { sheet: "Paid", range: "B2:B5", input: "rents", inputRange: "C2:C5", agreed: true },
      { sheet: "Paid", range: "D1", input: "rate", inputRange: null, agreed: true },
    ],
    results: [{ sheet: "Paid", cell: "B9", value: "$9,300,000" }],
    recompute: {
      at: instant(),
      outcome: "agrees",
      engine: {
        name: "sheet-engine",
        version: "4.2",
        agreement: { cells: "99.8%", workbooks: "97%", measuredOn: "2026-07-01" },
      },
    },
    checks: [],
    ...book,
  },
  ...over,
});
export const standard = (over: Partial<CitedStandard> = {}): CitedStandard => ({
  title: "Port rules",
  madeBy: "The city",
  citedAs: "Port rules, section 4",
  access: "free",
  binding: { answer: "binds", body: "The Port Board", because: "the council adopted it in 2019" },
  text: "Leases go to a vote.",
  heldIn: [MINUTES],
  ...over,
});
export const graded = (capture: "A" | "B" | "C", connection: "A" | "B" | "C" | "D"): FrozenStrength => ({
  capture: { state: "graded", letter: capture, sourceWithheld: false },
  connection: { state: "graded", letter: connection, sourceWithheld: false },
  testimony: { state: "unrated", letter: null },
});

export const REGISTER = digest("the kept rows of a register");
export const REGISTER_ID = "INFO-2026-0007-kept-rows";
/** A row of a register as a leg cites it: the whole of its range. */
export const rowPassage = (quoted: string, range = "A7:D7") =>
  passage(REGISTER, quoted, { extent: extent({ kind: "sheet-range", ref: `rows!${range}`, sheet: "rows", range }) });
export const ROW = "PORT PIER LLC | $2,500.00 | 2026-03-04";
/** The extract of a row of campaign filings, whose third cell was emptied as the file arrived. */
export const extract = (over: Partial<RegisterExtract> = {}): RegisterExtract => ({
  address: rowPassage(ROW).address,
  register: { name: "Contributions", source: "Federal Election Commission", address: "https://fec.example.gov/data" },
  cells: [
    { heading: "contributor", written: "PORT PIER LLC" },
    { heading: "amount", written: "$2,500.00" },
    { heading: "street", written: null },
    { heading: "received", written: "2026-03-04" },
  ],
  leftOut: ["telephone"],
  file: {
    origin: {
      came: "served",
      address: "https://fec.example.gov/bulk.zip",
      at: instant("2026-08-03T06:07:08Z"),
      changed: "Sun, 02 Aug 2026",
    },
    inside: "itcont.txt",
    bytes: 5_000_000,
    sha256: digest("the register's file"),
    of: "file_in_archive",
  },
  line: 88_123,
  standing: { standing: "gone", since: instant("2026-08-20T06:07:08Z") },
  laterVersion: true,
  useLimit: { law: "11 CFR 104.15", words: "No name copied from these filings may be used to solicit." },
  ...over,
});
/** The file those rows are kept in, which travels as extracts of them. */
export const register = (...rows: readonly RegisterExtract[]): Material =>
  document(REGISTER, REGISTER_ID, { travels: { as: "register_extract", rows } });

/** What the team found of one act against one norm. */
export const judged = (over: Partial<NormJudged> = {}): NormJudged => ({
  norm: "STD-2026-0001-port-rules" as Id<string>,
  title: "Port rules",
  citedAs: "Port rules, section 4",
  portion: null,
  inForce: { answer: "in_force", because: "it was adopted in 2019 and not repealed" },
  binding: { answer: "binds", body: "The Port Board", because: "the council adopted it in 2019" },
  outcome: "noncompliant",
  asked: { says: "Every lease is put to a vote", shownBy: [{ notCarried: true }] },
  done: { says: "The Board approved this one with none", shownBy: [{ to: "leg", finding: "lease", leg: 0 }] },
  questions: [],
  ...over,
});
/** That the Port Board approved the lease against its own rules. */
export const determination = (over: Partial<CaseDetermination> = {}): CaseDetermination => ({
  determination: "DETR-2026-2k7m2p9qa3xtn6bw" as Id<"DETR">,
  act: { what: "It approved the harbor lease", office: "The Port Board", when: null, actedBy: ["Bo Chen"] },
  rests: [{ from: "this_case", finding: "lease" }],
  norms: [judged()],
  cause: { says: "The agenda left the vote out", shownBy: [{ to: "material", material: MINUTES }] },
  by: ANA,
  at: instant(),
  ...over,
});
/** That a later lease went to a vote, which rests on what another case published. */
export const complied = (over: Partial<CaseDetermination> = {}): CaseDetermination =>
  determination({
    determination: "DETR-2026-3k7m2p9qa3xtn6bw" as Id<"DETR">,
    act: { what: "It put the new lease to a vote", office: "The Port Board", when: null, actedBy: [] },
    rests: [
      {
        from: "published",
        case: "CASE-2026-0005-new-lease" as Id<"CASE">,
        edition: 1,
        finding: "INQ-2026-0009-new-lease" as Id<"INQ">,
        claim: "The new lease was put to a vote",
        published: {
          manifest: digest("another manifest"),
          address: "https://example.org/new",
          strength: graded("B", "B"),
        },
      },
    ],
    norms: [
      judged({
        outcome: "compliant",
        done: { says: "The Board voted on the new lease", shownBy: [{ notCarried: true }] },
      }),
    ],
    cause: "not_established",
    ...over,
  });
type OutcomeOf<K extends CaseOutcome["is"]> = Extract<CaseOutcome, { is: K }>;
const carried = {
  on: "2026-08-20",
  shownBy: [{ to: "finding", finding: "lease" }],
  carriedBy: { level: "team" },
  carriedAt: instant(),
} as const;
export const success = (over: Partial<OutcomeOf<"success">> = {}): OutcomeOf<"success"> => ({
  ...carried,
  is: "success",
  success: "GAIN-2026-2k7m2p9qa3xtn6bw" as Id<"GAIN">,
  says: "The Board now posts every lease before it votes",
  about: "How the Board approves leases",
  figures: [
    {
      label: "Leases posted since",
      figure: { value: "12", sign: "+", precision: "exact" },
      shownBy: [{ notCarried: true }],
    },
  ],
  sequence: "We asked in May, and the Board changed its rule in June",
  cause: { says: "An auditor's report", shownBy: [{ to: "material", material: LEASE }] },
  ...over,
});
export const harmAddressed = (over: Partial<OutcomeOf<"harm_addressed">> = {}): OutcomeOf<"harm_addressed"> => ({
  ...carried,
  is: "harm_addressed",
  consequence: "HARM-2026-2k7m2p9qa3xtn6bw" as Id<"HARM">,
  says: "The Port repaid the harbor fund",
  breach: { determination: 0, norm: 0 },
  harm: {
    reached: "The harbor fund",
    amount: {
      state: "assessed",
      figure: { value: "4200", sign: "+", precision: "exact", currency: "USD" },
      how: "The rent not asked for",
      shownBy: [],
    },
    from: "2024-03-03",
    to: null,
    follows: { is: "established", shownBy: [{ to: "finding", finding: "lease" }] },
  },
  how: "compensated",
  ...over,
});
export const cure = (over: Partial<OutcomeOf<"cure">> = {}): OutcomeOf<"cure"> => ({
  ...carried,
  is: "cure",
  says: "The next lease went to a vote",
  breach: { determination: 0, norm: 0 },
  curedBy: { determination: 1, norm: 0 },
  ...over,
});

const MEMO = digest("the memo");
const PHOTO = digest("the photo");
const OWN = digest("an account");
const SUPPLIED = digest("a supplied file");
const CODE = digest("a code that is sold");

/** A case that uses every form the format has. It is read back, and need not pass its checks. */
export function everyForm(): CaseDocument {
  const memo = document(MEMO, "INFO-2026-0003-inside-memo", {
    is: "member_document",
    travels: { as: "cleaned_copy", copy: MEMO, nothingToClean: true },
    earlierTimestamp: "left_out",
    source: {
      withheld: true,
      reason: "They fear for their job",
      knows: { words: "They were in the room" },
      genuine: { by: "issuer", who: "The Port", how: "It gave the same memo to a records request" },
      receipts: [{ fingerprint: digest("a receipt"), day: day("2024-04-09") }],
    },
    author: { withheld: true, reason: "They fear for their job" },
    origin: null,
    archivedCopy: null,
    custody: [
      { who: { withheld: true, reason: "They fear for their job" }, did: "handed it over", day: day("2024-04-09") },
      { who: { member: { level: "team" } }, did: "took it in", day: day("2024-04-10") },
      { who: "unrecorded", did: "kept it", day: null },
    ],
    attestations: [
      {
        by: "member",
        day: day("2024-04-10"),
        knowsSource: true,
        credit: { level: "cover", name: "Heron" },
        signed: null,
      },
      { by: "timestamp", authority: "A timestamp authority", day: day("2024-04-11"), token: digest("token") },
      { by: "project", day: day("2024-04-13") },
      { by: "team" },
    ],
  });
  const photo = document(PHOTO, "INFO-2026-0004-gate-photo", {
    is: "photo",
    travels: { as: "photo_copy", copy: digest("photo copy"), pixels: digest("pixels"), covered: true },
    author: { undetermined: true, asOf: instant(), basis: "No name is on it" },
    source: { named: "Bo Chen", basis: "already_public", citation: "https://example.org/bo" },
    attestations: [{ by: "archive", locator: "https://archive.example/1", at: day("2024-04-12") }],
  });
  const supplied = document(SUPPLIED, "INFO-2026-0005-supplied-letter", {
    is: "member_document",
    travels: { as: "cleaned_copy", copy: digest("cleaned copy"), nothingToClean: false },
    source: { named: "Bo Chen", basis: "consent" },
    archivedCopy: "https://archive.example/2",
    releases: [
      {
        how: "members",
        day: day("2024-04-10"),
        found: [{ engine: "scan-one", is: "found", name: "Doc.Macro-7" }],
        reasons: ["It is a form's own macro", "We opened it apart and it did nothing"],
      },
      {
        how: "second_engine",
        day: day("2024-04-11"),
        found: [{ engine: "scan-one", is: "warned", name: "Odd.Header" }],
        engine: "scan-two",
      },
    ],
  });
  const account: Material = {
    is: "observation",
    sha256: OWN,
    document: "OBS-2026-0001-at-the-gate" as Id<string>,
    title: null,
    text: null,
    custody: [{ who: { member: ANA }, did: "wrote it", at: instant() }],
    travels: { as: "fingerprint" },
    author: null,
    source: null,
    origin: null,
    archivedCopy: null,
    attestations: [{ by: "member", at: instant(), credit: ANA, signed: { statement: "I saw this", signature: "sig" } }],
  };
  const code = document(CODE, "INFO-2026-0006-pier-code", {
    title: "The pier code",
    travels: {
      as: "passages_only",
      citedAs: "Pier Code 12, 2020 edition",
      access: "paywalled",
      howToRead: "Buy it from the pier institute",
    },
  });
  const leg = { role: "supports", ground: null, facts: facts() } as const;
  const due = { value: "2024-03", precision: "edtf", zone: "America/Los_Angeles" } as const;
  const edition = { manifest: digest("manifest"), address: "https://example.org/case", strength: graded("B", "C") };
  const lease = finding({
    legs: [
      ...finding().legs,
      contentLeg(MEMO, memo.document, "Skip the vote.", { ground: "the memo", facts: facts({ independentOf: [0] }) }),
      contentLeg(PHOTO, photo.document, "", {
        ground: "the photo",
        version: "undetermined",
        passages: [
          passage(PHOTO, "", {
            extent: extent({ kind: "image", ref: "the photo", part: "photo.jpg" }),
          }),
        ],
        facts: facts({
          own: { capture: [{ kind: "document_capture", letter: null }], connection: [] },
          applied: [
            { statement: "s1", effect: { did: "lowered", axis: "capture", to: "C" } },
            { statement: "s1", effect: { did: "excluded" } },
            { statement: "s1", effect: { did: "inference_refused" } },
          ],
        }),
      }),
      contentLeg(OWN, account.document, "The gate was locked.", { role: "cuts_against" }),
      { ...leg, facts: facts({ hunch: true }), target: target({ kind: "inquiry", inquiry: DREDGING }) },
      { ...leg, target: target({ kind: "calculation", calculation: "CALC-2026-0001-lease-share" }) },
      {
        ...leg,
        target: target({
          kind: "published_case",
          case: "CASE-2025-0001-old-lease",
          edition: 2,
          finding: "INQ-2025-0001-old-lease",
        }),
        published: edition,
      },
      {
        ...leg,
        target: target({ kind: "imported_finding", imported: "IMP-2026-0001-pier-watch", edition: 1, finding: "f1" }),
        accepted: {
          ...edition,
          team: "Pier Watch",
          case: "CASE-9",
          edition: 1,
          shownTheirs: false,
          unconfirmed: ["That the key that signed it is theirs"],
          recreated: "recreated_in_part",
          missing: ["one letter"],
          accepted: { by: { level: "project" }, at: instant(), reason: "It recreated but for one letter" },
          openIssues: ["A date is in doubt"],
        },
      },
      {
        ...leg,
        target: target({ kind: "standard", norm: "STD-2026-0001-port-rules", portion: "s. 4" }),
        standard: standard(),
      },
      {
        ...leg,
        target: target({ kind: "occurrence", obligation: "DUT-2026-0001-post-agenda", occurrence: "2024-03-01" }),
        occurrence: { duty: "Post the agenda", owedBy: "The clerk", owedTo: null, due, heldIn: [] },
      },
      {
        ...leg,
        target: target({
          kind: "derived_connection",
          id: "a".repeat(64),
          relationship: "owns",
          from: "ENT-2026-0001-bo-chen",
          to: "ENT-2026-0002-pier-one",
          method: "m1",
          asOf: "2024-03-01",
        }),
        connection: {
          from: "Bo Chen",
          to: "Pier One",
          relationship: "owns",
          asserted: { by: "the registry", says: "sole owner" },
          heldIn: [LEASE],
        },
      },
      {
        ...leg,
        target: target({ kind: "standard", norm: "STD-2026-0002-pier-code", portion: null }),
        standard: standard({
          title: "The pier code",
          madeBy: "The pier institute",
          citedAs: "Pier Code 12",
          access: "paywalled",
          binding: { answer: "benchmark", body: "The Port of Oakland", because: "no body here adopted it" },
          text: "Dredge every four years.",
          heldIn: [CODE],
        }),
      },
      {
        ...leg,
        target: target({ kind: "calculation", calculation: workbook().calculation }),
      },
      contentLeg(REGISTER, REGISTER_ID, ROW, { passages: [rowPassage(ROW)] }),
    ],
    againstOffice: {
      office: "The office of the port clerk",
      criteria: { says: "Every lease is put to a vote", legs: [9] },
      condition: { says: "This one was approved with none", legs: [0, 1] },
      cause: { says: "The agenda left it out", legs: [2] },
      effect: { says: "The rent was set by one official", legs: [1] },
      recommendation: "Put the lease to a vote now",
    },
    falsifier: { none: true, acceptedBy: { level: "cover", name: "Heron" }, acceptedAt: instant() },
    grounds: [
      { label: "the memo", assertedBy: ANA, at: instant(), statement: "It says so outright" },
      { label: "the photo", assertedBy: ANA, at: instant(), statement: null },
    ],
    independence: {
      state: "shared",
      shared: [{ first: "the memo", second: "the photo", through: ["person", "not_stated"] }],
    },
    appliedToClaim: ["s1"],
    dividedFrom: { parent: "not_published", siblings: [DREDGING], othersNotPublished: true },
  });
  const dredging = finding({
    key: "dredging",
    inquiry: DREDGING,
    question: "What did the dredging cost?",
    claim: "The dredging cost nine million dollars",
    concludedUnder: "another",
    againstOffice: {
      office: "The office of dredging",
      criteria: { says: "It is to be bid for", legs: [] },
      condition: { says: "It was not bid for", legs: [] },
      cause: "not_established",
      effect: null,
      recommendation: null,
    },
    legs: [],
  });
  const all = [
    said("One.", { cites: [{ to: "material", material: MINUTES }] }),
    said("Two.", { cites: [{ to: "calculation", calculation: "CALC-2026-0001-lease-share" as Id<"CALC"> }] }),
    said("Three.", { cites: [{ to: "timeline", lane: "they_did", item: 0 }] }),
    said("Four.", {
      cites: [
        { to: "level", level: "internet" },
        { to: "look", item: 0 },
      ],
    }),
    said("Five.", {
      cites: [
        { to: "exclusion", item: 0 },
        { to: "lens", statement: "s1" },
      ],
    }),
    said("Six?", { cites: [{ to: "contradiction", item: 0 }, { to: "previous_edition" }], as: "question" }),
    said("Seven.", { as: "opinion" }),
    said("Eight.", { cites: [{ to: "action", item: 0 }] }),
    said("Nine.", {
      cites: [
        { to: "determination", item: 0 },
        { to: "outcome", item: 0 },
      ],
    }),
  ];
  const statements = [
    statement(),
    statement({ id: "s2", kind: "inference", citations: [], withheld: 0 }),
    statement({ id: "s3", kind: "pattern" }),
  ];
  const doc = caseOf({
    edition: 2,
    previous: {
      edition: 1,
      document: digest("edition one"),
      preparedAt: instant("2026-08-01T10:00:00Z"),
      title: "The lease",
      findings: [
        { inquiry: QUESTION, claim: "The lease was rushed", role: "supporting", strength: graded("C", "D") },
        {
          inquiry: DREDGING,
          claim: { withheldBy: { case: "CASE-2025-0007-pier" as Id<"CASE">, entry: 31 } },
          role: { withheldBy: { case: "CASE-2025-0008-pier" as Id<"CASE">, entry: 32 } },
          strength: { withheldBy: { case: "CASE-2025-0009-pier" as Id<"CASE">, entry: 33 } },
        },
      ],
    },
    account: all,
    statementWriter: { undetermined: true },
    acknowledgments: {
      read: [
        { by: { recipient: "Dee Park" }, at: instant() },
        { by: { level: "project" }, at: instant() },
      ],
      leftOut: { writer: 1, publisher: 2, undetermined: 3 },
      draft: { tiedBy: ANA, at: instant() },
    },
    machineDrafts: [
      { part: "title", then: "revised" },
      { part: "says", then: "adopted" },
      { part: "account", then: "adopted" },
      { part: { finding: "lease" }, then: "revised" },
    ],
    exclusions: [{ what: "A letter", why: "Its writer asked us to" }],
    bar: { capture: null, connection: "D", declaredAt: instant(), reason: "It is a small matter" },
    chain: [lease, dredging],
    materials: [...caseOf().materials, memo, photo, supplied, account, code, register(extract())],
    calculations: [
      calculation({
        terms: {
          counts: "Rent the port did not ask for",
          population: "Every berth let by the port",
          definition: "Rent waived in writing",
          measuresOn: { ...due, value: "2024-12-31", precision: "day" },
        },
        period: { ...due, value: "2023-07-01/2024-06-30", precision: "edtf" },
        methodNote: "Waived rent over all rent owed",
        moneyFacts: { withdrawn: 2, transfers: true },
        settings: {
          calendar: {
            office: { venue: "the harbor court" },
            weekend: ["sat", "sun"],
            years: [{ year: 2024, closed: ["2024-01-01", "2024-01-15"] }],
          },
          identifiers: [{ space: "parcel", version: "the rules of May 2026", sha256: digest("readings") }],
        },
      }),
      calculation({
        calculation: "CALC-2026-0002-from-photo" as Id<"CALC">,
        inputs: [input({ readFrom: [PHOTO], people: true, carried: { notCarried: PHOTO } })],
        results: {
          output: {
            is: "table",
            fields: [
              { name: "payee", type: "string" },
              { name: "paid", type: "number", currency: "USD" },
            ],
            rows: [
              ["Pier One", "750,125"],
              [null, { value: "12", sign: "+", precision: "exact", currency: "USD" }],
            ],
          },
          undeterminedRows: 3,
          steps: [
            {
              step: "n",
              op: "sort",
              inputRows: 5,
              output: { is: "rows", rows: 2 },
              apart: [{ why: "cell_empty", side: null, rows: 3 }],
            },
            {
              step: "j",
              op: "join",
              inputRows: 5,
              output: { is: "undetermined", why: "resolver_absent" },
              apart: [{ why: "crosswalk_unmatched", side: "right", rows: 1 }],
            },
            { step: "c", op: "compare", inputRows: null, output: { is: "comparison", stands: "lower" }, apart: [] },
            {
              step: "f",
              op: "sum",
              inputRows: 2,
              output: {
                is: "figure",
                figure: { low: "-2", high: "3", sign: "-", precision: "range", approximate: true, unit: "berths" },
              },
              apart: [],
            },
          ],
        },
        recomputed: "unbound",
        disclosed: "The workbook is gone",
      }),
      workbook(),
      workbook(
        {
          calculation: "CALC-2026-0004-by-sheet" as Id<"CALC">,
          kind: "budget_against_actuals",
          methodNote: {
            purpose: "To set what was paid against the budget",
            sources: "The port's ledger",
            steps: "Summed by month",
            limitations: "March is missing",
          },
          recomputed: "differs",
          disclosed: "One cell is off",
        },
        {
          checks: [{ outcome: "could_not_check", at: instant() }],
          copy: digest("another cleaned workbook"),
          bindings: [{ sheet: "Sheet1", range: "A1", input: "rate", inputRange: null, agreed: false }],
          recompute: { at: instant(), outcome: "not_recomputed_here", why: "no_worker" },
        },
      ),
    ],
    searched: {
      at: instant(),
      levels: {
        meaning: level({ outcome: "partial", unidentified: 1 }),
        content: level({ outcome: "undetermined", looked: 0, undetermined: 2 }),
        documents: level(),
        internet: level({ outcome: "no_subjects", subjects: 0, looked: 0, lastLooked: null }),
      },
      looks: [{ level: "internet", asked: "harbor lease vote", outcome: "nothing found", at: instant() }],
    },
    timeline: {
      theyDid: [
        {
          when: { ...due, value: "2024-03-03", precision: "day" },
          what: "The Board met",
          source: { material: MINUTES },
        },
      ],
      weDid: [
        { when: { ...due, value: "2024-04-01T09:30", precision: "minute" }, what: "We asked", source: "team_record" },
        {
          when: { ...due, value: "2024-04-02T09:30:05", precision: "second" },
          what: "They replied",
          source: "team_record",
        },
        { when: null, what: "We waited", source: "team_record" },
      ],
    },
    risk: "file_with_caution",
    stakes: {
      team: { says: "Three of us rent berths", since: instant() },
      matter: { says: "One of us bid for this lease", since: instant() },
    },
    actions: [
      {
        is: "act",
        what: "We asked the board to void the lease",
        when: { ...due, value: "2024-05-01", precision: "day" },
      },
      { is: "escalation", what: "We took it to the auditor", when: { ...due, value: "2024-06-01", precision: "day" } },
      { is: "evidence_seeking", what: "We asked for the bids", when: null },
      {
        is: "stopped_pursuing",
        what: "The older lease",
        when: { ...due, value: "2024-07-01", precision: "day" },
        reason: "It had ended",
      },
    ],
    determinations: [
      determination({
        act: {
          what: "It approved the harbor lease",
          office: "The Port Board",
          when: { ...due, value: "2024-03-03", precision: "day" },
          actedBy: ["Bo Chen", "Dee Park"],
        },
        rests: [
          { from: "this_case", finding: "lease" },
          {
            from: "accepted",
            finding: "f1",
            claim: "The pier was let the same way",
            accepted: {
              ...edition,
              team: "Pier Watch",
              case: "CASE-9",
              edition: 1,
              shownTheirs: true,
              unconfirmed: [],
              recreated: "recreated",
              missing: [],
              accepted: { by: { level: "team" }, at: instant(), reason: "It recreated" },
              openIssues: [],
            },
            stake: { says: "They rent the pier" },
            publishedOn: day("2026-06-03"),
          },
        ],
        norms: [
          judged({ portion: "section 4" }),
          judged({
            norm: "STD-2026-0002-pier-code" as Id<string>,
            inForce: { answer: "undetermined", because: "no date of adoption is held" },
            binding: { answer: "undetermined", body: "The Port Board", because: "nobody has settled it" },
            outcome: "unclear",
            done: null,
            questions: ["When was the code adopted?"],
          }),
        ],
      }),
      complied({ norms: [judged({ portion: "section 4", outcome: "compliant" })] }),
    ],
    outcomes: [
      success(),
      success({ success: "GAIN-2026-4k7m2p9qa3xtn6bw" as Id<"GAIN">, figures: [], sequence: null, cause: null }),
      harmAddressed(),
      harmAddressed({
        consequence: "HARM-2026-3k7m2p9qa3xtn6bw" as Id<"HARM">,
        harm: {
          reached: "The other bidders",
          amount: { state: "undetermined", why: "No bids are held" },
          from: null,
          to: null,
          follows: { is: "unproven" },
        },
        how: null,
      }),
      harmAddressed({
        consequence: "HARM-2026-4k7m2p9qa3xtn6bw" as Id<"HARM">,
        harm: {
          reached: "The Port's staff",
          amount: {
            state: "computed",
            figure: { value: "0", sign: "+", precision: "exact", currency: "USD" },
            shownBy: [{ notCarried: true }],
          },
          from: "2024-03-03",
          to: "2024-06-30",
          follows: { is: "not_applicable" },
        },
        how: "acknowledged",
      }),
      cure(),
    ],
    lens: {
      sets: [{ set: "port", revision: 2, scope: "team" }],
      statements,
      fingerprint: lensFingerprint(statements),
      pinsNotAdopted: [{ set: "clerks", revision: 1, scope: "project", state: "proposed" }],
    },
    contradictions: [
      {
        findings: ["lease"],
        standing: "explained",
        acknowledged: { by: { level: "cover", name: "Harbor Hand" }, at: instant() },
        sides: [{ at: { to: "leg", finding: "lease", leg: 0 }, says: "Approved" }, { notCarried: true }],
        publisherSays: "We think the minutes are right",
      },
      {
        findings: ["dredging"],
        standing: "held_irreconcilable",
        acknowledged: { by: { level: "project" }, at: instant() },
        sides: [
          { at: { to: "leg", finding: "lease", leg: 0 }, says: "In March" },
          { at: { to: "material", material: LEASE }, says: "In April" },
        ],
        publisherSays: null,
      },
      {
        findings: ["lease"],
        standing: "not_shown",
        acknowledged: { by: ANA, at: instant() },
        sides: [{ at: { to: "leg", finding: "lease", leg: 0 }, says: "With no vote" }],
        publisherSays: "We stand by the minutes",
      },
    ],
    people: [{ name: "Bo Chen", basis: "tie", cites: [{ to: "finding", finding: "lease" }] }],
    ties: [
      { by: ANA, at: instant(), signs: true, ties: ["Her brother rents a berth"] },
      { by: { level: "team" }, at: instant(), signs: false, ties: ["Once worked there"] },
    ],
    comments: [{ by: { recipient: "Dee Park" }, at: instant(), text: "Check the date" }],
    thinking: [
      { is: "question", text: "Was it a clerical slip?" },
      { is: "ruled_out", text: "A clerical slip", why: "The clerk logged it twice", by: ANA, at: instant() },
      {
        is: "hunch_cleared",
        text: "The clerk owns a berth",
        why: "The register names another",
        by: ANA,
        at: instant(),
      },
      { is: "concluded", text: "There was a second lease", why: null, by: { level: "team" }, at: instant() },
      { is: "taken_back", text: "The berth was empty", why: "A photo shows a boat", by: ANA, at: instant() },
      { is: "withheld", for: "source" },
      { is: "withheld", for: "limited_material" },
    ],
    relatedWork: [{ team: "Pier Watch", title: "The pier", address: "https://example.org/pier" }],
    findings: [],
  });
  return { ...doc, findings: [member(doc, "lease"), member(doc, "dredging", "supporting")] };
}

/** Starts counting this process' processor time, and returns the reading of it since, in milliseconds: a busy machine,
 *  as where many packages are tested at once, changes nothing of it. */
export const processorTime = (): (() => number) => {
  const from = process.cpuUsage();
  return () => {
    const { user, system } = process.cpuUsage(from);
    return (user + system) / 1000;
  };
};
