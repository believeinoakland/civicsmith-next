// A case published as an owner publishes one: a sound document over papers of the record, signed with the owner's
// throwaway key and taken through the published record's own steps; and entries placed on its public docket.
import assert from "node:assert/strict";
import { contentAddress, readExtent } from "@civicsmith/found-passages";
import {
  caseRatifyStatement,
  docketStatement,
  NS_DOCKET,
  NS_RATIFY,
  ratifyStatement,
} from "@civicsmith/found-signatures";
import { type Id, instantAt, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { freezeStrength, gradeFinding, readLegTarget } from "@civicsmith/slice-basis";
import {
  CASE_FORMAT,
  type CaseDocument,
  type CaseLeg,
  CHECKS_VERSION,
  type ChainFinding,
  chainFacts,
  lensFingerprint,
  type Material,
  type Sentence,
  writeCaseDocument,
  writeFinding,
} from "@civicsmith/slice-case-document";
import {
  appendDocketEntry,
  type ClearedEdition,
  type ClearedEntry,
  carryFile,
  clearEdition,
  clearEntry,
  DOCKET_FORMAT,
  type DocketEntry,
  drawCaseId,
  type EditionRef,
  type EntryFacts,
  filesOwed,
  findingEdition,
  nextDocketEntry,
  nextEdition,
  publishEdition,
  readyEdition,
  readyEntry,
  verifyDocketEntry,
  verifyEdition,
  writeDocketEntry,
} from "@civicsmith/slice-publication";
import { digestOf, keyOf, sign } from "./keys.ts";
import { paragraph } from "./slice-content.ts";
import { publicationOf } from "./slice-publication.ts";
import { actor, bytesOf, SECOND, value, type World } from "./world.ts";

const files = new WeakMap<World, Map<Sha256Hex, Uint8Array>>();
/** Keeps bytes for an edition or an entry to carry, and answers their digest. */
export function carried(w: World, its: string | Uint8Array): Sha256Hex {
  const bytes = typeof its === "string" ? bytesOf(its) : its;
  const digest = sha256(bytes);
  const all = files.get(w) ?? new Map<Sha256Hex, Uint8Array>();
  files.set(w, all.set(digest, bytes));
  return digest;
}

/** A paper the case rests on: a document of the record with its bytes, as `bring` answers one; the paragraph the finding
 *  cites, the first 0; the words quoted from it; and how its text was made, as `slice/content`'s `cite` says it, where
 *  the passage is to be compared with a newer copy; and the archive it was cut from, where that travels with it. */
export type Paper = {
  readonly document: Id<string>;
  readonly bytes: Uint8Array;
  readonly para?: number;
  readonly quoted?: string;
  readonly chain?: string | null;
  readonly container?: Uint8Array;
};
/** What a case is about: its project, its one question, and the papers its finding rests on; and whom it names: the office
 *  the finding is against, and persons, by default none. */
export type About = {
  readonly project: Id<string>;
  readonly question: string;
  readonly papers: readonly Paper[];
  readonly words?: string;
  readonly version?: string;
  readonly claim?: string;
  readonly office?: string;
  readonly people?: readonly string[];
};

const ANA = { level: "name", name: "ana-ruiz" } as const;
const CLAIM = "The lease was approved without a vote";
const said = (text: string): Sentence => ({ text, cites: [{ to: "finding", finding: "lease" }], as: "fact" });
const own = (text: string): Sentence => ({ text, cites: [], as: "own_reason" });

const quotedFrom = (paper: Paper | undefined): string =>
  paper?.quoted ?? new TextDecoder().decode(paper?.bytes).split("\n\n")[paper?.para ?? 0]?.trim() ?? "";
function leg(paper: Paper): CaseLeg {
  const { document, bytes, para = 0, chain = null } = paper;
  const extent = value(readExtentAt(para));
  const capture = sha256(bytes);
  const address = contentAddress(capture, extent, chain, sha256);
  const target = value(readLegTarget({ kind: "content", document, address }));
  return {
    target,
    version: { capture },
    passages: [{ capture, extent, chain, quoted: quotedFrom(paper), address }],
    role: "supports",
    ground: null,
    facts: {
      own: { capture: [{ kind: "document_capture", letter: "B" }], connection: [{ kind: "edge", letter: "B" }] },
      hunch: false,
      independentOf: [],
      applied: [],
    },
  } as unknown as CaseLeg;
}
const readExtentAt = (para: number) => {
  const read = readExtent(paragraph(para));
  return read.ok ? { ok: true as const, value: read.extent } : { ok: false as const, code: "extent" };
};

const material = (w: World, { document, bytes, container }: Paper, at: string): Material =>
  ({
    is: "document",
    sha256: carried(w, bytes),
    document,
    title: `Title of ${document}`,
    text: carried(w, `the text of ${document}`),
    custody: [{ who: { named: "City Clerk" }, did: "published it", at }],
    travels: { as: "whole", container: container === undefined ? null : carried(w, container) },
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

const instantOf = (w: World) => instantAt(w.clock.now(), "second");

function documentOf(w: World, of: Id<"CASE">, about: About): CaseDocument {
  const { project, question, papers, version = "first", claim = CLAIM, office, people = [] } = about;
  const at = instantOf(w);
  const { edition, previous } = nextEdition(publicationOf(w), of);
  const searched = {
    outcome: "searched",
    subjects: 1,
    looked: 1,
    neverLooked: 0,
    undetermined: 0,
    unidentified: 0,
    lastLooked: at,
  } as const;
  const chain: ChainFinding = {
    key: "lease",
    inquiry: question as Id<"INQ">,
    question: about.words ?? "Was the harbor lease put to a vote?",
    version,
    claim,
    againstOffice:
      office === undefined
        ? null
        : {
            office,
            criteria: { says: "It was to hold a vote.", legs: [0] },
            condition: { says: "It held none.", legs: [0] },
            cause: "not_established",
            effect: null,
            recommendation: null,
          },
    falsifier: { stated: "Minutes that record a vote" },
    legs: papers.map(leg),
    grounds: [],
    independence: { state: "not_asked", shared: [] },
    appliedToClaim: [],
    concludedUnder: "in_force",
    dividedFrom: null,
  };
  const made: CaseDocument = {
    format: CASE_FORMAT,
    language: "en",
    method: { grading: "civicsmith-grading/1", checks: CHECKS_VERSION },
    team: { slug: w.team(), address: "https://example.org/oakland-team" },
    case: of,
    edition,
    project,
    title: "The harbor lease",
    addressed: { to: "the Port Board", for: "a public vote" },
    area: "Port and harbor",
    risk: "undetermined",
    stakes: { team: null, matter: null },
    relatedWork: [],
    previous,
    publisher: ANA,
    preparedAt: at,
    statementWriter: { by: ANA, from: "draft" },
    acknowledgments: { read: [], leftOut: { writer: 1, publisher: 0, undetermined: 0 }, draft: null },
    statements: {
      says: [said("The lease was approved without a vote.")],
      why_this_subject: [own("Nobody else was looking at it.")],
      scope: [own("It covers one lease.")],
      left_out: [own("We left out what we could not check.")],
      acknowledgment: [own("We went in expecting carelessness.")],
      what_changed: previous === null ? [] : [own("We added a paper.")],
    },
    // What the account states as fact, its cited passage must hold: it says the first paper's own words.
    account: [{ text: quotedFrom(papers[0]), cites: [{ to: "leg", finding: "lease", leg: 0 }], as: "fact" }],
    machineDrafts: [],
    exclusions: [],
    bar: { capture: "B", connection: "C", declaredAt: at, reason: "Others must be able to check it" },
    findings: [],
    chain: [chain],
    materials: papers.map((paper) => material(w, paper, at)),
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
    people: people.map((name) => ({ name, basis: "act", cites: [{ to: "finding", finding: "lease" }] })),
    ties: [{ by: ANA, at, signs: true, ties: [] }],
    comments: [],
    thinking: [],
  };
  const read = gradeFinding(made.method.grading, chainFacts(made), "lease");
  assert.ok(read.ok);
  const digest = sha256(writeFinding(chain, made.format));
  const numbered = findingEdition(publicationOf(w), chain.inquiry, digest);
  return {
    ...made,
    findings: [
      { key: "lease", role: "relied_on", edition: numbered, sha256: digest, strength: freezeStrength(read.value) },
    ],
  };
}

async function carry(w: World, crossing: ClearedEdition | ClearedEntry): Promise<void> {
  for (const { sha256: digest } of filesOwed(crossing)) {
    const its = files.get(w)?.get(digest) ?? assert.fail(`a file no fixture kept: ${digest}`);
    value(await carryFile(publicationOf(w), crossing, digest, its));
  }
}

/** Publishes a case, or the next edition of the one given, signed by an owner of its project. */
export async function published(
  w: World,
  about: About,
  { of, by = "ann" }: { readonly of?: Id<"CASE">; readonly by?: string } = {},
): Promise<EditionRef> {
  const publication = publicationOf(w);
  // An edition is signed at a later second than the one before it.
  await w.pass(SECOND);
  const key = await keyOf(w, by);
  const ctx = await w.as(by);
  const doc = documentOf(w, of ?? value(drawCaseId(publication)), about);
  const text = writeCaseDocument(doc);
  const findings = [];
  for (const one of doc.chain) {
    const statement = ratifyStatement(one.inquiry, digestOf(sha256(writeFinding(one, doc.format))));
    findings.push({ finding: one.key, signature: await sign(key, NS_RATIFY, statement) });
  }
  const evidence = [];
  for (const { sha256: digest, document } of doc.materials)
    evidence.push({
      material: digest,
      signature: await sign(key, NS_RATIFY, ratifyStatement(document, digestOf(digest))),
    });
  const statement = caseRatifyStatement(doc.case, doc.edition, digestOf(sha256(text)));
  const signed = { text, signature: await sign(key, NS_RATIFY, statement), findings, evidence };
  const verified = value(await verifyEdition(publication, ctx, signed, actor(by)));
  const cleared = value(clearEdition(publication, verified, { signedAt: instantOf(w), delivered: "by_signer" }));
  await carry(w, cleared);
  value(publishEdition(publication, value(await readyEdition(publication, ctx, cleared))));
  return { case: doc.case, edition: doc.edition };
}

/** Places an entry on a case's public docket, signed by an owner. A file its body names is kept first by `carried`; the
 *  document its captured copy is of, and the files a deletion is for as unlawful to hold, are given beside it. */
export async function placed(
  w: World,
  { case: of, edition }: EditionRef,
  body: DocketEntry["body"],
  by = "ann",
  { brings = null, unlawful = [] }: Partial<EntryFacts> = {},
): Promise<void> {
  const publication = publicationOf(w);
  const { entry, previous } = value(nextDocketEntry(publication, of));
  const date = instantOf(w).slice(0, 10);
  const doc = { format: DOCKET_FORMAT, team: w.team(), case: of, entry, previous, date, edition, body };
  const text = writeDocketEntry(doc as unknown as DocketEntry);
  const statement = docketStatement(of, entry, digestOf(sha256(text)));
  assert.ok(statement.ok);
  const signed = { text, signature: await sign(await keyOf(w, by), NS_DOCKET, statement.bytes) };
  const verified = value(await verifyDocketEntry(publication, await w.as(by), signed, actor(by)));
  const cleared = value(clearEntry(publication, verified, "by_signer", { brings, unlawful }));
  await carry(w, cleared);
  value(appendDocketEntry(publication, value(await readyEntry(publication, await w.as(by), cleared))));
}
