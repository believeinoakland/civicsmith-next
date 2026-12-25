// Helpers shared by the cases run in workerd: every package renditions depends on, bound over the case's own object and
// started as the composition root starts them; callers known by name; a scanner and an OCR worker that answer as a case
// has it; a stand-in for the text index, without which nothing is read; and content and renditions started over them.
import assert from "node:assert/strict";
import { keepTime, MINUTE, START, timeless, WEEK } from "@civicsmith/clock";
import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import type { OcrClient, PageReading } from "@civicsmith/fleet-ocr-worker";
import { type Combination, combine, get, type View } from "@civicsmith/found-jurisdictions";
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
  UPLOAD_PART_BYTES,
} from "@civicsmith/intake-gathering";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { newerDocuments } from "@civicsmith/intake-review";
import { registerTextIndex, textReader } from "@civicsmith/intake-text";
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
import { bindItemPackage, createItemCatalog } from "@civicsmith/kernel-notice";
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
import { readPassage, registerNewerDocumentsReader, registerPassageReader } from "@civicsmith/kernel-passages";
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
  transact,
} from "@civicsmith/kernel-store";
import { bindWorkPackage, createWork, registerRoute } from "@civicsmith/kernel-work";
import { CONTENT_PACKAGE, OBSERVATION, passageReader, startContent } from "@civicsmith/slice-content";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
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
import { RENDITIONS_PACKAGE, type RenditionsStart, startRenditions } from "../../contract.ts";

export { DAY, HOUR, MINUTE } from "@civicsmith/clock";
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
    RENDITIONS_PACKAGE.name,
    CONTENT_PACKAGE.name,
    ...ACQUISITION_FAMILY.map(({ name }) => name),
    ...CAPTURE_FAMILY.map(({ name }) => name),
    FILE_SAFETY_PACKAGE.name,
    ENTITIES_PACKAGE.name,
    TIES_PACKAGE.name,
    TIME_PACKAGE.name,
    LOOKS_PACKAGE.name,
  ],
};

const session = (name: string): ResolvedCaller => ({
  caller: actor(name),
  class: "interface",
  actsFor: actor(name),
  session: `s-${name}` as SessionId,
});

/** Two projects: ann works in both, bo in the first, cy in the second alone. */
export const TIPS = id("PROJ-aaaaaaaaaaaaaaaaaaaaaaaaaa");
export const DUES = id("PROJ-bbbbbbbbbbbbbbbbbbbbbbbbbb");
const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [TIPS, DUES], skeleton: [], administers: false },
  bo: { projects: [TIPS], skeleton: [], administers: false },
  cy: { projects: [DUES], skeleton: [], administers: false },
};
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
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};
export type CallerName = "ann" | "bo" | "cy" | "run" | "away" | "scheduler";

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
  /** Whether no text index is there, so that nothing is read. */
  readonly unread?: true;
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
    joined: (project, member) =>
      (SIGHTS[member]?.projects as readonly string[] | undefined)?.includes(project) ?? false,
    owners,
    everyProject: () => [TIPS, DUES] as unknown as readonly never[],
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown: () => true,
    redactor: null,
    largeArchives: null,
    forgetters: [
      FILE_SAFETY_PACKAGE.name,
      ...ACQUISITION_FAMILY_FORGETTERS,
      CONTENT_PACKAGE.name,
      RENDITIONS_PACKAGE.name,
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

  const { text, acquiring } = startAcquisitionFamily({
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
    clock,
    randomness,
  });
  value(registerTextReader(ties, textReader(text)));
  // `slice/find`'s index stands in here as one that keeps nothing, since nothing is read without one.
  const nothing = (): void => undefined;
  if (options.unread !== true) value(registerTextIndex(text, { take: nothing, drop: nothing, current: nothing }));

  const under = { reviewing, withholding, safety, text, position, jurisdiction, clock, randomness };
  const contentStart = {
    ...under,
    store: bound(CONTENT_PACKAGE),
    acquiring,
    provenance,
    ops: holdOf(CONTENT_PACKAGE),
    record: corpus(CONTENT_PACKAGE, [OBSERVATION]),
    contribute,
    activeMember: (member: string) => activeMember(member) && !here.left.has(member),
    owners: (project: Id<string>) =>
      owners(project) === null ? null : { owners: [actor("ann")], active: [actor("ann")] },
    ties,
    demandKnown: (kind: string) => kind === "retention",
  };
  const contents = value(startContent(contentStart));
  const start = {
    ...under,
    store: bound(RENDITIONS_PACKAGE),
    derived: value(openFiles(files.bucket, filesOf, "derived", RENDITIONS_PACKAGE.name)),
    contents,
    capturing,
    ops: holdOf(RENDITIONS_PACKAGE),
    scheduler: schedulerOf(RENDITIONS_PACKAGE),
  } satisfies RenditionsStart;
  const renditions = value(startRenditions(start));
  value(registerPassageReader(record, passageReader(contents)));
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

  /** An upload whose parts are all given, and which is not finished. */
  async function begun(who: CallerName, bytes: Uint8Array | string, given: Partial<FileStated> = {}): Promise<string> {
    const body = typeof bytes === "string" ? bytesOf(bytes) : bytes;
    const { upload } = await done(who, beginUpload, stated(body, given));
    for (let index = 0; index * UPLOAD_PART_BYTES < body.length; index += 1)
      await done(who, putUploadPart, {
        upload,
        index,
        bytes: body.slice(index * UPLOAD_PART_BYTES, (index + 1) * UPLOAD_PART_BYTES),
      });
    return upload;
  }
  /** Brings a file in as a member, unscanned yet, answering its document. */
  async function bring(
    who: CallerName,
    bytes: Uint8Array | string,
    given: Partial<FileStated> = {},
  ): Promise<Id<string>> {
    return (await done(who, finishUpload, { upload: await begun(who, bytes, given) })).document;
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
    aboveName: ABOVE.name,
    aboveStore,
    aboveRecord,
    clock,
    here,
    start,
    contents,
    renditions,
    provenance,
    ties,
    capturing,
    withholding,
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
    begun,
    /** A file brought in, scanned and read. */
    read: async (bytes: Uint8Array | string, given: Partial<FileStated> = {}, who: CallerName = "ann") => {
      const document = await bring(who, bytes, given);
      await settle();
      return document;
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
    /** Empties tables of renditions' whose rows never leave, as a copy put back has them. */
    forget: (...tables: readonly string[]): void => {
      for (const { name } of state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'").toArray())
        if (tables.some((table) => String(name).includes("slice_renditions") && String(name).endsWith(`_${table}`)))
          state.storage.sql.exec(`DELETE FROM "${name}"`);
    },
    /** Rewrites what each covered copy keeps of the words it covers. */
    recover: (as: (letters: string) => string): void => {
      const [table] = state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_renditions%covered'")
        .toArray();
      for (const { rowid, letters } of state.storage.sql.exec(`SELECT rowid, letters FROM "${table?.name}"`).toArray())
        state.storage.sql.exec(`UPDATE "${table?.name}" SET letters = ? WHERE rowid = ?`, as(String(letters)), rowid);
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

/** A bucket that can be made to refuse what is asked of it, or never to answer; that lets a case do something while a file
 *  is on its way; and that says what it holds of renditions' own. */
function watched(bucket: R2Bucket) {
  const names = new Set<string>();
  const files = {
    down: false,
    derived: () => [...names],
    /** What is done, once, before the next file is put or read. */
    meanwhile: null as (() => Promise<unknown>) | null,
    /** Has nothing answered from now on; what it returns ends once something was asked. */
    stick: (): Promise<void> =>
      new Promise((met) => {
        stuck = met;
      }),
    unstick: (): void => {
      stuck = null;
    },
  };
  let stuck: (() => void) | null = null;
  const seen = new Proxy(bucket, {
    get(target, name) {
      const usual = Reflect.get(target, name) as unknown;
      if (typeof usual !== "function") return usual;
      return async (key: string, ...more: readonly unknown[]) => {
        if (stuck !== null) {
          stuck();
          return new Promise(() => undefined);
        }
        const { meanwhile } = files;
        files.meanwhile = null;
        await meanwhile?.();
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

/** Every row of every table of content's and of renditions', as text, for what must be nowhere in it. */
export const everyRow = (w: World): string =>
  JSON.stringify(
    w.state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
      .toArray()
      .map(({ name }) => String(name))
      .filter((name) => name.includes("slice_content") || name.includes("slice_renditions"))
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
