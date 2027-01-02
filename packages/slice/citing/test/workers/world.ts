// The world of this package's tests: what it rests on, started by the starters of their families and by their starts, and
// itself over it.
import assert from "node:assert/strict";
import { keepTime, SECOND, START, timeless } from "@civicsmith/clock";
import { type FileScanner, type Verdict } from "@civicsmith/fleet-file-scanner";
import { type Combination, combine, get } from "@civicsmith/found-jurisdictions";
import type { Extent } from "@civicsmith/found-passages";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import { CAPTURE_PACKAGE, INFORMATION } from "@civicsmith/intake-capture";
import { FETCH_PACKAGE, registerMandateReader, registerUnattendedGate, startFetch } from "@civicsmith/intake-fetch";
import {
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  judgeBytes,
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
} from "@civicsmith/intake-gathering";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { heldDocuments, newerDocuments } from "@civicsmith/intake-review";
import { registerTextIndex, textReader } from "@civicsmith/intake-text";
import { bindSecretsPackage, CREDENTIALS_PACKAGE, keyStanding, startCredentials } from "@civicsmith/kernel-credentials";
import { bindDimensionPackage, createDimensions, dimensionsReader } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, type JsonValue, type Outcome, sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
import { bindItemPackage, createItemCatalog, itemReader, readItems } from "@civicsmith/kernel-notice";
import {
  admitCaller,
  bindOpsPackage,
  type CallContext,
  createOps,
  type Nature,
  type OffendingItems,
  type Op,
  provideOp,
  type ResolvedCaller,
  type RunId,
  type RunSubject,
  registerAssistantGate,
  registerClassResolver,
  registerPasswordCheck,
  registerSightProducer,
  registerSourceKey,
  type SessionId,
  type Sight,
  serve,
} from "@civicsmith/kernel-ops";
import {
  readPassage,
  registerNewerDocumentsReader,
  registerPassageReader,
  standsOutside,
} from "@civicsmith/kernel-passages";
import { PROVENANCE_PACKAGE, registerActReader, startProvenance } from "@civicsmith/kernel-provenance";
import {
  bindRecordPackage,
  createRecord,
  heldAndVisible,
  RECORD_PACKAGE,
  recordRebuild,
  registerEveryProjectReader,
  registerProjectReader,
  registerTeamReader,
  registerUseReader,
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
  type OwnerRebuild,
  openFiles,
  openStore,
  type PackageDeclaration,
  parseActor,
  parsePackageName,
  parseStoreName,
  read as readRows,
  registerHoldCheck,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import {
  bindWorkPackage,
  createWork,
  leftWordsTakers,
  registerRoute,
  registerRunReads,
  type WorkRequest,
  wordsForgetters,
} from "@civicsmith/kernel-work";
import { BIAS_BUNDLE, BIAS_PACKAGE, biasRebuild, POLICY_STATEMENTS_WORK, startBias } from "@civicsmith/slice-bias";
import { CONTENT_PACKAGE, contentRebuild, OBSERVATION, passageReader, startContent } from "@civicsmith/slice-content";
import { INQUIRY_ITEMS, INQUIRY_PACKAGE, inquiryRebuild, startInquiry } from "@civicsmith/slice-inquiry";
import { LOOKS_PACKAGE, looksRebuild, startLooks } from "@civicsmith/slice-looks";
import { drawCaseId, PUBLICATION_PACKAGE } from "@civicsmith/slice-publication";
import {
  type HeldAct,
  type HeldNext,
  heldQuestion,
  INQUIRY_TYPES,
  QUESTION_KEEPING_PACKAGE,
  questionKeepingRebuild,
  startQuestionKeeping,
  writeHeld,
} from "@civicsmith/slice-question-keeping";
import {
  QUESTION_READING_PACKAGE,
  questionReadingRebuild,
  startQuestionReading,
} from "@civicsmith/slice-question-reading";
import { CALENDAR_PACKAGE, calendarRebuild, startCalendar } from "@civicsmith/substrate-calendar";
import { CONTRACT_BUNDLE, CONTRACTS_PACKAGE, startContracts } from "@civicsmith/substrate-contracts";
import { createEntity, ENTITIES_PACKAGE, registerPassageJudge, startEntities } from "@civicsmith/substrate-entities";
import {
  MONEY_PACKAGE,
  MONEY_WORK_KINDS,
  registerLineReader,
  registerHypothesisTest as registerMoneyHypothesisTest,
  startMoney,
} from "@civicsmith/substrate-money";
import { type KindRegistration, type LayerRegistration, openNorms, registerLayer } from "@civicsmith/substrate-norms";
import {
  OBLIGATIONS_PACKAGE,
  OBLIGATIONS_WORK_KINDS,
  registerHypothesisTest as registerObligationsHypothesisTest,
  startObligations,
} from "@civicsmith/substrate-obligations";
import {
  lineReader,
  ORGANISATIONS_PACKAGE,
  ORGANISATIONS_WORK_KINDS,
  registerHypothesisTest as registerOrganisationsHypothesisTest,
  startOrganisations,
} from "@civicsmith/substrate-organisations";
import { POLICIES_PACKAGE, startPolicies } from "@civicsmith/substrate-policies";
import { linksTo, registerTextReader, startTies, THEME_PLACEMENT_WORK, TIES_PACKAGE } from "@civicsmith/substrate-ties";
import {
  registerHypothesisTest as registerTimeHypothesisTest,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
  timeRebuild,
} from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import { type CasesEnv } from "@civicsmith/workers-test/cases";
import {
  ACQUISITION_FAMILY_FORGETTERS,
  acquisitionFamilyRebuilds,
  startAcquisitionFamily,
} from "@civicsmith/world-acquisition";
import { startAnalysisFamily } from "@civicsmith/world-analysis";
import { captureFamilyRebuilds, startCaptureFamily } from "@civicsmith/world-capture";
import { startNormsFamily } from "@civicsmith/world-norms";
import { publishedFamilyRebuilds, startPublishedFamily } from "@civicsmith/world-published";
import { newKey, paperOf, publishCase, soundCase } from "@civicsmith/world-published/publishers";
import { startSourcesFamily } from "@civicsmith/world-sources";
import {
  bindQuestionOpener,
  CITING_ITEMS,
  CITING_PACKAGE,
  citingRebuild,
  type FindAgainst,
  startCiting,
  VERSION_WORK,
} from "../../contract.ts";

const actor = (name: string) => value(parseActor(name));
const at = (ms: number) => new Date(ms).toISOString() as Instant;

/** What an outcome holds; a refusal fails the test and shows itself whole. */
export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused with ${JSON.stringify(outcome)}`);
  return outcome.value;
}

/** Two projects: ann and bo work in the first, which anybody may find; the second is ann's own, and hidden. Cy works in
 *  neither. */
export const TIPS = "PROJ-2026-aaaaaaaaaaaaaaaa" as Id<string>;
export const MINE = "PROJ-2026-cccccccccccccccc" as Id<string>;
const PROJECTS: readonly Id<string>[] = [TIPS, MINE];
const OWNERS: Readonly<Record<string, readonly string[]>> = { [TIPS]: ["bo"], [MINE]: ["ann"] };
const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: PROJECTS, skeleton: [], administers: true },
  bo: { projects: [TIPS], skeleton: [], administers: false },
  cy: { projects: [], skeleton: [], administers: false },
};
const session = (name: string): ResolvedCaller => ({
  caller: actor(name),
  class: "interface",
  actsFor: actor(name),
  session: `s-${name}` as SessionId,
});
const assistant = (context: RunSubject): ResolvedCaller => ({
  caller: actor("ai-1"),
  class: "assistant",
  actsFor: actor("ann"),
  session: null,
  run: { id: "RUN-1" as RunId, context },
});
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: session("ann"),
  bo: session("bo"),
  cy: session("cy"),
  /** Ann by something other than a session she signed in to. */
  unsigned: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null },
  "ai in mine": assistant({ kind: "project", item: MINE }),
  "ai in tips": assistant({ kind: "project", item: TIPS }),
  ai: assistant({ kind: "record" }),
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};
/** Who calls; the last three are the assistant acting for ann: in a run over her own project, in one over the other, and
 *  in one over the record alone. */
export type Who = "ann" | "bo" | "cy" | "unsigned" | "ai in mine" | "ai in tips" | "ai";

/** Every member's, which each call gives. */
const PASSWORD = "the password of all of them";

const kind = (k: KindRegistration["kind"], over: Partial<KindRegistration> = {}): KindRegistration => ({
  kind: k,
  imposes: false,
  restrictable: false,
  textKeptInTeam: null,
  ...over,
});

const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
const LAW: LayerRegistration = {
  layer: pkg("substrate-law"),
  kinds: [kind("statute", { imposes: true }), kind("ordinance", { imposes: true }), kind("court")],
  roles: [],
  own: [],
  detail: {},
};
const JUDGMENTS: LayerRegistration = {
  layer: pkg("substrate-judgments"),
  kinds: [kind("agency")],
  roles: [],
  own: [],
  detail: {},
};

const viewOf = () => {
  const profile = get("test-port-ellery" as never);
  const made: Combination = combine(profile === null ? [] : [profile]);
  if (!made.ok) throw new Error("the test profile does not combine");
  return { view: made.view, conflicts: made.conflicts };
};

/** The package above, through whose record a test's world reads. */
const ABOVE: PackageDeclaration<"meaning"> = {
  name: pkg("slice-above"),
  scope: "meaning",
  tables: [],
  idKinds: [],
  dependsOn: [],
};

/** Starts everything this package rests on, and it: no starter can, since those that start a question's family rest on
 *  it. Answers its handles, what a test says is true here, and what it does. */
export async function world(state: DurableObjectState, env: CasesEnv) {
  const clock = keepTime(START);
  const jurisdictionNow = viewOf();
  const { view } = jurisdictionNow;
  const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  const bound = <P extends PackageDeclaration>(declaration: P) => value(bindPackage(store, declaration));
  const aboveStore = bound(ABOVE);
  const ops = createOps<string, string>(clock);
  const holdOf = (declaration: PackageDeclaration) => value(bindOpsPackage(ops, declaration));
  /** What is true now, which a case may change. */
  const here = {
    /** Members who may not contribute. */
    idle: new Set<string>(),
    left: new Set<string>(),
    /** Who owns every project they see, beside those who own one. */
    owning: new Set<string>(),
    /** Whether a litigation hold stands: over everything, or over the one thing whose id is given. */
    hold: false as boolean | null | string,
    /** Whether the team's scanner answers. */
    scans: true,
    /** Who may not see all that the assistant's runs had read. */
    blind: new Set<string>(),
  };
  value(
    registerHoldCheck(store, async (over) =>
      typeof here.hold !== "string" ? here.hold : over.form === "whole" || over.bundle === here.hold,
    ),
  );
  const credentials = value(
    startCredentials(
      bound(CREDENTIALS_PACKAGE),
      // Over ops of its own: here a member is one by name, and what signs for one is the key a case made.
      value(bindOpsPackage(createOps<string, string>(clock), CREDENTIALS_PACKAGE)),
      clock,
      randomness,
      undefined,
      "a seal key of these cases only, long enough",
    ),
  );
  value(
    registerClassResolver(ops, async (presented): Promise<Outcome<ResolvedCaller, string>> => {
      const found = typeof presented === "string" ? CALLERS[presented] : undefined;
      return found === undefined ? { ok: false, code: "credential_unknown" } : { ok: true, value: found };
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
  const key = await newKey();
  value(
    provideOp(
      holdOf(CREDENTIALS_PACKAGE),
      keyStanding,
      async (_ctx, asked) => {
        const accepted = asked.member === "bo" && (asked.key as string) === key.key;
        return { ok: true, value: { accepted, why: accepted ? null : ("key_absent" as const) } };
      },
      null,
      null,
    ),
  );
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(
    registerPasswordCheck(ops, async (_ctx, password) =>
      password === PASSWORD ? { ok: true, value: true } : { ok: false, code: "password_wrong" },
    ),
  );

  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  const owners = (project: Id<string>) => {
    const named = OWNERS[project]?.map(actor);
    return named === undefined ? null : { owners: named, active: named };
  };
  value(registerProjectReader(record, owners));
  value(registerEveryProjectReader(record, () => PROJECTS as unknown as readonly never[]));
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
      joined: (ctx, project) => ctx.sight.projects === "all" || ctx.sight.projects.includes(project),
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
  /** What each starter of a family binds for a package of it. */
  const holds = (of: PackageDeclaration) => ({ store: bound(of), ops: holdOf(of), scheduler: schedulerOf(of) });
  const contribute = (ctx: CallContext) =>
    ctx.class === "interface" && ctx.session !== null && !here.idle.has(ctx.caller);
  const sight = (ctx: CallContext, project: Id<string>) =>
    ctx.sight.projects === "all" || ctx.sight.projects.includes(project);
  const position = (ctx: CallContext, project: Id<string>) =>
    ctx.sight.projects === "all" || !ctx.sight.projects.includes(project)
      ? null
      : OWNERS[project]?.includes(ctx.caller) || here.owning.has(ctx.caller)
        ? ("owner" as const)
        : ("joined" as const);
  const activeMember = (member: string) => CALLERS[member]?.class === "interface" && !here.left.has(member);

  const joined = (project: Id<string>, member: string) =>
    !here.left.has(member) && ((SIGHTS[member]?.projects ?? []) as readonly string[]).includes(project);
  // The registries the documents' package leans on: entities, ties and time, over the dimensions they declare.
  const aboveRecord = value(bindRecordPackage(record, scopes.meaning, ABOVE, []));
  const jurisdiction = () => jurisdictionNow;
  /** What exploring found, as the package above would tell it. */
  const found: FindAgainst[] = [];
  /** What an AI had read as it proposed a version, by the proposal's id, beside what its legs name. */
  const hadRead = new Map<string, readonly string[]>();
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
          !here.blind.has(caller),
    }),
  );
  const requests: WorkRequest[] = [];
  value(
    registerRoute(work, {
      route: "member",
      registered: () => undefined,
      take: async (_ctx, request) => {
        requests.push(request);
        return { ok: true, value: true };
      },
    }),
  );
  const meaning = (declaration: PackageDeclaration<"meaning">, types: Parameters<typeof bindRecordPackage>[3] = []) =>
    value(bindRecordPackage(record, scopes.meaning, declaration, types));
  const workOf = (declaration: PackageDeclaration, kinds: readonly unknown[]) =>
    value(bindWorkPackage(work, declaration.name, kinds as never));
  const ties = value(
    startTies({
      store: bound(TIES_PACKAGE),
      ops: holdOf(TIES_PACKAGE),
      dimension: dimensionOf(TIES_PACKAGE),
      record: meaning(TIES_PACKAGE),
      scheduler: schedulerOf(TIES_PACKAGE),
      work: workOf(TIES_PACKAGE, [THEME_PLACEMENT_WORK]),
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
      work: workOf(TIME_PACKAGE, [TIME_WORK_KIND]),
      entities,
      jurisdiction: jurisdiction as never,
      clock,
    }),
  );
  const calendar = value(
    startCalendar({
      store: bound(CALENDAR_PACKAGE),
      ops: holdOf(CALENDAR_PACKAGE),
      dimension: dimensionOf(CALENDAR_PACKAGE),
      record: meaning(CALENDAR_PACKAGE),
      scheduler: schedulerOf(CALENDAR_PACKAGE),
      entities,
      time,
      traverse,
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
  const bucket = timeless(env.FILES);
  const filesOf = value(parseStoreName(`team-${state.id.toString().toLowerCase()}`));
  // The cases limit a document by the record alone, through capture's own holds.
  const [captureStore, captureRecord] = [bound(CAPTURE_PACKAGE), corpus(CAPTURE_PACKAGE, [INFORMATION])];
  const captureFamily = startCaptureFamily({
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
    joined,
    owners,
    everyProject: () => PROJECTS as unknown as readonly never[],
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown: () => true,
    redactor: null,
    largeArchives: null,
    forgetters: [FILE_SAFETY_PACKAGE.name, ...ACQUISITION_FAMILY_FORGETTERS, CONTENT_PACKAGE.name],
    resting: [PUBLICATION_PACKAGE.name],
    clock,
    randomness,
  });
  const { keeping, capturing, gathering, reviewing, withholding, rawFiles, waitingFiles } = captureFamily;
  value(registerNewerDocumentsReader(record, newerDocuments(reviewing)));

  /** What the scanner says of each file by its digest; of every other that it is clean. */
  const verdicts = new Map<string, readonly string[]>();
  const scanner = {
    scan: async (targets: readonly { readonly digest: string }[]) => ({
      ok: here.scans,
      ...(here.scans ? {} : { code: "worker-unreachable", status: null }),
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

  /** What of a document is kept inside the team, as a case has it. */
  const keptIn = new Map<string, (place: Extent) => boolean>();
  const acquisitionFamily = startAcquisitionFamily({
    holds: (of) => ({ store: bound(of), ops: holdOf(of), scheduler: schedulerOf(of) }),
    recordOf: corpus,
    workOf,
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
    kept: () => (document) => keptIn.get(document) ?? null,
    clock,
    randomness,
  });
  const { text, interpreting, acquiring } = acquisitionFamily;
  value(registerTextReader(ties, textReader(text)));
  // `slice/find`'s index stands in here as one that keeps nothing, since nothing is read without one.
  const nothing = (): void => undefined;
  value(registerTextIndex(text, { take: nothing, drop: nothing, current: nothing }));

  const contents = value(
    startContent({
      store: bound(CONTENT_PACKAGE),
      reviewing,
      withholding,
      safety,
      text,
      acquiring,
      provenance,
      ops: holdOf(CONTENT_PACKAGE),
      work: workOf(CONTENT_PACKAGE, []),
      record: corpus(CONTENT_PACKAGE, [OBSERVATION]),
      contribute,
      position,
      activeMember,
      owners,
      ties,
      jurisdiction,
      demandKnown: (kind) => kind === "retention",
      clock,
      randomness,
    }),
  );
  value(registerPassageReader(record, passageReader(contents)));
  const { sources } = startSourcesFamily({
    holds,
    recordOf: corpus,
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds])),
    capture: { capturing, gathering, withholding, waitingFiles },
    forgetWaiting: () => undefined,
    provenance,
    secretKey: "a key for knockers' secrets, of these cases alone",
    contribute,
    activeMember,
    owners,
    demandKnown: () => true,
    clock,
    randomness,
  });
  const never = () => false;
  value(registerTimeHypothesisTest(time, never));
  const money = value(
    startMoney({
      store: bound(MONEY_PACKAGE),
      ops: holdOf(MONEY_PACKAGE),
      dimension: dimensionOf(MONEY_PACKAGE),
      record: meaning(MONEY_PACKAGE),
      work: workOf(MONEY_PACKAGE, MONEY_WORK_KINDS),
      entities,
      time,
      traverse,
      jurisdiction,
      fiscalYear: () => null,
      position,
      fence: (ctx, project) => fence(ctx, project),
      clock,
    }),
  );
  value(registerMoneyHypothesisTest(money, never));
  const contracts = value(
    startContracts(
      bound(CONTRACTS_PACKAGE),
      holdOf(CONTRACTS_PACKAGE),
      meaning(CONTRACTS_PACKAGE, [CONTRACT_BUNDLE]),
      dimensionOf(CONTRACTS_PACKAGE),
      entities,
      jurisdiction,
      clock,
    ),
  );
  const organisations = value(
    startOrganisations({
      store: bound(ORGANISATIONS_PACKAGE),
      ops: holdOf(ORGANISATIONS_PACKAGE),
      dimension: dimensionOf(ORGANISATIONS_PACKAGE),
      record: meaning(ORGANISATIONS_PACKAGE),
      scheduler: schedulerOf(ORGANISATIONS_PACKAGE),
      work: workOf(ORGANISATIONS_PACKAGE, ORGANISATIONS_WORK_KINDS),
      entities,
      time,
      money,
      jurisdiction,
      cover: () => null,
      randomness,
      clock,
    }),
  );
  value(registerLineReader(money, lineReader(organisations)));
  value(registerOrganisationsHypothesisTest(organisations, never));
  const { norms, bindings } = startNormsFamily({
    storeOf: bound,
    opsOf: holdOf,
    recordOf: meaning,
    dimensionOf,
    workOf,
    provenance,
    entities,
    time,
    jurisdiction,
    clock,
  });
  const laws = value(registerLayer(norms, LAW));
  value(registerLayer(norms, JUDGMENTS));
  const policies = value(startPolicies(holdOf(POLICIES_PACKAGE), norms, jurisdiction, entities, sight));
  value(openNorms(norms));
  const obligations = value(
    startObligations({
      store: bound(OBLIGATIONS_PACKAGE),
      ops: holdOf(OBLIGATIONS_PACKAGE),
      dimension: dimensionOf(OBLIGATIONS_PACKAGE),
      record: meaning(OBLIGATIONS_PACKAGE),
      scheduler: schedulerOf(OBLIGATIONS_PACKAGE),
      work: workOf(OBLIGATIONS_PACKAGE, OBLIGATIONS_WORK_KINDS),
      entities,
      time,
      calendar,
      money,
      organisations,
      norms,
      bindings,
      contracts,
      jurisdiction,
      position,
      clock,
    }),
  );
  value(registerObligationsHypothesisTest(obligations, never));
  const fence = (ctx: CallContext, project: Id<string>) =>
    sight(ctx, project) || (PROJECTS.includes(project) && project !== MINE) ? ("open" as const) : ("fenced" as const);
  const hidden = (project: Id<string>) => {
    if (!PROJECTS.includes(project)) return null;
    return { hidden: project === MINE, lastHidden: (project === MINE ? at(START) : null) as Instant | null };
  };
  const { analysis } = startAnalysisFamily({
    holds,
    recordOf: meaning,
    dimensionOf,
    workOf,
    entities,
    time,
    money,
    organisations,
    obligations,
    norms,
    bindings,
    policies,
    jurisdiction,
    contribute,
    position,
    fence,
    captures: async () => ({ ok: false, code: "capture_unknown" }),
    sheets: null,
    clock,
  });
  const biasStore = bound(BIAS_PACKAGE);
  const bias = value(
    startBias({
      store: biasStore,
      ops: holdOf(BIAS_PACKAGE),
      record: meaning(BIAS_PACKAGE, [BIAS_BUNDLE]),
      scheduler: schedulerOf(BIAS_PACKAGE),
      work: workOf(BIAS_PACKAGE, [POLICY_STATEMENTS_WORK]),
      entities,
      projects: owners,
      position: (ctx, project) => (sight(ctx, project) ? "owner" : null),
      active: activeMember,
      contribute,
      jurisdiction,
      clock,
      randomness,
    }),
  );
  const whole: { ctx: CallContext | null } = { ctx: null };
  const published = startPublishedFamily({
    holds,
    recordOf: (of, types) => value(bindRecordPackage(record, scopes.published, of, types)),
    files: value(openFiles(bucket, filesOf, "published")),
    clock,
    team: () => "oakland-team" as TeamSlug,
    displayName: () => "Oakland Team",
    projects: owners,
    captures: (documents) => {
      if (whole.ctx === null) throw new Error("the whole object is not started yet");
      const held = heldDocuments(reviewing, whole.ctx, documents);
      return documents.map((one, i) => held[i]?.capture ?? null);
    },
    containers: (files) => files.map(() => []),
  });
  const { publication } = published;
  const wholeNow = (): CallContext => whole.ctx ?? assert.fail("the whole object is not started yet");
  const everyProject = () => PROJECTS as unknown as readonly never[];
  const { held, writing } = value(
    startQuestionKeeping({
      store: bound(QUESTION_KEEPING_PACKAGE),
      record: meaning(QUESTION_KEEPING_PACKAGE, INQUIRY_TYPES),
      scheduler: schedulerOf(QUESTION_KEEPING_PACKAGE),
      work: workOf(QUESTION_KEEPING_PACKAGE, []),
      dimensions: dimensionsReader(dimensions),
      entities,
      publication,
      stands: standsOutside(aboveRecord, {}),
      everyProject: everyProject as never,
      fence,
      hidden,
      owners,
      activeMember,
      ownMatter: (project) => project === MINE,
      clock,
      randomness,
      whole: wholeNow,
    }),
  );
  const inquiries = value(
    startInquiry({
      ...holds(INQUIRY_PACKAGE),
      held,
      writing,
      items: value(bindItemPackage(catalog, INQUIRY_PACKAGE.name, [...INQUIRY_ITEMS])),
      norms,
      named: async () => null,
      contribute,
      position,
      fence,
      hidden,
      activeMember,
      jurisdiction,
      clock,
      randomness,
      whole: wholeNow,
    }),
  );
  const reading = value(
    startQuestionReading({
      ...holds(QUESTION_READING_PACKAGE),
      record: meaning(QUESTION_READING_PACKAGE),
      dimension: dimensionOf(QUESTION_READING_PACKAGE),
      dimensions: dimensionsReader(dimensions),
      held,
      inquiries,
      provenance,
      contents,
      text,
      capturing,
      reviewing,
      sources,
      publication,
      entities,
      organisations,
      norms,
      obligations,
      money,
      time,
      analysis,
      fence,
      position,
      contribute,
      jurisdiction,
      clock,
      randomness,
      whole: wholeNow,
    }),
  );
  const own = holds(CITING_PACKAGE);
  const citing = value(
    startCiting({
      ...own,
      work: workOf(CITING_PACKAGE, [VERSION_WORK]),
      items: value(bindItemPackage(catalog, CITING_PACKAGE.name, [...CITING_ITEMS])),
      held,
      writing,
      inquiries,
      reading,
      contents,
      capturing,
      reviewing,
      text,
      interpreting,
      entities,
      bias,
      contribute,
      position,
      fence,
      hidden,
      activeMember,
      demandKinds: () => ["records_act_order"],
      jurisdiction,
      clock,
      randomness,
      whole: wholeNow,
      finds: (ctx, questions) => found.filter((one) => questions.includes(one.question) && sees(ctx, one.found)),
      proposalsRead: (ctx, proposals) =>
        proposals.map((one) => {
          const read = (hadRead.get(one) ?? []) as readonly Id<string>[];
          return read.every((document) => sees(ctx, document)) ? { read, cut: false } : null;
        }),
    }),
  );

  whole.ctx = value(await admitCaller(ops, "scheduler"));
  await startScheduler(scheduler);

  // ---- what a test does ----

  const as = async (who: Who): Promise<CallContext> => value(await admitCaller(ops, who));
  /** Lets the object commit what it has written, as requests in production are apart. */
  const turn = (): Promise<void> => new Promise((resolve) => void setTimeout(resolve, 0));
  /** Calls an op at the door, a second after whatever was called before unless said otherwise, and answers what it wrote. */
  async function ask<A, T extends JsonValue, K extends string>(
    who: Who,
    op: Op<A, T, K, Nature>,
    args: A,
    after = SECOND,
  ): Promise<
    { readonly ok: true; readonly value: T } | ({ readonly ok: false; readonly code: string } & OffendingItems)
  > {
    await turn();
    clock.advance(after);
    const asked = {
      op: op.description.name,
      args,
      credential: who,
      dryRun: undefined,
      target: undefined,
      password: PASSWORD,
    };
    const answer = await serve(ops, asked);
    if (!answer.ok) return answer;
    const given = answer.value as { readonly written?: T };
    return { ok: true, value: (op.description.nature === "authored" ? given.written : answer.value) as T };
  }
  async function done<A, T extends JsonValue, K extends string>(who: Who, op: Op<A, T, K, Nature>, args: A) {
    return value(await ask(who, op, args));
  }
  /** The code an op refuses with, and what it tells, by name; or "accepted". */
  async function refused<A, T extends JsonValue, K extends string>(
    who: Who,
    op: Op<A, T, K, Nature>,
    args: A,
    after = SECOND,
  ) {
    const answer = await ask(who, op, args, after);
    if (answer.ok) return "accepted";
    const told = (answer.facts ?? []).map(({ name, value, code }) => `${name} ${code ?? value}`);
    return [answer.code, ...told].join(", ");
  }
  /** Runs what is due, firing after firing, until nothing is or the clock would have to move. */
  async function settle(): Promise<void> {
    for (let i = 0; i < 80 && (i === 0 || (alarm !== null && alarm <= clock.now())); i += 1) {
      await turn();
      const report = await fire(scheduler);
      assert.deepEqual(report.threw, [], "a consumer threw");
    }
  }
  /** A text a member brought in, scanned and read, its paragraphs a blank line apart. */
  async function document(words: string, given: Partial<FileStated> = {}): Promise<Id<string>> {
    const bytes = new TextEncoder().encode(words);
    const stated: FileStated = {
      sha256: sha256(bytes),
      bytes: bytes.length,
      name: "letter.txt",
      mediaType: null,
      arrival: { came: "given", from: "a clerk at the counter", where: null },
      evidence: "document",
      letter: "B",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
      limitedTo: null,
      ...given,
    };
    const { upload } = await done("ann", beginUpload, stated);
    await done("ann", putUploadPart, { upload, index: 0, bytes });
    const { document: made } = await done("ann", finishUpload, { upload });
    await settle();
    return made;
  }
  /** A text a member captured from an address of its publisher, as it is served now. */
  async function captured(address: string, words: string): Promise<Id<string>> {
    pages.set(address, { type: "text/plain", body: new TextEncoder().encode(words) });
    const outcome = await done("ann", captureAddress, {
      address,
      page: "as_served",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
      archiveSave: "declined",
      signIn: null,
    });
    await settle();
    return "document" in outcome ? outcome.document : assert.fail(JSON.stringify(outcome));
  }
  const entity = async (kind: string, label: string): Promise<string> =>
    (await done("ann", createEntity, { kind, label, aliases: [] })).entity;
  /** The question as it is held, as a member may see it. */
  const read = async (question: string, who: Who = "ann") => value(heldQuestion(held, await as(who), question));
  /** Writes a question as an act that isn't written yet would, by the package beneath. */
  const write = async (
    question: string,
    next: HeldNext,
    did: HeldAct["did"],
    said: HeldAct["said"] = {},
    who: Who = "ann",
  ) => {
    await turn();
    clock.advance(SECOND);
    const ctx = await as(who);
    const by = { producedBy: { component: CITING_PACKAGE.name, version: "1.0.0" }, actor: ctx.caller };
    return value(
      transact(own.store, by, (tx) =>
        writeHeld(writing, tx, ctx, value(heldQuestion(held, ctx, question)), next, { did, said, acknowledged: [] }),
      ),
    );
  };
  /** The items of this package's kind that a member is told, as they are said, with whom each is told to and the acts
   *  it leads to. */
  const items = async (who: Who) => {
    const reading = value(await readItems(itemReader(catalog), await as(who), 50, new Promise(() => undefined)));
    const own = reading.producers.find(({ producer }) => (producer.name as string) === "cited_passages");
    if (own?.answered !== true) assert.fail(JSON.stringify(own));
    return own.items.map((one) => ({
      ...one,
      says: [one.summary.code, one.detail.code],
      to:
        one.addressed === "all_who_see" ? "all" : (one.addressed as readonly { readonly member?: string }[])[0]?.member,
      doors: Array.isArray(one.door) ? one.door.map(({ op }) => op.name as string) : [],
    }));
  };
  const opener = value(bindQuestionOpener(citing, ABOVE.name));
  /** Runs work in a transaction of the package above, as that one's own act. */
  const above = <R extends Outcome<unknown, string>>(ctx: CallContext, act: (tx: Transaction) => R): R =>
    transact(
      aboveStore,
      { producedBy: { component: ABOVE.name, version: "1.0.0" }, actor: ctx.caller },
      act as never,
    ) as unknown as R;
  /** Lets time pass, and runs what is due. */
  const pass = async (ms: number) => {
    clock.advance(ms);
    await settle();
  };
  /** Has a captured file hold other bytes than those captured, as where a store fails, which a worker then notices. */
  const alter = async (document: Id<string>) => {
    const [held] = heldDocuments(reviewing, wholeNow(), [document]);
    const key = fileKey(filesOf, "captured", held?.capture ?? assert.fail("no capture"));
    await bucket.put(key, "x".repeat(held?.bytes ?? 0));
    assert.equal(value(await judgeBytes(safety, wholeNow(), document, null, at(clock.now()))), "altered");
  };
  /** The rows of one of this package's tables. */
  const rows = (table: TableDeclaration) => value(readRows(own.store, sql`SELECT * FROM ${table}`));
  /** Publishes the first edition of a new case, signed by bo, whose one finding is a question resting on a document. */
  const publish = async (question: string, document: Id<string>): Promise<Id<"CASE">> => {
    await turn();
    clock.advance(SECOND);
    const all = { ...published, clock, team: "oakland-team" as TeamSlug };
    const about = { project: TIPS, question: question as Id<string>, papers: [paperOf(document)] } as const;
    const made = soundCase(all, value(drawCaseId(publication)), about);
    await publishCase(all, { ctx: await as("bo"), member: actor("bo"), key }, made);
    return made.case;
  };
  /** What the packages here do over their tables once a team's copy is put back, each after those it is made from. */
  const rebuilds = (): readonly OwnerRebuild[] => [
    recordRebuild(scopes, everyProject, randomness),
    timeRebuild(time),
    calendarRebuild(calendar),
    looksRebuild(looks),
    ...captureFamilyRebuilds(captureFamily),
    ...acquisitionFamilyRebuilds(acquisitionFamily),
    contentRebuild(contents),
    biasRebuild(bias),
    ...publishedFamilyRebuilds(published),
    questionKeepingRebuild(held),
    inquiryRebuild(inquiries),
    questionReadingRebuild(reading),
    citingRebuild(citing),
  ];
  /** What only a statement can bring about here, such as a pairing whose finder isn't started. */
  const put = (statement: Statement) =>
    value(
      transact(
        own.store,
        { producedBy: { component: CITING_PACKAGE.name, version: "1.0.0" }, actor: actor("ann") },
        (tx) => run(tx, statement),
      ),
    );

  return {
    here,
    /** When the alarm is set for, in milliseconds, or `null`. */
    alarm: () => alarm,
    requests,
    /** What a package gave to remove an AI's words, once something the run had read is expunged. */
    forgetterOf: (of: PackageDeclaration) =>
      wordsForgetters(work).find(({ owner }) => owner === of.name)?.forget ??
      assert.fail("nothing was given that removes them"),
    /** What this package gave to take what a hold kept of them. */
    takeLeft:
      leftWordsTakers(work).find(({ owner }) => owner === CITING_PACKAGE.name)?.take ??
      assert.fail("nothing was given that takes what is left"),
    own: { name: CITING_PACKAGE.name, store: own.store },
    store,
    publish,
    rebuilds,
    clock,
    held,
    reading,
    citing,
    found,
    hadRead,
    contents,
    bias,
    as,
    ask,
    done,
    refused,
    settle,
    keptIn,
    document,
    captured,
    entity,
    read,
    write,
    rows,
    put,
    items,
    opener,
    above,
    pass,
    alter,
    writing,
  };
}
