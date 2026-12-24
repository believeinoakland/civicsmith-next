// A sound case over records the cases hold, signed by an owner's throwaway key as `ssh-keygen` signs, and taken through
// the published record's own steps; and an order that withholds something of it.
import assert from "node:assert/strict";
import { contentAddress, readExtent } from "@civicsmith/found-passages";
import {
  caseRatifyStatement,
  docketStatement,
  NS_DOCKET,
  NS_RATIFY,
  normalizeKey,
  ratifyStatement,
  type SshPublicKey,
  sha256Hex,
} from "@civicsmith/found-signatures";
import { type Id, instantAt, type Outcome, type Sha256Hex, sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
import { parseActor } from "@civicsmith/kernel-store";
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
  editionsOf,
  filesOwed,
  findingEdition,
  nextDocketEntry,
  nextEdition,
  type OrderedPart,
  publishEdition,
  readyEdition,
  readyEntry,
  verifyDocketEntry,
  verifyEdition,
  writeDocketEntry,
} from "@civicsmith/slice-publication";
import type { World } from "./support.ts";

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

async function sign(by: Key, namespace: string, message: Uint8Array): Promise<string> {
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

const overDigest = (digest: string) => {
  const read = sha256Hex(digest);
  assert.ok(read !== null);
  return read;
};

// ---- a case ----

const FILES = new Map<Sha256Hex, Uint8Array>();
function file(text: string): Sha256Hex {
  const its = bytes(text);
  const digest = sha256(its);
  FILES.set(digest, its);
  return digest;
}
/** The digest of the paper's file as the case carries it. */
const fileOf = (paper: Id<string>): Sha256Hex => file(`the file of ${paper}`);

const ANA = { level: "name", name: "ana-ruiz" } as const;
const CLAIM = "The lease was approved without a vote";
const said = (text: string): Sentence => ({ text, cites: [{ to: "finding", finding: "lease" }], as: "fact" });
const own = (text: string): Sentence => ({ text, cites: [], as: "own_reason" });

function leg(paper: Id<string>): CaseLeg {
  const extent = readExtent({ kind: "pdf-page", ref: "page 4", page: 3 });
  assert.ok(extent.ok);
  const capture = fileOf(paper);
  const address = contentAddress(capture, extent.extent, null, sha256);
  const target = readLegTarget({ kind: "content", document: paper, address });
  assert.ok(target.ok);
  return {
    target: target.value,
    version: { capture },
    passages: [{ capture, extent: extent.extent, chain: null, quoted: "The Board approved the lease.", address }],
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

const material = (paper: Id<string>, at: string): Material =>
  ({
    is: "document",
    sha256: fileOf(paper),
    document: paper,
    title: `Title of ${paper}`,
    text: file(`the text of ${paper}`),
    custody: [{ who: { named: "City Clerk" }, did: "published it", at }],
    travels: { as: "whole", container: null },
    author: { named: "City Clerk" },
    source: { named: "Port of Oakland", basis: "published_it" },
    origin: `https://example.org/${paper}`,
    archivedCopy: null,
    attestations: [{ by: "project", at }],
    selfAttested: { by: { level: "team" }, at, reason: "The page takes no archive" },
    captureGrade: "B",
    releases: [],
    sealed: false,
    leftVisible: [],
  }) as unknown as Material;

/** What a case is about: its project, its one question, and the papers its finding rests on. */
export type About = {
  readonly project: Id<string>;
  readonly question: Id<string>;
  readonly papers: readonly Id<string>[];
};

const instantOf = (w: World) => instantAt(w.clock.now(), "second");

function documentOf(
  w: World,
  of: Id<"CASE">,
  { project, question, papers }: About,
  over: Partial<CaseDocument>,
): CaseDocument {
  const at = instantOf(w);
  const { edition, previous } = nextEdition(w.publication, of);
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
    question: "Was the harbor lease put to a vote?",
    version: "first",
    claim: CLAIM,
    againstOffice: null,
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
    team: { slug: "oakland-team" as TeamSlug, address: "https://example.org/oakland-team" },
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
    account: [{ text: "The Board approved the lease.", cites: [{ to: "leg", finding: "lease", leg: 0 }], as: "fact" }],
    machineDrafts: [],
    exclusions: [],
    bar: { capture: "B", connection: "C", declaredAt: at, reason: "Others must be able to check it" },
    findings: [],
    chain: [chain],
    materials: papers.map((paper) => material(paper, at)),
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
    people: [],
    ties: [{ by: ANA, at, signs: true, ties: [] }],
    comments: [],
    thinking: [],
    ...over,
  };
  const read = gradeFinding(made.method.grading, chainFacts(made), "lease");
  assert.ok(read.ok);
  const digest = sha256(writeFinding(chain, made.format));
  const numbered = findingEdition(w.publication, chain.inquiry, digest);
  return {
    ...made,
    findings: [
      { key: "lease", role: "relied_on", edition: numbered, sha256: digest, strength: freezeStrength(read.value) },
    ],
  };
}

const ana = () => value(parseActor("ann"));
async function carry(w: World, crossing: ClearedEdition | ClearedEntry): Promise<void> {
  for (const { sha256: digest } of filesOwed(crossing)) {
    const held = FILES.get(digest);
    assert.ok(held !== undefined, "a file of no fixture");
    value(await carryFile(w.publication, crossing, digest, held));
  }
}

/** An id for a case not yet published. */
export const newCase = (w: World): Id<"CASE"> => value(drawCaseId(w.publication));

/** Publishes a case, or the next edition of the one given, with some of its facts put in place of the usual ones. */
export async function publish(w: World, about: About, of: Id<"CASE"> = newCase(w), over: Partial<CaseDocument> = {}) {
  const doc = documentOf(w, of, about, over);
  const text = writeCaseDocument(doc);
  const findings = [];
  for (const one of doc.chain) {
    const statement = ratifyStatement(one.inquiry, overDigest(sha256(writeFinding(one, doc.format))));
    findings.push({ finding: one.key, signature: await sign(w.key, NS_RATIFY, statement) });
  }
  const evidence = [];
  for (const { sha256: digest, document } of doc.materials)
    evidence.push({
      material: digest,
      signature: await sign(w.key, NS_RATIFY, ratifyStatement(document, overDigest(digest))),
    });
  const statement = caseRatifyStatement(doc.case, doc.edition, overDigest(sha256(text)));
  const signed = { text, signature: await sign(w.key, NS_RATIFY, statement), findings, evidence };
  const verified = value(await verifyEdition(w.publication, await w.as("ann"), signed, ana()));
  const cleared = value(clearEdition(w.publication, verified, { signedAt: instantOf(w), delivered: "by_signer" }));
  await carry(w, cleared);
  value(publishEdition(w.publication, value(await readyEdition(w.publication, await w.as("ann"), cleared))));
  return { case: of, edition: doc.edition } satisfies EditionRef;
}

/** Places an order that seals parts of a case. */
export const seal = (w: World, of: Id<"CASE">, parts: readonly [OrderedPart, ...OrderedPart[]]): Promise<void> =>
  place(w, of, {
    kind: "court_order",
    shelf: "listed",
    captured: {
      sha256: file("the order"),
      sealed: false,
      copy: null,
      origin: "a letter to the team",
      grade: null,
      archived: null,
      carried: false,
    },
    order: { effect: "seal", parts },
    says: "A judge ordered that part of this case be withheld.",
  } as never);

/** Places an entry about a case's first edition on its docket. */
export async function place(w: World, of: Id<"CASE">, body: DocketEntry["body"]): Promise<void> {
  const { entry, previous } = value(nextDocketEntry(w.publication, of));
  const doc = {
    format: DOCKET_FORMAT,
    team: "oakland-team" as TeamSlug,
    case: of,
    entry,
    previous,
    date: instantOf(w).slice(0, 10),
    edition: 1,
    body,
  } as unknown as DocketEntry;
  const text = writeDocketEntry(doc);
  const statement = docketStatement(of, entry, overDigest(sha256(text)));
  assert.ok(statement.ok);
  const signed = { text, signature: await sign(w.key, NS_DOCKET, statement.bytes) };
  const verified = value(await verifyDocketEntry(w.publication, await w.as("ann"), signed, ana()));
  // What an order's entry states is a document of its own; a deletion's cause is the edition's own text.
  const facts = {
    brings: "captured" in body && body.captured !== null ? ("INFO-2026-0099-order" as Id<string>) : null,
    unlawful:
      "ground" in body && body.ground.is === "unlawful_to_hold"
        ? editionsOf(w.publication, of).flatMap((one) => (one.edition === 1 ? [one.sha256] : []))
        : [],
  };
  const cleared = value(clearEntry(w.publication, verified, "by_signer", facts));
  await carry(w, cleared);
  value(appendDocketEntry(w.publication, value(await readyEntry(w.publication, await w.as("ann"), cleared))));
}
