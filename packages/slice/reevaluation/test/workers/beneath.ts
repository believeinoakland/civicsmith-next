// Everything beneath `slice/docket`, `slice/import` and `slice/steps`, started as the composition root starts it, by the
// starters of the families where there is one. `world.ts` starts those three over it, and then this package.
// `startBeneathDocket` of `tools/world-docket` starts the same and keeps to itself the handles by which this package reads
// questions, norms, obligations and calculations; whatever else it offers is used from there.
import assert from "node:assert/strict";
import { keepTime, START, timeless } from "@civicsmith/clock";
import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { type Combination, combine, get } from "@civicsmith/found-jurisdictions";
import { ATTESTATIONS_PACKAGE, type Attesting, startAttestations } from "@civicsmith/intake-attestations";
import { CAPTURE_PACKAGE, type Capturing, INFORMATION } from "@civicsmith/intake-capture";
import { FETCH_PACKAGE, registerMandateReader, startFetch } from "@civicsmith/intake-fetch";
import {
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  type FileSafety,
  startFileSafety,
  TOOL_KEY,
  useReader,
} from "@civicsmith/intake-file-safety";
import type { Inbox } from "@civicsmith/intake-inbox";
import { registerPurposeWords } from "@civicsmith/intake-interpretation";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { heldDocuments, newerDocuments, type Reviewing } from "@civicsmith/intake-review";
import type { Sources } from "@civicsmith/intake-sources";
import { registerTextIndex, textReader } from "@civicsmith/intake-text";
import { registerRestingReader, type WithholdingActs } from "@civicsmith/intake-withholding";
import type { ContributeReader, CounselMatterReader, HiddenReader, ProjectReader } from "@civicsmith/kernel-authority";
import {
  bindSecretsPackage,
  CREDENTIALS_PACKAGE,
  keyStanding,
  registerQuestionCheck,
  startCredentials,
} from "@civicsmith/kernel-credentials";
import { bindDimensionPackage, createDimensions, dimensionsReader } from "@civicsmith/kernel-dimension";
import type { Id, Instant, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import { MEMBERS_PACKAGE, ownFacts } from "@civicsmith/kernel-members";
import { bindItemPackage, createItemCatalog, type ItemKind } from "@civicsmith/kernel-notice";
import {
  admitCaller,
  bindOpsPackage,
  type CallContext,
  createOps,
  provideOp,
  type ResolvedCaller,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
  type Sight,
} from "@civicsmith/kernel-ops";
import { readPassage, registerNewerDocumentsReader, registerPassageReader } from "@civicsmith/kernel-passages";
import { PROVENANCE_PACKAGE, registerActReader, startProvenance } from "@civicsmith/kernel-provenance";
import {
  bindRecordPackage,
  createRecord,
  heldAndVisible,
  RECORD_PACKAGE,
  registerProjectReader,
  registerTeamReader,
  registerUseReader,
  type TeamReader,
} from "@civicsmith/kernel-record";
import {
  bindSchedulerPackage,
  createScheduler,
  SCHEDULER_PACKAGE,
  start as startScheduler,
} from "@civicsmith/kernel-scheduler";
import {
  bindEveryScope,
  bindPackage,
  type Clock,
  fileKey,
  openFiles,
  openStore,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
  parseStoreName,
  type Randomness,
  registerHoldCheck,
} from "@civicsmith/kernel-store";
import { bindWorkPackage, createWork, registerRoute, type WorkRequest } from "@civicsmith/kernel-work";
import { BIAS_BUNDLE, BIAS_PACKAGE, POLICY_STATEMENTS_WORK, startBias } from "@civicsmith/slice-bias";
import {
  CONTENT_PACKAGE,
  type Contents,
  OBSERVATION,
  passageReader,
  registerCited,
  startContent,
} from "@civicsmith/slice-content";
import type { Contradictions } from "@civicsmith/slice-contradiction";
import { type Inquiries, receiveDrawings } from "@civicsmith/slice-inquiry";
import { LOOKS_PACKAGE, registerAuthority, startLooks } from "@civicsmith/slice-looks";
import type { EntryDay, PublicDocket } from "@civicsmith/slice-public-docket";
import { casesResting, PUBLICATION_PACKAGE, type Publication } from "@civicsmith/slice-publication";
import { RENDITIONS_PACKAGE, type Renditions, startRenditions } from "@civicsmith/slice-renditions";
import type { StandingActs } from "@civicsmith/slice-standing-acts";
import { CALENDAR_PACKAGE, startCalendar } from "@civicsmith/substrate-calendar";
import { CONTRACT_BUNDLE, CONTRACTS_PACKAGE, startContracts } from "@civicsmith/substrate-contracts";
import { ENTITIES_PACKAGE, registerPassageJudge, startEntities } from "@civicsmith/substrate-entities";
import {
  factsOutside,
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
  eventsOutside,
  registerHypothesisTest as registerTimeHypothesisTest,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
} from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  ACQUISITION_FAMILY,
  ACQUISITION_FAMILY_FORGETTERS,
  startAcquisitionFamily,
} from "@civicsmith/world-acquisition";
import { ANALYSIS_FAMILY, startAnalysisFamily } from "@civicsmith/world-analysis";
import { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";
import {
  CONTRADICTION_FAMILY,
  CONTRADICTION_FAMILY_RESTING,
  startContradictionFamily,
} from "@civicsmith/world-contradiction";
import { NORMS_FAMILY, startNormsFamily } from "@civicsmith/world-norms";
import { PUBLISHED_FAMILY, startPublishedFamily } from "@civicsmith/world-published";
import { type Key, newKey } from "@civicsmith/world-published/publishers";
import { QUESTION_FAMILY, QUESTION_FAMILY_RESTING, startQuestionFamily } from "@civicsmith/world-questions";
import { SOURCES_FAMILY, startSourcesFamily } from "@civicsmith/world-sources";
import {
  STANDING_ACTS_FAMILY,
  STANDING_ACTS_FAMILY_FORGETTERS,
  startStandingActsFamily,
} from "@civicsmith/world-standing-acts";
import { actor, at, CALLERS, type CallerName, DUES, MINE, PROJECTS, run, SIGHTS, TIPS, value } from "./callers.ts";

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

/** The package above that a test calls ops through, over the pieces its world starts and everything beneath them. */
export const aboveOf = (pieces: readonly PackageDeclaration[]): PackageDeclaration<"meaning"> => ({
  name: pkg("slice-above"),
  scope: "meaning",
  tables: [],
  idKinds: [],
  dependsOn: [
    ...pieces,
    ...STANDING_ACTS_FAMILY,
    ...CONTRADICTION_FAMILY,
    LOOKS_PACKAGE,
    ...QUESTION_FAMILY,
    CONTENT_PACKAGE,
    RENDITIONS_PACKAGE,
    MONEY_PACKAGE,
    ...ACQUISITION_FAMILY,
    ...CAPTURE_FAMILY,
    FILE_SAFETY_PACKAGE,
    ENTITIES_PACKAGE,
    TIES_PACKAGE,
    TIME_PACKAGE,
    BIAS_PACKAGE,
    ...NORMS_FAMILY,
    POLICIES_PACKAGE,
    OBLIGATIONS_PACKAGE,
    ...ANALYSIS_FAMILY,
    ORGANISATIONS_PACKAGE,
    ...PUBLISHED_FAMILY,
    ...SOURCES_FAMILY,
  ].map(({ name }) => name),
});

// ---- the world ----

/** The address at which a public archive is asked to take a copy. */
const SAVE = /^https:\/\/web\.archive\.org\/save\//;

const viewOf = () => {
  const profile = get("test-port-ellery" as never);
  const made: Combination = combine(profile === null ? [] : [profile]);
  if (!made.ok) throw new Error("the test profile does not combine");
  return { view: made.view, conflicts: made.conflicts };
};

/** What a piece's world says of itself. */
export type Given = {
  /** The package above, through which a test calls ops: `aboveOf` makes it, over the pieces the world starts. */
  readonly above: PackageDeclaration<"meaning">;
  /** The pieces that say what of theirs rests on a document. The world registers a reader of each with
   *  `intake/withholding` before it opens: until every one has one, no document can be limited. */
  readonly resting: readonly PackageName[];
};

/** What the pieces are started with, by the names their starts give it. Each is given it whole and takes its own; what is
 *  theirs alone, their holds and one another's handles, their world adds. */
export type Gives = {
  readonly inbox: Inbox;
  readonly sources: Sources;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly attesting: Attesting;
  readonly safety: FileSafety;
  readonly contents: Contents;
  readonly renditions: Renditions;
  readonly inquiries: Inquiries;
  readonly contradictions: Contradictions;
  readonly publication: Publication;
  readonly publicDocket: PublicDocket;
  readonly contribute: ContributeReader;
  readonly owners: ProjectReader;
  readonly counselMatter: CounselMatterReader;
  readonly hidden: HiddenReader;
  readonly team: TeamReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: () => readonly string[];
  /** The day it is, by UTC. */
  readonly today: () => EntryDay;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Starts everything beneath the docket, and answers its handles by name, the readers and the makers of holds a piece
 *  is started with, and what a test says is true here. Nothing falls due until `open` is called, once the pieces have
 *  started. */
export async function startBeneath(state: DurableObjectState, env: CasesEnv, { above: ABOVE, resting: pieces }: Given) {
  const clock = keepTime(START);
  const jurisdictionNow = viewOf();
  const { view } = jurisdictionNow;
  const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
  const named = value(parseStoreName("oakland-team"));
  const store = value(openStore(state.storage, named, clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  const bound = <P extends PackageDeclaration>(declaration: P) => value(bindPackage(store, declaration));
  const aboveStore = bound(ABOVE);
  const ops = createOps<string, string>(clock);
  const holdOf = (declaration: PackageDeclaration) => value(bindOpsPackage(ops, declaration));
  const above = holdOf(ABOVE);
  /** What is true now, which a case may change. */
  const here = {
    idle: new Set<string>(),
    left: new Set<string>(),
    /** Whether a litigation hold stands, on everything or on one project; `null` where that cannot be told. */
    hold: false as boolean | null | string,
    /** The archives that the record says some bytes were cut from, by their documents, and the bytes of each. */
    archives: new Map<Sha256Hex, readonly Id<string>[]>(),
    archiveBytes: new Map<Id<string>, Sha256Hex>(),
    /** The projects nobody but their creator ever joined. */
    ownMatters: new Set<string>([MINE]),
    /** The projects hidden now, and when each was last made so. */
    hidden: new Map<string, string>([[MINE, new Date(START).toISOString()]]),
    /** When a project now discoverable was last hidden. */
    lastHidden: new Map<string, string>(),
    owners: new Map<string, readonly string[]>([
      [TIPS, ["bo"]],
      [DUES, ["cy"]],
      [MINE, ["ann"]],
    ]),
    /** Where a member stands in a project they see and have not joined, as `project member`. */
    positions: new Map<string, "invited" | "uninvited">(),
    /** Members who left a project, as `project member`. */
    parted: new Set<string>(),
    /** The cover the administrators gave each member. */
    covers: new Map<string, string>(),
    /** The question the run of the caller `asking` is over. */
    question: null as string | null,
    /** Members whose key is accepted no longer. */
    revoked: new Set<string>(),
    /** The projects that are counsel matters. */
    counsel: new Set<string>(),
    team: "oakland-team" as TeamSlug | null,
    /** How often a key's standing was asked, and the asking at which the instance is stopped. */
    asked: 0,
    stopsAt: null as number | null,
    /** Whether the bucket the published files are in answers. */
    publishedDown: false,
  };
  const keys = new Map<string, Key>();
  for (const member of ["ann", "bo", "cy"]) keys.set(member, await newKey());
  value(
    registerHoldCheck(store, async (target) =>
      typeof here.hold !== "string" ? here.hold : target.form === "whole" || target.bundle === here.hold,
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
      const asking =
        here.question === null ? undefined : run("RUN-4", { kind: "question", item: here.question as Id<string> });
      const known = typeof presented === "string" && Object.hasOwn(CALLERS, presented) ? CALLERS[presented] : undefined;
      const guest =
        typeof presented === "string" && presented.startsWith("guest-")
          ? { caller: actor(presented), class: "stranger" as const, actsFor: null, session: null }
          : undefined;
      const found = presented === "asking" ? asking : (guest ?? known);
      return found === undefined ? { ok: false, code: "credential_unknown" } : { ok: true, value: found };
    }),
  );
  value(
    provideOp(
      holdOf(CREDENTIALS_PACKAGE),
      keyStanding,
      async (_ctx, { member, key }) => {
        here.asked += 1;
        if (here.asked === here.stopsAt) throw new Error("the instance is stopped");
        const mine = keys.get(member)?.key === (key as string);
        const why = mine ? (here.revoked.has(member) ? ("key_revoked" as const) : null) : ("key_absent" as const);
        return { ok: true, value: { accepted: why === null, why } };
      },
      null,
      null,
    ),
  );
  value(
    provideOp(
      holdOf(MEMBERS_PACKAGE),
      ownFacts,
      async (ctx) => ({ ok: true, value: { member: ctx.caller, cover: here.covers.get(ctx.caller) ?? null } as never }),
      null,
      null,
    ),
  );
  /** What a member sees now: a project they left no longer. */
  const sightOf = (member: string): Sight => {
    const usual = SIGHTS[member] ?? { projects: [], skeleton: [], administers: false };
    const stays = (project: string) => !here.parted.has(`${project} ${member}`);
    return { ...usual, projects: (usual.projects as readonly Id<string>[]).filter(stays) };
  };
  value(
    registerSightProducer(
      ops,
      (caller): Outcome<Sight, string> => ({
        ok: true,
        value:
          caller.actsFor === null
            ? { projects: "all", skeleton: [], administers: false }
            : sightOf(String(caller.actsFor)),
      }),
    ),
  );
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));

  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  const owners = (project: Id<string>) => {
    const named = here.owners.get(project)?.map(actor);
    return named === undefined ? null : { owners: named, active: named };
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
      ? // A project anybody can find is seen, and taken no part in.
        ctx.sight.skeleton.includes(project)
        ? ("uninvited" as const)
        : null
      : (here.positions.get(`${project} ${ctx.caller}`) ?? ("joined" as const));
  const activeMember = (member: string) => CALLERS[member]?.class === "interface" && !here.left.has(member);

  const joined = (project: Id<string>, member: string) =>
    !here.left.has(member) && (sightOf(member).projects as readonly string[]).includes(project);
  // The registries the documents' package leans on: entities, ties and time, over the dimensions they declare.
  const aboveRecord = value(bindRecordPackage(record, scopes.meaning, ABOVE, []));
  const jurisdiction = () => jurisdictionNow;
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
  type Page = { readonly type?: string; readonly body?: Uint8Array; readonly status?: number };
  const pages = new Map<string, Page>();
  /** The hosts another team's copy is served from, which answer what they do not have as not found. */
  const hosts = new Set<string>();
  const browser = {
    send: async ({ address }: { readonly address: string }) => {
      // A public archive that takes a copy answers with where it stands.
      if (SAVE.test(address)) {
        const day = at(clock.now()).slice(0, 19).replace(/[-:T]/g, "");
        const headers = [{ name: "location", value: `/web/${day}/${address.replace(SAVE, "")}` }];
        return { ok: true, status: 302, headers, body: null, at: at(clock.now()) };
      }
      const page = pages.get(address);
      if (page === undefined && hosts.has(new URL(address).host))
        return { ok: true, status: 404, headers: [], body: new Response("").body, at: at(clock.now()) };
      if (page === undefined) return { ok: false, code: "unreachable" };
      const { type = "text/plain", body = new Uint8Array(0), status = 200 } = page;
      const headers = [{ name: "content-type", value: type }];
      return { ok: true, status, headers, body: new Response(body).body, at: at(clock.now()) };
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
  const resting = [...QUESTION_FAMILY_RESTING, ...CONTRADICTION_FAMILY_RESTING, PUBLICATION_PACKAGE.name, ...pieces];
  const { keeping, capturing, gathering, reviewing, withholding, rawFiles, waitingFiles } = startCaptureFamily({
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
    forgetters: [
      FILE_SAFETY_PACKAGE.name,
      ...ACQUISITION_FAMILY_FORGETTERS,
      CONTENT_PACKAGE.name,
      RENDITIONS_PACKAGE.name,
      ...STANDING_ACTS_FAMILY_FORGETTERS,
    ],
    resting,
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

  const { text, interpreting, acquiring } = startAcquisitionFamily({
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
    clock,
    randomness,
  });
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
  const renditions = value(
    startRenditions({
      store: bound(RENDITIONS_PACKAGE),
      derived: value(openFiles(bucket, filesOf, "derived", RENDITIONS_PACKAGE.name)),
      contents,
      capturing,
      reviewing,
      withholding,
      safety,
      text,
      ops: holdOf(RENDITIONS_PACKAGE),
      scheduler: schedulerOf(RENDITIONS_PACKAGE),
      position,
      jurisdiction,
      clock,
      randomness,
    }),
  );
  const { inbox, sources } = startSourcesFamily({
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
    sight(ctx, project) || (PROJECTS.includes(project) && !here.hidden.has(project))
      ? ("open" as const)
      : ("fenced" as const);
  const hidden = (project: Id<string>) => {
    if (!PROJECTS.includes(project)) return null;
    const last = here.hidden.get(project) ?? here.lastHidden.get(project) ?? null;
    return { hidden: here.hidden.has(project), lastHidden: last as Instant | null };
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
  const failing = new Proxy(bucket as object, {
    get: (target, name) => {
      const held = Reflect.get(target, name) as unknown;
      if (typeof held !== "function") return held;
      return (...given: readonly unknown[]) =>
        here.publishedDown
          ? Promise.reject(new Error("the bucket does not answer"))
          : (Reflect.apply(held, target, given) as unknown);
    },
  });
  const publishedFiles = value(openFiles(failing, filesOf, "published"));
  const whole: { ctx: CallContext | null } = { ctx: null };
  const { docket: publicDocket, publication } = startPublishedFamily({
    holds,
    recordOf: (of, types) => value(bindRecordPackage(record, scopes.published, of, types)),
    files: publishedFiles,
    clock,
    team: () => here.team,
    displayName: () => "Oakland Team",
    projects: owners,
    captures: (documents) => {
      if (whole.ctx === null) throw new Error("the whole object is not started yet");
      const held = heldDocuments(reviewing, whole.ctx, documents);
      return documents.map((one, i) => held[i]?.capture ?? here.archiveBytes.get(one) ?? null);
    },
    containers: (files) => files.map((one) => here.archives.get(one) ?? []),
  });
  const wholeNow = (): CallContext => {
    if (whole.ctx === null) throw new Error("the whole object is not started yet");
    return whole.ctx;
  };
  const { inquiries, reading, citing, ...family } = startQuestionFamily({
    holds,
    recordOf: meaning,
    dimensionOf,
    workOf,
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds])),
    dimensions: dimensionsReader(dimensions),
    contents,
    capturing,
    reviewing,
    provenance,
    text,
    interpreting,
    sources,
    bias,
    publication,
    entities,
    organisations,
    norms,
    obligations,
    money,
    time,
    analysis,
    contribute,
    position,
    fence,
    hidden,
    owners,
    activeMember,
    everyProject: () => PROJECTS as unknown as readonly never[],
    ownMatter: (project) => here.ownMatters.has(project),
    demandKinds: () => ["records_act_order"],
    jurisdiction,
    clock,
    randomness,
    whole: wholeNow,
    rows: {
      EVT: (asked) => eventsOutside(time, asked),
      MNY: (asked) => factsOutside(money, wholeNow, asked),
    },
  });
  for (const name of QUESTION_FAMILY_RESTING) value(registerRestingReader(withholding, name, family.resting));
  value(registerQuestionCheck(credentials.root, family.questionCheck));
  value(registerPurposeWords(interpreting, family.purposeWords));
  value(registerCited(contents, family.cited));

  // A run is seen by whoever sees the project it was over, and one over a question or the record by everybody.
  const RUN_PROJECTS: Readonly<Record<string, Id<string>>> = { "RUN-1": TIPS, "RUN-2": MINE };
  const seesRun = (ctx: CallContext, named: Id<string>) => {
    const project = RUN_PROJECTS[named];
    return project === undefined || sight(ctx, project);
  };
  value(registerAuthority(looks, "run", seesRun));

  const { acts: standing } = startStandingActsFamily({
    holds,
    recordOf: corpus,
    workOf,
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds])),
    capture: { capturing, gathering, reviewing, withholding },
    acquisition: { text, interpreting },
    fetching,
    safety,
    provenance,
    looks,
    contribute,
    position,
    owners: owners as never,
    custody: () => ({ administrators: [actor("ann")], founder: null }),
    activeMember,
    demandKnown: () => true,
    zone: () => "America/Los_Angeles",
    clock,
  });
  const { contradictions } = startContradictionFamily({
    holds,
    recordOf: meaning,
    dimensionOf,
    workOf,
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds])),
    openerOf: family.openerOf,
    resting,
    inquiries,
    reading,
    citing,
    contents,
    reviewing,
    withholding,
    safety,
    text,
    interpreting,
    entities,
    money,
    norms,
    contribute,
    position,
    fence,
    hidden,
    ownMatter: (project) => here.ownMatters.has(project),
    demandKinds: () => ["records_act_order"],
    whole: wholeNow,
    clock,
    randomness,
  });
  value(
    registerRestingReader(
      withholding,
      PUBLICATION_PACKAGE.name,
      casesResting(publication, () => []),
    ),
  );
  // Told by `gives` alone: a world that spreads a handle has to name its package among its own dependencies.
  const handles: Omit<Gives, "renditions"> = {
    contribute,
    owners,
    counselMatter: (project) => here.counsel.has(project),
    hidden,
    team: () => here.team,
    jurisdiction,
    demandKinds: () => ["records_act_order"],
    today: () => at(clock.now()).slice(0, 10),
    whole: wholeNow,
    clock,
    randomness,
    inbox,
    sources,
    capturing,
    reviewing,
    withholding,
    attesting,
    safety,
    contents,
    inquiries,
    contradictions,
    publication,
    publicDocket,
  };
  const gives: Gives = { ...handles, renditions };

  /** Lets the scheduler begin, once every piece has started. */
  const open = async (): Promise<void> => {
    whole.ctx = value(await admitCaller(ops, "scheduler"));
    await startScheduler(scheduler);
  };

  const as = async (who: CallerName): Promise<CallContext> => value(await admitCaller(ops, who));
  const keyOf = (member: string): Key => keys.get(member) ?? assert.fail(`${member} has no key`);

  /** What each project told of the questions it draws on, numbered as it told it. */
  let told = 0;
  /** Has a project draw on a question, or stop; or stand on a version of it and conclude so. */
  const draw = async (
    project: Id<string>,
    question: string,
    draws = true,
    on: {
      readonly version: string;
      readonly digest: string;
      readonly claim: string;
      readonly by: string;
    } | null = null,
  ): Promise<void> => {
    told += 1;
    const stands = on === null ? null : { version: on.version, digest: on.digest as never };
    const concluded = on === null ? null : { claim: on.claim, by: actor(on.by), at: at(clock.now()) };
    const drawing = { draws, stands, concluded };
    const change = { message: `m-${told}`, project, question: question as Id<string>, order: told, drawing };
    value(receiveDrawings(inquiries, await as("scheduler"), [change]));
  };

  /** What `slice/import` and `slice/steps` are started with beside `gives`, and what this package reads by. */
  const more = {
    acts: standing as StandingActs,
    reading,
    norms,
    obligations,
    analysis,
    bias,
    looks,
    entities,
    fetching,
    gathering,
    provenance,
    position,
    activeMember,
    joined,
    fence,
    files: value(openFiles(bucket, filesOf, "imported")),
    demandKnown: (kind: string) => kind === "records_act_order",
    subjectNamed: () => null,
  };

  return {
    ...handles,
    gives,
    more,
    clock,
    state,
    store,
    named,
    ops,
    above,
    aboveStore,
    holds,
    recordOf: (of: PackageDeclaration<"meaning">) => meaning(of),
    workOf,
    itemsOf: (of: PackageDeclaration, kinds: readonly ItemKind<string>[]) =>
      value(bindItemPackage(catalog, of.name, [...kinds])),
    open,
    here,
    keys,
    keyOf,
    verdicts,
    time,
    dimensions: dimensionsReader(dimensions),
    catalog,
    scheduler,
    draw,
    as,
    alarm: () => alarm,
    pages,
    hosts,
    capture: { store: captureStore, record: captureRecord },
  };
}
