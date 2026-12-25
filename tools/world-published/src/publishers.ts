// How a test publishes: a sound case over papers it holds, and an entry on its public docket, each signed by an owner's
// throwaway key as `ssh-keygen` signs and taken through the published record's own steps. Which of the two handles a
// step takes stands here alone.
import assert from "node:assert/strict";
import { contentAddress, type Extent, readExtent } from "@civicsmith/found-passages";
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
import { type Id, type Instant, instantAt, type Sha256Hex, sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor, Clock } from "@civicsmith/kernel-store";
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
import {
  appendDocketEntry,
  type ClearedEntry,
  clearEntry,
  DOCKET_FORMAT,
  type DocketEntry,
  type EntryBody,
  type EntryFacts,
  nextDocketEntry,
  type OrderedPart,
  readyEntry,
  type SignedEntry,
  verifyDocketEntry,
  writeDocketEntry,
} from "@civicsmith/slice-public-docket";
import {
  type ClearedEdition,
  carryFile,
  clearEdition,
  filesOwed,
  findingEdition,
  nextEdition,
  type PublishedReceipt,
  publishEdition,
  readyEdition,
  type SignedEdition,
  verifyEdition,
} from "@civicsmith/slice-publication";
import { documentIsOf } from "./bytes.ts";
import type { PublishedFamily } from "./start.ts";

/** What an outcome holds; a refusal fails the test and shows itself whole. */
function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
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

/** Makes a key that is registered to nobody. */
export async function newKey(): Promise<Key> {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const raw = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  const wire = joined(field("ssh-ed25519"), field(raw));
  const key = normalizeKey(base64(wire)) ?? assert.fail("the key made is none");
  return { key, wire, priv: pair.privateKey };
}

/** Signs a statement under a namespace of `found/signatures`: an armored SSHSIG, field by field as PROTOCOL.sshsig
 *  says. */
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

/** A digest as the statements of `found/signatures` take one. */
export const digestOf = (digest: string) => sha256Hex(digest) ?? assert.fail(`${digest} is no digest`);

// ---- who publishes, and with which files ----

/** What publishing needs of a world: the two handles, the clock, and the team that publishes. */
export type Publishing = PublishedFamily & { readonly clock: Clock; readonly team: TeamSlug };

/** Who signs and delivers: an owner's own session, their name, and their key. */
export type Signer = { readonly ctx: CallContext; readonly member: Actor; readonly key: Key };

const FILES = new Map<Sha256Hex, Uint8Array>();
/** Keeps bytes, or a text's, for an edition or an entry to carry, and answers their digest. */
export function held(its: string | Uint8Array): Sha256Hex {
  const kept = typeof its === "string" ? bytes(its) : its;
  const digest = sha256(kept);
  FILES.set(digest, kept);
  return digest;
}
/** The bytes kept under a digest. */
export const bytesOf = (digest: Sha256Hex): Uint8Array =>
  FILES.get(digest) ?? assert.fail(`a file no fixture kept: ${digest}`);

const secondNow = (w: Publishing): Instant => instantAt(w.clock.now(), "second");

/** Carries every file an act owes. */
export async function carry(w: Publishing, crossing: ClearedEdition | ClearedEntry): Promise<void> {
  for (const { sha256: digest } of filesOwed(crossing))
    value(await carryFile(w.publication, crossing, digest, bytesOf(digest)));
}

// ---- a sound case ----

/** A document a finding rests on: its id, its file, and the passage cited with its words. */
export type Paper = {
  readonly document: Id<string>;
  readonly file: string | Uint8Array;
  readonly place: Extent;
  readonly quoted: string;
};

const pageFour = readExtent({ kind: "pdf-page", ref: "page 4", page: 3 });
/** A paper of which a test needs only that a case rests on it: its file is made from its id. */
export const paperOf = (document: Id<string>): Paper => ({
  document,
  file: `the file of ${document}`,
  place: pageFour.ok ? pageFour.extent : assert.fail("page 4 is no place"),
  quoted: "The Board approved the lease.",
});

/** What a case is about: its project, its one question, and the papers its finding rests on. */
export type About = {
  readonly project: Id<string>;
  readonly question: Id<string>;
  readonly papers: readonly [Paper, ...Paper[]];
  readonly words?: string;
  readonly version?: string;
  readonly claim?: string;
};

const ANA = { level: "name", name: "ana-ruiz" } as const;
const said = (text: string): Sentence => ({ text, cites: [{ to: "finding", finding: "lease" }], as: "fact" });
const own = (text: string): Sentence => ({ text, cites: [], as: "own_reason" });

function leg({ document, file, place, quoted }: Paper): CaseLeg {
  const capture = held(file);
  const address = contentAddress(capture, place, null, sha256);
  const target = value(readLegTarget({ kind: "content", document, address }));
  return {
    target,
    version: { capture },
    passages: [{ capture, extent: place, chain: null, quoted, address }],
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

const material = ({ document, file }: Paper, at: string): Material =>
  ({
    is: "document",
    sha256: held(file),
    document,
    title: `Title of ${document}`,
    text: held(`the text of ${document}`),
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

/** The next edition of a case, sound as it stands, of one finding; `over` puts some of its facts in place of the usual
 *  ones. */
export function soundCase(w: Publishing, of: Id<"CASE">, about: About, over: Partial<CaseDocument> = {}): CaseDocument {
  const { project, question, papers, words, version = "first" } = about;
  const { claim = "The lease was approved without a vote" } = about;
  const at = secondNow(w);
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
    question: words ?? "Was the harbor lease put to a vote?",
    version,
    claim,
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
    team: { slug: w.team, address: `https://example.org/${w.team}` },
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
    account: [{ text: papers[0].quoted, cites: [{ to: "leg", finding: "lease", leg: 0 }], as: "fact" }],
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

// ---- an edition crosses ----

/** Every signature of an edition, by one key. */
export async function signedEdition(by: Key, doc: CaseDocument): Promise<SignedEdition> {
  const text = writeCaseDocument(doc);
  const findings = [];
  for (const one of doc.chain) {
    const statement = ratifyStatement(one.inquiry, digestOf(sha256(writeFinding(one, doc.format))));
    findings.push({ finding: one.key, signature: await sign(by, NS_RATIFY, statement) });
  }
  const evidence = [];
  for (const { sha256: digest, document } of doc.materials)
    evidence.push({
      material: digest,
      signature: await sign(by, NS_RATIFY, ratifyStatement(document, digestOf(digest))),
    });
  const statement = caseRatifyStatement(doc.case, doc.edition, digestOf(sha256(text)));
  return { text, signature: await sign(by, NS_RATIFY, statement), findings, evidence };
}

/** Signs and verifies an edition, and answers what clearing it does. */
export async function clearingEdition(w: Publishing, by: Signer, doc: CaseDocument, signedAt = secondNow(w)) {
  for (const one of doc.materials)
    if (!("sealed" in one && one.sealed)) documentIsOf(w.docket, one.document, one.sha256);
  const signed = await signedEdition(by.key, doc);
  const verified = value(await verifyEdition(w.publication, by.ctx, signed, by.member));
  return clearEdition(w.publication, verified, { signedAt, delivered: "by_signer" });
}

/** Takes an edition through every step. */
export async function publishCase(
  w: Publishing,
  by: Signer,
  doc: CaseDocument,
  signedAt = secondNow(w),
): Promise<PublishedReceipt> {
  const cleared = value(await clearingEdition(w, by, doc, signedAt));
  await carry(w, cleared);
  return value(publishEdition(w.publication, value(await readyEdition(w.publication, by.ctx, cleared))));
}

// ---- an entry crosses ----

export type { EntryFacts };

/** The next entry of a case's docket, about its first edition unless `over` says otherwise. */
export function nextEntry(
  w: Publishing,
  of: Id<"CASE">,
  body: EntryBody,
  over: Partial<Omit<DocketEntry, "body">> = {},
): DocketEntry {
  const { entry, previous } = value(nextDocketEntry(w.docket, of));
  const date = secondNow(w).slice(0, 10);
  const team = w.team;
  return { format: DOCKET_FORMAT, team, case: of, entry, previous, date, edition: 1, body, ...over } as DocketEntry;
}

/** What an order that seals parts of a case says, and brings: an order the team doesn't carry, as it was sent. */
export const sealing = (
  parts: readonly [OrderedPart, ...OrderedPart[]],
): { readonly body: EntryBody; readonly facts: EntryFacts } => ({
  body: {
    kind: "court_order",
    shelf: "listed",
    captured: {
      sha256: held("the order"),
      sealed: false,
      copy: null,
      origin: "a letter to the team",
      grade: null,
      archived: null,
      carried: false,
    },
    order: { effect: "seal", parts },
    says: "A judge ordered that part of this case be withheld.",
  },
  facts: { brings: "INFO-2026-0900-court-order" as Id<string> },
});

/** The text of an entry with its signature, by one key. */
export async function signedEntry(by: Key, entry: DocketEntry): Promise<SignedEntry> {
  const text = writeDocketEntry(entry);
  const statement = docketStatement(entry.case, entry.entry, digestOf(sha256(text)));
  assert.ok(statement.ok);
  return { text, signature: await sign(by, NS_DOCKET, statement.bytes) };
}

/** Signs and verifies an entry, and answers what clearing it does. */
export async function clearingEntry(w: Publishing, by: Signer, entry: DocketEntry, facts: EntryFacts) {
  const captured = "captured" in entry.body ? entry.body.captured : null;
  if (facts.brings !== null && captured?.sealed === false) documentIsOf(w.docket, facts.brings, captured.sha256);
  const signed = await signedEntry(by.key, entry);
  const verified = value(await verifyDocketEntry(w.docket, by.ctx, signed, by.member));
  return clearEntry(w.docket, verified, "by_signer", facts);
}

/** Takes an entry through every step, and answers its number. */
export async function placeEntry(w: Publishing, by: Signer, entry: DocketEntry, facts: EntryFacts): Promise<number> {
  const cleared = value(await clearingEntry(w, by, entry, facts));
  await carry(w, cleared);
  return value(appendDocketEntry(w.docket, value(await readyEntry(w.docket, by.ctx, cleared)))).entry;
}
