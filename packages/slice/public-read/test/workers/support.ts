// Helpers shared by the cases run in workerd: the public door started over the case's own object beside the published
// record it reads, as the composition root starts both, with a pretended domain and pretended openings; a sound case
// and its files; owners' throwaway keys, whose signatures are made as `ssh-keygen` makes them; and the steps by which an
// act is published.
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
import type { Fetching, PublicAddress, Service } from "@civicsmith/intake-fetch";
import { CREDENTIALS_PACKAGE, keyStanding } from "@civicsmith/kernel-credentials";
import {
  type Id,
  type Instant,
  instantAt,
  type Outcome,
  type Sha256Hex,
  sha256,
  type TeamSlug,
} from "@civicsmith/kernel-grammar";
import { bindItemPackage, createItemCatalog, type ItemReader, itemReader } from "@civicsmith/kernel-notice";
import {
  admitCaller,
  bindOpsPackage,
  type CallContext,
  createOps,
  type Ops,
  provideOp,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
  type SessionId,
  serve,
} from "@civicsmith/kernel-ops";
import { bindRecordPackage, createRecord, RECORD_PACKAGE } from "@civicsmith/kernel-record";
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
  type Clock,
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
  type CaseLeg,
  CHECKS_VERSION,
  type ChainFinding,
  type CitedPassage,
  chainFacts,
  type FindingRole,
  lensFingerprint,
  type Material,
  type Sentence,
  writeCaseDocument,
  writeFinding,
} from "@civicsmith/slice-case-document";
import type { Network, OpeningMade, OpeningPosition } from "@civicsmith/slice-network";
import {
  appendDocketEntry,
  type CapturedAsSent,
  type ClearedEdition,
  type ClearedEntry,
  carryFile,
  clearEdition,
  clearEntry,
  DOCKET_FORMAT,
  type DocketEntry,
  drawCaseId,
  type EntryBody,
  type EntryCapture,
  editionsOf,
  filesOwed,
  nextDocketEntry,
  nextEdition,
  type OrderedPart,
  PUBLICATION_PACKAGE,
  type Publication,
  type PublishedReceipt,
  publishEdition,
  readyEdition,
  readyEntry,
  type SignedEdition,
  startPublication,
  verifyDocketEntry,
  verifyEdition,
  writeDocketEntry,
} from "@civicsmith/slice-publication";
import { type Opening, SEAL_DEPTH, SEAL_FORMAT, weekOf, writeOpening } from "@civicsmith/slice-seal-format";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  type CheckerBuild,
  openPublic,
  PUBLIC_READ_ITEMS,
  PUBLIC_READ_PACKAGE,
  type PublicAnswer,
  type PublicPage,
  type PublicRead,
  type PublicReadStart,
  type PublicTarget,
} from "../../contract.ts";
import type { Outside } from "../../src/outside.ts";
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

const overDigest = (digest: string) => {
  const read = sha256Hex(digest);
  assert.ok(read !== null);
  return read;
};

// ---- the files of a case ----

const FILES = new Map<Sha256Hex, Uint8Array>();

/** The digest of a file of these words, whose bytes `carry` then finds. */
export function held(text: string): Sha256Hex {
  const its = bytes(text);
  const digest = sha256(its);
  FILES.set(digest, its);
  return digest;
}
export const bytesOf = (digest: Sha256Hex): Uint8Array => {
  const found = FILES.get(digest);
  assert.ok(found !== undefined, "a file of no fixture");
  return found;
};

// ---- a sound case ----

export const id = <P extends string>(text: string) => text as Id<P>;
export const PROJECT = id<string>("PROJ-2026-4k7m2p9qa3xtn6bw");
export const OTHER_PROJECT = id<string>("PROJ-2026-0c0c0c0c0c0c0c0c");
export const LEASE_Q = id<"INQ">("INQ-2026-0001-harbor-lease");
export const DREDGING_Q = id<"INQ">("INQ-2026-0002-dredging-cost");
export const MINUTES = held("the minutes of the port board");
export const MINUTES_TEXT = held("the minutes, as text");
export const LEASE = held("the lease of pier one");
export const LEASE_TEXT = held("the lease, as text");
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

/** A second finding, whose words were read from its document less well than the bar asks. */
export const TWO_FINDINGS: Partial<CaseDocument> = {
  chain: [
    finding(),
    finding({
      key: "dredging",
      inquiry: DREDGING_Q,
      question: "What did the dredging cost?",
      claim: "The dredging cost more than the Board was told",
      legs: [
        {
          ...contentLeg(LEASE, LEASE_ID, "Signed for the Port of Oakland."),
          facts: {
            ...legFacts,
            own: {
              capture: [...legFacts.own.capture, { kind: "text_derivation", letter: "C" }],
              connection: [{ kind: "edge", letter: "B" }],
            },
          },
        } as CaseLeg,
      ],
    }),
  ],
};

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

export type TestClock = Clock & { advance(milliseconds: number): void };
export const DAY = 24 * 60 * 60_000;

export const actor = (name: string): Actor => value(parseActor(name));
/** Two owners of the project, and a member who owns nothing. */
export const ANA_M = actor("ana");
export const BO_M = actor("bo");
export const CY_M = actor("cy");

type Called = Awaited<ReturnType<Outside["callService"]>>;

/** The pretended domain's answer to a request for a path: a status with a body, or a refusal as `callService` gives it. */
export type DomainAnswer =
  | { readonly status: number; readonly body?: string | Uint8Array; readonly breaks?: true }
  | Extract<Called, { readonly ok: false }>;

/** The team's copy as a case has it, and what is true now, which the case may change. */
export type World = {
  readonly state: DurableObjectState;
  readonly env: CasesEnv;
  readonly clock: TestClock;
  readonly store: Store;
  readonly publication: Publication;
  readonly publicRead: PublicRead;
  readonly scheduler: Scheduler;
  readonly reader: ItemReader;
  readonly ops: Ops<never, never>;
  readonly ctx: CallContext;
  readonly keys: ReadonlyMap<Actor, Key>;
  readonly now: {
    team: TeamSlug | null;
    teamFails: boolean;
    owners: Map<string, readonly Actor[]>;
    ownersKeys: ((projects: readonly Id<string>[]) => readonly SshPublicKey[] | null) | null;
    revoked: Map<string, boolean | null>;
    origin: string | null;
    domain: (path: string) => DomainAnswer | Promise<DomainAnswer>;
    ownHosts: boolean;
    openings: OpeningMade[];
    program: Uint8Array | null;
    administers: boolean;
  };
  /** Every path the domain was asked for, in order. */
  readonly asked: string[];
  /** How many times each reader that a public read may not ask was asked. */
  readonly outside: { count: number };
  /** When the copy's one alarm is set for, `null` for not at all. */
  readonly alarm: { at: number | null };
};

export const ORIGIN = "https://harbor-watch.example.org";
export const PROGRAM = bytes("the checker's program");
export const CHECKER: Omit<CheckerBuild, "read"> = {
  version: "civicsmith-checker/1",
  sha256: sha256(PROGRAM),
  size: PROGRAM.length,
  name: "civicsmith-checker.mjs",
  runs: { runtime: "node", from: "22" },
  releasedAt: "https://civicsmith.example.org/releases/1/checker",
};

const bodyOf = (
  { body = "", breaks }: Exclude<DomainAnswer, { readonly ok: false }>,
  mostBytes: number,
): Extract<Called, { readonly ok: true }>["value"]["body"] => {
  const pieces = [typeof body === "string" ? bytes(body) : body];
  let read = 0;
  return {
    begins: 0,
    async next() {
      const piece = pieces.shift();
      if (piece === undefined) return breaks ? { ok: false, code: "body_interrupted" } : { ok: true, value: null };
      read += piece.length;
      return read > mostBytes
        ? { ok: false, code: "body_too_large", statedBytes: null, limitBytes: mostBytes }
        : { ok: true, value: piece };
    },
    async stop() {},
  };
};

/** Stands in for `intake/fetch` and `slice/network`, as their contracts have the four items used of them. */
const pretend = (w: Pick<World, "now" | "asked">): Outside => {
  const hosts = new Map<Service, string>();
  return {
    readPublicAddress: (value) => {
      const host = /^https:\/\/([a-z0-9.-]+)\//.exec(String(value))?.[1];
      return host?.includes(".") && !/\.(?:local|test|internal)$/.test(host)
        ? { ok: true, value: value as PublicAddress }
        : { ok: false, code: "address_not_public" };
    },
    declareService: (_, host) => {
      if (!w.now.ownHosts) return { ok: false, code: "not_own_host" };
      const service = {} as Service;
      hosts.set(service, host);
      return { ok: true, value: service };
    },
    callService: async (_, service, { address }, { mostBytes }) => {
      const url = new URL(address);
      assert.equal(url.host, hosts.get(service));
      w.asked.push(url.pathname);
      const answer = await w.now.domain(url.pathname);
      return "ok" in answer
        ? answer
        : { ok: true, value: { status: answer.status, headers: [], body: bodyOf(answer, mostBytes) } };
    },
    openingsAfter: (_, after, limit) => {
      const from = after === null ? 0 : Number(after);
      const items = w.now.openings.slice(from, from + limit);
      return { items, next: items.length === 0 ? after : (String(from + items.length) as OpeningPosition) };
    },
  };
};

/** The public door over the case's own object, beside the published record it reads. `started` is given what it was
 *  started with, before anyone is admitted. */
export async function world(
  state: DurableObjectState,
  env: CasesEnv,
  started: (given: PublicReadStart) => void = () => {},
): Promise<World> {
  let at = Date.UTC(2026, 11, 21, 9, 30);
  const clock: TestClock = {
    now: () => at,
    advance(milliseconds) {
      at += milliseconds;
    },
  };
  const now: World["now"] = {
    team: "harbor-watch" as TeamSlug,
    teamFails: false,
    owners: new Map([
      [PROJECT, [ANA_M, BO_M]],
      [OTHER_PROJECT, [ANA_M]],
    ]),
    ownersKeys: null,
    revoked: new Map(),
    origin: ORIGIN,
    domain: () => ({ status: 404 }),
    ownHosts: true,
    openings: [],
    program: PROGRAM,
    administers: true,
  };
  const asked: string[] = [];
  const outside = { count: 0 };
  const alarm: World["alarm"] = { at: null };
  const randomness = { fill: (into: Uint8Array) => void crypto.getRandomValues(into) };
  // Every case of a file shares one bucket, so each has a team's name of its own.
  const name = value(parseStoreName(`team-${crypto.randomUUID()}`));
  const store = value(openStore(state.storage, name, clock, randomness));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const recordKernel = createRecord(clock, randomness);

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
    registerSightProducer(ops, (caller) => ({
      ok: true as const,
      value: {
        projects: "all" as const,
        skeleton: [],
        administers: caller.class === "interface" && now.administers,
      },
    })),
  );
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(
    provideOp(
      value(bindOpsPackage(ops, CREDENTIALS_PACKAGE)),
      keyStanding,
      async (_, { member, key }) => {
        const mine = keys.get(member)?.key === (key as string);
        return { ok: true, value: { accepted: mine, why: mine ? null : "key_absent" } };
      },
      null,
      null,
    ),
  );
  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      "scheduler",
      clock,
      {
        // The runtime's own alarm goes by the real clock, and a case has one of its own.
        get: async () => alarm.at,
        set: async (when) => {
          alarm.at = when;
        },
        remove: async () => {
          alarm.at = null;
        },
      },
      value(bindPackage(store, SCHEDULER_PACKAGE)) as PackageStore,
      60_000,
    ),
  );
  const publication = value(
    startPublication({
      store: value(bindPackage(store, PUBLICATION_PACKAGE)) as PackageStore,
      record: value(bindRecordPackage(recordKernel, stores.published, PUBLICATION_PACKAGE, [])),
      ops: value(bindOpsPackage(ops, PUBLICATION_PACKAGE)),
      scheduler: value(bindSchedulerPackage(scheduler, PUBLICATION_PACKAGE)),
      files: value(openFiles(env.FILES, name, "published")),
      clock,
      team: () => now.team,
      displayName: () => "Harbor Watch, as it was",
      projects: (project) => {
        const owners = now.owners.get(project);
        return owners === undefined ? null : { owners };
      },
    }),
  );
  const catalog = createItemCatalog();
  const ownersNow = (projects: readonly Id<string>[]): readonly SshPublicKey[] => {
    const members = new Set(projects.flatMap((project) => now.owners.get(project) ?? []));
    return [...members].map((member) => keyIn(keys, member).key);
  };
  const given: PublicReadStart = {
    store: value(bindPackage(store, PUBLIC_READ_PACKAGE)) as PackageStore,
    ops: value(bindOpsPackage(ops, PUBLIC_READ_PACKAGE)),
    scheduler: value(bindSchedulerPackage(scheduler, PUBLIC_READ_PACKAGE)),
    clock,
    items: value(bindItemPackage(catalog, PUBLIC_READ_PACKAGE.name, PUBLIC_READ_ITEMS)),
    publication,
    network: {} as Network,
    team: () => {
      outside.count++;
      if (now.teamFails) throw new Error("the instance cannot be read");
      return now.team;
    },
    keys: {
      owners: (projects) => {
        outside.count++;
        return (now.ownersKeys ?? ownersNow)(projects);
      },
      revoked: (key) => {
        outside.count++;
        return now.revoked.has(key) ? (now.revoked.get(key) ?? null) : false;
      },
    },
    fetching: {} as Fetching,
    origin: () => now.origin,
    checker: {
      ...CHECKER,
      read: async ({ offset, length }) => now.program?.subarray(offset, offset + length) ?? null,
    },
  };
  const publicRead = value(startWith(given, pretend({ now, asked })));
  started(given);
  await startScheduler(scheduler);
  const ctx = value(await admitCaller(ops, "ana"));
  return {
    state,
    env,
    clock,
    store,
    publication,
    publicRead,
    scheduler,
    reader: itemReader(catalog),
    ops,
    ctx,
    keys,
    now,
    asked,
    outside,
    alarm,
  };
}

/** Fires the scheduler, so that every consumer due now runs. */
export const settle = async (w: World): Promise<void> => {
  const report = await fire(w.scheduler);
  assert.deepEqual(report.threw, []);
};

/** Calls an op as the door does: `who` is the credential presented, none being a stranger's. */
export const ask = async (w: World, op: string, args: object = {}, who: string | undefined = undefined) =>
  (await serve(w.ops, { op, args, credential: who, dryRun: undefined, target: undefined })) as
    | { readonly ok: true; readonly value: never }
    | { readonly ok: false; readonly code: string };

/** What an administrator's act wrote. */
export async function act<T>(w: World, op: string, args: object = {}): Promise<T> {
  const answer = await ask(w, op, args, "ana");
  if (!answer.ok) assert.fail(`${op} refused with ${JSON.stringify(answer)}`);
  return (answer.value as { readonly written: T }).written;
}

export const open = (w: World, target: PublicTarget, holds: string | null = null) =>
  openPublic(w.publicRead, target, holds);

/** The page a target answers. */
export async function page<A extends PublicPage["at"]>(
  w: World,
  target: Extract<PublicTarget, { readonly at: A }>,
): Promise<Extract<PublicPage, { readonly at: A }>> {
  const answer = value(await open(w, target));
  assert.equal(answer.as, "page");
  return (answer as Extract<PublicAnswer, { as: "page" }>).page as Extract<PublicPage, { readonly at: A }>;
}

export async function file(w: World, target: PublicTarget) {
  const answer = value(await open(w, target));
  assert.equal(answer.as, "file");
  return (answer as Extract<PublicAnswer, { as: "file" }>).file;
}

/** Every byte of a file, as text. */
export async function textOf(served: Awaited<ReturnType<typeof file>>): Promise<string> {
  const all = value(await served.read({ offset: 0, length: served.size }));
  assert.equal(all.length, served.size);
  return new TextDecoder().decode(all);
}

// ---- a weekly seal ----

/** An opening as `slice/network` makes one, whose lines name these records. */
export function opened(w: World, of: Id<"CASE">, records: readonly string[], part = 1, edition = 1): OpeningMade {
  const week = weekOf(PREPARED);
  const filler = (of: string): Sha256Hex => sha256(`${of} ${part}`);
  const place = (at: number) => ({ at, beside: Array.from({ length: SEAL_DEPTH }, (_, i) => filler(`beside ${i}`)) });
  const [first, ...rest] = records.map((record, i) => ({
    record: record as Id<string>,
    as: "itself" as const,
    salt: filler(`salt ${i}`) as string,
    place: place(i),
  }));
  assert.ok(first !== undefined);
  const made: Opening = {
    format: SEAL_FORMAT,
    case: of,
    edition,
    team: "harbor-watch" as TeamSlug,
    week,
    part,
    parts: Math.max(part, 1),
    work: [first, ...rest],
    project: { project: PROJECT, root: filler("root"), salt: filler("salt") as string, place: place(0) },
    root: filler("the week's root"),
    timestamp: { service: "https://tsa.example.org", states: PREPARED, token: "AAAA" },
  };
  return { case: of, edition, week, at: now(w), text: writeOpening(made) };
}

// ---- crossing ----

const keyIn = (keys: ReadonlyMap<Actor, Key>, member: Actor): Key => {
  const key = keys.get(member);
  assert.ok(key !== undefined);
  return key;
};
export const keyOf = (w: World, member: Actor): Key => keyIn(w.keys, member);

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

export const now = (w: World): Instant => instantAt(w.clock.now(), "millisecond");

/** Verifies and clears an edition, and answers what clearing it does. */
export async function clearing(w: World, doc: CaseDocument, by: Actor = ANA_M) {
  const verified = value(await verifyEdition(w.publication, w.ctx, await signed(w, doc, by), by));
  return clearEdition(w.publication, verified, { signedAt: now(w), delivered: "by_signer" });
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

// ---- the docket ----

export const today = (w: World): string => now(w).slice(0, 10);
export const captured = (text: string, over: Partial<EntryCapture> = {}): CapturedAsSent =>
  ({
    sha256: held(text),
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
  effect: "remove" | "redact" | "seal",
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

export const takeBack = (entry: number): EntryBody => ({
  kind: "take_back",
  shelf: "listed",
  entry,
  reason: "It was sent to another team.",
});

export const deletion = (reason = "It showed something nobody may hold."): EntryBody => ({
  kind: "deletion",
  shelf: "listed",
  ground: { is: "unlawful_to_hold" },
  reason,
});
export const withdrawal = (reason: string): EntryBody => ({ kind: "withdrawal", shelf: "listed", reason });

/** The next entry of a case's docket. */
export function entryOf(
  w: World,
  of: Id<"CASE">,
  body: EntryBody,
  over: Partial<Omit<DocketEntry, "body">> = {},
): DocketEntry {
  const { entry, previous } = value(nextDocketEntry(w.publication, of));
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

/** Verifies an entry and answers what clearing it does. */
export async function clearingEntry(w: World, entry: DocketEntry, by: Actor = ANA_M) {
  const verified = await verifyDocketEntry(w.publication, w.ctx, await signedEntry(w, entry, by), by);
  const { case: of, body } = entry;
  const captured = "captured" in body ? body.captured : null;
  return clearEntry(w.publication, value(verified), "by_signer", {
    brings: captured === null ? null : id(`INFO-2026-0099-${captured.sha256.slice(0, 12)}`),
    // A deletion here is for the edition's own text, which no other act brings.
    unlawful:
      "ground" in body && body.ground.is === "unlawful_to_hold"
        ? editionsOf(w.publication, of).flatMap((one) => (one.edition === entry.edition ? [one.sha256] : []))
        : [],
  });
}

/** Takes an entry through every step, and returns its number. */
export async function place(
  w: World,
  of: Id<"CASE">,
  body: EntryBody,
  over: Partial<Omit<DocketEntry, "body">> = {},
): Promise<number> {
  const cleared = value(await clearingEntry(w, entryOf(w, of, body, over)));
  await carry(w, cleared);
  const ready = value(await readyEntry(w.publication, w.ctx, cleared));
  return value(appendDocketEntry(w.publication, ready)).entry;
}
