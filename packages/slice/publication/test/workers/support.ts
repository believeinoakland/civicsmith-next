// Helpers shared by the cases run in workerd: the published record started over the case's own object as the composition
// root starts it, with the one op of credentials it calls answered from a list; a sound case and its files; owners'
// throwaway keys, whose signatures are made as `ssh-keygen` makes them; and the five steps by which an act crosses.
import assert from "node:assert/strict";
import { keepTime, type TestClock, timeless } from "@civicsmith/clock";
import { evaluate, type Figure, type Recipe } from "@civicsmith/found-calc";
import { readContainer, readPart } from "@civicsmith/found-formats-container";
import { contentAddress, readExtent } from "@civicsmith/found-passages";
import {
  armorDeviceAnswer,
  caseRatifyStatement,
  deviceChallenge,
  deviceKeyOf,
  docketStatement,
  NS_DOCKET,
  NS_RATIFY,
  normalizeKey,
  ratifyStatement,
  type SshPublicKey,
  sha256Hex,
  stateTogether,
} from "@civicsmith/found-signatures";
import { CREDENTIALS_PACKAGE, type KeyUnaccepted, keyStanding } from "@civicsmith/kernel-credentials";
import {
  type Id,
  type Instant,
  instantAt,
  type JsonValue,
  type Outcome,
  type Sha256Hex,
  sha256,
  type TeamSlug,
} from "@civicsmith/kernel-grammar";
import {
  admitCaller,
  bindOpsPackage,
  type CallContext,
  createOps,
  provideOp,
  registerClassResolver,
  registerSightProducer,
  type SessionId,
} from "@civicsmith/kernel-ops";
import { bindRecordPackage, createRecord, RECORD_PACKAGE, type RecordHold } from "@civicsmith/kernel-record";
import {
  bindSchedulerPackage,
  createScheduler,
  fire,
  SCHEDULER_PACKAGE,
  type Scheduler,
  start as startScheduler,
} from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  bindEveryScope,
  bindPackage,
  type FileStore,
  openFiles,
  openStore,
  type PackageStore,
  parseActor,
  parseStoreName,
  type Store,
} from "@civicsmith/kernel-store";
import { freezeStrength, gradeFinding, readLegTarget } from "@civicsmith/slice-basis";
import {
  CASE_FORMAT,
  type CaseDocument,
  CHECKS_VERSION,
  chainFacts,
  type FindingRole,
  lensFingerprint,
  type Sentence,
  writeCaseDocument,
  writeFinding,
} from "@civicsmith/slice-case-document";
import {
  type CaseLeg,
  type ChainFinding,
  type CitedPassage,
  calculationKey,
  calculationResults,
  type Material,
  writeCalculationInput,
} from "@civicsmith/slice-case-facts";
import { MANIFEST_PATH, writeManifest } from "@civicsmith/slice-case-judging";
import {
  appendDocketEntry,
  type CapturedAsSent,
  type ClearedEntry,
  clearEntry,
  type DeletionGround,
  type Delivered,
  DOCKET_FORMAT,
  type DocketEntry,
  type EditionRef,
  type EntryBody,
  type EntryCapture,
  type EntryFacts,
  type EntryRef,
  nextDocketEntry,
  type OrderEffect,
  type OrderedPart,
  PUBLIC_DOCKET_PACKAGE,
  type PublicDocket,
  type PublicDocketStart,
  readyEntry,
  startPublicDocket,
  verifyDocketEntry,
  writeDocketEntry,
} from "@civicsmith/slice-public-docket";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  type CaseArchives,
  type ClearedEdition,
  carryFile,
  caseFileOf,
  clearEdition,
  drawCaseId,
  filesOwed,
  nextEdition,
  PUBLICATION_PACKAGE,
  type Publication,
  type PublicationStart,
  type PublishedReceipt,
  publishEdition,
  publishedFileSize,
  readPublishedFile,
  readyEdition,
  type SignedEdition,
  startPublication,
  verifyEdition,
} from "../../contract.ts";
import type { CasePart } from "../../src/kernel.ts";
import { CASE_PART } from "../../src/publish.ts";
import { startWith } from "../../src/start.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${JSON.stringify(outcome)}`);
  return outcome.value;
}

/** Asserts a refusal, with its whole detail. */
export function refused(outcome: Outcome<unknown, string, object>, code: string, detail: object = {}, label?: string) {
  assert.deepEqual(outcome.ok ? { ok: true } : { ...outcome }, { ok: false, code, ...detail }, label);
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

/** An armored SSHSIG over a message, field by field as PROTOCOL.sshsig says. */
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

/** A device whose key was made for an address, answering in the browser as Web Authentication says. */
export async function device(address: string) {
  const algorithm = { name: "ECDSA", namedCurve: "P-256" };
  const pair = (await crypto.subtle.generateKey(algorithm, true, ["sign", "verify"])) as CryptoKeyPair;
  const key = deviceKeyOf(
    new Uint8Array((await crypto.subtle.exportKey("spki", pair.publicKey)) as ArrayBuffer),
    address,
  );
  assert.ok(key !== null);
  const digestOf = async (its: Uint8Array) => new Uint8Array(await crypto.subtle.digest("SHA-256", its));
  const once = async (message: Uint8Array): Promise<string> => {
    const challenge = base64(await deviceChallenge(message, NS_RATIFY))
      .replace(/\+/g, "-")
      .replace(/\//g, "_");
    const clientDataJSON = bytes(
      `{"type":"webauthn.get","challenge":"${challenge.replace(/=/g, "")}","origin":"https://${address}"}`,
    );
    const authenticatorData = joined(await digestOf(bytes(address)), Uint8Array.of(1), u32(0));
    const over = joined(authenticatorData, await digestOf(clientDataJSON));
    const raw = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, pair.privateKey, over));
    // A device answers in DER, whose numbers have no zeros before them but one that keeps a number positive.
    const integer = (its: Uint8Array): Uint8Array => {
      const plain = its.slice(its.findIndex((byte) => byte !== 0));
      const whole = (plain[0] ?? 0) > 127 ? joined(new Uint8Array(1), plain) : plain;
      return joined(Uint8Array.of(2, whole.length), whole);
    };
    const numbers = joined(integer(raw.slice(0, 32)), integer(raw.slice(32)));
    const signature = joined(Uint8Array.of(0x30, numbers.length), numbers);
    const made = armorDeviceAnswer(key, NS_RATIFY, { clientDataJSON, authenticatorData, signature });
    assert.ok(made.ok);
    return made.armored;
  };
  return { key, sign: once };
}

const overDigest = (digest: string) => {
  const read = sha256Hex(digest);
  assert.ok(read !== null);
  return read;
};

// ---- the files of a case ----

const FILES = new Map<Sha256Hex, Uint8Array>();

/** The digest of a file of these words, whose bytes `carry` then finds. */
export function file(text: string): Sha256Hex {
  const its = bytes(text);
  const digest = sha256(its);
  FILES.set(digest, its);
  return digest;
}
export const bytesOf = (digest: Sha256Hex): Uint8Array => {
  const held = FILES.get(digest);
  assert.ok(held !== undefined, "a file of no fixture");
  return held;
};

// ---- a sound case ----

export const id = <P extends string>(text: string) => text as Id<P>;
export const PROJECT = id<string>("PROJ-2026-4k7m2p9qa3xtn6bw");
export const OTHER_PROJECT = id<string>("PROJ-2026-0c0c0c0c0c0c0c0c");
export const LEASE_Q = id<"INQ">("INQ-2026-0001-harbor-lease");
export const DREDGING_Q = id<"INQ">("INQ-2026-0002-dredging-cost");
export const MINUTES = file("the minutes of the port board");
export const MINUTES_TEXT = file("the minutes, as text");
export const LEASE = file("the lease of pier one");
export const LEASE_TEXT = file("the lease, as text");
export const MINUTES_ID = "INFO-2026-0001-port-minutes";
export const LEASE_ID = "INFO-2026-0002-port-lease";
export const CLAIM = "The lease was approved without a vote";
export const QUOTED = "The Board approved the lease on March 3, 2024, for $4,200.";

export const PREPARED = "2026-12-20T10:00:00Z" as Instant;
const ANA = { level: "name", name: "ana-ruiz" } as const;

export const target = (given: object) => {
  const read = readLegTarget(given);
  assert.ok(read.ok);
  return read.value as never;
};

const passage = (capture: Sha256Hex, quoted: string): CitedPassage => {
  const extent = readExtent({ kind: "pdf-page", ref: "page 4", page: 3 });
  assert.ok(extent.ok);
  return {
    capture,
    extent: extent.extent,
    chain: null,
    quoted,
    address: contentAddress(capture, extent.extent, null, sha256),
  };
};

const legFacts: CaseLeg["facts"] = {
  own: { capture: [{ kind: "document_capture", letter: "B" }], connection: [{ kind: "edge", letter: "B" }] },
  hunch: false,
  independentOf: [],
  applied: [],
};

/** A leg on a passage of a document. */
export const contentLeg = (capture: Sha256Hex, document: string, quoted: string): CaseLeg => {
  const cited = passage(capture, quoted);
  return {
    target: target({ kind: "content", document, address: cited.address }),
    version: { capture },
    passages: [cited],
    role: "supports",
    ground: null,
    facts: legFacts,
  };
};

/** A leg on another question of the chain. */
export const questionLeg = (inquiry: Id<"INQ">): CaseLeg => ({
  target: target({ kind: "inquiry", inquiry }),
  role: "supports",
  ground: null,
  facts: { ...legFacts, own: { capture: [], connection: [{ kind: "edge", letter: "B" }] } },
});

export const said = (text: string, over: Partial<Sentence> = {}): Sentence => ({
  text,
  cites: [{ to: "finding", finding: "lease" }],
  as: "fact",
  ...over,
});
export const own = (text: string): Sentence => said(text, { cites: [], as: "own_reason" });

export const document = (sha: Sha256Hex, its: string, over: object = {}): Material =>
  ({
    is: "document",
    sha256: sha,
    document: its,
    title: `Title of ${its}`,
    text: null,
    custody: [{ who: { named: "City Clerk" }, did: "published it", at: PREPARED }],
    travels: { as: "whole", container: null },
    author: { named: "City Clerk" },
    source: { named: "Port of Oakland", basis: "published_it" },
    origin: `https://example.org/${its}`,
    archivedCopy: null,
    attestations: [{ by: "project", at: PREPARED }],
    selfAttested: { by: { level: "team" }, at: PREPARED, reason: "The page takes no archive" },
    captureGrade: "B",
    releases: [],
    sealed: false,
    leftVisible: [],
    ...over,
  }) as unknown as Material;

export const finding = (over: Partial<ChainFinding> = {}): ChainFinding => ({
  key: "lease",
  inquiry: LEASE_Q,
  question: "Was the harbor lease put to a vote?",
  version: "first",
  claim: CLAIM,
  againstOffice: null,
  falsifier: { stated: "Minutes that record a vote" },
  legs: [contentLeg(MINUTES, MINUTES_ID, QUOTED), contentLeg(LEASE, LEASE_ID, "Signed for the Port of Oakland.")],
  grounds: [],
  independence: { state: "not_asked", shared: [] },
  appliedToClaim: [],
  concludedUnder: "in_force",
  dividedFrom: null,
  ...over,
});

const searched = (count: number) =>
  ({
    outcome: count === 0 ? "never_looked" : "searched",
    subjects: 1,
    looked: count,
    neverLooked: 1 - count,
    undetermined: 0,
    unidentified: 0,
    lastLooked: count === 0 ? null : PREPARED,
  }) as const;

/** A case with the digests and strengths its own facts give; `roles` names the members of the case and their editions. */
export function caseOf(
  of: Id<"CASE">,
  over: Partial<CaseDocument> = {},
  roles: readonly { readonly key: string; readonly role?: FindingRole; readonly edition?: number }[] = [
    { key: "lease" },
  ],
): CaseDocument {
  const made: CaseDocument = {
    format: CASE_FORMAT,
    language: "en",
    method: { grading: "civicsmith-grading/1", checks: CHECKS_VERSION },
    team: { slug: "harbor-watch" as TeamSlug, address: "https://example.org/harbor-watch" },
    case: of,
    edition: 1,
    project: PROJECT,
    title: "The harbor lease",
    addressed: { to: "the Port Board", for: "a public vote" },
    area: "Port and harbor",
    risk: "undetermined",
    stakes: { team: null, matter: null },
    relatedWork: [],
    previous: null,
    publisher: ANA,
    preparedAt: PREPARED,
    statementWriter: { by: ANA, from: "draft" },
    acknowledgments: { read: [], leftOut: { writer: 1, publisher: 0, undetermined: 0 }, draft: null },
    statements: {
      says: [said("The lease was approved without a vote.")],
      why_this_subject: [own("Nobody else was looking at it.")],
      scope: [own("It covers one lease.")],
      left_out: [own("We left out what we could not check.")],
      acknowledgment: [own("We went in expecting carelessness.")],
      what_changed: [],
    },
    account: [
      said("The Board approved the lease on March 3, 2024.", { cites: [{ to: "leg", finding: "lease", leg: 0 }] }),
    ],
    machineDrafts: [],
    exclusions: [],
    bar: { capture: "B", connection: "C", declaredAt: PREPARED, reason: "Others must be able to check it" },
    findings: [],
    chain: [finding()],
    materials: [document(MINUTES, MINUTES_ID, { text: MINUTES_TEXT }), document(LEASE, LEASE_ID, { text: LEASE_TEXT })],
    calculations: [],
    searched: {
      at: PREPARED,
      levels: { meaning: searched(0), content: searched(1), documents: searched(1), internet: searched(0) },
      looks: [],
    },
    timeline: { theyDid: [], weDid: [] },
    actions: [],
    determinations: [],
    outcomes: [],
    lens: { sets: [], statements: [], fingerprint: lensFingerprint([]), pinsNotAdopted: [] },
    contradictions: [],
    people: [],
    ties: [{ by: ANA, at: PREPARED, signs: true, ties: [] }],
    comments: [],
    thinking: [],
    ...over,
  };
  const findings = roles.map(({ key, role = "relied_on", edition = 1 }) => {
    const its = made.chain.find((one) => one.key === key);
    assert.ok(its);
    const read = gradeFinding(made.method.grading, chainFacts(made), key);
    assert.ok(read.ok);
    return {
      key,
      role,
      edition,
      sha256: sha256(writeFinding(its, made.format)),
      strength: freezeStrength(read.value),
    };
  });
  return { ...made, findings: over.findings ?? findings };
}

// ---- the world ----

export const DAY = 24 * 60 * 60_000;

export const actor = (name: string): Actor => value(parseActor(name));
/** Two owners of the project, and a member who owns nothing. */
export const ANA_M = actor("ana");
export const BO_M = actor("bo");
export const CY_M = actor("cy");

/** What each case may change of what the published record is given. */
export type World = {
  readonly state: DurableObjectState;
  readonly env: CasesEnv;
  readonly clock: TestClock;
  readonly store: Store;
  readonly given: PublicationStart;
  readonly docketGiven: PublicDocketStart;
  readonly record: RecordHold;
  readonly docket: PublicDocket;
  readonly publication: Publication;
  readonly scheduler: Scheduler;
  readonly files: FileStore;
  readonly name: string;
  readonly ctx: CallContext;
  readonly stranger: CallContext;
  /** The key each member signs with. */
  readonly keys: Map<Actor, Key>;
  /** What is true now, which a case may change. */
  readonly now: {
    team: TeamSlug | null;
    displayName: string | null;
    owners: Map<string, readonly Actor[]>;
    refusedKeys: Map<string, KeyUnaccepted>;
    /** What the record says the bytes of each document are, and the documents it says some bytes were cut from. */
    bytes: Map<string, Sha256Hex>;
    archives: Map<Sha256Hex, readonly Id<string>[]>;
    /** When each question was first written in this team's record. */
    begun: Map<string, Instant>;
    /** Whether the randomness gives the same bytes each time. */
    randomStuck: boolean;
  };
};

/** The published record over the case's own object; `part` makes the parts of a case file smaller than they are. */
export async function world(
  state: DurableObjectState,
  env: CasesEnv,
  bucket: unknown = env.FILES,
  part: CasePart = CASE_PART,
): Promise<World> {
  const clock = keepTime(Date.UTC(2026, 11, 21, 9, 30));
  const now: World["now"] = {
    team: "harbor-watch" as TeamSlug,
    displayName: "Harbor Watch of Oakland",
    owners: new Map([
      [PROJECT, [ANA_M, BO_M]],
      [OTHER_PROJECT, [ANA_M]],
    ]),
    refusedKeys: new Map(),
    bytes: new Map(),
    archives: new Map(),
    begun: new Map(),
    randomStuck: false,
  };
  const randomness = {
    fill: (into: Uint8Array) => void (now.randomStuck ? into.fill(7) : crypto.getRandomValues(into)),
  };
  // Every case of a file shares one bucket, so each has a team's name of its own.
  const name = `team-${crypto.randomUUID()}`;
  const store = value(openStore(state.storage, value(parseStoreName(name)), clock, randomness));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const recordKernel = createRecord(clock, randomness);
  const own = value(bindPackage(store, PUBLICATION_PACKAGE)) as PackageStore;
  const record = value(bindRecordPackage(recordKernel, stores.published, PUBLICATION_PACKAGE, []));

  const keys = new Map<Actor, Key>();
  for (const member of [ANA_M, BO_M, CY_M]) keys.set(member, await newKey());

  const ops = createOps<never, never>(clock);
  value(
    registerClassResolver(ops, async (presented) => ({
      ok: true as const,
      value:
        presented === undefined
          ? { caller: actor("stranger"), class: "stranger", actsFor: null, session: null }
          : presented === "scheduler"
            ? { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null }
            : { caller: ANA_M, class: "interface", actsFor: ANA_M, session: "s-1" as SessionId },
    })),
  );
  value(
    registerSightProducer(ops, () => ({
      ok: true as const,
      value: { projects: "all" as const, skeleton: [], administers: false },
    })),
  );
  value(
    provideOp(
      value(bindOpsPackage(ops, CREDENTIALS_PACKAGE)),
      keyStanding,
      async (_, { member, key }) => {
        const mine = keys.get(member)?.key === (key as string);
        const why = mine ? (now.refusedKeys.get(key) ?? null) : ("key_absent" as const);
        return { ok: true, value: { accepted: why === null, why } };
      },
      null,
      null,
    ),
  );
  const publicationOps = value(bindOpsPackage(ops, PUBLICATION_PACKAGE));
  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      "scheduler",
      clock,
      {
        get: async () => await state.storage.getAlarm(),
        set: async (when) => await state.storage.setAlarm(when),
        remove: async () => await state.storage.deleteAlarm(),
      },
      value(bindPackage(store, SCHEDULER_PACKAGE)) as PackageStore,
      60_000,
    ),
  );
  const files = value(openFiles(timeless(bucket as object), value(parseStoreName(name)), "published"));
  const projects: PublicationStart["projects"] = (project) => {
    const owners = now.owners.get(project);
    return owners === undefined ? null : { owners };
  };
  const docketGiven: PublicDocketStart = {
    store: value(bindPackage(store, PUBLIC_DOCKET_PACKAGE)) as PackageStore,
    ops: value(bindOpsPackage(ops, PUBLIC_DOCKET_PACKAGE)),
    clock,
    team: () => now.team,
    projects,
    captures: (documents) => documents.map((one) => now.bytes.get(one) ?? null),
    containers: (files) => files.map((one) => now.archives.get(one) ?? []),
  };
  const docket = startPublicDocket(docketGiven);
  const given: PublicationStart = {
    docket,
    store: own,
    record,
    ops: publicationOps,
    scheduler: value(bindSchedulerPackage(scheduler, PUBLICATION_PACKAGE)),
    files,
    clock,
    team: () => now.team,
    displayName: () => now.displayName,
    projects,
    begun: (question) => now.begun.get(question) ?? null,
  };
  const publication = value(part === CASE_PART ? startPublication(given) : startWith(given, part));
  await startScheduler(scheduler);
  const ctx = value(await admitCaller(ops, "ana"));
  const stranger = value(await admitCaller(ops, undefined));
  return {
    state,
    env,
    clock,
    store,
    given,
    docketGiven,
    record,
    docket,
    publication,
    scheduler,
    files,
    name,
    ctx,
    stranger,
    keys,
    now,
  };
}

/** Fires the scheduler until the consumer has nothing left to do now. */
export async function runCaseFiles(w: World): Promise<void> {
  for (let i = 0; i < 20; i++) {
    await fire(w.scheduler);
    w.clock.advance(1_000);
  }
}

// ---- crossing ----

export const keyOf = (w: World, member: Actor): Key => {
  const key = w.keys.get(member);
  assert.ok(key !== undefined);
  return key;
};

/** Every signature of an edition, by one member's key. */
export async function signed(w: World, doc: CaseDocument, by: Actor = ANA_M): Promise<SignedEdition> {
  const key = keyOf(w, by);
  const text = writeCaseDocument(doc);
  const findings = [];
  for (const one of doc.chain) {
    const digest = overDigest(sha256(writeFinding(one, doc.format)));
    findings.push({ finding: one.key, signature: await sign(key, NS_RATIFY, ratifyStatement(one.inquiry, digest)) });
  }
  const evidence = [];
  for (const { sha256: material, document: its } of doc.materials)
    evidence.push({
      material,
      signature: await sign(key, NS_RATIFY, ratifyStatement(its, overDigest(material))),
    });
  const statement = caseRatifyStatement(doc.case, doc.edition, overDigest(sha256(text)));
  return { text, signature: await sign(key, NS_RATIFY, statement), findings, evidence };
}

/** Every signature of an edition, made by one confirmation over all of it together. */
export async function signedOnce(
  doc: CaseDocument,
  once: (message: Uint8Array) => Promise<string>,
): Promise<SignedEdition> {
  const text = writeCaseDocument(doc);
  const together = await stateTogether([
    caseRatifyStatement(doc.case, doc.edition, overDigest(sha256(text))),
    ...doc.chain.map((one) => ratifyStatement(one.inquiry, overDigest(sha256(writeFinding(one, doc.format))))),
    ...doc.materials.map((one) => ratifyStatement(one.document, overDigest(one.sha256))),
  ]);
  assert.ok(together.ok);
  const signature = await once(together.statement);
  const [whole = "", ...parts] = together.after.map((after) => signature + after);
  return {
    text,
    signature: whole,
    findings: doc.chain.map((one, i) => ({ finding: one.key, signature: parts[i] ?? "" })),
    evidence: doc.materials.map((one, i) => ({
      material: one.sha256,
      signature: parts[doc.chain.length + i] ?? "",
    })),
  };
}

export const now = (w: World): Instant => instantAt(w.clock.now(), "millisecond");

/** Verifies and clears an edition, and answers what clearing it does. */
export async function clearing(w: World, doc: CaseDocument, by: Actor = ANA_M, delivered: Delivered = "by_signer") {
  const verified = value(await verifyEdition(w.publication, w.ctx, await signed(w, doc, by), by));
  return clearEdition(w.publication, verified, { signedAt: now(w), delivered });
}

/** Carries every file an act owes. */
export async function carry(w: World, crossing: ClearedEdition | ClearedEntry): Promise<void> {
  for (const { sha256: digest } of filesOwed(crossing))
    value(await carryFile(w.publication, crossing, digest, bytesOf(digest)));
}

/** Takes an edition through every step. */
export async function publish(w: World, doc: CaseDocument, by: Actor = ANA_M): Promise<PublishedReceipt> {
  const cleared = value(await clearing(w, doc, by));
  await carry(w, cleared);
  return value(publishEdition(w.publication, value(await readyEdition(w.publication, w.ctx, cleared))));
}

export const newCase = (w: World): Id<"CASE"> => value(drawCaseId(w.publication));

/** The next edition of a case, stating the one before as the record gives it. */
export function revised(
  w: World,
  of: Id<"CASE">,
  over: Partial<CaseDocument> = {},
  roles?: Parameters<typeof caseOf>[2],
): CaseDocument {
  const { edition, previous } = nextEdition(w.publication, of);
  const first = caseOf(of);
  return caseOf(
    of,
    {
      edition,
      previous,
      preparedAt: now(w),
      statements: { ...first.statements, what_changed: [own("We corrected how the dredging is described.")] },
      ...over,
    },
    roles,
  );
}

// ---- the archives ----

export const archives = (w: World, of: Id<"CASE">, edition = 1): CaseArchives =>
  value(caseFileOf(w.publication, at(of, edition))).archives;

export const written = (w: World, of: Id<"CASE">, edition = 1) => {
  const its = archives(w, of, edition);
  assert.ok(its.state === "written", its.state);
  return its.parts;
};

/** Every byte of a published file, a range at a time. */
export async function bytesAt(w: World, digest: Sha256Hex): Promise<Uint8Array> {
  const size = value(publishedFileSize(w.publication, digest));
  const bytes = new Uint8Array(size);
  for (let offset = 0; offset < size; offset += 4_000_000)
    bytes.set(value(await readPublishedFile(w.publication, digest, { offset, length: 4_000_000 })).bytes, offset);
  assert.equal(sha256(bytes), digest);
  return bytes;
}

/** Asserts that the archives hold the manifest and every file it lists but those deleted, each in its part, and nothing
 *  else. */
export async function sound(w: World, of: Id<"CASE">, edition = 1): Promise<void> {
  const { manifest, deleted } = value(caseFileOf(w.publication, at(of, edition)));
  const gone = new Set(deleted.map(({ path }) => path));
  const parts = written(w, of, edition);
  assert.equal(parts.length, manifest.parts.length);
  for (const [i, { sha256: digest, bytes }] of parts.entries()) {
    const archive = await bytesAt(w, digest);
    assert.equal(archive.length, bytes);
    const container = readContainer(archive);
    assert.ok("entries" in container, JSON.stringify(container));
    const files = manifest.files.filter(({ part, path }) => part === i + 1 && !gone.has(path));
    const names = container.entries.map((entry) => String(entry.name));
    assert.deepEqual(names, [MANIFEST_PATH, ...files.map(({ path }) => path)]);
    for (const name of names) {
      const read = await readPart(archive, container, name);
      assert.ok("bytes" in read, name);
      const listed = files.find(({ path }) => path === name);
      if (listed === undefined) assert.equal(new TextDecoder().decode(read.bytes), writeManifest(manifest));
      else assert.equal(sha256(read.bytes), listed.sha256, name);
    }
    // Stored whole and dated the first day the format has, so nothing of when it was made is in it.
    assert.deepEqual([...archive.slice(8, 14)], [0, 0, 0, 0, 0x21, 0]);
  }
}

/** A bucket that fails at the calls a case says, counted from one. */
export function failing(env: { readonly FILES: R2Bucket }, fails: (call: number) => boolean): R2Bucket {
  let calls = 0;
  const wrap = <T extends object>(target: T): T =>
    new Proxy(target, {
      get(its, name) {
        const found = Reflect.get(its, name) as unknown;
        if (typeof found !== "function") return found;
        return async (...given: unknown[]) => {
          if (fails(++calls)) throw new Error("the bucket is down");
          const answer = (await Reflect.apply(found, its, given)) as unknown;
          return name === "createMultipartUpload" ? wrap(answer as object) : answer;
        };
      },
    });
  const bucket = wrap(env.FILES);
  return new Proxy(bucket, {
    get: (its, name) =>
      // Taking up an upload is no call to the bucket.
      name === "resumeMultipartUpload"
        ? (key: string, id: string) => wrap(env.FILES.resumeMultipartUpload(key, id))
        : Reflect.get(its, name),
  });
}

/** Every file the bucket holds for the world's team, by its digest. */
export async function held(w: World): Promise<ReadonlySet<string>> {
  const { objects } = await w.env.FILES.list();
  return new Set(
    objects
      .map(({ key }) => key)
      .filter((key) => key.includes(w.name))
      .map((key) => key.slice(-64)),
  );
}

// ---- the docket ----

export const today = (w: World): string => now(w).slice(0, 10);
export const captured = (text: string, over: Partial<EntryCapture> = {}): CapturedAsSent =>
  ({
    sha256: file(text),
    sealed: false,
    copy: null,
    origin: "a letter to the team",
    grade: null,
    archived: null,
    carried: true,
    ...over,
  }) as CapturedAsSent;

export const REPLY = "We put it to a vote in committee.";
export const response = (text = REPLY, name = "The Port of Oakland"): EntryBody => ({
  kind: "response",
  shelf: "listed",
  from: { who: "subject", name },
  received: "2026-12-21",
  captured: captured(text),
});
export const order = (
  effect: OrderEffect,
  parts: readonly [OrderedPart, ...OrderedPart[]],
  says = "A judge ordered that part of this case be withheld.",
): EntryBody => ({
  kind: "court_order",
  shelf: "listed",
  captured: { ...captured(`an order to ${effect} ${JSON.stringify(parts)}`), carried: false },
  order: { effect, parts },
  says,
});
export const unseal = (earlier: number, parts: readonly [OrderedPart, ...OrderedPart[]] | null = null): EntryBody => ({
  kind: "court_order",
  shelf: "listed",
  captured: captured(`an order that ends ${earlier}`),
  order: { effect: "unseal", order: earlier, parts },
  says: "The judge ended the earlier order.",
});

export const deletion = (order: EntryRef, reason = "A judge ordered it."): EntryBody => ({
  kind: "deletion",
  shelf: "listed",
  ground: { is: "court_order", order },
  reason,
});
/** Has one edition of a case ordered deleted, whole, and deletes it; returns the entry that did. */
export async function deleteEdition(w: World, of: Id<"CASE">, edition = 1): Promise<EntryRef> {
  const ordered = await place(w, of, order("delete", [{ part: "edition" }]), { edition });
  return { case: of, entry: await place(w, of, deletion({ case: of, entry: ordered }), { edition }) };
}
export const documentDeletion = (
  material: Sha256Hex,
  ground: DeletionGround = { is: "unlawful_to_hold" },
  reason = "It showed something nobody may hold.",
): EntryBody => ({ kind: "document_deletion", shelf: "listed", material, ground, reason });

/** The next entry of a case's docket. */
export function entryOf(
  w: World,
  of: Id<"CASE">,
  body: EntryBody,
  over: Partial<Omit<DocketEntry, "body">> = {},
): DocketEntry {
  const { entry, previous } = value(nextDocketEntry(w.docket, of));
  return {
    format: DOCKET_FORMAT,
    team: "harbor-watch" as TeamSlug,
    case: of,
    entry,
    previous,
    date: today(w),
    edition: 1,
    body,
    ...over,
  } as DocketEntry;
}

export async function signedEntry(w: World, entry: DocketEntry, by: Actor = ANA_M) {
  const text = writeDocketEntry(entry);
  const statement = docketStatement(entry.case, entry.entry, overDigest(sha256(text)));
  assert.ok(statement.ok);
  return { text, signature: await sign(keyOf(w, by), NS_DOCKET, statement.bytes) };
}

/** The document that a file no case of a fixture has is of, by its digest. */
export const documentOfFile = (digest: Sha256Hex): Id<string> => id(`INFO-2026-0099-${digest.slice(0, 12)}`);

/** What the caller says of an entry where a case says nothing: a document of its own for the copy it states. */
export const factsOf = ({ body }: DocketEntry): EntryFacts => ({
  brings: "captured" in body && body.captured !== null ? documentOfFile(body.captured.sha256) : null,
});

/** Verifies an entry and answers what clearing it does. */
export async function clearingEntry(w: World, entry: DocketEntry, by: Actor = ANA_M, facts: Partial<EntryFacts> = {}) {
  const verified = await verifyDocketEntry(w.docket, w.ctx, await signedEntry(w, entry, by), by);
  return clearEntry(w.docket, value(verified), "by_signer", { ...factsOf(entry), ...facts });
}

/** Takes an entry through every step, and returns its number. */
export async function place(
  w: World,
  of: Id<"CASE">,
  body: EntryBody,
  over: Partial<Omit<DocketEntry, "body">> = {},
  facts: Partial<EntryFacts> = {},
): Promise<number> {
  const cleared = value(await clearingEntry(w, entryOf(w, of, body, over), ANA_M, facts));
  await carry(w, cleared);
  const ready = value(await readyEntry(w.docket, w.ctx, cleared));
  return value(appendDocketEntry(w.docket, ready)).entry;
}

/** Every row of every table the published scope has, as one text, to be searched for what must not be there. */
export const everyRow = (w: World): string => {
  const { sql } = w.state.storage;
  // The store's own tables of the scope are among them, such as the record of each commit.
  const tables = sql
    .exec(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND (name LIKE 'published%' OR name LIKE 'store%published%')",
    )
    .toArray()
    .map((row) => String(row["name"]));
  assert.ok(tables.length > 10);
  return JSON.stringify(tables.map((table) => sql.exec(`SELECT * FROM "${table}"`).toArray()));
};

export const at = (of: Id<"CASE">, edition = 1): EditionRef => ({ case: of, edition });
export const json = (given: unknown): string => JSON.stringify(given as JsonValue);

/** A calculation of how far a rent is over what was asked, each figure read from a document of the case: a leg on it, the
 *  calculation, and the file of each figure. */
export function overAsking(rentFrom: Sha256Hex, askedFrom: Sha256Hex) {
  const [rent, asked]: readonly Figure[] = [
    { value: "4200", sign: "+", precision: "exact", asRead: "4,200 a month" },
    { value: "3100", sign: "+", precision: "exact", asRead: "3,100 a month" },
  ];
  assert.ok(rent !== undefined && asked !== undefined);
  const recipe: Recipe = {
    method: "bio-calc/1",
    inputs: [
      { name: "rent", kind: "figure" },
      { name: "asked", kind: "figure" },
    ],
    steps: [{ as: "over", op: "difference", a: "rent", b: "asked" }],
    output: "over",
  };
  const evaluation = evaluate(recipe, { rent, asked }, {});
  assert.ok(evaluation.ok);
  const input = (name: string, figure: Figure, from: Sha256Hex) =>
    ({
      name,
      is: "figure",
      figure,
      sha256: file(writeCalculationInput(figure)),
      readFrom: [from],
      people: false,
      carried: true,
    }) as const;
  const inputs = [input("rent", rent, rentFrom), input("asked", asked, askedFrom)];
  const calculation = "CALC-2026-0001-rent-over" as Id<"CALC">;
  const leg = {
    target: target({ kind: "calculation", calculation }),
    role: "supports",
    ground: null,
    facts: finding().legs[0]?.facts,
  } as unknown as CaseLeg;
  const made: CaseDocument["calculations"][number] = {
    calculation,
    question: "How far over the asking rent was it?",
    terms: { counts: "Rent over the asking rent", population: null, definition: null, measuresOn: null },
    period: { value: "2024", precision: "edtf", zone: "America/Los_Angeles" },
    kind: null,
    recipe,
    methodNote: null,
    settings: { calendar: null, identifiers: [] },
    moneyFacts: null,
    inputs,
    results: calculationResults(evaluation),
    resultKey: calculationKey(recipe, inputs, "bio-calc/1"),
    workbook: null,
    method: "bio-calc/1",
    recomputed: "agrees",
    disclosed: null,
  };
  const [rentFile, askedFile] = inputs.map((its) => its.sha256);
  assert.ok(rentFile !== undefined && askedFile !== undefined);
  return { leg, calculation: made, rentFile, askedFile };
}
