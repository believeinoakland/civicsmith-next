// The world of this package's tests: a store over the case's own object, the kernel, and the real packages beneath this
// one, by the starters of their families where there is one and else by their starts; then this package over them, its
// slot filled by hand. Neither `tools/world` nor `tools/world-following` serves here, since a world rests on this package.
import assert from "node:assert/strict";
import { DAY, HOUR, keepTime, START, timeless } from "@civicsmith/clock";
import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import { combine, get } from "@civicsmith/found-jurisdictions";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import { FETCH_PACKAGE, registerMandateReader, startFetch } from "@civicsmith/intake-fetch";
import {
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  releaseHold,
  standingHolds,
  startFileSafety,
  TOOL_KEY,
  useReader,
} from "@civicsmith/intake-file-safety";
import { beginUpload, captureAddress, finishUpload, putUploadPart } from "@civicsmith/intake-gathering";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { heldDocument, newerDocuments } from "@civicsmith/intake-review";
import { registerReadingListener, registerTextIndex } from "@civicsmith/intake-text";
import type * as Authority from "@civicsmith/kernel-authority";
import { bindSecretsPackage, CREDENTIALS_PACKAGE, startCredentials } from "@civicsmith/kernel-credentials";
import { bindDimensionPackage, createDimensions } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, type JsonValue, type Outcome, sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
import { bindItemPackage, createItemCatalog } from "@civicsmith/kernel-notice";
import {
  type Answer,
  admitCaller,
  bindOpsPackage,
  type CallContext,
  createOps,
  type Nature,
  type Op,
  type ResolvedCaller,
  registerAssistantGate,
  registerClassResolver,
  registerPasswordCheck,
  registerSightProducer,
  registerSourceKey,
  type SessionId,
  type Sight,
  serve,
} from "@civicsmith/kernel-ops";
import { readPassage, registerNewerDocumentsReader } from "@civicsmith/kernel-passages";
import { PROVENANCE_PACKAGE, startProvenance } from "@civicsmith/kernel-provenance";
import {
  type BundleType,
  bindRecordPackage,
  cascadesSetOff,
  createRecord,
  heldAndVisible,
  RECORD_PACKAGE,
  registerEdgeKind,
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
  type Actor,
  bindEveryScope,
  bindPackage,
  type FileKind,
  fileKey,
  openFiles,
  openStore,
  type PackageDeclaration,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  registerHoldCheck,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { bindWorkPackage, createWork, registerRoute } from "@civicsmith/kernel-work";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
import { ENTITIES_PACKAGE, registerPassageJudge, startEntities } from "@civicsmith/substrate-entities";
import {
  ORGANISATIONS_PACKAGE,
  ORGANISATIONS_WORK_KINDS,
  registerHypothesisTest as registerOrganisationsTest,
  startOrganisations,
} from "@civicsmith/substrate-organisations";
import {
  registerFollowReader,
  registerHypothesisTest as registerTimeTest,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
} from "@civicsmith/substrate-time";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { ACQUISITION_FAMILY_FORGETTERS, startAcquisitionFamily } from "@civicsmith/world-acquisition";
import { startCaptureFamily } from "@civicsmith/world-capture";
import { STANDING_ACTS_FAMILY_FORGETTERS, startStandingActsFamily } from "@civicsmith/world-standing-acts";
import {
  FOLLOW_READINGS_PACKAGE,
  type Followed,
  type FollowedHold,
  type FollowedId,
  type FollowedSource,
  type FollowMove,
  type FollowSettings,
  followMoved,
  registerFollowed,
  startFollowReadings,
  type TurnsPassed,
} from "../../contract.ts";

export { DAY, HOUR, START };

/** What an outcome holds; a refusal fails the test and shows itself whole. */
export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused with ${JSON.stringify(outcome)}`);
  return outcome.value;
}
export const actor = (name: string): Actor => value(parseActor(name));
export const at = (milliseconds: number): Instant => new Date(milliseconds).toISOString() as Instant;
const packageName = (words: string) => value(parsePackageName(`@civicsmith/${words}`));

/** Ann administers, and owns both projects; bo joined `TIPS`; dee joined none. `MINE` is hidden. */
export const TIPS = "PROJ-2026-aaaaaaaaaaaaaaaa" as Id<string>;
export const MINE = "PROJ-2026-cccccccccccccccc" as Id<string>;
export const SCHEDULER = "the scheduler";

/** The id of the nth follow, and of the nth policy's watch. */
const numbered = (prefix: string) => (n: number) => `${prefix}-2026-${String(n).padStart(16, "0")}` as FollowedId;
export const follow = numbered("FOLLOW");
export const policy = numbered("PWATCH");

const DAILY: FollowSettings = { every: "daily", page: "as_served", access: "open", archiveSave: "declined" };
/** A follow of the whole team's, of a register at an address of its own, that ann stands behind. */
export const registerOf = (followed: FollowedId, over: Partial<Followed> = {}): Followed => ({
  followed,
  reads: { of: "register", address: `https://records.example.org/${followed}`, about: null },
  settings: DAILY,
  stands: "standing",
  until: null,
  behind: { member: actor("ann"), since: at(START), active: true },
  project: null,
  seenBy: null,
  ...over,
});
export const settings = (over: Partial<FollowSettings>): FollowSettings => ({ ...DAILY, ...over });

/** One answer of a source: its status, 200 unless stated, its type and its bytes, or where it leads; and what else its
 *  headers say. */
export type Page = {
  readonly status?: number;
  readonly type?: string;
  readonly body?: string;
  readonly to?: string;
  readonly headers?: readonly { readonly name: string; readonly value: string }[];
};
const unreachable = async () => ({ ok: false, unanswered: "worker-unreachable" }) as never;

export type World = ReturnType<typeof world>;

export function world(state: DurableObjectState, env: CasesEnv) {
  const clock = keepTime(START);
  /** What the gap after each request of a host is drawn by, in the four bytes that `intake/fetch` alone asks for: at
   *  random while it is `null`, and else each byte of it, 0 for the least gap. */
  const pace: { drawn: number | null } = { drawn: null };
  const randomness = {
    fill: (bytes: Uint8Array): void =>
      void (bytes.length === 4 && pace.drawn !== null ? bytes.fill(pace.drawn) : crypto.getRandomValues(bytes)),
  };
  const name = value(parseStoreName("oakland-team"));
  const store = value(openStore(state.storage, name, clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  value(registerHoldCheck(store, async () => false));

  /** What is true now, which a test may change at any moment. */
  const here = {
    members: new Set(["ann", "bo", "dee"]),
    projects: new Map<string, { readonly joined: Set<string>; active: boolean }>([
      [TIPS, { joined: new Set(["ann", "bo"]), active: true }],
      [MINE, { joined: new Set(["ann"]), active: true }],
    ]),
    zone: "America/Los_Angeles" as string | null,
    /** What each address answers now; one that isn't here can't be reached. Nothing reaches a network. */
    pages: new Map<string, Page>(),
    /** What happens while an address is being asked, before it answers; it may never end. */
    asking: null as ((address: string) => unknown) | null,
    /** What the scanner finds in a file, by its digest; every other is clean. */
    threats: new Map<string, readonly string[]>(),
    /** Whether it can be told to time what is followed. */
    tellsTime: true,
    /** The documents whose text is kept inside the team. */
    kept: new Set<string>(),
  };
  const isIn = (project: string, member: string) => here.projects.get(project)?.joined.has(member) === true;
  const sightOf = (caller: ResolvedCaller): Sight =>
    caller.actsFor === null
      ? { projects: "all", skeleton: [], administers: false }
      : {
          projects: ([...here.projects.keys()] as Id<string>[]).filter((one) => isIn(one, String(caller.actsFor))),
          skeleton: [],
          administers: caller.actsFor === "ann",
        };
  const contributes = (member: string) => here.members.has(member);
  const contribute = ((ctx) =>
    ctx.class === "interface" && ctx.session !== null && contributes(ctx.caller)) as Authority.ContributeReader;
  const activeMember = ((member: Actor) => here.members.has(member)) as Authority.ActiveMemberReader;
  const owners = ((project: string) =>
    here.projects.has(project) ? { owners: [actor("ann")], active: [actor("ann")] } : null) as Authority.ProjectReader;
  const position = ((ctx, project) =>
    isIn(project, ctx.caller) ? (ctx.caller === "ann" ? "owner" : "joined") : null) as Authority.PositionReader;
  const sees = (ctx: CallContext, project: Id<string>): boolean =>
    ctx.sight.projects === "all" || ctx.sight.projects.includes(project);

  // ---- the kernel ----

  const ops = createOps<string, string>(clock);
  value(
    registerClassResolver(ops, async (presented): Promise<Outcome<ResolvedCaller, string>> => {
      if (presented === SCHEDULER)
        return { ok: true, value: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null } };
      if (presented === "ai")
        return {
          ok: true,
          value: { caller: actor("ai-1"), class: "assistant", actsFor: actor("ann"), session: null },
        };
      const who = actor(String(presented));
      return { ok: true, value: { caller: who, class: "interface", actsFor: who, session: `s-${who}` as SessionId } };
    }),
  );
  value(registerSightProducer(ops, (caller) => ({ ok: true, value: sightOf(caller) })));
  value(registerPasswordCheck(ops, async () => ({ ok: true, value: true })));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  value(registerProjectReader(record, owners));
  const everyProject = () => [...here.projects.keys()] as Id<string>[];
  value(registerEveryProjectReader(record, everyProject));
  const catalog = createItemCatalog();
  const work = createWork(randomness);
  const take = async () => ({ ok: true, value: true }) as const;
  value(registerRoute(work, { route: "member", registered: () => undefined, take }));
  let alarm: number | null = null;
  const alarms = {
    get: async () => alarm,
    set: async (instant: number) => void (alarm = instant),
    remove: async () => void (alarm = null),
  };
  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      SCHEDULER,
      clock,
      alarms,
      value(bindPackage(store, SCHEDULER_PACKAGE)),
      60 * 60_000,
    ),
  );
  const dimensions = createDimensions();
  const profile = get("test-port-ellery" as never);
  const combined = combine(profile === null ? [] : [profile]);
  if (!combined.ok) assert.fail("the jurisdiction's profile does not combine");
  const place = { view: combined.view, conflicts: combined.conflicts };
  const bucket = timeless(env.FILES);
  const filesName = value(parseStoreName(`team-${state.id.toString().toLowerCase()}`));
  const files = (kind: FileKind, keeper?: PackageDeclaration["name"]) =>
    value(
      kind === "derived"
        ? openFiles(bucket, filesName, kind, keeper as PackageDeclaration["name"])
        : openFiles(bucket, filesName, kind),
    );

  /** A package's holds on the store, on ops and on the scheduler, asked for once each. */
  const holds = (of: PackageDeclaration) => ({
    store: value(bindPackage(store, of)) as PackageStore,
    ops: value(bindOpsPackage(ops, of)),
    scheduler: value(bindSchedulerPackage(scheduler, of)),
  });
  const recordOf = (of: PackageDeclaration, types: readonly BundleType[] = []) =>
    value(bindRecordPackage(record, scopes[of.scope] as never, of, types));
  const itemsOf = (of: PackageDeclaration, kinds: readonly unknown[]) =>
    value(bindItemPackage(catalog, of.name, kinds as never));
  const workOf = (of: PackageDeclaration, kinds: readonly unknown[]) =>
    value(bindWorkPackage(work, of.name, kinds as never));
  const dimensionOf = (of: PackageDeclaration) => value(bindDimensionPackage(dimensions, of));
  /** A package of these tests alone, which stands where `slice/following` and `substrate/ties` would. */
  const above: PackageDeclaration<"corpus"> = {
    name: packageName("slice-following"),
    scope: "corpus",
    tables: [],
    idKinds: [],
    dependsOn: [FOLLOW_READINGS_PACKAGE.name],
  };
  const reader = recordOf(above);
  const linksTo = value(registerEdgeKind(reader, "links_to", "A link that a captured page holds."));
  const aboveStore = value(bindPackage(store, above));

  // ---- the packages beneath ----

  const shared = { contribute, activeMember, clock, randomness };
  const provenanceHolds = holds(PROVENANCE_PACKAGE);
  const provenance = value(
    startProvenance(provenanceHolds.store, recordOf(PROVENANCE_PACKAGE), provenanceHolds.ops, clock),
  );
  const asked: string[] = [];
  const browser = new Proxy(
    {
      send: async ({ address }: { readonly address: string }) => {
        asked.push(address);
        await here.asking?.(address);
        const page = here.pages.get(address);
        if (page === undefined) return { ok: false, code: "unreachable" };
        const headers = [
          { name: "content-type", value: page.type ?? "text/plain" },
          ...(page.to === undefined ? [] : [{ name: "location", value: page.to }]),
          ...(page.headers ?? []),
        ];
        const body = new Response(page.body ?? "").body;
        return { ok: true, status: page.status ?? 200, headers, body, at: at(clock.now()) };
      },
    },
    { get: (target, name) => Reflect.get(target, name) ?? unreachable },
  ) as never;
  const fetchHolds = holds(FETCH_PACKAGE);
  const fetching = value(
    startFetch({
      ...shared,
      store: fetchHolds.store,
      ops: fetchHolds.ops,
      memberContributes: ((member) => contributes(member)) as Authority.MemberContributesReader,
      ownHosts: () => ["team.example.org"],
      locale: () => null,
      ownNetwork: unreachable,
      browser,
      settings: { appetitePerMinute: 60 },
    }),
  );
  value(registerMandateReader(fetching, "run", () => null));
  const signIns = value(
    startMemberSignIns({ ...shared, ...holds(MEMBER_SIGN_INS_PACKAGE), fetching, lastDeparture: () => null, browser }),
  );
  const attesting = value(
    startAttestations({
      ...shared,
      ...holds(ATTESTATIONS_PACKAGE),
      provenance,
      fetching,
      signIns,
      signingKey: undefined,
    }),
  );
  const demandKnown = () => true;
  const looksHolds = holds(LOOKS_PACKAGE);
  const looks = value(
    startLooks({
      ...shared,
      store: looksHolds.store,
      ops: looksHolds.ops,
      record: recordOf(LOOKS_PACKAGE),
      provenance,
      joined: sees,
      demandKnown,
    }),
  );
  const joined = ((project, member) => isIn(project, member)) as Authority.JoinedReader;
  const capture = startCaptureFamily({
    ...shared,
    holds,
    recordOf,
    itemsOf,
    derivedOf: (of) => files("derived", of.name),
    captured: files("captured"),
    provenance,
    fetching,
    attesting,
    signIns,
    looks,
    linksTo,
    joined,
    owners,
    everyProject: everyProject as never,
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown,
    redactor: null,
    largeArchives: null,
    forgetters: [
      packageName("intake-file-safety"),
      ...ACQUISITION_FAMILY_FORGETTERS,
      ...STANDING_ACTS_FAMILY_FORGETTERS,
      FOLLOW_READINGS_PACKAGE.name,
    ],
    resting: [],
  });
  value(registerNewerDocumentsReader(record, newerDocuments(capture.reviewing)));
  const credentials = value(
    startCredentials(
      value(bindPackage(store, CREDENTIALS_PACKAGE)),
      value(bindOpsPackage(createOps<string, string>(clock), CREDENTIALS_PACKAGE)),
      clock,
      randomness,
      undefined,
      "a seal key of these cases only, long enough",
    ),
  );
  const scanner = {
    scan: async (targets: readonly { readonly digest: string }[]) => ({
      ok: true,
      verdicts: targets.map(({ digest }): Verdict => {
        const findings = here.threats.get(digest);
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
      ...shared,
      ...holds(FILE_SAFETY_PACKAGE),
      keeping: capture.keeping,
      capturing: capture.capturing,
      withholding: capture.withholding,
      raw: capture.rawFiles,
      derived: files("derived", FILE_SAFETY_PACKAGE.name),
      keyOf: (kind, digest) =>
        kind === "derived"
          ? fileKey(filesName, kind, digest, FILE_SAFETY_PACKAGE.name)
          : fileKey(filesName, kind, digest),
      scanner: new Proxy(scanner, {
        get: (target, name) =>
          Reflect.get(target, name) ?? (async () => ({ ok: false, code: "worker-unreachable", status: null })),
      }) as unknown as FileScanner,
      record: recordOf(FILE_SAFETY_PACKAGE),
      secrets: value(bindSecretsPackage(credentials.sealed, FILE_SAFETY_PACKAGE.name, [TOOL_KEY])),
      items: itemsOf(FILE_SAFETY_PACKAGE, FILE_SAFETY_ITEMS),
      provenance,
      figures: null,
    }),
  );
  value(registerUseReader(record, useReader(safety)));
  const view = () => place.view;
  const acquisition = startAcquisitionFamily({
    ...shared,
    holds,
    recordOf,
    workOf,
    itemsOf,
    capture,
    safety,
    looks,
    pdf: null,
    ocr: null,
    build: "build-1",
    view,
    position,
    kept: () => (document) => (here.kept.has(document) ? () => true : null),
  });
  const nothing = (): void => undefined;
  value(registerTextIndex(acquisition.text, { take: nothing, drop: nothing, current: nothing }));
  value(registerReadingListener(acquisition.text, nothing));
  const zone = () => here.zone;
  const standingActs = startStandingActsFamily({
    ...shared,
    holds,
    recordOf,
    workOf,
    itemsOf,
    capture,
    acquisition,
    fetching,
    safety,
    provenance,
    looks,
    position,
    owners,
    custody: () => ({ administrators: [actor("ann")], founder: actor("ann") }),
    demandKnown,
    zone,
  });
  const entitiesHolds = holds(ENTITIES_PACKAGE);
  const entities = value(
    startEntities(
      entitiesHolds.store as never,
      entitiesHolds.ops,
      dimensionOf(ENTITIES_PACKAGE),
      (() => place) as never,
      (ctx, document) => heldAndVisible(reader, ctx, document as never).ok,
      clock,
    ),
  );
  value(
    registerPassageJudge(
      entities,
      async (ctx, passage) => {
        const read = await readPassage(reader, ctx, passage as never, null);
        return read.ok ? { ok: true, value: { bounds: read.value.bounds } } : (read as never);
      },
      () => ({ inUse: true, heldFor: null }),
    ),
  );
  const time = value(
    startTime({
      ...holds(TIME_PACKAGE),
      dimension: dimensionOf(TIME_PACKAGE),
      record: recordOf(TIME_PACKAGE),
      work: workOf(TIME_PACKAGE, [TIME_WORK_KIND]),
      entities,
      jurisdiction: (() => place) as never,
      clock,
    }),
  );

  value(registerTimeTest(time, () => false));
  // It asks money for the vendors of members' own ties alone, of which there are none here.
  const organisations = value(
    startOrganisations({
      ...holds(ORGANISATIONS_PACKAGE),
      dimension: dimensionOf(ORGANISATIONS_PACKAGE),
      record: recordOf(ORGANISATIONS_PACKAGE),
      work: workOf(ORGANISATIONS_PACKAGE, ORGANISATIONS_WORK_KINDS),
      entities,
      time,
      money: {} as never,
      jurisdiction: (() => place) as never,
      cover: () => null,
      randomness,
      clock,
    }),
  );
  value(registerOrganisationsTest(organisations, () => false));

  // ---- this package, and what stands above it ----

  const readings = value(
    startFollowReadings({
      ...shared,
      ...holds(FOLLOW_READINGS_PACKAGE),
      record: recordOf(FOLLOW_READINGS_PACKAGE),
      fetching,
      capturing: capture.capturing,
      gathering: capture.gathering,
      reviewing: capture.reviewing,
      withholding: capture.withholding,
      safety,
      text: acquisition.text,
      acquiring: acquisition.acquiring,
      provenance,
      looks,
      acts: standingActs.acts,
      operating: standingActs.operating,
      entities,
      time,
      view,
      zone,
      position,
      activeProject: (project) => here.projects.get(project)?.active === true,
    }),
  );
  /** What is followed, as `slice/following` would keep it: a test changes a row, and tells of it by `moves`. One whose
   *  id is in `faulty` throws as it is asked for. */
  const kept = new Map<string, Followed>();
  const faulty = new Set<string>();
  /** Those whose history can't be written. */
  const unwritable = new Set<string>();
  const passed: { readonly followed: string; readonly turns: TurnsPassed }[] = [];
  const one = (id: string): Followed | null => {
    if (faulty.has(id)) throw new Error("the row can't be read");
    return kept.get(id) ?? null;
  };
  /** The most ids asked for at once. */
  let most = 0;
  const source: FollowedSource = {
    standing: (ids) => {
      most = Math.max(most, ids.length);
      return ids.map(one);
    },
    seen: (ctx, ids) =>
      ids.map((id) => {
        const held = one(id);
        return held !== null && (held.seenBy ?? (held.project === null ? null : [held.project])) === null
          ? true
          : ((held?.seenBy ?? [held?.project ?? null]).some((project) => project !== null && sees(ctx, project)) ??
              false);
      }),
    joined: (ctx, id) => {
      const project = one(id)?.project ?? null;
      return project === null || isIn(project, ctx.caller);
    },
    kept: (after, limit) =>
      ([...kept.keys()].sort() as FollowedId[]).filter((id) => after === null || id > after).slice(0, limit),
    passed: (_tx, followed, turns) => {
      if (unwritable.has(followed)) throw new Error("the history can't be written");
      passed.push({ followed, turns });
    },
  };
  /** Whether a body, or a proceeding, is followed for every day of a period, as `slice/following` tells time. */
  value(
    registerFollowReader(time, (_ctx, of, from, to) => {
      if (!here.tellsTime) return { ok: false, code: "unreadable" } as never;
      const isFollowed = [...kept.values()].some(({ reads, stands }) => {
        if (stands !== "standing") return false;
        if (reads.of === "register") return reads.about?.id === of;
        if (reads.of !== "body" || reads.body !== of) return false;
        return reads.period.from <= from && (reads.period.until === null || to <= reads.period.until);
      });
      return { ok: true, value: isFollowed };
    }),
  );
  let hold: FollowedHold | null = null;
  /** Fills the slot, which a test of an empty one leaves out. */
  const fill = () => {
    hold = value(registerFollowed(readings, source));
  };
  /** Writes rows and tells of one move of each, in one transaction of the package above. */
  const moves = (move: FollowMove, ...rows: readonly Followed[]): void => {
    value(
      transact(aboveStore, { producedBy: { component: above.name, version: "1" }, actor: actor("ann") }, (tx) => {
        for (const row of rows) {
          kept.set(row.followed, row);
          followMoved(hold as FollowedHold, tx as Transaction, row.followed, move);
        }
        return { ok: true, value: true } as const;
      }),
    );
  };

  let starting: Promise<void> | null = null;
  const ready = () => (starting ??= startScheduler(scheduler).then(() => undefined));
  /** The context a call carries: a member's own, by their name, or `SCHEDULER`'s. */
  async function as(who: string): Promise<CallContext> {
    await ready();
    return value(await admitCaller(ops, who));
  }
  /** Calls an op at the door, as a request from outside does, and answers its value or its refusal. */
  async function ask<A, T extends JsonValue, C extends string, N extends Nature>(
    who: string,
    op: Op<A, T, C, N>,
    args: A,
  ) {
    await ready();
    const answer = await serve(ops, {
      op: op.description.name,
      args,
      credential: who,
      dryRun: undefined,
      target: undefined,
      source: "192.0.2.1",
      password: "their own",
      browser: "Mozilla/5.0 (a test's own)",
    } as never);
    if (!answer.ok) return answer as { readonly ok: false; readonly code: string };
    const got = answer.value as unknown as Answer<T, N>;
    return {
      ok: true,
      value: (op.description.nature === "authored" ? (got as { written: T }).written : got) as T,
    } as const;
  }
  const done = async <A, T extends JsonValue, C extends string, N extends Nature>(
    who: string,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<T> => value(await ask(who, op, args));
  /** Runs what is due, firing after firing, until nothing is due or the clock would have to move. */
  async function settle(): Promise<void> {
    await ready();
    for (let i = 0; i < 80 && (i === 0 || (alarm !== null && alarm <= clock.now())); i += 1)
      assert.deepEqual((await fire(scheduler)).threw, [], "a consumer threw");
  }

  /** How often what cites a document was flagged by how its source stands, a document that nothing cites too. */
  const flagged = async (document: string): Promise<number> => {
    const { cascades } = value(cascadesSetOff(reader, await as(SCHEDULER), "corpus", null, 500));
    return cascades.filter(({ event }) => event.cause === "source_status" && event.source === document).length;
  };

  return {
    clock,
    pace,
    here,
    flagged,
    reader,
    store,
    aboveStore,
    readings,
    acquiring: acquisition.acquiring,
    keeping: capture.keeping,
    capturing: capture.capturing,
    gathering: capture.gathering,
    withholding: capture.withholding,
    fetching,
    looks,
    operating: standingActs.operating,
    acts: standingActs.acts,
    entities,
    asked,
    kept,
    faulty,
    unwritable,
    passed,
    most: () => most,
    fill,
    source,
    moves,
    as,
    ask,
    done,
    settle,
  };
}

/** A document that ann captured at an address herself, read as far as it is by itself. */
export const captured = async (w: World, address: string, body: string, type = "text/plain"): Promise<Id<string>> => {
  w.here.pages.set(address, { body, type });
  const came = await w.done("ann", captureAddress, {
    address,
    page: "as_served",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    archiveSave: "declined",
    signIn: null,
  });
  await w.settle();
  return came.outcome === "captured" ? came.document : assert.fail(JSON.stringify(came));
};

/** A document that a member gives as a file, which they say is published at an address. */
export async function handed(
  w: World,
  who: string,
  address: string | null,
  body: string,
  limitedTo: readonly Id<string>[] | null = null,
): Promise<Id<string>> {
  const bytes = new TextEncoder().encode(body);
  const { upload } = await w.done(who, beginUpload, {
    sha256: sha256(body),
    bytes: bytes.length,
    name: "register.txt",
    mediaType: "text/plain",
    arrival: { came: "given", from: "The clerk's counter", where: address === null ? null : { address } },
    evidence: "document",
    letter: "C",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    limitedTo,
  } as never);
  await w.done(who, putUploadPart, { upload, index: 0, bytes });
  return (await w.done(who, finishUpload, { upload })).document;
}
/** Has the one file held out of use released by two members, and does what follows. */
export async function released(w: World): Promise<void> {
  const [hold] = (await w.done("ann", standingHolds, { after: null, limit: 1 })).items;
  for (const who of ["ann", "bo"])
    await w.done(who, releaseHold, { hold: hold?.hold ?? "", reason: "It is the clerk's own macro." });
  await w.settle();
  w.clock.advance(2 * 60_000);
  await w.settle();
}
/** How the source of a document stands, as the record tells it. */
export const sourceOf = async (w: World, document: string): Promise<string | null> =>
  (await w.done("ann", heldDocument, { document })).source?.status ?? null;
