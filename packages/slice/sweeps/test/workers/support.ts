// Helpers shared by the cases run in workerd: every package sweeps depends on, bound over the case's own object and
// started as the composition root starts them; callers known by name; an internet and a scanner that answer as a case
// has it; a stand-in for the text index, without which nothing is read; and standing acts, operations and sweeps started over them.
import assert from "node:assert/strict";
import { keepTime, MINUTE, START, timeless, WEEK } from "@civicsmith/clock";
import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import { type Combination, combine, get, type View } from "@civicsmith/found-jurisdictions";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import { CAPTURE_PACKAGE, INFORMATION } from "@civicsmith/intake-capture";
import { FETCH_PACKAGE, registerMandateReader, startFetch } from "@civicsmith/intake-fetch";
import {
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  startFileSafety,
  TOOL_KEY,
  useReader,
} from "@civicsmith/intake-file-safety";
import {
  beginUpload,
  captureAddress,
  type FileStated,
  finishUpload,
  putUploadPart,
  UPLOAD_PART_BYTES,
} from "@civicsmith/intake-gathering";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { newerDocuments } from "@civicsmith/intake-review";
import { registerReadingListener, registerTextIndex, textReader } from "@civicsmith/intake-text";
import { expungeDocument } from "@civicsmith/intake-withholding";
import {
  bindSecretsPackage,
  CREDENTIALS_PACKAGE,
  registerQuestionCheck,
  startCredentials,
} from "@civicsmith/kernel-credentials";
import { bindDimensionPackage, createDimensions, dimensionsReader } from "@civicsmith/kernel-dimension";
import {
  declareIdKind,
  type Heading,
  type Id,
  type Instant,
  type JsonValue,
  type ObjectTypeName,
  type Outcome,
  type Sha256Hex,
  sha256,
  type TeamSlug,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import { bindItemPackage, createItemCatalog, itemReader, type ReadItem, readItems } from "@civicsmith/kernel-notice";
import {
  type Answer,
  admitCaller,
  bindOpsPackage,
  type CallContext,
  call,
  createOps,
  type Nature,
  type Op,
  type ResolvedCaller,
  type RunId,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
  type SessionId,
  type Sight,
  serve,
} from "@civicsmith/kernel-ops";
import { readPassage, registerNewerDocumentsReader } from "@civicsmith/kernel-passages";
import { PROVENANCE_PACKAGE, registerActReader, startProvenance } from "@civicsmith/kernel-provenance";
import {
  bindRecordPackage,
  createRecord,
  declareBundleType,
  heldAndVisible,
  promote,
  RECORD_PACKAGE,
  registerProjectReader,
  registerTeamReader,
  registerUseReader,
  restrictBundles,
} from "@civicsmith/kernel-record";
import {
  bindSchedulerPackage,
  createScheduler,
  fire,
  heal,
  SCHEDULER_PACKAGE,
  start as startScheduler,
} from "@civicsmith/kernel-scheduler";
import {
  bindEveryScope,
  bindPackage,
  fileKey,
  openFiles,
  openStore,
  type PackageDeclaration,
  parseActor,
  parsePackageName,
  parseStoreName,
  registerHoldCheck,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import {
  bindWorkPackage,
  createWork,
  leftWordsTakers,
  registerRoute,
  registerRunReads,
  wordsForgetters,
} from "@civicsmith/kernel-work";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
import {
  OPERATIONS_ITEMS,
  OPERATIONS_PACKAGE,
  type Operating,
  type RequestFields,
  startOperations,
} from "@civicsmith/slice-operations";
import {
  OPERATIONS_BUNDLES,
  registerProjectStanding,
  registerWorkOrder,
  STANDING_ACTS_ITEMS,
  STANDING_ACTS_PACKAGE,
  type StandingActs,
  startStandingActs,
} from "@civicsmith/slice-standing-acts";
import { ENTITIES_PACKAGE, registerPassageJudge, startEntities } from "@civicsmith/substrate-entities";
import { linksTo, registerTextReader, startTies, THEME_PLACEMENT_WORK, TIES_PACKAGE } from "@civicsmith/substrate-ties";
import { startTime, TIME_PACKAGE, TIME_WORK_KIND } from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  ACQUISITION_FAMILY,
  ACQUISITION_FAMILY_FORGETTERS,
  startAcquisitionFamily,
} from "@civicsmith/world-acquisition";
import { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";
import {
  STANDING_WORK,
  SWEEPS_ITEMS,
  SWEEPS_PACKAGE,
  type SweepFields,
  type Sweeps,
  type SweepsStart,
  startSweeps,
} from "../../contract.ts";

export * from "@civicsmith/clock";
export type { CasesEnv };

export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code} ${JSON.stringify(outcome)}`);
  return outcome.value;
}

export const actor = (name: string) => value(parseActor(name));
export const id = (text: string) => text as Id<string>;
export const at = (ms: number) => new Date(ms).toISOString() as Instant;
export const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));

const FIND = value(declareIdKind("FIND", "opaque", null, false));
const machine = {
  states: ["draft", "verified", "retired"],
  legacyStates: [],
  transitions: [
    { from: "draft", to: "verified", binds: true },
    { from: "draft", to: "retired", binds: false },
  ],
  retired: ["retired"],
  lowest: "draft",
};
/** A finding, which cites documents. */
const FINDING = value(
  declareBundleType("finding" as ObjectTypeName, FIND, [
    { version: 1, headings: ["## Body" as Heading], machine },
  ] as never),
);

/** A package above acquisition, through which the cases call its ops and hold findings that cite documents. */
const ABOVE: PackageDeclaration<"corpus"> = {
  name: pkg("slice-above"),
  scope: "corpus",
  tables: [],
  idKinds: [FIND],
  dependsOn: [
    STANDING_ACTS_PACKAGE.name,
    OPERATIONS_PACKAGE.name,
    SWEEPS_PACKAGE.name,
    ...ACQUISITION_FAMILY.map(({ name }) => name),
    ...CAPTURE_FAMILY.map(({ name }) => name),
    FILE_SAFETY_PACKAGE.name,
    ENTITIES_PACKAGE.name,
    TIES_PACKAGE.name,
    TIME_PACKAGE.name,
    LOOKS_PACKAGE.name,
  ],
};

const FAMILY = [STANDING_ACTS_PACKAGE.name, SWEEPS_PACKAGE.name];

const session = (name: string): ResolvedCaller => ({
  caller: actor(name),
  class: "interface",
  actsFor: actor(name),
  session: `s-${name}` as SessionId,
});

/** Three projects: ann owns the first two, bo has joined the first and cy the second; the third is hidden, and sam's
 *  alone. ada administers, and sees the first two without having joined either. */
export const TIPS = id("PROJ-aaaaaaaaaaaaaaaaaaaaaaaaaa");
export const DUES = id("PROJ-bbbbbbbbbbbbbbbbbbbbbbbbbb");
export const HUSH = id("PROJ-cccccccccccccccccccccccccc");
const OWNERS: Readonly<Record<string, string>> = { [TIPS]: "ann", [DUES]: "ann", [HUSH]: "sam" };
const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [TIPS, DUES], skeleton: [], administers: false },
  bo: { projects: [TIPS], skeleton: [], administers: false },
  cy: { projects: [DUES], skeleton: [], administers: false },
  kit: { projects: [TIPS], skeleton: [], administers: false, keptAway: [DUES] },
  sam: { projects: [HUSH], skeleton: [], administers: false },
  ada: { projects: [TIPS, DUES], skeleton: [], administers: true },
};
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: session("ann"),
  bo: session("bo"),
  cy: session("cy"),
  kit: session("kit"),
  sam: session("sam"),
  ada: session("ada"),
  run: {
    caller: actor("ai-1"),
    class: "assistant",
    actsFor: actor("ann"),
    session: null,
    run: { id: "RUN-1" as RunId, context: { kind: "project", item: TIPS } },
  },
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};
export type CallerName = "ann" | "bo" | "cy" | "kit" | "sam" | "ada" | "run" | "away" | "scheduler";

/** What an address answers: bytes with their type, and the size stated where a case has it state one; a status with
 *  none; where it redirects; nothing at all; or that the team's own browser is not there, or stops at it. */
export type Answers =
  | { readonly type: string; readonly body: Uint8Array | string; readonly states?: number }
  | { readonly status: number }
  | { readonly to: string }
  | "down"
  | "browser absent"
  | "browser stops"
  /** The bytes come so slowly that the team's own call ends before any part of them is kept. */
  | "never ends";

// ---- the world ----

export type Options = {
  /** Whether no slot is filled, as before the packages above are there. */
  readonly bare?: true;
  /** Whether no route takes a proposal's work to an assistant. */
  readonly routeless?: true;
  /** How many requests a minute the team sends one host. */
  readonly appetite?: number;
};
export type World = Awaited<ReturnType<typeof world>>;

export const viewOf = (): View => {
  const profile = get("test-port-ellery" as never);
  const made: Combination = combine(profile === null ? [] : [profile]);
  if (!made.ok) throw new Error("the test profile does not combine");
  return made.view;
};

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const clock = keepTime(START);
  const view = viewOf();
  const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  const bound = <P extends PackageDeclaration>(declaration: P) => value(bindPackage(store, declaration));
  const aboveStore = bound(ABOVE);
  const ops = createOps<string, string>(clock);
  const holdOf = (declaration: PackageDeclaration) => value(bindOpsPackage(ops, declaration));
  const above = holdOf(ABOVE);
  const here = {
    /** Members who may not contribute, and those who left the team. */
    idle: new Set<string>(),
    left: new Set<string>(),
    /** Whether the team's browser is there for the web archive's addresses. */
    isArchiveReached: true,
    /** What each project's standing is, `null` for one that cannot be told. */
    standing: new Map<string, "open" | "closed" | "deactivated" | null>(),
    serves: new Map<string, "objective_gap" | "aspiration">(),
    /** The documents whose text is kept inside the team. */
    kept: new Set<string>(),
    zone: "America/Los_Angeles" as string | null,
    hold: false as boolean | null,
    /** What one bundle, or the `whole` store, is answered instead. */
    holds: new Map<string, boolean | null>(),
    /** What happens while a hold is asked. */
    asked: null as (() => Promise<void>) | null,
    /** Whether the file scanner answers. */
    scanning: true,
    /** Who may not see all that the assistant's runs had read: something of it is gone. */
    blind: new Set<string>(),
    /** From whom something of it is kept. */
    runsKept: new Set<string>(),
  };
  value(
    registerHoldCheck(store, async (target) => {
      await here.asked?.();
      const own = here.holds.get(target.form === "whole" ? target.form : target.bundle);
      return own === undefined ? here.hold : own;
    }),
  );
  const credentials = value(
    startCredentials(
      bound(CREDENTIALS_PACKAGE),
      holdOf(CREDENTIALS_PACKAGE),
      clock,
      randomness,
      undefined,
      "a seal key of these cases only, long enough",
    ),
  );
  value(
    registerClassResolver(ops, async (presented): Promise<Outcome<ResolvedCaller, string>> => {
      const found = typeof presented === "string" && Object.hasOwn(CALLERS, presented) ? CALLERS[presented] : undefined;
      return found === undefined ? credentials.resolver(presented) : { ok: true, value: found };
    }),
  );
  value(
    registerSightProducer(
      ops,
      (caller): Outcome<Sight, string> => ({
        ok: true,
        value:
          caller.actsFor === null
            ? { projects: "all", skeleton: [], administers: false }
            : (SIGHTS[String(caller.actsFor)] ?? { projects: [], skeleton: [], administers: false }),
      }),
    ),
  );
  value(registerQuestionCheck(credentials.root, async () => true));
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));

  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  const owners = (project: Id<string>) => {
    const owner = OWNERS[project];
    return owner === undefined ? null : { owners: [actor(owner)], active: [actor(owner)] };
  };
  value(registerProjectReader(record, owners));
  const corpus = (declaration: PackageDeclaration<"corpus">, types: Parameters<typeof bindRecordPackage>[3] = []) =>
    value(bindRecordPackage(record, scopes.corpus, declaration, types));
  const dimensions = createDimensions();
  const dimensionOf = (declaration: PackageDeclaration) => value(bindDimensionPackage(dimensions, declaration));
  const provenance = value(
    startProvenance(bound(PROVENANCE_PACKAGE), corpus(PROVENANCE_PACKAGE), holdOf(PROVENANCE_PACKAGE), clock),
  );
  const looks = value(
    startLooks({
      store: bound(LOOKS_PACKAGE),
      ops: holdOf(LOOKS_PACKAGE),
      record: corpus(LOOKS_PACKAGE),
      provenance,
      joined: () => true,
      demandKnown: () => true,
      clock,
      randomness,
    }),
  );
  let alarm: number | null = null;
  const scheduler = value(
    createScheduler(
      holdOf(SCHEDULER_PACKAGE),
      "scheduler",
      clock,
      {
        get: async () => alarm,
        set: async (instant) => {
          alarm = instant;
        },
        remove: async () => {
          alarm = null;
        },
      },
      bound(SCHEDULER_PACKAGE),
      60 * 60_000,
    ),
  );
  const schedulerOf = (declaration: PackageDeclaration) => value(bindSchedulerPackage(scheduler, declaration));
  const contribute = (ctx: CallContext) =>
    ctx.class === "interface" && ctx.session !== null && !here.idle.has(ctx.caller);
  const position = (ctx: CallContext, project: Id<string>) => {
    if (ctx.sight.projects === "all") return "uninvited" as const;
    if (!ctx.sight.projects.includes(project)) return null;
    if (OWNERS[project] === ctx.caller) return "owner" as const;
    return ctx.sight.administers ? ("uninvited" as const) : ("joined" as const);
  };
  const activeMember = (member: string) => CALLERS[member]?.class === "interface" && !here.left.has(member);

  // The registries the documents' package leans on: entities, ties and time, over the dimensions they declare.
  const aboveRecord = corpus(ABOVE, [FINDING]);
  const jurisdiction = () => ({ view, conflicts: [] });
  const sees = (ctx: CallContext, document: string) => heldAndVisible(aboveRecord, ctx, document as Id<string>).ok;
  const entities = value(
    startEntities(
      bound(ENTITIES_PACKAGE),
      holdOf(ENTITIES_PACKAGE),
      dimensionOf(ENTITIES_PACKAGE),
      jurisdiction as never,
      sees,
      clock,
    ),
  );
  value(
    registerPassageJudge(
      entities,
      async (ctx, passage) => {
        const read = await readPassage(aboveRecord, ctx, passage as never, null);
        return read.ok ? { ok: true, value: { bounds: read.value.bounds } } : (read as never);
      },
      (ctx, document) => {
        const held = heldAndVisible(aboveRecord, ctx, document);
        return held.ok && held.value.held === "bundle"
          ? { inUse: held.value.inUse, heldFor: held.value.heldFor }
          : { inUse: false, heldFor: null };
      },
    ),
  );
  const traverse = value(startTraverse(holdOf(TRAVERSE_PACKAGE), dimensionsReader(dimensions)));
  const work = createWork(randomness);
  value(
    registerRunReads(work, {
      seen:
        ({ caller }) =>
        () =>
          !here.runsKept.has(caller) && (!here.blind.has(caller) || "gone"),
    }),
  );
  /** What each request that a route took concerns. */
  const subjects: (Id<string> | null)[] = [];
  if (options.routeless !== true)
    value(
      registerRoute(work, {
        route: "member",
        registered: () => undefined,
        take: async (_, { subject }) => {
          subjects.push(subject);
          return { ok: true, value: true };
        },
      }),
    );
  const meaning = (declaration: PackageDeclaration<"meaning">) =>
    value(bindRecordPackage(record, scopes.meaning, declaration, []));
  const ties = value(
    startTies({
      store: bound(TIES_PACKAGE),
      ops: holdOf(TIES_PACKAGE),
      dimension: dimensionOf(TIES_PACKAGE),
      record: meaning(TIES_PACKAGE),
      scheduler: schedulerOf(TIES_PACKAGE),
      work: value(bindWorkPackage(work, TIES_PACKAGE.name, [THEME_PLACEMENT_WORK as never])),
      entities,
      traverse,
      jurisdiction: jurisdiction as never,
      origin: () => ({ origin: null }),
      clock,
    }),
  );
  value(
    startTime({
      store: bound(TIME_PACKAGE),
      ops: holdOf(TIME_PACKAGE),
      dimension: dimensionOf(TIME_PACKAGE),
      record: meaning(TIME_PACKAGE),
      scheduler: schedulerOf(TIME_PACKAGE),
      work: value(bindWorkPackage(work, TIME_PACKAGE.name, [TIME_WORK_KIND as never])),
      entities,
      jurisdiction: jurisdiction as never,
      clock,
    }),
  );

  const unreachable = async () => ({ ok: false, unanswered: "worker-unreachable" }) as never;
  /** What each address answers now, as the team's browser is given it, and how often each was asked. */
  const pages = new Map<string, Answers>();
  const asked: string[] = [];
  /** What the web archive holds, each one copy of an address and when it was made. */
  const copies = new Map<string, { readonly text: string; readonly made: number }>();
  const fromArchive = (address: string) => {
    const index = /\/cdx\/search\/cdx\?.*url=([^&]*)/.exec(address);
    const original =
      index === null ? address.slice(address.indexOf("id_/") + 4) : `https://${decodeURIComponent(index[1] ?? "")}`;
    const copy = copies.get(original);
    const text = copy?.text;
    const made = new Date(copy?.made ?? 0);
    const answer = (body: string, headers: readonly { readonly name: string; readonly value: string }[]) => ({
      ok: true,
      status: 200,
      headers,
      body: new Response(body).body,
      at: at(clock.now()),
    });
    if (index !== null) {
      const stamp = made.toISOString().replace(/\D/g, "").slice(0, 14);
      const row = [stamp, original, "text/plain", "200", "A".repeat(32)];
      const rows = [
        ["timestamp", "original", "mimetype", "statuscode", "digest"],
        ...(text === undefined ? [] : [row]),
      ];
      return answer(JSON.stringify(text === undefined ? [] : rows), [
        { name: "content-type", value: "application/json" },
      ]);
    }
    if (text === undefined) return { ok: true, status: 404, headers: [], body: null, at: at(clock.now()) };
    return answer(text, [
      { name: "content-type", value: "text/plain" },
      { name: "memento-datetime", value: made.toUTCString() },
      { name: "link", value: `<${original}>; rel="original"` },
    ]);
  };
  const browser = {
    send: async ({ address }: { readonly address: string }) => {
      asked.push(address);
      if (address.startsWith("https://web.archive.org/"))
        return here.isArchiveReached ? fromArchive(address) : { ok: false, code: "browser-unreachable" };
      // A host that is down answers in neither scheme.
      const page = pages.get(address) ?? pages.get(address.replace(/^http:/, "https:")) ?? { status: 404 };
      if (page === "browser absent") return { ok: false, code: "browser-unreachable" };
      if (page === "browser stops") return { ok: false, code: "browser-stopped" };
      if (page === "down") return { ok: false, code: "unreachable" };
      const at_ = at(clock.now());
      if (page === "never ends") {
        const pull = (to: ReadableStreamDefaultController<Uint8Array>) => {
          clock.advance(5 * MINUTE);
          to.enqueue(bytesOf("x"));
        };
        const headers = [{ name: "content-type", value: "text/plain" }];
        return { ok: true, status: 200, headers, body: new ReadableStream({ pull }, { highWaterMark: 0 }), at: at_ };
      }
      if ("to" in page)
        return { ok: true, status: 302, headers: [{ name: "location", value: page.to }], body: null, at: at_ };
      if ("status" in page) return { ok: true, status: page.status, headers: [], body: null, at: at_ };
      const body = typeof page.body === "string" ? bytesOf(page.body) : page.body;
      const headers = [
        { name: "content-type", value: page.type },
        ...(page.states === undefined ? [] : [{ name: "content-length", value: String(page.states) }]),
      ];
      return { ok: true, status: 200, headers, body: new Response(body).body, at: at_ };
    },
    // It stops at every page it is to show, so that none is rendered.
    visit: async () => ({ ok: false, code: "browser-stopped" }),
  };
  const ownBrowser = new Proxy(browser, { get: (target, name) => Reflect.get(target, name) ?? unreachable }) as never;
  const fetching = value(
    startFetch({
      store: bound(FETCH_PACKAGE),
      ops: holdOf(FETCH_PACKAGE),
      contribute,
      activeMember,
      memberContributes: () => true,
      ownHosts: () => ["team.example.org"],
      locale: () => null,
      ownNetwork: unreachable,
      browser: ownBrowser,
      settings: { appetitePerMinute: options.appetite ?? 60 },
      clock,
      randomness: {
        fill: (bytes: Uint8Array) => {
          randomness.fill(bytes);
          // Four bytes are a chance drawn, the first the greatest part of it: the gap after a request is then never so
          // short that a run of redirects spends the host's allowance.
          if (bytes.length === 4) bytes[0] = 128;
        },
      },
    }),
  );
  for (const kind of ["follow", "run"] as const) {
    value(registerMandateReader(fetching, kind, () => null));
    value(registerActReader(provenance, kind, () => true));
  }
  const signIns = value(
    startMemberSignIns({
      store: bound(MEMBER_SIGN_INS_PACKAGE),
      ops: holdOf(MEMBER_SIGN_INS_PACKAGE),
      scheduler: schedulerOf(MEMBER_SIGN_INS_PACKAGE),
      fetching,
      contribute,
      activeMember,
      lastDeparture: () => null,
      browser: ownBrowser,
      clock,
      randomness,
    }),
  );
  const attesting = value(
    startAttestations({
      store: bound(ATTESTATIONS_PACKAGE),
      ops: holdOf(ATTESTATIONS_PACKAGE),
      scheduler: schedulerOf(ATTESTATIONS_PACKAGE),
      provenance,
      fetching,
      signIns,
      activeMember,
      signingKey: undefined,
      clock,
      randomness,
    }),
  );
  const catalog = createItemCatalog();
  const bucket = timeless(env.FILES);
  const filesOf = value(parseStoreName(`team-${state.id.toString().toLowerCase()}`));
  // The cases limit a document by the record alone, through capture's own holds.
  const [captureStore, captureRecord] = [bound(CAPTURE_PACKAGE), corpus(CAPTURE_PACKAGE, [INFORMATION])];
  const { keeping, capturing, gathering, reviewing, withholding, rawFiles } = startCaptureFamily({
    holds: (of) => ({
      store: of === CAPTURE_PACKAGE ? captureStore : bound(of),
      ops: holdOf(of),
      scheduler: schedulerOf(of),
    }),
    recordOf: (of, types) => (of === CAPTURE_PACKAGE ? captureRecord : corpus(of, types)),
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, kinds)),
    derivedOf: (of) => value(openFiles(bucket, filesOf, "derived", of.name)),
    captured: value(openFiles(bucket, filesOf, "captured")),
    provenance,
    fetching,
    attesting,
    signIns,
    looks,
    linksTo: linksTo(ties),
    contribute,
    activeMember,
    joined: (project, member) =>
      (SIGHTS[member]?.projects as readonly string[] | undefined)?.includes(project) ?? false,
    owners,
    everyProject: () => [TIPS, DUES, HUSH] as unknown as readonly never[],
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown: () => true,
    redactor: null,
    largeArchives: null,
    forgetters: [
      FILE_SAFETY_PACKAGE.name,
      ...ACQUISITION_FAMILY_FORGETTERS,
      OPERATIONS_PACKAGE.name,
      SWEEPS_PACKAGE.name,
    ],
    resting: [],
    clock,
    randomness,
  });
  value(registerNewerDocumentsReader(record, newerDocuments(reviewing)));

  /** What the scanner says of each file by its digest; of every other that it is clean. */
  const verdicts = new Map<string, readonly string[]>();
  const scanner = {
    scan: async (targets: readonly { readonly digest: string }[]) =>
      here.scanning
        ? {
            ok: true,
            verdicts: targets.map(({ digest }): Verdict => {
              const findings = verdicts.get(digest);
              return {
                ...(findings === undefined ? { result: "clean" } : { result: "found", findings }),
                digest,
                tool: "clamav",
                engine: "clamav",
                engineFamily: ["clamav"],
                engineVersion: "1.0",
                signatures: { main: 1, daily: 2, bytecode: 3, published: "2026-12-22T06:00:00.000Z" },
                definitionsAt: null,
                scannedAt: at(clock.now()),
                latencyMs: 5,
                reference: null,
              } as Verdict;
            }),
          }
        : { ok: false, code: "worker-unreachable", status: null },
    tools: async () => ({ ok: true, readOn: "2026-12-01", offered: [], refused: [], held: [] }),
  };
  const safety = value(
    startFileSafety({
      store: bound(FILE_SAFETY_PACKAGE),
      capturing,
      withholding,
      keeping,
      raw: rawFiles,
      derived: value(openFiles(bucket, filesOf, "derived", FILE_SAFETY_PACKAGE.name)),
      keyOf: (files, digest) =>
        files === "derived"
          ? fileKey(filesOf, files, digest, FILE_SAFETY_PACKAGE.name)
          : fileKey(filesOf, files, digest),
      scanner: new Proxy(scanner, {
        get: (target, name) =>
          Reflect.get(target, name) ?? (async () => ({ ok: false, code: "worker-unreachable", status: null })),
      }) as unknown as FileScanner,
      ops: holdOf(FILE_SAFETY_PACKAGE),
      record: corpus(FILE_SAFETY_PACKAGE),
      scheduler: schedulerOf(FILE_SAFETY_PACKAGE),
      secrets: value(bindSecretsPackage(credentials.sealed, FILE_SAFETY_PACKAGE.name, [TOOL_KEY])),
      items: value(bindItemPackage(catalog, FILE_SAFETY_PACKAGE.name, [...FILE_SAFETY_ITEMS])),
      provenance,
      contribute,
      activeMember,
      figures: null,
      clock,
      randomness,
    }),
  );
  value(registerUseReader(record, useReader(safety)));

  const { text, interpreting } = startAcquisitionFamily({
    holds: (of) => ({ store: bound(of), ops: holdOf(of), scheduler: schedulerOf(of) }),
    recordOf: corpus,
    workOf: (of, kinds) => value(bindWorkPackage(work, of.name, [...kinds] as never)),
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds])),
    capture: { capturing, reviewing, withholding },
    safety,
    looks,
    pdf: null,
    ocr: null,
    build: "build-1",
    view: () => view,
    contribute,
    position,
    kept: () => (document) => (here.kept.has(document) ? () => true : null),
    clock,
    randomness,
  });
  value(registerTextReader(ties, textReader(text)));
  // `slice/find`'s index and `slice/content`'s listener stand in here as ones that keep nothing, since nothing is read
  // without them.
  const nothing = (): void => undefined;
  value(registerReadingListener(text, nothing));
  value(registerTextIndex(text, { take: nothing, drop: nothing, current: nothing }));

  // Standing acts first, then operations: `tools/world-standing-acts` starts them with this package, so by hand here.
  const actsStore = bound(STANDING_ACTS_PACKAGE);
  const acts: StandingActs = value(
    startStandingActs({
      store: actsStore,
      ops: holdOf(STANDING_ACTS_PACKAGE),
      record: corpus(STANDING_ACTS_PACKAGE, OPERATIONS_BUNDLES),
      scheduler: schedulerOf(STANDING_ACTS_PACKAGE),
      items: value(bindItemPackage(catalog, STANDING_ACTS_PACKAGE.name, [...STANDING_ACTS_ITEMS] as never)),
      fetching,
      capturing,
      contribute,
      position,
      owners: owners as never,
      custody: () => ({ administrators: [actor("ada")], founder: null }),
      activeMember,
      demandKnown: (kind) => kind === "subpoena",
      clock,
    }),
  );
  const operating: Operating = value(
    startOperations({
      acts,
      store: bound(OPERATIONS_PACKAGE),
      ops: holdOf(OPERATIONS_PACKAGE),
      record: corpus(OPERATIONS_PACKAGE),
      scheduler: schedulerOf(OPERATIONS_PACKAGE),
      items: value(bindItemPackage(catalog, OPERATIONS_PACKAGE.name, [...OPERATIONS_ITEMS] as never)),
      fetching,
      capturing,
      gathering,
      reviewing,
      withholding,
      safety,
      text,
      interpreting,
      looks,
      contribute,
      position,
      owners: owners as never,
      zone: () => here.zone,
      clock,
    }),
  );
  const start: SweepsStart = {
    acts,
    operating,
    store: bound(SWEEPS_PACKAGE),
    ops: holdOf(SWEEPS_PACKAGE),
    record: corpus(SWEEPS_PACKAGE),
    scheduler: schedulerOf(SWEEPS_PACKAGE),
    work: value(bindWorkPackage(work, SWEEPS_PACKAGE.name, [STANDING_WORK as never])),
    items: value(bindItemPackage(catalog, SWEEPS_PACKAGE.name, [...SWEEPS_ITEMS] as never)),
    fetching,
    capturing,
    gathering,
    reviewing,
    withholding,
    text,
    safety,
    provenance,
    looks,
    contribute,
    position,
    owners: owners as never,
    clock,
  };
  const sweeping: Sweeps = value(startSweeps(start));
  if (options.bare !== true) {
    value(
      registerProjectStanding(
        acts,
        (project) => here.standing.get(project) ?? (here.standing.has(project) ? null : "open"),
      ),
    );
    value(registerWorkOrder(acts, ({ act }) => here.serves.get(act) ?? null));
  }
  await startScheduler(scheduler);

  const as = async (who: CallerName): Promise<CallContext> => value(await admitCaller(ops, who));

  /** Calls an op as another package would, by a caller: an authored op's answer is what it wrote. */
  async function ask<A, T extends JsonValue, C extends string, N extends Nature>(
    who: CallerName,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<Outcome<T, string, { readonly [more: string]: unknown }>> {
    const answer = (await call(above, await as(who), op, args)) as Outcome<Answer<T, N>, string>;
    if (!answer.ok) return answer as never;
    const written = answer.value as { readonly written?: T };
    return { ok: true, value: (op.description.nature === "authored" ? written.written : answer.value) as T };
  }
  const done = async <A, T extends JsonValue, C extends string, N extends Nature>(
    who: CallerName,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<T> => {
    const answer = await ask(who, op, args);
    return answer.ok ? answer.value : assert.fail(`${op.description.name} refused with ${JSON.stringify(answer)}`);
  };
  const refused = async <A, T extends JsonValue, C extends string, N extends Nature>(
    who: CallerName,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<string> => {
    const answer = await ask(who, op, args);
    return answer.ok ? "accepted" : answer.code;
  };

  /** Runs what is due, firing after firing, until nothing is due any more or the clock would have to move. */
  async function settle(firings = 60): Promise<void> {
    for (let i = 0; i < firings; i += 1) {
      if (alarm === null || alarm > clock.now()) return;
      const report = await fire(scheduler);
      assert.deepEqual(report.threw, [], "a consumer threw");
    }
  }
  /** Lets time pass, running what falls due on the way. */
  async function pass(milliseconds: number): Promise<void> {
    const until = clock.now() + milliseconds;
    for (let i = 0; i < 400 && alarm !== null && alarm <= until; i += 1) {
      if (alarm > clock.now()) clock.advance(alarm - clock.now());
      const report = await fire(scheduler);
      assert.deepEqual(report.threw, [], "a consumer threw");
    }
    if (clock.now() < until) clock.advance(until - clock.now());
  }

  /** Brings a file in as a member, unscanned yet, answering its document. */
  async function bring(
    who: CallerName,
    bytes: Uint8Array | string,
    given: Partial<FileStated> = {},
  ): Promise<Id<string>> {
    const body = typeof bytes === "string" ? bytesOf(bytes) : bytes;
    const { upload } = await done(who, beginUpload, stated(body, given));
    for (let index = 0; index * UPLOAD_PART_BYTES < body.length; index += 1)
      await done(who, putUploadPart, {
        upload,
        index,
        bytes: body.slice(index * UPLOAD_PART_BYTES, (index + 1) * UPLOAD_PART_BYTES),
      });
    return (await done(who, finishUpload, { upload })).document;
  }

  /** Has a member capture an address, which answers so, and answers the document, read. */
  async function fetched(
    who: CallerName,
    address: string,
    body: Uint8Array | string,
    type = "text/plain",
  ): Promise<Id<"INFO">> {
    pages.set(address, { type, body });
    const outcome = await done(who, captureAddress, {
      address,
      page: "as_served",
      weighing: FACT,
      purpose: NOTHING,
      archiveSave: "declined",
      signIn: null,
    });
    if (outcome.outcome !== "captured" && outcome.outcome !== "already_held")
      assert.fail(`not captured: ${JSON.stringify(outcome)}`);
    await settle();
    return outcome.document;
  }

  return {
    subjects,
    /** What sweeps gave that removes the words of an AI's, once something the run had read is expunged. */
    forgets:
      wordsForgetters(work).find(({ owner }) => owner === SWEEPS_PACKAGE.name)?.forget ??
      assert.fail("nothing was given that removes an AI's words"),
    /** What it gave to take what a hold kept of them. */
    takeLeft:
      leftWordsTakers(work).find(({ owner }) => owner === SWEEPS_PACKAGE.name)?.take ??
      assert.fail("nothing was given that takes what is left"),
    fetched,
    pages,
    asked,
    /** Has the web archive hold a copy of an address, made at an instant: before anything a case fetches, unless said. */
    archive: (address: string, text: string, made = Date.UTC(2026, 3, 1)): void =>
      void copies.set(address, { text, made }),
    /** Has the alarm looked at as any request that reaches the copy does. */
    wake: async (): Promise<void> => void (await heal(scheduler)),
    catalog,
    state,
    store,
    above,
    aboveName: ABOVE.name,
    aboveStore,
    aboveRecord,
    clock,
    here,
    start,
    acts,
    operating,
    sweeping,
    scheduler,
    provenance,
    ties,
    capturing,
    safety,
    looks,
    entities,
    verdicts,
    as,
    ask,
    done,
    refused,
    settle,
    pass,
    bring,
    /** A file brought in, scanned and read. */
    read: async (bytes: Uint8Array | string, given: Partial<FileStated> = {}, who: CallerName = "ann") => {
      const document = await bring(who, bytes, given);
      await settle();
      return document;
    },
    /** Limits a document to projects by the record alone: every way in keeps what was published open today, and what a
     *  limited one is told as does not rest on that. */
    limit: async (who: CallerName, document: string, restrictedTo: readonly Id<string>[]): Promise<void> => {
      const ctx = await as(who);
      const reason = "it was given in confidence";
      const asked = { bundles: [id(document)], restrictedTo, projects: [TIPS, DUES, HUSH], reason };
      const by = { producedBy: { component: CAPTURE_PACKAGE.name, version: "1.0.0" }, actor: ctx.caller };
      value(transact(captureStore, by, (tx) => restrictBundles(captureRecord, tx, ctx, asked)));
    },
    /** What sweeps, and standing acts of its acts, put before a caller, each producer having answered as its contract asks. */
    items: async (who: CallerName): Promise<readonly ReadItem[]> => {
      const reading = value(await readItems(itemReader(catalog), await as(who), 200, new Promise(() => undefined)));
      return reading.producers
        .filter(({ producer }) => FAMILY.includes(producer.owner))
        .flatMap((one) => (one.answered ? one.items : assert.fail(`${one.producer.name} failed with ${one.failure}`)));
    },
    /** Runs work in a transaction of a package above. */
    transact: <T>(run: (tx: Transaction) => T): T =>
      value(
        transact(
          aboveStore,
          { producedBy: { component: ABOVE.name, version: "1.0.0" }, actor: actor("above") },
          (tx) => ({ ok: true as const, value: run(tx) }),
        ),
      ),
    /** Has the scanner find something in a file that was in use. */
    hold: async (capture: string): Promise<void> => {
      verdicts.set(capture, ["Eicar-Signature"]);
      await pass(WEEK + MINUTE);
      await settle();
    },
    /** A finding by a member that cites a document, limited to projects where asked. */
    finding: async (document: string, limitedTo: readonly Id<string>[] | null = null): Promise<Id<string>> => {
      const ctx = await as("ann");
      return value(
        transact(aboveStore, { producedBy: { component: ABOVE.name, version: "1.0.0" }, actor: actor("ann") }, (tx) => {
          const landed = promote(aboveRecord, tx, ctx, {
            target: {
              create: "finding" as ObjectTypeName,
              year: 2026,
              slug: null,
              ...(limitedTo === null ? {} : { restrictedTo: limitedTo }),
            },
            writer: { writer: "authored" },
            files: [{ held: "inline", path: "bundle.md", text: findingText(document), sha256: null }],
            resolves: [],
          } as never);
          if (!landed.ok) return { ok: false as const, code: landed.code };
          return { ok: true as const, value: (landed.value as { readonly bundle: Id<string> }).bundle };
        }),
      );
    },
    expunge: (document: string, ground: JsonValue = { ground: "unlawful_to_hold" }) =>
      done("ann", expungeDocument as never, { document, ground, reason: "it may not be held" } as never),
    /** Presents an op's arguments at the door as they come from outside, answering the code it refuses them with. */
    atDoor: async (who: CallerName, op: string, args: unknown): Promise<string> => {
      const answer = await serve(ops, { op, args, credential: who, dryRun: undefined, target: undefined });
      return answer.ok ? "accepted" : answer.code;
    },
    /** The tables in which a word stands anywhere. */
    holding: (word: string): readonly string[] =>
      state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_cf\\_%' ESCAPE '\\'")
        .toArray()
        .map(({ name }) => String(name))
        .filter((name) => JSON.stringify(state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(word)),
    sha256: (text: string) => String(sha256(bytesOf(text))),
    /** The next firing is due when; or nothing is. */
    alarm: () => (alarm === null ? null : at(alarm)),
    fire: () => fire(scheduler),
  };
}

const findingText = (document: string): string =>
  writeDocument(
    {
      id: "X-2026-0000",
      object_type: "finding",
      schema: "finding@1",
      title: "A finding",
      current_state: "draft",
      prior_state: null,
      created: "2020-01-01T00:00:00Z",
      last_updated: "2020-01-01T00:00:00Z",
      produced_by: "tester",
      group: "oakland-team",
      references: [{ kind: "cites", target: document, status: "confirmed", note: "rests on it" }],
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "## Body\nText.\n",
  );

/** Every row of every table of sweeps' and of standing acts', as text, for what must be nowhere in it. */
export const everyRow = (w: World): string =>
  JSON.stringify(
    w.state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
      .toArray()
      .map(({ name }) => String(name))
      .filter((name) => name.includes("slice_sweeps") || name.includes("slice_standing_acts"))
      .map((name) => [name, w.state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()]),
  );

// ---- arguments ----

export const NOTHING = { question: null, project: null } as const;
export const FACT = { classification: "fact", criticality: "supporting" } as const;
export const FOR_TIPS = { question: null, project: TIPS } as const;

export const stated = (bytes: Uint8Array, given: Partial<FileStated> = {}): FileStated => ({
  sha256: sha256(bytes),
  bytes: bytes.length,
  name: "minutes.txt",
  mediaType: null,
  arrival: { came: "given", from: "a clerk at the counter", where: null },
  evidence: "document",
  letter: "B",
  weighing: FACT,
  purpose: NOTHING,
  limitedTo: null,
  ...given,
});
/** What a member says of a file that was published at an address. */
export const from = (address: string): Partial<FileStated> => ({
  arrival: { came: "given", from: "the city's site", where: { address } },
});

export const sha256Of = (bytes: Uint8Array): Sha256Hex => sha256(bytes);

export const SITE = "https://city.example.org";
export const request = (given: Partial<RequestFields> = {}): RequestFields => ({
  title: "The budget",
  description: null,
  addresses: [`${SITE}/budget.txt`],
  weighing: FACT,
  cadence: "daily",
  page: "as_served",
  archiveSave: "declined",
  ...given,
});
export const sweep = (given: Partial<SweepFields> = {}): SweepFields => ({
  title: "The council's agendas",
  scope: [`${SITE}/council`],
  pages: [`${SITE}/council/list`],
  terms: [],
  paths: [],
  formats: [],
  cadence: "daily",
  budget: { perRun: 20, backlog: 100 },
  archiveSave: "declined",
  ...given,
});
/** A page that is only an application's shell. */
export const SHELL = `<!doctype html><html><head></head><body><div id="root"></div><script>${"window.app=1;".repeat(300)}</script></body></html>`;
/** A page of links, each an address with its words. */
export const linksPage = (...links: readonly (readonly [string, string])[]): string =>
  `<!doctype html><html><head><title>List</title></head><body><main><h1>Agendas of the council</h1><p>Every agenda and set of minutes the council has published, the newest first, with what each is.</p><ul>${links
    .map(([address, words]) => `<li><a href="${address}">${words}</a></li>`)
    .join("")}</ul></main></body></html>`;
export const page = (which = "all" as const) => ({ which, project: null, after: null, limit: 50 });
