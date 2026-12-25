// A sound case over questions and documents the cases hold, signed by an owner's throwaway key and taken through the
// published record's own steps.
import assert from "node:assert/strict";
import { contentAddress, type Extent, readExtent } from "@civicsmith/found-passages";
import { caseRatifyStatement, NS_RATIFY, ratifyStatement } from "@civicsmith/found-signatures";
import { type Id, instantAt, type Sha256Hex, sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
import { freezeStrength, gradeFinding, readLegTarget } from "@civicsmith/slice-basis";
import {
  CASE_FORMAT,
  type CaseDocument,
  CHECKS_VERSION,
  chainFacts,
  lensFingerprint,
  type Sentence,
  writeCaseDocument,
  writeFinding,
} from "@civicsmith/slice-case-document";
import type { CaseLeg, ChainFinding, Material } from "@civicsmith/slice-case-facts";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import {
  carryFile,
  clearEdition,
  drawCaseId,
  filesOwed,
  findingEdition,
  nextEdition,
  publishEdition,
  readyEdition,
  verifyEdition,
} from "@civicsmith/slice-publication";
import { overDigest, sign } from "./keys.ts";
import type { World } from "./support.ts";
import { actor, bytesOf, value } from "./world.ts";

/** A document a finding rests on, with the passage cited: its id, its file's own words, and the passage's place, address,
 *  reading and words. */
export type Paper = {
  readonly document: Id<string>;
  readonly body: string;
  readonly address: string;
  readonly place: Extent;
  readonly chain: string | null;
  readonly quoted: string;
};
/** One finding of a case: its key, its question, the version its case pins, its claim and its papers. */
export type Finding = {
  readonly key: string;
  readonly question: string;
  readonly version?: string;
  readonly claim: string;
  readonly papers: readonly Paper[];
  readonly office?: string;
  /** The keys of findings this one rests on. */
  readonly on?: readonly string[];
};
export type About = {
  readonly project: Id<string>;
  readonly findings: readonly [Finding, ...Finding[]];
  /** The keys of those that are members of the case; every one unless given. */
  readonly members?: readonly string[];
  readonly title?: string;
  readonly people?: readonly string[];
  readonly whatChanged?: readonly string[];
  readonly over?: (made: CaseDocument) => Partial<CaseDocument>;
};

const FILES = new Map<Sha256Hex, Uint8Array>();
/** The digest of a file of these words, whose bytes an edition then carries. */
export function file(text: string): Sha256Hex {
  const its = bytesOf(text);
  const digest = sha256(its);
  FILES.set(digest, its);
  return digest;
}
export const fileOf = (text: string): Sha256Hex => sha256(bytesOf(text));

const ANN = { level: "name", name: "ann-lee" } as const;
const own = (text: string): Sentence => ({ text, cites: [], as: "own_reason" });

function leg({ body, document, address, place, chain, quoted }: Paper): CaseLeg {
  const capture = file(body);
  const target = readLegTarget({ kind: "content", document, address });
  const extent = readExtent(place);
  assert.ok(target.ok && extent.ok);
  return {
    target: target.value,
    version: { capture },
    passages: [{ capture, extent: extent.extent, chain, quoted, address }],
    role: "supports",
    ground: null,
    facts: FACTS,
  } as unknown as CaseLeg;
}
const FACTS = {
  own: { capture: [{ kind: "document_capture", letter: "B" }], connection: [{ kind: "edge", letter: "B" }] },
  hunch: false,
  independentOf: [],
  applied: [],
};
const onFinding = (inquiry: string): CaseLeg => {
  const target = readLegTarget({ kind: "inquiry", inquiry });
  assert.ok(target.ok);
  const own = { capture: [], connection: [{ kind: "edge", letter: "B" }] };
  return { target: target.value, role: "supports", ground: null, facts: { ...FACTS, own } } as unknown as CaseLeg;
};

const material = ({ document, body }: Paper, at: string): Material =>
  ({
    is: "document",
    sha256: file(body),
    document,
    title: `Title of ${document}`,
    text: file(`the extracted text of ${document}: ${body}`),
    custody: [{ who: { named: "City Clerk" }, did: "published it", at }],
    travels: { as: "whole", container: null },
    author: { named: "City Clerk" },
    source: { named: "Port of Oakland", basis: "published_it" },
    origin: `https://example.org/${document}`,
    archivedCopy: null,
    attestations: [{ by: "project", at }],
    selfAttested: { by: { level: "team" }, at, reason: "The page takes no archive" },
    captureGrade: "B",
    releases: [],
    sealed: false,
    leftVisible: [],
  }) as unknown as Material;

/** The case with its one document carried as a covered copy, so that it names it, and each passage of it, by a sealed
 *  fingerprint. */
export function asCoveredCopy({ chain, materials }: CaseDocument): Partial<CaseDocument> {
  const sealed = sha256("the fingerprint sealed with the team's secret");
  const copy = file("The page, its address covered.\n");
  const travels = { as: "covered_copy", copy, covered: ["home_address"], leftOut: [] };
  const named = (leg: CaseLeg): CaseLeg => {
    if (!("passages" in leg)) return leg;
    const passages = leg.passages.map((one) => {
      const address = contentAddress(sealed, one.extent, one.chain, sha256);
      return { ...one, capture: sealed, address };
    });
    const target = { ...leg.target, address: passages[0]?.address };
    return { ...leg, target, version: { capture: sealed }, passages } as unknown as CaseLeg;
  };
  return {
    chain: chain.map((one) => ({ ...one, legs: one.legs.map(named) })),
    materials: materials.map((one) => ({ ...one, sha256: sealed, travels, sealed: true }) as unknown as Material),
  };
}

const instantOf = (w: World) => instantAt(w.clock.now(), "second");
const officeOf = (office: string) => ({
  office,
  criteria: { says: "It was to put the lease to a vote.", legs: [0] },
  condition: { says: "It signed the lease without one.", legs: [0] },
  cause: "not_established" as const,
  effect: null,
  recommendation: null,
});

function documentOf(w: World, of: Id<"CASE">, about: About): CaseDocument {
  const at = instantOf(w);
  const { edition, previous } = nextEdition(w.publication, of);
  const [first] = about.findings;
  const said = (text: string): Sentence => ({ text, cites: [{ to: "finding", finding: first.key }], as: "fact" });
  const searched = {
    outcome: "searched",
    subjects: 1,
    looked: 1,
    neverLooked: 0,
    undetermined: 0,
    unidentified: 0,
    lastLooked: at,
  } as const;
  const inquiryOf = (key: string) => about.findings.find((one) => one.key === key)?.question ?? "";
  const chain = about.findings.map(
    ({ key, question, version = "first", claim, papers, office, on = [] }): ChainFinding => ({
      key,
      inquiry: question as Id<"INQ">,
      question: `What is so of ${key}?`,
      version,
      claim,
      againstOffice: office === undefined ? null : officeOf(office),
      falsifier: { stated: "Minutes that record a vote" },
      legs: [...papers.map(leg), ...on.map((one) => onFinding(inquiryOf(one)))],
      grounds: [],
      independence: { state: "not_asked", shared: [] },
      appliedToClaim: [],
      concludedUnder: "in_force",
      dividedFrom: null,
    }),
  );
  const papers = new Map(about.findings.flatMap((one) => one.papers).map((one) => [one.document, one]));
  const base: CaseDocument = {
    format: CASE_FORMAT,
    language: "en",
    method: { grading: "civicsmith-grading/1", checks: CHECKS_VERSION },
    team: { slug: "oakland-team" as TeamSlug, address: "https://example.org/oakland-team" },
    case: of,
    edition,
    project: about.project,
    title: about.title ?? "The harbor lease",
    addressed: { to: "the Port Board", for: "a public vote" },
    area: "Port and harbor",
    risk: "undetermined",
    stakes: { team: null, matter: null },
    relatedWork: [],
    previous,
    publisher: ANN,
    preparedAt: at,
    statementWriter: { by: ANN, from: "draft" },
    acknowledgments: { read: [], leftOut: { writer: 1, publisher: 0, undetermined: 0 }, draft: null },
    statements: {
      says: [said("The lease was approved without a vote.")],
      why_this_subject: [own("Nobody else was looking at it.")],
      scope: [own("It covers one lease.")],
      left_out: [own("We left out what we could not check.")],
      acknowledgment: [own("We went in expecting carelessness.")],
      what_changed: previous === null ? [] : (about.whatChanged ?? ["We added a paper."]).map(own),
    },
    account: [
      { text: "The Board approved the lease.", cites: [{ to: "leg", finding: first.key, leg: 0 }], as: "fact" },
    ],
    machineDrafts: [],
    exclusions: [],
    bar: { capture: "B", connection: "C", declaredAt: at, reason: "Others must be able to check it" },
    findings: [],
    chain,
    materials: [...papers.values()].map((paper) => material(paper, at)),
    calculations: [],
    searched: {
      at,
      levels: { meaning: searched, content: searched, documents: searched, internet: searched },
      looks: [],
    },
    timeline: { theyDid: [], weDid: [] },
    actions: [],
    determinations: [],
    outcomes: [],
    lens: { sets: [], statements: [], fingerprint: lensFingerprint([]), pinsNotAdopted: [] },
    contradictions: [],
    people: (about.people ?? []).map((name) => ({
      name,
      basis: "act",
      cites: [{ to: "leg", finding: first.key, leg: 0 }],
    })),
    ties: [{ by: ANN, at, signs: true, ties: [] }],
    comments: [],
    thinking: [],
  };
  const made: CaseDocument = { ...base, ...about.over?.(base) };
  const members = about.members ?? about.findings.map(({ key }) => key);
  const findings = members.map((key) => {
    const its = made.chain.find((one) => one.key === key);
    const read = gradeFinding(made.method.grading, chainFacts(made), key);
    assert.ok(its !== undefined && read.ok);
    const digest = sha256(writeFinding(its, made.format));
    const strength = freezeStrength(read.value);
    const numbered = findingEdition(w.publication, its.inquiry, digest);
    return { key, role: "relied_on" as const, edition: numbered, sha256: digest, strength };
  });
  return { ...made, findings };
}

/** Publishes a case, or the next edition of the one given, by the member who signs. */
export async function publish(
  w: World,
  about: About,
  of: Id<"CASE"> = value(drawCaseId(w.publication)),
  by: "ann" | "bo" | "cy" = "bo",
): Promise<EditionRef> {
  const doc = documentOf(w, of, about);
  const text = writeCaseDocument(doc);
  const key = w.keyOf(by);
  const findings = [];
  for (const one of doc.chain) {
    const statement = ratifyStatement(one.inquiry, overDigest(sha256(writeFinding(one, doc.format))));
    findings.push({ finding: one.key, signature: await sign(key, NS_RATIFY, statement) });
  }
  const evidence = [];
  for (const { sha256: digest, document } of doc.materials)
    evidence.push({
      material: digest,
      signature: await sign(key, NS_RATIFY, ratifyStatement(document, overDigest(digest))),
    });
  const statement = caseRatifyStatement(doc.case, doc.edition, overDigest(sha256(text)));
  const signed = { text, signature: await sign(key, NS_RATIFY, statement), findings, evidence };
  const ctx = await w.as(by);
  const verified = value(await verifyEdition(w.publication, ctx, signed, actor(by)));
  const cleared = value(clearEdition(w.publication, verified, { signedAt: instantOf(w), delivered: "by_signer" }));
  for (const { sha256: digest } of filesOwed(cleared)) {
    const held = FILES.get(digest);
    assert.ok(held !== undefined, "a file of no fixture");
    value(await carryFile(w.publication, cleared, digest, held));
  }
  value(publishEdition(w.publication, value(await readyEdition(w.publication, ctx, cleared))));
  return { case: of, edition: doc.edition };
}
