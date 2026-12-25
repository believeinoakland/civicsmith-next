// Helpers shared by the cases run in workerd: every package file safety depends on, bound over the case's own object
// and started as the composition root starts them; callers known by name; a scanner that answers as a case has it; and
// file safety started over them.
import assert from "node:assert/strict";
import type { OfferedToolId } from "@civicsmith/fleet-file-scanner";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import { CAPTURE_PACKAGE, INFORMATION, rawFiles, startCapture } from "@civicsmith/intake-capture";
import { FETCH_PACKAGE, registerMandateReader, registerUnattendedGate, startFetch } from "@civicsmith/intake-fetch";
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
import { CAPTURE_ITEMS, heldInConfidence } from "@civicsmith/intake-withholding";
import {
  AUTHORITY_PACKAGE,
  registerConfidentialReader,
  registerKeepAway,
  registerMemberSecrets,
  registerPauseReader,
  startAuthority,
} from "@civicsmith/kernel-authority";
import {
  bindSecretsPackage,
  CREDENTIALS_PACKAGE,
  registerQuestionCheck,
  startCredentials,
} from "@civicsmith/kernel-credentials";
import {
  type Id,
  type Instant,
  type JsonValue,
  type Outcome,
  type Sha256Hex,
  sha256,
  type TeamSlug,
} from "@civicsmith/kernel-grammar";
import { MEMBERS_PACKAGE, startMembers } from "@civicsmith/kernel-members";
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
  declareOp,
  type Nature,
  needs,
  type Op,
  provideOp,
  type ResolvedCaller,
  type RunId,
  registerAssistantGate,
  registerClassResolver,
  registerPasswordCheck,
  registerSightProducer,
  registerSourceKey,
  type SessionId,
  type Sight,
  serve,
  type TargetKind,
} from "@civicsmith/kernel-ops";
import { registerNewerDocumentsReader } from "@civicsmith/kernel-passages";
import { PROVENANCE_PACKAGE, registerActReader, startProvenance } from "@civicsmith/kernel-provenance";
import {
  bindRecordPackage,
  cascadesSetOff,
  createRecord,
  RECORD_PACKAGE,
  registerEdgeKind,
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
  hasFile,
  openFiles,
  openStore,
  type PackageDeclaration,
  parseActor,
  parsePackageName,
  parseStoreName,
  purge,
  registerHoldCheck,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  addSecurityTool,
  captureReader,
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  type FileSafetyShown,
  type FileSafetyStart,
  type FileUse,
  fileSafetyOf,
  type SecurityTool,
  startFileSafety,
  TOOL_KEY,
  testSecurityTool,
  toolCatalog,
  useOf,
  useReader,
} from "../../contract.ts";
import { teamBrowser } from "./browser.ts";
import { internet } from "./internet.ts";
import { fakeScanner } from "./scanner.ts";
import { keepTime, START, timeless } from "./time.ts";

export * from "./scanner.ts";
export * from "./time.ts";
export type { CasesEnv };

export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code} ${JSON.stringify(outcome)}`);
  return outcome.value;
}

/** Holds an outcome to a refusal, with what goes with its code. */
export function refusedWith(outcome: object, code: string, detail: object = {}): void {
  const shown = outcome as Readonly<Record<string, unknown>>;
  assert.equal(shown.ok === true ? "accepted" : shown.code, code);
  for (const [name, expected] of Object.entries(detail)) assert.deepEqual(shown[name], expected, name);
}

export const actor = (name: string) => value(parseActor(name));
export const id = (text: string) => text as Id<string>;
export const at = (ms: number) => new Date(ms).toISOString() as Instant;
export const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));

/** A package above file safety, through which the cases call its ops and join its transactions. */
const ABOVE: PackageDeclaration<"corpus"> = {
  name: pkg("intake-above"),
  scope: "corpus",
  tables: [],
  idKinds: [],
  dependsOn: [FILE_SAFETY_PACKAGE.name, CAPTURE_PACKAGE.name, FETCH_PACKAGE.name],
};
const TIES: PackageDeclaration<"corpus"> = {
  name: pkg("substrate-ties"),
  scope: "corpus",
  tables: [],
  idKinds: [],
  dependsOn: [],
};

const session = (name: string): ResolvedCaller => ({
  caller: actor(name),
  class: "interface",
  actsFor: actor(name),
  session: `s-${name}` as SessionId,
});

/** Two projects: ann and dee work in both, bo works in the first; cy works in the second alone. */
export const TIPS = id("PROJ-aaaaaaaaaaaaaaaaaaaaaaaaaa");
export const DUES = id("PROJ-bbbbbbbbbbbbbbbbbbbbbbbbbb");
const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [TIPS, DUES], skeleton: [], administers: false },
  dee: { projects: [TIPS, DUES], skeleton: [], administers: false },
  bo: { projects: [TIPS], skeleton: [], administers: false },
  cy: { projects: [DUES], skeleton: [], administers: false },
  adm: { projects: [], skeleton: [], administers: true },
};

const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: session("ann"),
  dee: session("dee"),
  bo: session("bo"),
  cy: session("cy"),
  adm: session("adm"),
  run: {
    caller: actor("ai-1"),
    class: "assistant",
    actsFor: actor("ann"),
    session: null,
    run: { id: "RUN-1" as RunId, context: { kind: "project", item: TIPS } },
  },
  // Ann, while she is away.
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};
export type CallerName = "ann" | "dee" | "bo" | "cy" | "adm" | "run" | "away" | "scheduler";

const TAKE_CONTEXT = value(
  declareOp<null, "one", boolean, never, "authored">({
    owner: ABOVE.name,
    name: "take_context",
    classes: ["interface"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "authored",
    weight: { rung: null, ground: "machinery", neverUndone: false, effectOutside: false },
    asksPassword: true,
    parse: () => ({ ok: true, value: null }),
  }),
);

export type Options = {
  readonly figures?: FileSafetyStart["figures"];
  /** Whether a key to seal secrets under is set. */
  readonly unsealed?: true;
  /** What is done with what file safety is given, before it is started. */
  readonly before?: (start: FileSafetyStart) => void;
  /** When it is started, for one made again over the same object: a restart. */
  readonly startedAt?: number;
  /** Files kept apart from the others of the case, as those of a new copy are. */
  readonly newFiles?: true;
};
export type World = Awaited<ReturnType<typeof world>>;

/** The name the files of a case are kept under: every case of a file shares one bucket. */
const filesName = (state: DurableObjectState, newFiles?: true) =>
  value(parseStoreName(`${newFiles ? "new" : "team"}-${state.id.toString().toLowerCase()}`));

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const clock = keepTime(options.startedAt ?? START);
  const net = internet(clock);
  const team = teamBrowser(net, clock);
  const scanner = fakeScanner(clock);
  const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  const bound = <P extends PackageDeclaration>(declaration: P) => value(bindPackage(store, declaration));
  const stores = {
    members: bound(MEMBERS_PACKAGE),
    authority: bound(AUTHORITY_PACKAGE),
    credentials: bound(CREDENTIALS_PACKAGE),
    provenance: bound(PROVENANCE_PACKAGE),
    fetch: bound(FETCH_PACKAGE),
    signIns: bound(MEMBER_SIGN_INS_PACKAGE),
    attesting: bound(ATTESTATIONS_PACKAGE),
    looks: bound(LOOKS_PACKAGE),
    capture: bound(CAPTURE_PACKAGE),
    safety: bound(FILE_SAFETY_PACKAGE),
    above: bound(ABOVE),
    scheduler: bound(SCHEDULER_PACKAGE),
  };
  const ops = createOps<string, string>(clock);
  const holdOf = (declaration: PackageDeclaration) => value(bindOpsPackage(ops, declaration));
  const holds = {
    members: holdOf(MEMBERS_PACKAGE),
    authority: holdOf(AUTHORITY_PACKAGE),
    credentials: holdOf(CREDENTIALS_PACKAGE),
    provenance: holdOf(PROVENANCE_PACKAGE),
    fetch: holdOf(FETCH_PACKAGE),
    signIns: holdOf(MEMBER_SIGN_INS_PACKAGE),
    attesting: holdOf(ATTESTATIONS_PACKAGE),
    looks: holdOf(LOOKS_PACKAGE),
    capture: holdOf(CAPTURE_PACKAGE),
    safety: holdOf(FILE_SAFETY_PACKAGE),
    above: holdOf(ABOVE),
    scheduler: holdOf(SCHEDULER_PACKAGE),
  };

  const here = {
    /** The members who are gone, and those who do not contribute. */
    gone: new Set<string>(),
    idle: new Set<string>(),
    projects: new Map<string, readonly string[]>([
      [TIPS, ["ann"]],
      [DUES, ["ann"]],
    ]),
  };
  value(registerHoldCheck(store, async () => false));
  const members = value(startMembers(stores.members, holds.members, clock, randomness));
  const authority = value(startAuthority(stores.authority, holds.authority, clock, randomness, members.asked));
  const sealKey = options.unsealed ? undefined : "a seal key of these cases only, long enough";
  const credentials = value(
    startCredentials(stores.credentials, holds.credentials, clock, randomness, undefined, sealKey),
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
  value(registerMemberSecrets(members.root, credentials.secrets));
  value(registerKeepAway(authority.root, () => ({ team: false, projects: [] })));
  for (const kind of ["watch", "sweep"] as const) value(registerPauseReader(members.root, kind, async () => []));
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerPasswordCheck(ops, async () => ({ ok: true, value: true })));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));

  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  const owners = (project: Id<string>) => {
    const held = here.projects.get(project);
    return held === undefined ? null : { owners: held.map(actor) };
  };
  value(registerProjectReader(record, owners));
  const recordHold = (declaration: PackageDeclaration<"corpus">, types: Parameters<typeof bindRecordPackage>[3] = []) =>
    value(bindRecordPackage(record, scopes.corpus, declaration, types));
  const provenanceHold = recordHold(PROVENANCE_PACKAGE);
  const looksHold = recordHold(LOOKS_PACKAGE);
  const captureHold = recordHold(CAPTURE_PACKAGE, [INFORMATION]);
  const safetyHold = recordHold(FILE_SAFETY_PACKAGE);
  const linksTo = value(registerEdgeKind(recordHold(TIES), "links_to", "the source of one links to the other"));
  const provenance = value(startProvenance(stores.provenance, provenanceHold, holds.provenance, clock));
  const looks = value(
    startLooks({
      store: stores.looks,
      ops: holds.looks,
      record: looksHold,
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
      holds.scheduler,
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
      stores.scheduler,
      60 * 60_000,
    ),
  );
  const contribute = (ctx: CallContext) => ctx.class === "interface" && !here.idle.has(ctx.caller);
  const activeMember = (member: string) => CALLERS[member]?.class === "interface" && !here.gone.has(member);
  const schedulerOf = (declaration: PackageDeclaration) => value(bindSchedulerPackage(scheduler, declaration));
  const fetching = value(
    startFetch({
      store: stores.fetch,
      ops: holds.fetch,
      scheduler: schedulerOf(FETCH_PACKAGE),
      provenance,
      contribute,
      activeMember,
      memberContributes: (member) => !here.idle.has(member),
      ownHosts: () => ["team.example.org"],
      locale: () => null,
      ownNetwork: net.network,
      browser: team.browser,
      signingKey: undefined,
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
      store: stores.signIns,
      ops: holds.signIns,
      scheduler: schedulerOf(MEMBER_SIGN_INS_PACKAGE),
      fetching,
      contribute,
      activeMember,
      lastDeparture: () => null,
      browser: team.browser,
      clock,
      randomness,
    }),
  );
  const attesting = value(
    startAttestations({
      store: stores.attesting,
      ops: holds.attesting,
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
  const filesOf = filesName(state, options.newFiles);
  const captured = value(openFiles(bucket, filesOf, "captured"));
  const capturing = value(
    startCapture({
      store: stores.capture,
      files: captured,
      derived: value(openFiles(bucket, filesOf, "derived", CAPTURE_PACKAGE.name)),
      ops: holds.capture,
      record: captureHold,
      scheduler: schedulerOf(CAPTURE_PACKAGE),
      items: value(bindItemPackage(catalog, CAPTURE_PACKAGE.name, [...CAPTURE_ITEMS])),
      provenance,
      fetching,
      attesting,
      signIns,
      looks,
      linksTo,
      contribute,
      activeMember,
      joined: (project, member) => {
        const { projects = [] } = SIGHTS[member] ?? {};
        return projects !== "all" && projects.includes(project) && activeMember(member);
      },
      owners,
      everyProject: () => [...here.projects.keys()] as unknown as readonly never[],
      systemOf: () => null,
      systemKnown: () => true,
      demandKnown: () => true,
      redactor: null,
      forgetters: [FILE_SAFETY_PACKAGE.name],
      resting: [],
      clock,
      randomness,
    }),
  );
  value(registerConfidentialReader(members.root, heldInConfidence(capturing)));
  value(registerNewerDocumentsReader(record, newerDocuments(capturing)));

  const derived = value(openFiles(bucket, filesOf, "derived", FILE_SAFETY_PACKAGE.name));
  const start: FileSafetyStart = {
    store: stores.safety,
    capturing,
    raw: rawFiles(capturing),
    derived,
    keyOf: (files, digest) =>
      files === "derived" ? fileKey(filesOf, files, digest, FILE_SAFETY_PACKAGE.name) : fileKey(filesOf, files, digest),
    scanner: scanner.scanner,
    ops: holds.safety,
    record: safetyHold,
    scheduler: schedulerOf(FILE_SAFETY_PACKAGE),
    secrets: value(bindSecretsPackage(credentials.sealed, FILE_SAFETY_PACKAGE.name, [TOOL_KEY])),
    items: value(bindItemPackage(catalog, FILE_SAFETY_PACKAGE.name, [...FILE_SAFETY_ITEMS])),
    provenance,
    contribute,
    activeMember,
    figures: options.figures ?? null,
    clock,
    randomness,
  };
  options.before?.(start);
  const safety = value(startFileSafety(start));
  value(registerUseReader(record, useReader(safety)));

  let taken: CallContext | undefined;
  value(
    provideOp(
      holds.above,
      TAKE_CONTEXT,
      async (ctx) => {
        taken = ctx;
        return { ok: true, value: true };
      },
      null,
      null,
    ),
  );
  await startScheduler(scheduler);

  /** The context of a call by a caller; one of the interface's class comes through the door, which reads the browser. */
  async function as(who: CallerName): Promise<CallContext> {
    if (who === "away" || CALLERS[who]?.class !== "interface") return value(await admitCaller(ops, who));
    const asked = {
      op: "take_context",
      args: null,
      credential: who,
      dryRun: undefined,
      target: undefined,
      password: "given",
    };
    value(await serve(ops, { ...asked, browser: `Mozilla/5.0 (${who})` }));
    if (taken === undefined) throw new Error("the door made no context");
    return taken;
  }

  /** Calls an op as another package would, by a caller: an authored op's answer is what it wrote. */
  async function ask<A, T extends JsonValue, C extends string, N extends Nature>(
    who: CallerName | CallContext,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<Outcome<T, string, { readonly items?: readonly string[] }>> {
    const ctx = typeof who === "string" ? await as(who) : who;
    const answer = (await call(holds.above, ctx, op, args)) as Outcome<Answer<T, N>, string>;
    if (!answer.ok) return answer;
    const written = answer.value as { readonly written?: T };
    return { ok: true, value: (op.description.nature === "authored" ? written.written : answer.value) as T };
  }
  const done = async <A, T extends JsonValue, C extends string, N extends Nature>(
    who: CallerName | CallContext,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<T> => value(await ask(who, op, args));

  /** Runs what is due, firing after firing, until nothing is due any more or the clock would have to move. */
  async function settle(firings = 12): Promise<void> {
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

  /** Has an address captured as a member, unscanned yet, answering its document. */
  async function fetched(
    who: CallerName,
    address: string,
    body: string | Uint8Array,
    type = "text/plain",
  ): Promise<Id<string>> {
    net.on(address, { headers: { "content-type": type }, body });
    const outcome = await done(who, captureAddress, {
      address,
      page: "as_served",
      weighing: FACT,
      purpose: NOTHING,
      archiveSave: "declined",
      signIn: null,
    });
    if (outcome.outcome !== "captured") assert.fail(`not captured: ${JSON.stringify(outcome)}`);
    return outcome.document;
  }

  /** The documents what cites which was flagged to be looked at again, in order. */
  async function flagged(): Promise<readonly string[]> {
    const { cascades } = value(cascadesSetOff(safetyHold, await as("scheduler"), "corpus", null, 100));
    return cascades.map(({ event }) => `${event.cause} ${event.source}`);
  }

  /** Adds a tool of the catalog as its administrator, tested and on, answering it. */
  async function tool(offered: OfferedToolId, given: Partial<ToolAdded> = {}): Promise<SecurityTool> {
    const added = await done("adm", addSecurityTool, await adding(offered, given));
    return done("adm", testSecurityTool, { tool: added.tool });
  }
  async function adding(offered: string, given: Partial<ToolAdded> = {}): Promise<ToolAdded> {
    const listed = await done("adm", toolCatalog, {});
    const entry = listed.offered.find((one) => one.offered === offered);
    return {
      offered,
      region: null,
      host: null,
      settings: {},
      credentials: Object.fromEntries((entry?.credentials ?? []).map((name) => [name, `the ${name}`])),
      seen: entry?.seen ?? "",
      keepingConfirmed: false,
      everyFile: false,
      monthlyBudget: 900,
      ...given,
    };
  }

  return {
    state,
    store,
    stores,
    clock,
    net,
    scanner,
    here,
    start,
    safety,
    capturing,
    captured,
    scheduler,
    derived,
    as,
    ask,
    done,
    settle,
    pass,
    bring,
    fetched,
    flagged,
    tool,
    adding,
    /** A file brought in and scanned. */
    scanned: async (who: CallerName, bytes: Uint8Array | string, given: Partial<FileStated> = {}) => {
      const document = await bring(who, bytes, given);
      await settle();
      return document;
    },
    use: async (who: CallerName, document: Id<string>, file: Sha256Hex | null = null): Promise<FileUse> =>
      value(useOf(safety, await as(who), document, file)),
    /** Why a file is held, or `null` where it is in use. */
    why: async (document: Id<string>, who: CallerName = "ann"): Promise<string | null> => {
      const use = value(useOf(safety, await as(who), document, null));
      return use.use === "held" ? use.why : null;
    },
    shown: (who: CallerName, document: Id<string>, file: string | null = null): Promise<FileSafetyShown> =>
      done(who, fileSafetyOf, { document, file }),
    read: captureReader(safety),
    /** Presents an op's arguments at the door as they come from outside, answering the code it refuses them with. */
    atDoor: async (who: CallerName, op: string, args: unknown): Promise<string> => {
      const answer = await serve(ops, { op, args, credential: who, dryRun: undefined, target: undefined });
      return answer.ok ? "accepted" : answer.code;
    },
    /** Runs the work in a transaction of a package above. */
    inTx: (work: (tx: Transaction) => void): void =>
      void value(
        transact(
          stores.above,
          { producedBy: { component: ABOVE.name, version: "1.0.0" }, actor: actor("ann") },
          (tx) => ({ ok: true as const, value: work(tx) }),
        ),
      ),
    /** What a member's queue holds of file safety's. */
    items: async (who: CallerName): Promise<readonly ReadItem[]> => {
      const reading = value(await readItems(itemReader(catalog), await as(who), 200, new Promise(() => undefined)));
      return reading.producers.flatMap((one) =>
        one.answered
          ? one.items.filter(({ kind }) => kind.owner === FILE_SAFETY_PACKAGE.name)
          : assert.fail(`a producer failed: ${one.failure}`),
      );
    },
    /** One producer's items after a position it answered. */
    itemsAfter: async (who: CallerName, producer: string, after: string | null, limit: number) => {
      const never = new Promise<never>(() => undefined);
      const one = value(await readItemsAfter(itemReader(catalog), await as(who), producer, after, limit, never));
      return one.answered ? one : assert.fail(`a producer failed: ${JSON.stringify(one.failure)}`);
    },
    needs: async (who: CallerName, kind: string, on: string) =>
      needs(holds.above, await as(who), { kind: kind as TargetKind, id: id(on) }),
    purge: (target: Parameters<typeof purge>[2]) => purge(store, value(parseStoreName("oakland-team")), target),
    holdsDerived: (digest: Sha256Hex) => hasFile(derived, digest),
    alarm: () => (alarm === null ? null : at(alarm)),
    fire: () => fire(scheduler),
  };
}

type ToolAdded = Parameters<
  typeof addSecurityTool extends Op<infer A, infer _T, infer _C, infer _N> ? (given: A) => void : never
>[0];

/** Every row of every table of file safety's, as text, for what must be nowhere in it. */
export const everyRow = (w: World): string =>
  JSON.stringify(
    w.state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
      .toArray()
      .map(({ name }) => String(name))
      .filter((name) => name.includes("file_safety"))
      .map((name) => [name, w.state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()]),
  );

/** Work that waits until a case ends it. */
export function heldOpen(): { readonly ended: Promise<void>; end(): void } {
  let end: () => void = () => undefined;
  const ended = new Promise<void>((resolve) => {
    end = resolve;
  });
  return { ended, end: () => end() };
}

/** All the bytes a member was handed. */
export async function collected(bytes: AsyncIterable<Uint8Array>): Promise<Uint8Array> {
  const pieces: Uint8Array[] = [];
  for await (const piece of bytes) pieces.push(piece);
  const whole = new Uint8Array(pieces.reduce((sum, { length }) => sum + length, 0));
  let from = 0;
  for (const piece of pieces) {
    whole.set(piece, from);
    from += piece.length;
  }
  return whole;
}

// ---- arguments ----

export const NOTHING = { question: null, project: null } as const;
export const FACT = { classification: "fact", criticality: "supporting" } as const;
export const PAGE = "https://records.example.gov/minutes/2026-03";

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
