// Helpers shared by the cases run in workerd: every package find depends on, bound over the case's own object and
// started as the composition root starts them; members known by name, whose sight a case changes; two kinds of note the
// team writes, one shared and one kept in a project; a dimension whose records a case states; find started over them;
// and standing questions over find, with a reader that answers as a case has it.
import assert from "node:assert/strict";
import { keepTime, START, timeless } from "@civicsmith/clock";
import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import { type Combination, combine, get, type View } from "@civicsmith/found-jurisdictions";
import { dateHeld, type Holding, keysHeld, numberHeld } from "@civicsmith/found-query";
import {
  ACQUISITION_ITEMS,
  ACQUISITION_PACKAGE,
  type AcquisitionStart,
  startAcquisition,
} from "@civicsmith/intake-acquisition";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import { CAPTURE_PACKAGE, INFORMATION } from "@civicsmith/intake-capture";
import { FETCH_PACKAGE, registerMandateReader, registerUnattendedGate, startFetch } from "@civicsmith/intake-fetch";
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
  recordUncaptured,
  UPLOAD_PART_BYTES,
} from "@civicsmith/intake-gathering";
import { READING_WORK } from "@civicsmith/intake-interpretation";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { newerDocuments } from "@civicsmith/intake-review";
import { textReader } from "@civicsmith/intake-text";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Position } from "@civicsmith/kernel-authority";
import {
  awayCredentials,
  bindSecretsPackage,
  CREDENTIALS_PACKAGE,
  registerQuestionCheck,
  startCredentials,
} from "@civicsmith/kernel-credentials";
import {
  bindDimensionPackage,
  type CitedPassage,
  createDimensions,
  type DimensionDeclaration,
  dimensionsReader,
  type FindDeclaration,
  type FindField,
  type FindSource,
  findField,
  findParts,
  type RecordedAtRead,
  recordedWithin,
  registerDimension,
  searchOver,
} from "@civicsmith/kernel-dimension";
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
import {
  bindItemPackage,
  createItemCatalog,
  itemReader,
  type ReadItem,
  readItems,
  readItemsAfter,
} from "@civicsmith/kernel-notice";
import {
  type Answer,
  admitCaller,
  bindOpsPackage,
  type CallContext,
  call,
  createOps,
  type ForeignCode,
  type Nature,
  needs,
  type Op,
  type PackageOps,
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
import { readPassage, registerNewerDocumentsReader, registerPassageReader } from "@civicsmith/kernel-passages";
import { PROVENANCE_PACKAGE, registerActReader, startProvenance } from "@civicsmith/kernel-provenance";
import {
  bindRecordPackage,
  createRecord,
  declareBundleType,
  deleteBundle,
  heldAndVisible,
  onProject,
  openProjector,
  promote,
  RECORD_PACKAGE,
  readBundle,
  registerProjectReader,
  registerRestrictionJudge,
  registerRowKind,
  registerTeamReader,
  registerUseReader,
  releaseRestriction,
  restrictBundles,
  type StateName,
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
  projectStore,
  registerHoldCheck,
  transact,
} from "@civicsmith/kernel-store";
import { bindWorkPackage, createWork, registerRoute } from "@civicsmith/kernel-work";
import {
  CONTENT_PACKAGE,
  type ContentStart,
  type Contents,
  OBSERVATION,
  observationText,
  passageReader,
  startContent,
} from "@civicsmith/slice-content";
import {
  FIND_PACKAGE,
  type FindStart,
  type Held,
  registerFocus,
  registerTeamText,
  startFind,
  type TeamText,
} from "@civicsmith/slice-find";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
import { ENTITIES_PACKAGE, registerPassageJudge, startEntities } from "@civicsmith/substrate-entities";
import { linksTo, registerTextReader, startTies, THEME_PLACEMENT_WORK, TIES_PACKAGE } from "@civicsmith/substrate-ties";
import { startTime, TIME_PACKAGE, TIME_WORK_KIND } from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";
import {
  registerStandingReader,
  STANDING_ITEMS,
  STANDING_PACKAGE,
  type StandingNewsId,
  type StandingQuestionId,
  type StandingReader,
  type StandingStart,
  startStanding,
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

const NOTE = value(declareIdKind("NOTE", "opaque", null, false));
const JOT = value(declareIdKind("JOT", "opaque", null, false));
const TOLL = value(declareIdKind("TOLL", "opaque", null, false));
/** The id of a record a case states, by its number. */
export const tollId = (n: number): string => `TOLL-2026-${String(n).padStart(16, "0")}`;
const LOOSE = value(declareIdKind("LOOSE", "opaque", null, false));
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
const typeOf = (name: string, kind: typeof NOTE | typeof JOT | typeof LOOSE) =>
  value(
    declareBundleType(
      name as ObjectTypeName,
      kind as never,
      [{ version: 1, headings: ["## Body" as Heading], machine }] as never,
    ),
  );
/** A note the whole team sees unless it is limited; and one nobody declared to a search. */
const NOTES = typeOf("note", NOTE);
const LOOSE_NOTES = typeOf("loose_note", LOOSE);
/** A note kept in a project. */
const JOTS = typeOf("jot", JOT);

const BELOW = [
  ...[STANDING_PACKAGE, FIND_PACKAGE, CONTENT_PACKAGE, ACQUISITION_PACKAGE, FILE_SAFETY_PACKAGE, ...CAPTURE_FAMILY],
  ...[ENTITIES_PACKAGE, TIES_PACKAGE, TIME_PACKAGE, LOOKS_PACKAGE, PROVENANCE_PACKAGE],
].map(({ name }) => name);

/** A package above find, through which the cases call ops and hold notes that cite documents. */
const ABOVE: PackageDeclaration<"corpus"> = {
  name: pkg("slice-above"),
  scope: "corpus",
  tables: [],
  idKinds: [NOTE, LOOSE],
  dependsOn: BELOW,
};
const JOTTING: PackageDeclaration<"project"> = {
  name: pkg("slice-jotting"),
  scope: "project",
  tables: [],
  idKinds: [JOT],
  dependsOn: BELOW,
};
/** A dimension of records a case states, and one that answers no search. */
const TOLLS = { ...ABOVE, name: pkg("substrate-tolls"), idKinds: [TOLL] };
const SILENT = { ...ABOVE, name: pkg("substrate-silent"), idKinds: [] };

const session = (name: string): ResolvedCaller => ({
  caller: actor(name),
  class: "interface",
  actsFor: actor(name),
  session: `s-${name}` as SessionId,
});

/** Two projects: ann works in both, bo in the first, cy in the second alone. */
export const TIPS = id("PROJ-aaaaaaaaaaaaaaaaaaaaaaaaaa") as Id<"PROJ">;
export const DUES = id("PROJ-bbbbbbbbbbbbbbbbbbbbbbbbbb") as Id<"PROJ">;
const SIGHTS: Readonly<Record<string, readonly Id<string>[]>> = { ann: [TIPS, DUES], bo: [TIPS], cy: [DUES] };
/** A question the members see, and one kept from them. */
export const FEES = id("Q-2026-aaaaaaaaaaaaaaaa");
export const KEPT = id("Q-2026-bbbbbbbbbbbbbbbb");
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: session("ann"),
  bo: session("bo"),
  cy: session("cy"),
  run: {
    caller: actor("ai-1"),
    class: "assistant",
    actsFor: actor("ann"),
    session: null,
    run: { id: "RUN-1" as RunId, context: { kind: "project", item: TIPS } },
  },
  bare: { ...session("ann"), session: null },
  operator: { caller: actor("operator"), class: "operator", actsFor: null, session: null },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};
export type CallerName = "bare" | "ann" | "bo" | "cy" | "run" | "scheduler" | "operator";

// ---- the world ----

export type Options = {
  /** Whether the team has an assistant to read for its questions. */
  readonly assistant?: true;
  /** What work over a question or a project serves. */
  readonly serves?: (over: string) => "objective_gap" | "aspiration" | null;
  /** Starts this package in the world's place, given what it would be started with and the hold of a package above. */
  readonly starting?: (start: StandingStart, above: PackageOps) => void;
};
type Told = Parameters<Parameters<StandingReader["ended"]>[0]>;
/** A reader that opens a run for each question and takes news, and says of none by itself how it came out. */
export function fakeReader() {
  let tell: ((...told: Told) => Promise<void>) | null = null;
  const state = {
    /** What it was asked, in order. */
    allowed: [] as { readonly question: string; readonly until: string; readonly words: string }[],
    read: [] as { readonly question: string; readonly news: string; readonly things: readonly Held[] }[],
    closed: [] as string[],
    /** What it refuses each with, or `null`; and what is done while it is asked to allow. */
    refusesAllow: null as string | null,
    refusesRead: null as string | null,
    refusesEnd: null as string | null,
    whileAllowing: null as (() => Promise<unknown>) | null,
    whileReading: null as (() => Promise<unknown>) | null,
    /** What it breaks off at, without an answer. */
    breaksAt: new Set<"allow" | "read" | "end">(),
  };
  const at = (asked: "allow" | "read" | "end") => {
    if (state.breaksAt.has(asked)) throw new Error("the reader broke off");
  };
  const refusal = (code: string) => ({ ok: false as const, code: code as ForeignCode });
  const offered: StandingReader = {
    allow: async (ctx, { question, until, words }) => {
      assert.ok(ctx.session !== null, "a reading is allowed by a member's own act");
      state.allowed.push({ question, until, words });
      const meanwhile = state.whileAllowing;
      state.whileAllowing = null;
      await meanwhile?.();
      at("allow");
      if (state.refusesAllow !== null) return refusal(state.refusesAllow);
      return { ok: true, value: { run: `RUN-${question}` as RunId } };
    },
    read: async (question, news, things) => {
      state.read.push({ question, news, things });
      const meanwhile = state.whileReading;
      state.whileReading = null;
      await meanwhile?.();
      at("read");
      return state.refusesRead === null ? { ok: true, value: true } : refusal(state.refusesRead);
    },
    ended: (told) => {
      tell = told;
    },
    end: async (question) => {
      state.closed.push(question);
      at("end");
      return state.refusesEnd === null ? { ok: true, value: true } : refusal(state.refusesEnd);
    },
  };
  /** Says how the reading of some news came out. */
  const came = async (question: string, news: string, why: string | null = null): Promise<void> => {
    if (tell === null) assert.fail("nobody asked to be told");
    await tell(
      question as StandingQuestionId,
      news as StandingNewsId,
      why === null ? { read: true, run: `RUN-${question}` as RunId } : { read: false, why: why as ForeignCode },
    );
  };
  return Object.assign(state, { offered, came });
}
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
  const jotStores = value(bindPackage(store, JOTTING));
  const ops = createOps<string, string>(clock);
  const holdOf = (declaration: PackageDeclaration) => value(bindOpsPackage(ops, declaration));
  const above = holdOf(ABOVE);
  /** What the packages beside this one answer now: who may not contribute, and who left; what each member sees of the
   *  projects; and what a hold is asked of answers, the whole store by `whole`. */
  const here = {
    idle: new Set<string>(),
    left: new Set<string>(),
    projects: new Map<string, readonly Id<string>[]>(Object.entries(SIGHTS)),
    invited: new Set<string>(),
    holds: new Map<string, boolean | null>(),
    asked: [] as string[],
  };
  value(
    registerHoldCheck(store, async (over) => {
      const of = over.form === "whole" ? "whole" : over.bundle;
      here.asked.push(of);
      const held = here.holds.get(of);
      return held === undefined ? false : held;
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
    registerSightProducer(ops, (caller): Outcome<Sight, string> => {
      if (caller.actsFor === null) return { ok: true, value: { projects: "all", skeleton: [], administers: false } };
      if (here.left.has(caller.actsFor)) return { ok: false, code: "member_not_active" };
      const projects = here.projects.get(caller.actsFor) ?? [];
      return { ok: true, value: { projects, skeleton: [], administers: false } };
    }),
  );
  value(registerQuestionCheck(credentials.root, async () => true));
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));

  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  const owners = (project: Id<string>) => ([TIPS, DUES].includes(project as never) ? { owners: [actor("ann")] } : null);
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
  const position = (ctx: CallContext, project: Id<string>): Position | null =>
    here.invited.has(`${ctx.caller} ${project}`)
      ? "invited"
      : ctx.sight.projects === "all" || !ctx.sight.projects.includes(project)
        ? null
        : "joined";
  const activeMember = (member: string) => CALLERS[member]?.class === "interface" && !here.left.has(member);

  // The registries the documents' package leans on: entities, ties and time, over the dimensions they declare.
  const aboveRecord = corpus(ABOVE, [NOTES, LOOSE_NOTES]);
  value(registerRestrictionJudge(aboveRecord, "note" as ObjectTypeName, () => true));
  const jotRecord = value(bindRecordPackage(record, scopes.project, JOTTING, [JOTS]));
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
    registerRoute(work, {
      route: "member",
      registered: () => undefined,
      take: async () => ({ ok: true, value: true }),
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
  /** What each address answers now, as the team's browser is given it. */
  const pages = new Map<string, { readonly type: string; readonly body: Uint8Array }>();
  const browser = {
    send: async ({ address }: { readonly address: string }) => {
      const page = pages.get(address);
      if (page === undefined) return { ok: false, code: "unreachable" };
      const headers = [{ name: "content-type", value: page.type }];
      return { ok: true, status: 200, headers, body: new Response(page.body).body, at: at(clock.now()) };
    },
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
      settings: { appetitePerMinute: 60 },
      clock,
      randomness,
    }),
  );
  for (const kind of ["sweep", "follow", "run"] as const) {
    value(registerMandateReader(fetching, kind, () => null));
    value(registerActReader(provenance, kind, () => true));
  }
  value(registerUnattendedGate(fetching, () => true));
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
  const raw = watched(timeless(env.FILES));
  const { bucket } = raw;
  const files = watched(bucket);
  const filesOf = value(parseStoreName(`team-${state.id.toString().toLowerCase()}`));
  // The cases limit a document by the record alone, through capture's own holds.
  const [captureStore, captureRecord] = [bound(CAPTURE_PACKAGE), corpus(CAPTURE_PACKAGE, [INFORMATION])];
  const { keeping, capturing, reviewing, withholding, rawFiles } = startCaptureFamily({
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
    joined: (project, member) => here.projects.get(member)?.includes(project as never) ?? false,
    owners,
    everyProject: () => [TIPS, DUES] as unknown as readonly never[],
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown: () => true,
    redactor: null,
    largeArchives: null,
    forgetters: [
      FILE_SAFETY_PACKAGE.name,
      ACQUISITION_PACKAGE.name,
      CONTENT_PACKAGE.name,
      FIND_PACKAGE.name,
      STANDING_PACKAGE.name,
    ],
    resting: [],
    clock,
    randomness,
  });
  value(registerNewerDocumentsReader(record, newerDocuments(reviewing)));

  /** What the scanner says of each file by its digest; of every other that it is clean. */
  const verdicts = new Map<string, readonly string[]>();
  const scanner = {
    scan: async (targets: readonly { readonly digest: string }[]) => ({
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
    }),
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

  const acquisition: AcquisitionStart = {
    store: bound(ACQUISITION_PACKAGE),
    capturing,
    reviewing,
    withholding,
    safety,
    looks,
    pdf: null,
    ocr: null,
    build: "build-1",
    ops: holdOf(ACQUISITION_PACKAGE),
    record: corpus(ACQUISITION_PACKAGE),
    scheduler: schedulerOf(ACQUISITION_PACKAGE),
    work: value(bindWorkPackage(work, ACQUISITION_PACKAGE.name, [READING_WORK as never])),
    items: value(bindItemPackage(catalog, ACQUISITION_PACKAGE.name, [...ACQUISITION_ITEMS])),
    view: () => view,
    contribute,
    position,
    clock,
    randomness,
  };
  const acquiring = value(startAcquisition(acquisition));
  value(registerTextReader(ties, textReader(acquiring)));

  const contentStart: ContentStart = {
    store: bound(CONTENT_PACKAGE),
    derived: value(openFiles(files.bucket, filesOf, "derived", CONTENT_PACKAGE.name)),
    capturing,
    reviewing,
    withholding,
    safety,
    text: acquiring,
    acquiring,
    provenance,
    ops: holdOf(CONTENT_PACKAGE),
    record: corpus(CONTENT_PACKAGE, [OBSERVATION]),
    scheduler: schedulerOf(CONTENT_PACKAGE),
    contribute,
    position,
    activeMember,
    owners: (project) => (owners(project) === null ? null : { owners: [actor("ann")], active: [actor("ann")] }),
    ties,
    jurisdiction,
    demandKnown: (kind) => kind === "retention",
    clock,
    randomness,
  };
  const contents: Contents = value(startContent(contentStart));
  value(registerPassageReader(record, passageReader(contents)));

  const tolls = tollsOf();
  value(registerDimension(dimensionOf(TOLLS), tolls.declaration));
  bound(TOLLS);
  value(registerRowKind(corpus(TOLLS), TOLL, (toll) => tolls.records.some(({ record: held }) => held === toll)));
  value(
    registerDimension(dimensionOf(SILENT), {
      recordTypes: ["silent_fact" as ObjectTypeName],
      relationshipKinds: [],
      neighbours: null,
    }),
  );
  /** What each project's selection names, `null` where that cannot be read. */
  const focus = new Map<string, readonly string[] | null>();
  const scopesRead = ["corpus", "meaning", "project"] as const;
  const start: FindStart = {
    store: bound(FIND_PACKAGE),
    record: corpus(FIND_PACKAGE),
    projector: value(openProjector(record, FIND_PACKAGE.name, scopesRead)),
    scopes: scopesRead,
    everyProject: () => [TIPS, DUES] as unknown as readonly never[],
    dimensions: dimensionsReader(dimensions),
    capturing,
    reviewing,
    withholding,
    provenance,
    text: acquiring,
    interpreting: acquiring,
    acquiring,
    contents,
    entities,
    ops: holdOf(FIND_PACKAGE),
    scheduler: schedulerOf(FIND_PACKAGE),
    jurisdiction,
    view: () => view,
    clock,
    randomness,
  };
  const finding = value(startFind(start));
  value(registerTeamText(finding, observationText(contents)));
  for (const type of ["note", "jot"]) value(registerTeamText(finding, noteText(type)));
  value(
    registerFocus(finding, (_, project, after) => {
      const named = focus.get(project) ?? (focus.has(project) ? null : []);
      return named === null || after !== null ? null : { named: named.map(id), next: null };
    }),
  );

  const holdStanding = holdOf(STANDING_PACKAGE);
  const standingStart: StandingStart = {
    store: bound(STANDING_PACKAGE),
    ops: holdStanding,
    scheduler: schedulerOf(STANDING_PACKAGE),
    items: value(bindItemPackage(catalog, STANDING_PACKAGE.name, [...STANDING_ITEMS])),
    finding,
    withholding,
    away: awayCredentials(credentials.root),
    questions: async (ctx, item) => item === FEES || (item === KEPT && ctx.caller === actor("cy")),
    position,
    activeMember,
    jurisdiction,
    serves: (over) => options.serves?.(over) ?? null,
    clock,
    randomness,
  };
  options.starting?.(standingStart, above);
  const standing = options.starting === undefined ? value(startStanding(standingStart)) : (null as never);
  const reader = fakeReader();
  if (options.assistant === true) value(registerStandingReader(standing, reader.offered));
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
    // As any request does: what a package wrote with no word to the scheduler is found owed.
    clock.advance(6_000);
    await heal(scheduler);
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

  /** Has a member capture an address, which answers so, and answers the document. */
  async function fetched(
    who: CallerName,
    path: string,
    body: Uint8Array | string,
    type = "text/plain",
  ): Promise<string> {
    const address = `https://city.example.org/${path}`;
    pages.set(address, { type, body: typeof body === "string" ? bytesOf(body) : body });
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
    fetched,
    state,
    store,
    above,
    aboveStore,
    aboveRecord,
    clock,
    here,
    standingStart,
    standing,
    reader,
    finding,
    tolls,
    focus,
    store_: standingStart.store,
    /** What a member's queue holds of this package's, or why it could not be read. */
    items: async (who: CallerName): Promise<readonly ReadItem[]> => {
      const reading = value(await readItems(itemReader(catalog), await as(who), 200, new Promise(() => undefined)));
      return reading.producers.flatMap((one) => {
        if (one.producer.owner !== STANDING_PACKAGE.name) return [];
        assert.ok(one.answered, `the items of ${one.producer.name} could not be read`);
        assert.equal(one.next, null);
        return one.items;
      });
    },
    /** One page of what a member's questions need, after a position, or `null` where it could not be read. */
    needsPage: async (who: CallerName, after: string | null, limit: number) => {
      const reader = itemReader(catalog);
      const wait = new Promise(() => undefined);
      const one = value(await readItemsAfter(reader, await as(who), "standing_needs", after, limit, wait));
      return one.answered ? { items: one.items, next: one.next } : null;
    },
    record,
    dimensions,
    contents,
    acquiring,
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
    /** Many documents, each a source cited and never captured, with the name given: they are cheap to make. */
    manyNamed: async (n: number, name: (n: number) => string): Promise<readonly string[]> => {
      const made: string[] = [];
      for (let i = 0; i < n; i += 1)
        made.push(
          String(
            (
              await done("ann", recordUncaptured, {
                source: { words: name(i) },
                why: "it is kept on paper",
                weighing: FACT,
                purpose: NOTHING,
              })
            ).document,
          ),
        );
      return made;
    },
    files,
    /** The bucket as every other package reaches it. */
    raw,
    /** Limits a document to projects by the record alone: every way in keeps what was published open today, and what a
     *  limited one is told as does not rest on that. */
    limit: async (who: CallerName, document: string, restrictedTo: readonly Id<string>[]): Promise<void> => {
      const ctx = await as(who);
      const reason = "it was given in confidence";
      const asked = { bundles: [id(document)], restrictedTo, projects: [TIPS, DUES], reason };
      const by = { producedBy: { component: CAPTURE_PACKAGE.name, version: "1.0.0" }, actor: ctx.caller };
      value(transact(captureStore, by, (tx) => restrictBundles(captureRecord, tx, ctx, asked)));
    },
    /** Writes a note: shared, limited to projects, or kept in one; or a later version of one held. */
    note: async (given: NoteGiven = {}, who: CallerName = "ann"): Promise<Id<string>> => {
      const ctx = await as(who);
      const { project = null, limitedTo = null, revises = null, type = project === null ? "note" : "jot" } = given;
      const [store_, hold] =
        project === null
          ? [aboveStore, aboveRecord]
          : [projectStore(jotStores, project), onProject(jotRecord, project)];
      const by = { producedBy: { component: ABOVE.name, version: "1.0.0" }, actor: ctx.caller };
      const base = revises === null ? null : value(readBundle(hold, ctx, revises)).version;
      return value(
        transact(store_, by, (tx) => {
          const landed = promote(hold, tx, ctx, {
            target:
              revises !== null
                ? { bundle: revises, base }
                : {
                    create: type as ObjectTypeName,
                    year: 2026,
                    slug: null,
                    ...(limitedTo === null ? {} : { restrictedTo: limitedTo }),
                  },
            writer: { writer: "authored" },
            files: [{ held: "inline", path: "bundle.md", text: noteBody(type, given, revises), sha256: null }],
            resolves: [],
          } as never);
          if (!landed.ok) return { ok: false as const, code: `${landed.code} ${JSON.stringify(landed)}` };
          return { ok: true as const, value: (landed.value as { readonly bundle: Id<string> }).bundle };
        }),
      );
    },
    /** Removes a note by a gated deletion. */
    remove: async (note: Id<string>): Promise<void> => {
      const ctx = await as("ann");
      const base = value(readBundle(aboveRecord, ctx, note)).version;
      const by = { producedBy: { component: ABOVE.name, version: "1.0.0" }, actor: ctx.caller };
      value(
        transact(aboveStore, by, (tx) =>
          deleteBundle(aboveRecord, tx, ctx, { bundle: note, base, reason: "made by mistake" }),
        ),
      );
    },
    /** Limits a note to projects, or opens it to the team again. */
    limitNote: async (note: Id<string>, restrictedTo: readonly Id<string>[] | null): Promise<void> => {
      const ctx = await as("ann");
      const by = { producedBy: { component: ABOVE.name, version: "1.0.0" }, actor: ctx.caller };
      const reason = "it was given in confidence";
      value(
        transact(
          aboveStore,
          by,
          (tx): Outcome<unknown, string> =>
            restrictedTo === null
              ? releaseRestriction(aboveRecord, tx, ctx, { bundle: note, reason })
              : restrictBundles(aboveRecord, tx, ctx, {
                  bundles: [note],
                  restrictedTo,
                  projects: [TIPS, DUES],
                  reason,
                }),
        ),
      );
    },
    expunge: (document: string, ground: JsonValue = { ground: "unlawful_to_hold" }) =>
      done("ann", expungeDocument as never, { document, ground, reason: "it may not be held" } as never),
    /** Presents an op's arguments at the door as they come from outside, answering the code it refuses them with. */
    atDoor: async (who: CallerName, op: string, args: unknown): Promise<string> => {
      const answer = await serve(ops, { op, args, credential: who, dryRun: undefined, target: undefined });
      return answer.ok ? "accepted" : answer.code;
    },
    /** What is published of each act on a question to a member. */
    needs: async (who: CallerName, question: Id<string>) =>
      needs(above, await as(who), { kind: "standing_question" as never, id: question }),
    /** The next firing is due when; or nothing is. */
    alarm: () => (alarm === null ? null : at(alarm)),
    fire: () => fire(scheduler),
  };
}

// ---- the team's notes ----

export type NoteGiven = {
  readonly title?: string;
  readonly body?: string;
  readonly cites?: readonly string[];
  readonly project?: Id<string> | null;
  readonly limitedTo?: readonly Id<string>[] | null;
  readonly about?: readonly string[];
  readonly priority?: "high" | "low" | "undetermined";
  readonly weight?: number;
  readonly state?: "draft" | "verified";
  readonly type?: string;
  readonly revises?: Id<string> | null;
};

/** What a note says of itself to a search: in its body, after a line that holds its fields. */
const noteText = (type: string): TeamText => ({
  type: type as ObjectTypeName,
  fields: [
    { name: "priority", holds: "closed", values: ["high", "low"], sortable: true },
    { name: "weight", holds: "number", sortable: true },
  ],
  awaitsReview: ["draft" as StateName],
  read: ({ body, fields }) => {
    const [, held = "{}", ...text] = body.split("\n");
    const { about = [], ...values } = JSON.parse(held) as { about?: readonly Id<string>[] };
    const said = text.join("\n").trim();
    if (said === "keep out") return null;
    const title = typeof fields.title === "string" && fields.title !== "untitled" ? fields.title : null;
    return { title, parts: [{ part: "body", text: said, machineWritten: said.includes("drafted") }], about, values };
  },
});

function noteBody(type: string, given: NoteGiven, revises: Id<string> | null): string {
  const {
    title = "untitled",
    body = "Nothing yet.",
    cites = [],
    about = [],
    priority,
    weight,
    state = "draft",
  } = given;
  const values = {
    about,
    ...(priority === undefined ? {} : { priority: priority === "undetermined" ? priority : [priority] }),
    ...(weight === undefined ? {} : { weight }),
  };
  return writeDocument(
    {
      id: revises ?? "X-2026-0000",
      object_type: type,
      schema: `${type}@1`,
      title,
      current_state: state,
      prior_state: null,
      created: "2020-01-01T00:00:00Z",
      last_updated: "2020-01-01T00:00:00Z",
      produced_by: "tester",
      group: "oakland-team",
      references: cites.map((target) => ({ kind: "cites", target, status: "confirmed", note: "rests on it" })),
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    `## Body\n${JSON.stringify(values)}\n${body}\n`,
  );
}

// ---- a dimension of a case's own ----

export type Toll = {
  readonly record: string;
  readonly cites?: readonly CitedPassage[];
  readonly amount?: number | null;
  readonly grade?: string | null;
  readonly text?: string;
  readonly about?: readonly string[];
  readonly day?: string | null;
  readonly type?: "toll" | "waiver";
  /** The callers who see it, where not every one does. */
  readonly seenBy?: readonly string[];
};
export const TOLL_FIELDS: readonly FindField[] = [
  findField("amount", "number"),
  findField("grade", "grade"),
  findField("day", "date"),
  findField("kind", "closed", { values: ["toll", "waiver"] }),
];

/** Records a case states, answered as a dimension answers its own: by the one judge, bounded, in the order stated. */
function tollsOf() {
  const held: { records: Toll[]; most: number; refuses: string | null; breaks: boolean; asked: number } = {
    records: [],
    most: 1_000,
    refuses: null,
    breaks: false,
    asked: 0,
  };
  const field = (toll: Toll, name: string): Holding | null => {
    if (name === "amount")
      return toll.amount === null
        ? { holds: "undetermined" }
        : toll.amount === undefined
          ? null
          : numberHeld(toll.amount);
    if (name === "grade") return { holds: "grade", letter: toll.grade ?? null };
    if (name === "kind") return keysHeld(toll.type ?? "toll");
    return toll.day === undefined
      ? null
      : dateHeld(toll.day === null ? null : ({ value: toll.day, precision: "day", zone: "UTC" } as never));
  };
  const seen = (ctx: CallContext, { seenBy }: Toll) => seenBy === undefined || seenBy.includes(String(ctx.caller));
  const records = (ctx: CallContext): FindSource =>
    function* (after) {
      const from = after === null ? -1 : Number(after.at);
      for (const [n, toll] of held.records.entries()) {
        if (n <= from || !seen(ctx, toll)) continue;
        const { record, cites = [], text = "", about = [], type = "toll" } = toll;
        yield {
          place: { at: String(n).padStart(6, "0"), id: record },
          type,
          concerns: () => about,
          cites: () => cites,
          texts: () => [text],
          field: (name) => field(toll, name),
          during: ({ from: first, to }) =>
            toll.day === undefined ? false : toll.day === null ? "undetermined" : toll.day >= first && toll.day <= to,
          item: () => ({
            record: id(record),
            type: type as ObjectTypeName,
            shown: findParts({ amount: toll.amount, kind: type, text }),
            concerns: about.map(id),
            cites,
            grounds: { basis: { cites: cites.map(({ document }) => document) }, grade: null },
            valid: null,
          }),
        };
      }
    };
  const look = () => ({ zone: "UTC", most: held.most, places: /^\d{6}$/ });
  const { fields, find, count } = searchOver(TOLL_FIELDS, look, records);
  const recordedAt: RecordedAtRead = (ctx, ask) => {
    if (held.refuses !== null) return { ok: false, code: held.refuses as ForeignCode };
    const at_ = held.records.flatMap((toll) =>
      seen(ctx, toll)
        ? (toll.cites ?? []).flatMap(({ document, extent }) =>
            document === ask.document
              ? [{ record: id(toll.record), type: "toll" as ObjectTypeName, extent, recordedBy: actor("bo") }]
              : [],
          )
        : [],
    );
    return { ok: true, value: recordedWithin(at_, ask, held.most) };
  };
  const guarded: FindDeclaration["find"] = (ctx, ask) => {
    held.asked += 1;
    if (held.refuses !== null) return { ok: false, code: held.refuses as ForeignCode };
    const page = find(ctx, ask);
    return held.breaks && page.ok ? { ok: true, value: { ...page.value, items: [{}] as never } } : page;
  };
  const declaration: DimensionDeclaration = {
    recordTypes: ["toll", "waiver"] as unknown as readonly ObjectTypeName[],
    relationshipKinds: [],
    neighbours: null,
    find: { fields, find: guarded, count, recordedAt },
  };
  return Object.assign(held, { declaration });
}

/** A bucket that can be made to refuse what is put in it, and says what it holds of content's own. */
function watched(bucket: R2Bucket) {
  const names = new Set<string>();
  const files = { down: false, stuck: false, derived: () => [...names] };
  const seen = new Proxy(bucket, {
    get(target, name) {
      const usual = Reflect.get(target, name) as unknown;
      if (typeof usual !== "function") return usual;
      return async (key: string, ...more: readonly unknown[]) => {
        if (files.stuck) return new Promise(() => undefined);
        if (files.down) throw new Error("the bucket cannot be reached");
        const answer = await Reflect.apply(usual, target, [key, ...more]);
        if (name === "put") names.add(key);
        if (name === "delete") names.delete(key);
        return answer;
      };
    },
  });
  return Object.assign(files, { bucket: seen });
}

/** Every row this package holds, as text: for what must be nowhere in it. */
export const everyRow = (w: World): string =>
  JSON.stringify(
    w.state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
      .toArray()
      .map(({ name }) => String(name))
      .filter((name) => name.includes("slice_standing"))
      .map((name) => w.state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray())
      .filter((rows) => rows.length > 0),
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
