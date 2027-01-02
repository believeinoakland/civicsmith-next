// Helpers shared by the cases run in workerd: every package content depends on, bound over the case's own object and
// started as the composition root starts them; callers known by name; a scanner and an OCR worker that answer as a case
// has it; two kinds of note the team writes, one shared and one kept in a project; a dimension whose records a case
// states; and find started over them.
import assert from "node:assert/strict";
import { keepTime, MINUTE, START, timeless, WEEK } from "@civicsmith/clock";
import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import type { OcrClient, PageReading } from "@civicsmith/fleet-ocr-worker";
import { type Combination, combine, get, type View } from "@civicsmith/found-jurisdictions";
import type { Extent } from "@civicsmith/found-passages";
import { dateHeld, type Holding, keysHeld, numberHeld } from "@civicsmith/found-query";
import { readAgain, rereadCost } from "@civicsmith/intake-acquisition";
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
  archiveEntries,
  beginUpload,
  captureAddress,
  type FileStated,
  finishUpload,
  putUploadPart,
  recordUncaptured,
  UPLOAD_PART_BYTES,
} from "@civicsmith/intake-gathering";
import { laterAmong, registerDimensions, statesOfDocuments } from "@civicsmith/intake-interpretation";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { newerDocuments, registerLaterHeld } from "@civicsmith/intake-review";
import { textReader } from "@civicsmith/intake-text";
import { expungeDocument } from "@civicsmith/intake-withholding";
import {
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
import { bindItemPackage, createItemCatalog } from "@civicsmith/kernel-notice";
import {
  type Answer,
  admitCaller,
  bindOpsPackage,
  type CallContext,
  call,
  createOps,
  type ForeignCode,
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
  recordRebuild,
  registerProjectReader,
  registerRestrictionJudge,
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
  contentRebuild,
  OBSERVATION,
  observationText,
  passageReader,
  startContent,
} from "@civicsmith/slice-content";
import { LOOKS_PACKAGE, looksRebuild, startLooks } from "@civicsmith/slice-looks";
import { ENTITIES_PACKAGE, type EntityId, registerPassageJudge, startEntities } from "@civicsmith/substrate-entities";
import { linksTo, registerTextReader, startTies, THEME_PLACEMENT_WORK, TIES_PACKAGE } from "@civicsmith/substrate-ties";
import { startTime, TIME_PACKAGE, TIME_WORK_KIND, timeRebuild } from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  ACQUISITION_FAMILY,
  ACQUISITION_FAMILY_FORGETTERS,
  acquisitionFamilyRebuilds,
  startAcquisitionFamily,
} from "@civicsmith/world-acquisition";
import { CAPTURE_FAMILY, captureFamilyRebuilds, startCaptureFamily } from "@civicsmith/world-capture";
import {
  FIND_PACKAGE,
  type FindStart,
  findRebuild,
  type Marks,
  registerFocus,
  registerMarks,
  registerTeamText,
  startFind,
  type TeamText,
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
const LOOSE = value(declareIdKind("LOOSE", "opaque", null, false));
const DEED = value(declareIdKind("DEED", "opaque", null, false));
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
const typeOf = (name: string, kind: typeof NOTE | typeof JOT | typeof LOOSE | typeof DEED, limit?: "own_work") =>
  value(
    declareBundleType(
      name as ObjectTypeName,
      kind as never,
      [{ version: 1, headings: ["## Body" as Heading], machine }] as never,
      limit,
    ),
  );
/** A note the whole team sees unless it is limited; and one nobody declared to a search. */
const NOTES = typeOf("note", NOTE);
const LOOSE_NOTES = typeOf("loose_note", LOOSE);
/** A project's own work, whose limit says whose it is, and confides nothing. */
const DEEDS = typeOf("deed", DEED, "own_work");
/** A note kept in a project. */
const JOTS = typeOf("jot", JOT);

const BELOW = [
  ...[FIND_PACKAGE, CONTENT_PACKAGE, ...ACQUISITION_FAMILY, ...CAPTURE_FAMILY, FILE_SAFETY_PACKAGE],
  ...[ENTITIES_PACKAGE, TIES_PACKAGE, TIME_PACKAGE, LOOKS_PACKAGE, PROVENANCE_PACKAGE],
].map(({ name }) => name);

/** A package above find, through which the cases call ops and hold notes that cite documents. */
const ABOVE: PackageDeclaration<"corpus"> = {
  name: pkg("slice-above"),
  scope: "corpus",
  tables: [],
  idKinds: [NOTE, LOOSE, DEED],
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
const TOLLS = { ...ABOVE, name: pkg("substrate-tolls"), idKinds: [] };
const SILENT = { ...ABOVE, name: pkg("substrate-silent"), idKinds: [] };

const session = (name: string): ResolvedCaller => ({
  caller: actor(name),
  class: "interface",
  actsFor: actor(name),
  session: `s-${name}` as SessionId,
});

/** Two projects: ann works in both, bo in the first, cy in the second alone; dee works in the first too, and only reads
 *  the second, as an administrator does. */
export const TIPS = id("PROJ-aaaaaaaaaaaaaaaaaaaaaaaaaa");
export const DUES = id("PROJ-bbbbbbbbbbbbbbbbbbbbbbbbbb");
const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [TIPS, DUES], skeleton: [], administers: false },
  bo: { projects: [TIPS], skeleton: [], administers: false },
  cy: { projects: [DUES], skeleton: [], administers: false },
  dee: { projects: [TIPS, DUES], readsOnly: [DUES], skeleton: [], administers: true },
};
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: session("ann"),
  bo: session("bo"),
  cy: session("cy"),
  dee: session("dee"),
  run: {
    caller: actor("ai-1"),
    class: "assistant",
    actsFor: actor("ann"),
    session: null,
    run: { id: "RUN-1" as RunId, context: { kind: "project", item: TIPS } },
  },
  bare: { ...session("ann"), session: null },
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  operator: { caller: actor("operator"), class: "operator", actsFor: null, session: null },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};
export type CallerName = "bare" | "ann" | "bo" | "cy" | "dee" | "run" | "away" | "scheduler" | "operator";

// ---- the workers ----

const ENGINE = {
  name: "tesseract-wasm",
  version: "0.11.0",
  model: "eng",
  coreSha256: "a".repeat(64),
  modelSha256: "b".repeat(64),
};

type OcrSays = readonly string[] | { readonly code: string; readonly [more: string]: unknown };
/** An OCR worker that answers the lines a case has it read on a page, or in a picture by its rectangle or digest; and
 *  finds nothing where it was told of none. */
export function fakeOcr() {
  const says = new Map<string, OcrSays>();
  const asked: string[] = [];
  const state = { engine: { ...ENGINE }, legibility: { words: 10, read: 10 }, down: false };
  const client: OcrClient = {
    async readPage({ page, picture }) {
      const key =
        picture === undefined ? `page ${page}` : "rect" in picture ? `rect ${picture.rect}` : `part ${picture.part}`;
      asked.push(key);
      if (state.down) return { ok: false, code: "worker-unreachable", status: null };
      const who = { build: "ocr-1", engine: state.engine } as Pick<PageReading, "build" | "engine">;
      const said = says.get(key) ?? {
        code: "nothing-read",
        kind: "page",
        digestChecked: true,
        dropped: { blank: 0, unanchored: 0 },
        notes: [],
      };
      if ("code" in said) return { ok: false, ...who, ...said } as never;
      return {
        ok: true,
        ...who,
        page,
        kind: picture === undefined ? "page" : "picture",
        digestChecked: true,
        lines: said.map((text, n) => ({
          text,
          confidence: { basis: "engine", value: 0.9 },
          source: { kind: "pdf-page", page, rect: [0, n * 10, 100, n * 10 + 9], space: "image-px" },
        })),
        dropped: { blank: 0, unanchored: 0 },
        image: {} as never,
        legibility: state.legibility,
        notes: [],
        ...(picture === undefined ? { cap: "C", measuredBy: "a measurement" } : { cap: null, measuredBy: null }),
      } as PageReading;
    },
    version: async () => ({ ok: false, code: "worker-unreachable", status: null }),
  };
  return { client, asked, state, say: (key: string, lines: OcrSays) => void says.set(key, lines) };
}

// ---- the world ----

export type Options = {
  readonly ocr?: ReturnType<typeof fakeOcr>;
  /** Whether the slots of focus and marks are left unfilled. */
  readonly bare?: true;
  /** Whether a search is told of a project's own work that is limited to it, `deed`. */
  readonly deeds?: true;
  /** What is done before find is started, as a dimension registered with a name it cannot have. */
  readonly before?: (dimensions: ReturnType<typeof createDimensions>) => void;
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
  const jotStores = value(bindPackage(store, JOTTING));
  const ops = createOps<string, string>(clock);
  const holdOf = (declaration: PackageDeclaration) => value(bindOpsPackage(ops, declaration));
  const above = holdOf(ABOVE);
  const here = { idle: new Set<string>(), left: new Set<string>(), hold: false as boolean | null };
  value(registerHoldCheck(store, async () => here.hold));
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
  const owners = (project: Id<string>) => ([TIPS, DUES].includes(project) ? { owners: [actor("ann")] } : null);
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
  const position = (ctx: CallContext, project: Id<string>) =>
    ctx.sight.projects === "all" || !ctx.sight.projects.includes(project) ? null : ("joined" as const);
  const activeMember = (member: string) => CALLERS[member]?.class === "interface";

  // The registries the documents' package leans on: entities, ties and time, over the dimensions they declare.
  const aboveRecord = corpus(ABOVE, [NOTES, LOOSE_NOTES, DEEDS]);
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
  const time = value(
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
  const captures = startCaptureFamily({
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
    everyProject: () => [TIPS, DUES] as unknown as readonly never[],
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown: () => true,
    redactor: null,
    largeArchives: null,
    forgetters: [FILE_SAFETY_PACKAGE.name, ...ACQUISITION_FAMILY_FORGETTERS, CONTENT_PACKAGE.name, FIND_PACKAGE.name],
    resting: [],
    clock,
    randomness,
  });
  const { keeping, capturing, reviewing, withholding, rawFiles } = captures;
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

  /** The documents that hold a text kept inside the team, each with the test of where. */
  const keptIn = new Map<string, (place: Extent) => boolean>();
  const readings = startAcquisitionFamily({
    holds: (of) => ({ store: bound(of), ops: holdOf(of), scheduler: schedulerOf(of) }),
    recordOf: corpus,
    workOf: (of, kinds) => value(bindWorkPackage(work, of.name, [...kinds] as never)),
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds])),
    capture: { capturing, reviewing, withholding },
    safety,
    looks,
    pdf: null,
    ocr: options.ocr?.client ?? null,
    build: "build-1",
    view: () => view,
    contribute,
    position,
    kept: () => (document) => keptIn.get(document) ?? null,
    clock,
    randomness,
  });
  const { text, interpreting, acquiring } = readings;
  value(registerDimensions(interpreting, { entities, time }));
  value(
    registerLaterHeld(reviewing, (ctx, documents) =>
      statesOfDocuments(interpreting, ctx, documents).map((told) => (told.ok ? laterAmong(told.value.states) : null)),
    ),
  );
  value(registerTextReader(ties, textReader(text)));

  const contentStart: ContentStart = {
    store: bound(CONTENT_PACKAGE),
    reviewing,
    withholding,
    safety,
    text,
    acquiring,
    provenance,
    ops: holdOf(CONTENT_PACKAGE),
    work: value(bindWorkPackage(work, CONTENT_PACKAGE.name, [])),
    record: corpus(CONTENT_PACKAGE, [OBSERVATION]),
    contribute,
    position,
    activeMember: (member) => activeMember(member) && !here.left.has(member),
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
  value(
    registerDimension(dimensionOf(SILENT), {
      recordTypes: ["silent_fact" as ObjectTypeName],
      relationshipKinds: [],
      neighbours: null,
    }),
  );
  options.before?.(dimensions);
  /** What other packages answer: what each project's selection names; what is watched, by whom, and flagged; of what
   *  is flagged, whose note is expunged; and the offices read as one. */
  const above_ = {
    focus: new Map<string, readonly string[] | null>(),
    watched: new Map<string, string>(),
    flagged: new Set<string>(),
    noteExpunged: new Set<string>(),
    marksDown: false,
    alike: [] as readonly string[],
  };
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
    text,
    interpreting,
    acquiring,
    contents,
    entities,
    ops: holdOf(FIND_PACKAGE),
    scheduler: schedulerOf(FIND_PACKAGE),
    jurisdiction,
    view: () => view,
    readAlike: (entity) => (above_.alike.includes(entity) ? above_.alike.map((one) => one as EntityId) : [entity]),
    clock,
    randomness,
  };
  const finding = value(startFind(start));
  value(registerTeamText(finding, observationText(contents)));
  for (const type of ["note", "jot", ...(options.deeds === true ? ["deed"] : [])])
    value(registerTeamText(finding, noteText(type)));
  if (options.bare !== true) {
    const paged = <T>(all: readonly T[], after: string | null, limit: number) => {
      const from = Number(after ?? 0);
      const next = from + limit < all.length ? String(from + limit) : null;
      return { page: all.slice(from, from + limit), next };
    };
    value(
      registerFocus(finding, (_, project, after, limit) => {
        const named = above_.focus.get(project) ?? (above_.focus.has(project) ? null : []);
        if (named === null) return null;
        const { page, next } = paged(named, after, limit);
        return { named: page.map(id), next };
      }),
    );
    const isWatched = (ctx: CallContext, one: string) => above_.watched.get(one) === ctx.caller;
    value(
      registerMarks(finding, {
        marked: (ctx, which, after, limit) => {
          if (above_.marksDown) return null;
          const all =
            which === "flagged" ? [...above_.flagged] : [...above_.watched.keys()].filter((one) => isWatched(ctx, one));
          const { page, next } = paged(all, after, limit);
          return { ids: page.map(id), next };
        },
        marksOf: (ctx, ids) =>
          above_.marksDown
            ? null
            : ids.map(
                (one): Marks => ({
                  watched: isWatched(ctx, one),
                  flagged: !above_.flagged.has(one)
                    ? null
                    : {
                        by: actor("bo"),
                        at: at(START),
                        ...(above_.noteExpunged.has(one)
                          ? { note: null, expunged: { by: actor("cy"), at: at(START), ground: "confidential" } }
                          : { note: "look again", expunged: null }),
                      },
                }),
              ),
      }),
    );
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
    keptIn,
    state,
    store,
    above,
    aboveStore,
    aboveRecord,
    clock,
    here,
    start,
    finding,
    tolls,
    slots: above_,
    record,
    dimensions,
    contents,
    /** What each package does over its own tables once a team's copy is put back, the ones beneath first. */
    rebuilds: [
      recordRebuild(scopes, () => [TIPS, DUES], randomness),
      timeRebuild(time),
      looksRebuild(looks),
      ...captureFamilyRebuilds(captures),
      ...acquisitionFamilyRebuilds(readings),
      contentRebuild(contents),
      findRebuild(finding),
    ],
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
    /** The documents an archive's files are held as. */
    entries: async (document: string): Promise<readonly string[]> => {
      const { entries } = await done("ann", archiveEntries, { document, state: null, after: null, limit: 50 });
      return entries.items.flatMap(({ state: is }) =>
        "document" in is && is.document !== null ? [String(is.document)] : [],
      );
    },
    /** Empties tables of content's whose rows never leave, as a copy put back has them. */
    forget: (...tables: readonly string[]): void => {
      for (const { name } of state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'").toArray())
        if (tables.some((table) => String(name).includes("slice_content") && String(name).endsWith(`_${table}`)))
          state.storage.sql.exec(`DELETE FROM "${name}"`);
    },
    /** Has the scanner find something in a file that was in use. */
    hold: async (capture: string): Promise<void> => {
      verdicts.set(capture, ["Eicar-Signature"]);
      await pass(WEEK + MINUTE);
      await settle();
    },
    /** Has a document read again by a member's request: whole; the pages named; or its pictures beside the text, those
     *  unread or those named. */
    again: async (document: string, of: "pictures" | readonly (number | object)[] | null = null): Promise<void> => {
      const named = typeof of?.[0] === "number" ? { again: "pages", pages: of } : { again: "pictures", pictures: of };
      const unread = { again: "pictures", pictures: "unread" };
      const what = (of === null ? { again: "whole" } : of === "pictures" ? unread : named) as never;
      const documents = [{ document, what }];
      const { seen } = await done("ann", rereadCost, { documents });
      await done("ann", readAgain, { documents, seen, reason: "to see it read once more" });
      await settle();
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
  readonly payer?: string;
  readonly day?: string | null;
  readonly type?: "toll" | "waiver";
  /** The callers who see it, where not every one does. */
  readonly seenBy?: readonly string[];
};
export const TOLL_FIELDS: readonly FindField[] = [
  findField("amount", "number"),
  findField("grade", "grade"),
  findField("payer", "id"),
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
    if (name === "payer") return keysHeld(toll.payer);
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

/** The name in the store of one of find's tables. */
export const tableOf = (w: World, name: string): string =>
  w.state.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
    .toArray()
    .map((row) => String(row.name))
    .find((held) => held.includes("slice_find") && held.endsWith(`__${name}`)) ?? assert.fail(`no table ${name}`);

/** Every row of every table of find's, the engine's own beside its indexes among them, as text: for what must be
 *  nowhere in it. */
export const everyRow = (w: World): string =>
  JSON.stringify(
    w.state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
      .toArray()
      .map(({ name }) => String(name))
      .filter((name) => name.includes("slice_find"))
      .map((name) => [name, w.state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()]),
    (_, held: unknown) => (held instanceof ArrayBuffer ? new TextDecoder("latin1").decode(held) : held),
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
