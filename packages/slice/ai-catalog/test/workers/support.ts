// Helpers shared by the cases run in workerd: the store over the case's own object; authority, credentials and the
// scheduler started as the composition root starts them; this package over them, with fakes of what reaches outside
// and a stand-in for the accounts on its plans; and members and projects made through the contracts.
import assert from "node:assert/strict";
import type { AiTester, Started } from "@civicsmith/fleet-ai-tester";
import { type GatewayProvider, type Keyholder, keyholderLimits } from "@civicsmith/fleet-keyholder";
import type { PassMarks } from "@civicsmith/found-ai-gate";
import {
  AUTHORITY_PACKAGE,
  type Cover,
  claim,
  createProject,
  custodyReader,
  enroll,
  installClaim,
  inviteMember,
  inviteToProject,
  joinProject,
  type ProjectId,
  type ProjectName,
  type ProjectSight,
  registerConfidentialReader,
  registerKeepAway,
  registerMemberSecrets,
  registerPauseReader,
  type SightCode,
  startAuthority,
} from "@civicsmith/kernel-authority";
import {
  CREDENTIALS_PACKAGE,
  firstEntry,
  mintAiCredential,
  openRun,
  type ResolveCode,
  registerQuestionCheck,
  resetPassword,
  runBearers,
  signIn,
  startCredentials,
} from "@civicsmith/kernel-credentials";
import { type Id, type Instant, instantAt, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { MEMBERS_PACKAGE, startMembers } from "@civicsmith/kernel-members";
import {
  type Answer,
  admitCaller,
  bindOpsPackage,
  type CallContext,
  call,
  createOps,
  type Nature,
  type Op,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
} from "@civicsmith/kernel-ops";
import {
  type AlarmHost,
  bindSchedulerPackage,
  createScheduler,
  fire,
  SCHEDULER_PACKAGE,
  start as startScheduler,
} from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  bindPackage,
  openStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  registerHoldCheck,
  run,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import {
  type AccountsOnPlans,
  AI_CATALOG_PACKAGE,
  type AiCatalogReach,
  catalogHeld,
  keepAwayReader,
  registerAccountsOnPlans,
  type SendToService,
  type SignedList,
  startAiCatalog,
} from "../../contract.ts";
import { MARKS, type Reads } from "./gate.ts";
import { listOf } from "./lists.ts";
import { type ListKey, listKey } from "./signing.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code} ${JSON.stringify(outcome)}`);
  return outcome.value;
}
export function refusedWith<T, C extends string, D extends object>(
  outcome: Outcome<T, C, D>,
  code: string,
  label?: string,
): Refusal {
  assert.deepEqual(outcome.ok ? { ok: true } : { ok: false, code: outcome.code }, { ok: false, code }, label);
  return outcome as unknown as Refusal;
}
type Refusal = { readonly [detail: string]: unknown };

export const actor = (name: string): Actor => value(parseActor(name));
export const at = (ms: number): Instant => instantAt(ms, "millisecond");
export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
export const PASSWORD = "a long enough password";
export const QUESTION = "QUES-2026-abcdefgh12345678" as Id<string>;
/** Every limit there is to be told of, for a case that is not about them. */
export const LIMITS = keyholderLimits;
const SCHEDULER = { credential: "the scheduler's own" };
const OPERATOR_TOKEN = "an operator's token of these cases only";
const ONE_TIME = "the one-time password of the install";

/** The codes with which the keyholder does not do what it was asked. */
type Refusing<K extends "tellGateway" | "forgetAtGateway"> = Extract<
  Awaited<ReturnType<Keyholder[K]>>,
  { readonly ok: false }
>["code"];

export type World = Awaited<ReturnType<typeof world>>;

export async function world(
  state: DurableObjectState,
  options: {
    readonly list?: object | string | null;
    readonly signedBy?: ListKey;
    readonly reach?: Partial<AiCatalogReach>;
    /** When the copy starts, where it is not when every case does. */
    readonly now?: number;
    /** The marks in force, where they are not the tests' own for every part. */
    readonly marks?: PassMarks;
    /** Whether nobody registers what accounts do in this package's acts. */
    readonly alone?: true;
    /** The founder's session, where the copy was set up already and starts again over the same store. */
    readonly session?: string;
  } = {},
) {
  let now = options.now ?? Date.UTC(2026, 11, 22, 18, 0);
  const clock = { now: () => now };
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const name = value(parseStoreName("oakland-team"));
  const store = value(openStore(state.storage, name, clock, randomness));
  value(registerHoldCheck(store, async () => false));
  const ops = createOps<ResolveCode, SightCode>(clock);

  const members = value(
    startMembers(
      value(bindPackage(store, MEMBERS_PACKAGE)),
      value(bindOpsPackage(ops, MEMBERS_PACKAGE)),
      clock,
      randomness,
    ),
  );
  const other = value(bindPackage(store, AUTHORITY_PACKAGE));
  const authority = value(
    startAuthority(other, value(bindOpsPackage(ops, AUTHORITY_PACKAGE)), clock, randomness, members.asked),
  );
  const credentialsStore = value(bindPackage(store, CREDENTIALS_PACKAGE));
  const credentials = value(
    startCredentials(
      credentialsStore,
      value(bindOpsPackage(ops, CREDENTIALS_PACKAGE)),
      clock,
      randomness,
      OPERATOR_TOKEN,
      "a seal key of these cases only, long enough",
    ),
  );
  let alarm: number | null = null;
  const alarmHost: AlarmHost = {
    get: async () => alarm,
    set: async (when) => {
      alarm = when;
    },
    remove: async () => {
      alarm = null;
    },
  };
  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      SCHEDULER,
      clock,
      alarmHost,
      value(bindPackage(store, SCHEDULER_PACKAGE)),
      60_000,
    ),
  );

  // ---- what reaches outside ----
  const formLapses = () => at(now + 10 * MINUTE);
  const published: { list: SignedList | null } = { list: null };
  const sent: Parameters<SendToService>[0][] = [];
  const service = { receives: true };
  const tests = {
    started: [] as Parameters<AiTester["start"]>[0][],
    stopped: [] as string[],
    /** Done while the tester is being asked to begin one. */
    starting: async () => {},
    /** What starting answers in place of beginning the test. */
    refuses: null as Extract<Started, { readonly ok: false }>["code"] | null,
    /** Whether the tester is reached when a test is to be stopped. */
    stops: true,
    reads: null as Reads,
    /** Done while the tester is being asked how a test is. */
    meanwhile: async () => {},
  };
  /** The team's gateway by the keyholder: what it was told of and what it was to forget, and how each is answered. */
  const gateway = {
    told: [] as Parameters<Keyholder["tellGateway"]>[0][],
    forgotten: [] as string[],
    tells: "ok" as "ok" | Refusing<"tellGateway">,
    forgets: "ok" as "ok" | Refusing<"forgetAtGateway">,
    /** Done while it is being told. */
    meanwhile: async () => {},
  };
  const reach: AiCatalogReach = {
    fetchList: async () => published.list,
    gateway: {
      tellGateway: async (asked) => {
        gateway.told.push(asked);
        const { tells } = gateway;
        await gateway.meanwhile();
        return tells === "ok"
          ? { ok: true, gateway: `custom-${asked.name}` as GatewayProvider }
          : ({ ok: false, code: tells } as Awaited<ReturnType<Keyholder["tellGateway"]>>);
      },
      forgetAtGateway: async (name) => {
        gateway.forgotten.push(name);
        return gateway.forgets === "ok"
          ? { ok: true }
          : ({ ok: false, code: gateway.forgets } as Awaited<ReturnType<Keyholder["forgetAtGateway"]>>);
      },
    },
    tester: {
      start: async (test) => {
        await tests.starting();
        if (tests.refuses !== null) return { ok: false, code: tests.refuses };
        tests.started.push(test);
        return {
          ok: true,
          value: test.withKey
            ? {
                form: {
                  action: "https://keyholder.example.org/give-test",
                  ticket: test.test,
                  ticketField: "ticket",
                  givenField: "given",
                },
                lapses: formLapses(),
              }
            : null,
        };
      },
      read: async () => {
        const read = tests.reads;
        await tests.meanwhile();
        return read;
      },
      stop: async (test) => {
        if (tests.stops) tests.stopped.push(test);
        return tests.stops;
      },
      version: async () => null,
    },
    send: async (what) => {
      if (!service.receives) return false;
      sent.push(what);
      return true;
    },
    ...options.reach,
  };

  const key = await listKey();
  const shippedList =
    options.list === null
      ? { text: "", signature: "" }
      : await (options.signedBy ?? key).sign(options.list ?? listOf());
  const own = value(bindPackage(store, AI_CATALOG_PACKAGE));
  const root = value(
    startAiCatalog({
      store: own,
      ops: value(bindOpsPackage(ops, AI_CATALOG_PACKAGE)),
      scheduler: value(bindSchedulerPackage(scheduler, AI_CATALOG_PACKAGE)),
      confirmPassword: credentials.confirmPassword,
      clock,
      randomness,
      reach,
      adapters: [
        { name: "north", version: 3 },
        { name: "south", version: 1 },
        { name: "cloud", version: 1 },
        { name: "openai-chat", version: 1 },
      ],
      marks: options.marks ?? MARKS,
      listKeys: [key.line],
      shippedList,
    }),
  );
  /** What the accounts were told of this package's acts, in the order told, and whether they fail at it. */
  const accounts = {
    told: [] as string[],
    fails: false,
    /** Whether no key of theirs is left at the gateway. */
    keysGone: true,
    /** Done while what a list did to accounts is being settled. */
    settling: async () => {},
  };
  const tell = (what: string) => {
    if (accounts.fails) throw new TypeError("the accounts could not do their part");
    accounts.told.push(what);
  };
  const onPlans: AccountsOnPlans = {
    listTaken: (_, plans) => tell(`list taken with ${plans.length} plans`),
    planGone: (_, { plan, aiName, by }) => tell(`${plan} of ${aiName} gone by ${by}`),
    doorChanged: (_, { plan, by }) => tell(`${plan} known by another name, by ${by}`),
    keysGone: () => accounts.keysGone,
    settled: async (ctx) => {
      tell(`settled by ${ctx?.caller ?? "none"}`);
      await accounts.settling();
    },
  };
  if (options.alone !== true) value(registerAccountsOnPlans(root, onPlans));

  // ---- the rest of the composition root ----
  value(
    registerClassResolver(ops, async (presented) =>
      presented === SCHEDULER
        ? {
            ok: true,
            value: { caller: actor("machine:scheduler"), class: "scheduler", actsFor: null, session: null },
          }
        : credentials.resolver(presented),
    ),
  );
  value(registerSightProducer(ops, authority.sight));
  value(registerMemberSecrets(members.root, credentials.secrets));
  value(registerKeepAway(authority.root, keepAwayReader(root)));
  for (const kind of ["watch", "sweep"] as const) value(registerPauseReader(members.root, kind, async () => []));
  value(registerConfidentialReader(members.root, async () => 0));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(registerQuestionCheck(credentials.root, async (_ctx, item) => item === QUESTION));
  const desk = value(
    bindOpsPackage(ops, {
      name: value(parsePackageName("@civicsmith/desk")),
      scope: "head",
      tables: [],
      idKinds: [],
      dependsOn: [MEMBERS_PACKAGE, AUTHORITY_PACKAGE, CREDENTIALS_PACKAGE, AI_CATALOG_PACKAGE].map((one) => one.name),
    }),
  );
  await startScheduler(scheduler);

  const admit = async (credential: unknown): Promise<CallContext> => value(await admitCaller(ops, credential));
  async function act<A, T extends JsonValue, C extends string, N extends Nature>(
    credential: unknown,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<Outcome<Answer<T, N>, string>> {
    return call(desk, await admit(credential), op, args) as Promise<Outcome<Answer<T, N>, string>>;
  }
  async function done<A, T extends JsonValue, C extends string>(
    credential: unknown,
    op: Op<A, T, C, "authored">,
    args: A,
  ): Promise<T> {
    return (value(await act(credential, op, args)) as { readonly written: T }).written;
  }
  async function look<A, T extends JsonValue, C extends string>(
    credential: unknown,
    op: Op<A, T, C, "look">,
    args: A,
  ): Promise<T> {
    return value(await act(credential, op, args)) as T;
  }

  const signedIn = async (handle: string) =>
    (await done(undefined, signIn, { handle, password: PASSWORD, computer: "own" })).session;
  if (options.session === undefined) {
    value(installClaim(members.root, ONE_TIME));
    await done(undefined, claim, { oneTime: ONE_TIME, handle: "fay", password: PASSWORD });
  }
  /** The founder, an administrator. */
  let fay = options.session ?? (await signedIn("fay"));

  async function member(handle: string): Promise<string> {
    const made = await done(fay, inviteMember, {
      cover: `cover of ${handle}` as Cover,
      capabilities: ["contribute", "create_projects"],
    });
    await done(undefined, enroll, { invitation: made.secret, handle, password: PASSWORD });
    return signedIn(handle);
  }
  const project = async (owner: string, called: string, sight: ProjectSight = "discoverable"): Promise<ProjectId> =>
    (await done(owner, createProject, { name: called as ProjectName, sight })).project;
  async function join(where: ProjectId, owner: string, handle: string, session: string) {
    await done(owner, inviteToProject, { project: where, member: actor(handle) });
    await done(session, joinProject, { project: where });
  }

  /** A run's bearer for a member, over a question or a project. */
  async function assistant(session: string, over?: ProjectId): Promise<string> {
    const credential = await done(session, mintAiCredential, { principal: "self", scope: "look", days: 30 });
    const run = await done(session, openRun, {
      credential: credential.id,
      context: over === undefined ? { kind: "question", item: QUESTION } : { kind: "project", item: over },
    });
    return value(runBearers(credentials.root).issue(run.id)).bearer;
  }

  /** Writes over the team's keep-away, or the list held, what does not read, as no call through a contract does. */
  function spoil(what: "kept_away" | "list" = "kept_away"): void {
    const named = what === "list" ? "list_held" : "team_setting";
    const table = AI_CATALOG_PACKAGE.tables.find((one) => String(one.name) === named);
    assert.ok(table !== undefined);
    const producedBy = { component: AI_CATALOG_PACKAGE.name, version: "0" };
    value(
      transact(own, { producedBy, actor: actor("intruder") }, (tx) => {
        value(
          run(
            tx,
            what === "list"
              ? sql`UPDATE ${table} SET text = ${"{"}`
              : sql`UPDATE ${table} SET value = ${"{"} WHERE name = ${"kept_away"}`,
          ),
        );
        return { ok: true, value: true } as const;
      }),
    );
  }
  /** Runs what joins a transaction, in one of another package's: here the desk's own store stands for that. */
  const joined = (work: (tx: Transaction) => void): void => {
    const producedBy = { component: AUTHORITY_PACKAGE.name, version: "0" };
    value(
      transact(other, { producedBy, actor: actor("fay") }, (tx) => {
        work(tx);
        return { ok: true, value: true } as const;
      }),
    );
  };

  return {
    spoil,
    joined,
    get fay() {
      return fay;
    },
    /** Passes longer than a session lasts unused, and signs the founder in again. */
    later: async (ms: number) => {
      now += ms;
      fay = await signedIn("fay");
    },
    /** Lets the founder in where a copy was put back and nobody has a password yet. */
    enter: async () => {
      const ctx = await admit(OPERATOR_TOKEN);
      const by = { producedBy: { component: AI_CATALOG_PACKAGE.name, version: "0" }, actor: ctx.caller };
      const entry = firstEntry(credentials.root, custodyReader(members.root));
      const { link } = value(transact(own, by, (tx) => entry.letIn(tx, ctx, actor("fay"))));
      await done(undefined, resetPassword, { link, password: PASSWORD });
      fay = await signedIn("fay");
    },
    store,
    root,
    held: catalogHeld(root),
    accounts,
    published,
    key,
    sent,
    service,
    tests,
    gateway,
    admit,
    act,
    done,
    look,
    member,
    project,
    join,
    assistant,
    kept: keepAwayReader(root),
    now: () => now,
    pass: (ms: number) => {
      now += ms;
    },
    /** Passes time and fires the alarm. */
    fire: async (after = 0) => {
      now += after;
      const report = await fire(scheduler);
      assert.deepEqual(report.threw, []);
      return report.ran.map(String);
    },
  };
}
