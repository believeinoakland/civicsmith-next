// Helpers shared by the cases run in workerd: the store over the case's own object; authority, credentials, instance,
// the scheduler and the catalog started as the composition root starts them; this package over them, with fakes of what reaches
// outside; and members, projects and accounts made through the contracts.
import assert from "node:assert/strict";
import type { AiTester, Started } from "@civicsmith/fleet-ai-tester";
import { type ConnectionName, type GatewayProvider, keyholderLimits, type Receipt } from "@civicsmith/fleet-keyholder";
import type { PassMarks } from "@civicsmith/found-ai-gate";
import {
  AUTHORITY_PACKAGE,
  type Cover,
  claim,
  createProject,
  custodyReader,
  deactivateMember,
  enroll,
  hiddenReader,
  installClaim,
  inviteMember,
  inviteToProject,
  joinedReader,
  joinProject,
  type ProjectId,
  type ProjectName,
  type ProjectSight,
  projectReader,
  registerConfidentialReader,
  registerKeepAway,
  registerMemberSecrets,
  registerPauseReader,
  type SightCode,
  startAuthority,
} from "@civicsmith/kernel-authority";
import {
  bindSecretsPackage,
  CREDENTIALS_PACKAGE,
  mintAiCredential,
  openRun,
  type ResolveCode,
  registerQuestionCheck,
  runBearers,
  type SealedSecret,
  type SecretPurpose,
  sealedSecrets,
  signIn,
  startCredentials,
} from "@civicsmith/kernel-credentials";
import { type Id, type Instant, instantAt, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { INSTANCE_PACKAGE, startInstance } from "@civicsmith/kernel-instance";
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
  purge,
  read,
  registerHoldCheck,
  run,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import {
  AI_CATALOG_PACKAGE,
  type AiCatalogReach,
  type AiPlanId,
  keepAwayReader,
  type OwnerGiven,
  type Recipient,
  type SendToService,
  type SignedList,
  startAiCatalog,
} from "@civicsmith/slice-ai-catalog";
import {
  AI_ACCOUNTS_PACKAGE,
  AI_PROGRAM_LOAN_PURPOSE,
  AI_PROGRAM_SIGN_IN_PURPOSE,
  type AiAccount,
  type AiAccountsReach,
  accountsForWork,
  type CallMade,
  type Chosen,
  type ConnectionGiven,
  confirmKeyEntered,
  connectAccount,
  type KeyPlace,
  type OpeningSent,
  type ProviderTrouble,
  startAiAccounts,
  suggestionsReader,
  switchAccount,
  type UseAsked,
  type UseHoldId,
} from "../../contract.ts";
import { MARKS, type Reads } from "./gate.ts";
import { KEYS, listOf, NORTH } from "./lists.ts";
import { fakeKeyholder, fakePrograms, PLANTED } from "./routes.ts";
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
export const OTHER_QUESTION = "QUES-2026-zyxwvuts87654321" as Id<string>;
export { PLANTED };
/** Every limit there is to be told of, for a case that is not about them. */
export const LIMITS = keyholderLimits;
/** What admits the context of a member who is away, as the package that asks their question again makes it. */
export class Away {
  readonly member: Actor;
  constructor(handle: string) {
    this.member = actor(handle);
  }
}
const SCHEDULER = { credential: "the scheduler's own" };
const ONE_TIME = "the one-time password of the install";

export type World = Awaited<ReturnType<typeof world>>;

export async function world(
  state: DurableObjectState,
  options: {
    readonly list?: object | string | null;
    readonly signedBy?: ListKey;
    readonly reach?: Partial<AiAccountsReach & AiCatalogReach>;
    /** When the copy starts, where it is not when every case does. */
    readonly now?: number;
    readonly sealKey?: unknown;
    /** The marks in force, where they are not the tests' own for every part. */
    readonly marks?: PassMarks;
    /** The purposes this package kept secrets for, where a case is of an earlier release. */
    readonly purposes?: readonly SecretPurpose[];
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
  const authority = value(
    startAuthority(
      value(bindPackage(store, AUTHORITY_PACKAGE)),
      value(bindOpsPackage(ops, AUTHORITY_PACKAGE)),
      clock,
      randomness,
      members.asked,
    ),
  );
  const credentialsStore = value(bindPackage(store, CREDENTIALS_PACKAGE));
  const credentials = value(
    startCredentials(
      credentialsStore,
      value(bindOpsPackage(ops, CREDENTIALS_PACKAGE)),
      clock,
      randomness,
      "an operator's token of these cases only",
      "sealKey" in options ? options.sealKey : "a seal key of these cases only, long enough",
    ),
  );
  value(
    startInstance(
      value(bindPackage(store, INSTANCE_PACKAGE)),
      value(bindOpsPackage(ops, INSTANCE_PACKAGE)),
      async () => [],
      clock,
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
  const keys = new Map<string, string>();
  const gateway = {
    answers: true,
    removed: [] as string[],
    /** Done while a place is being emptied. */
    meanwhile: async () => {},
  };
  /** How the team's gateway is told of its own AIs, and what it was to forget. */
  const ownAis = {
    tells: "ok" as "ok" | "gateway-not-granted" | "gateway-unavailable",
    forgets: "ok" as "ok" | "gateway-not-granted",
    forgotten: [] as string[],
  };
  const formLapses = () => at(now + 10 * MINUTE);
  const programs = fakePrograms(clock);
  const holder = fakeKeyholder(clock);
  const published: { list: SignedList | null } = { list: null };
  const sent: Parameters<SendToService>[0][] = [];
  const service = { receives: true };
  const tests = {
    started: [] as Parameters<AiTester["start"]>[0][],
    stopped: [] as string[],
    /** What starting answers in place of beginning the test. */
    refuses: null as Extract<Started, { readonly ok: false }>["code"] | null,
    /** Whether the tester is reached when a test is to be stopped. */
    stops: true,
    reads: null as Reads,
  };
  const reach: AiAccountsReach & AiCatalogReach = {
    keys: {
      form: async (place) =>
        gateway.answers
          ? {
              ok: true,
              value: {
                form: {
                  action: "https://keys.example.org/give",
                  ticket: place,
                  ticketField: "ticket",
                  givenField: "given",
                },
                lapses: formLapses(),
              },
            }
          : { ok: false, code: "key_store_unavailable" },
      held: async (place) => (gateway.answers ? keys.has(place) : null),
      remove: async (place) => {
        if (!gateway.answers) return { ok: false, code: "key_store_unavailable" };
        await gateway.meanwhile();
        gateway.removed.push(place);
        keys.delete(place);
        return { ok: true, value: true };
      },
    },
    programs: programs.client,
    keyholder: holder.client,
    federated: [],
    references: async ({ store: where }) => where === "vault",
    fetchList: async () => published.list,
    gateway: {
      tellGateway: async ({ name }) =>
        ownAis.tells === "ok"
          ? { ok: true, gateway: `custom-${name}` as GatewayProvider }
          : { ok: false, code: ownAis.tells },
      forgetAtGateway: async (name) => {
        if (ownAis.forgets !== "ok") return { ok: false, code: ownAis.forgets };
        ownAis.forgotten.push(`custom-${name}`);
        return { ok: true };
      },
    },
    tester: {
      start: async (test) => {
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
      read: async () => tests.reads,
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
  const catalogStore = value(bindPackage(store, AI_CATALOG_PACKAGE));
  const catalog = value(
    startAiCatalog({
      store: catalogStore,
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
  const own = value(bindPackage(store, AI_ACCOUNTS_PACKAGE));
  const secrets = value(
    bindSecretsPackage(
      credentials.sealed,
      AI_ACCOUNTS_PACKAGE.name,
      options.purposes ?? [AI_PROGRAM_SIGN_IN_PURPOSE, AI_PROGRAM_LOAN_PURPOSE],
    ),
  );
  const root = value(
    startAiAccounts({
      catalog,
      store: own,
      ops: value(bindOpsPackage(ops, AI_ACCOUNTS_PACKAGE)),
      scheduler: value(bindSchedulerPackage(scheduler, AI_ACCOUNTS_PACKAGE)),
      secrets,
      confirmPassword: credentials.confirmPassword,
      clock,
      randomness,
      reach,
      joined: joinedReader(authority.root),
      hidden: hiddenReader(authority.root),
      projects: projectReader(authority.root),
      custody: custodyReader(members.root),
    }),
  );
  const seam = accountsForWork(root);

  // ---- the rest of the composition root ----
  value(
    registerClassResolver(ops, async (presented) =>
      presented === SCHEDULER
        ? {
            ok: true,
            value: { caller: actor("machine:scheduler"), class: "scheduler", actsFor: null, session: null },
          }
        : presented instanceof Away
          ? {
              ok: true,
              value: {
                caller: presented.member,
                class: "interface",
                actsFor: presented.member,
                session: null,
                away: true,
              },
            }
          : credentials.resolver(presented),
    ),
  );
  value(registerSightProducer(ops, authority.sight));
  value(registerMemberSecrets(members.root, credentials.secrets));
  value(registerKeepAway(authority.root, keepAwayReader(catalog)));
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
      dependsOn: [
        MEMBERS_PACKAGE,
        AUTHORITY_PACKAGE,
        CREDENTIALS_PACKAGE,
        INSTANCE_PACKAGE,
        AI_CATALOG_PACKAGE,
        AI_ACCOUNTS_PACKAGE,
      ].map((one) => one.name),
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

  /** Connects an account by a key, which its browser puts in the store, and turns it on, unless a case says otherwise. */
  async function account(
    session: string,
    owner: OwnerGiven,
    given: {
      readonly plan?: AiPlanId;
      readonly name?: string;
      readonly given?: ConnectionGiven;
      readonly told?: readonly Recipient[];
      readonly on?: boolean;
    } = {},
  ): Promise<AiAccount> {
    const { account: begun } = await done(session, connectAccount, {
      owner,
      plan: given.plan ?? KEYS,
      name: given.name ?? "An account",
      password: PASSWORD,
      given: given.given ?? { way: "key" },
      told: given.told ?? [NORTH],
      limitsTold: LIMITS,
    });
    let made = begun;
    if (begun.keyDue !== null && begun.way === "key") {
      keys.set(begun.keyDue, PLANTED);
      made = await done(session, confirmKeyEntered, { account: begun.account });
    }
    return given.on === false ? made : done(session, switchAccount, { account: made.account, on: true });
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

  let acts = 0;
  /** What a member's own question asks for, changed as a case says. */
  const asked = (who: string, change: Partial<UseAsked> = {}): UseAsked => {
    acts += 1;
    return {
      for: actor(who),
      act: `act-${acts}`,
      part: "ask",
      use: change.part ?? "ask",
      project: null,
      present: true,
      agreed: [],
      instead: null,
      room: { tokens: 1000, calls: 2 },
      ...change,
    } as UseAsked;
  };
  const choose = async (session: unknown, ask: UseAsked) => seam.choose(await admit(session), ask);

  /** The connecting a call under a hold would present now, as `credential` answers it. */
  function connecting(hold: UseHoldId): number {
    return Number(paying(hold)?.generation ?? 0);
  }
  /** The account that pays for a hold, as its row has it. */
  function paying(hold: UseHoldId) {
    const [holds, accounts] = ["use_hold", "account"].map((name) =>
      AI_ACCOUNTS_PACKAGE.tables.find((one) => String(one.name) === name),
    );
    assert.ok(holds !== undefined && accounts !== undefined);
    const [row] = value(
      read(
        own,
        sql`SELECT generation, owner FROM ${accounts} WHERE account = (SELECT account FROM ${holds} WHERE hold = ${hold})`,
      ),
    );
    return row;
  }
  /** Reports a provider's trouble under a hold, of what its account presents now. */
  const trouble = (hold: UseHoldId, what: ProviderTrouble) => seam.trouble(hold, connecting(hold), what);

  let calls = 0;
  type Change = Partial<Omit<CallMade, "opening">> & {
    readonly opening?: (Omit<OpeningSent, "for"> & Partial<Pick<OpeningSent, "for">>) | null;
  };
  /** A call reported under a hold, changed as a case says; the statement it carried is the one its account's owner has. */
  const made = (hold: UseHoldId, { opening, ...change }: Change = {}): CallMade => {
    calls += 1;
    const whom = String(paying(hold)?.owner).startsWith("member:") ? "one_member" : "group_of_members";
    return {
      hold,
      call: `call-${calls}`,
      connecting: connecting(hold),
      at: at(now),
      metered: { input: 100, output: 50, cache_read: null, cache_write: null, cache_write_long: null, search: null },
      cost: null,
      answeredBy: null,
      ended: "answered",
      charged: "account",
      opening: opening == null ? null : { for: whom, ...opening },
      ...change,
    };
  };
  /** Chooses for a member's question, makes one call and ends the step. */
  async function used(session: string, who: string, change: Change = {}, ask: Partial<UseAsked> = {}) {
    const chosen: Chosen = value(await choose(session, asked(who, ask)));
    value(seam.count(made(chosen.hold, change)));
    seam.end(chosen.hold);
    return chosen;
  }

  /** Everything this package's tables hold and the catalog's, as text. */
  const everything = (): string =>
    JSON.stringify(
      (
        [
          [AI_ACCOUNTS_PACKAGE, own],
          [AI_CATALOG_PACKAGE, catalogStore],
        ] as const
      ).flatMap(([{ tables }, held]) =>
        tables.map((table) => [table.name, value(read(held, sql`SELECT * FROM ${table}`))]),
      ),
      (_key, held) => (typeof held === "bigint" ? String(held) : held),
    );

  /** Alters rows as no call through a contract does: a setting that no longer reads, and what is sealed. */
  function spoil(what: "keep_away" | "sealed"): void {
    const [where, by, from] =
      what === "keep_away"
        ? ([catalogStore, AI_CATALOG_PACKAGE, "team_setting"] as const)
        : ([credentialsStore, CREDENTIALS_PACKAGE, "sealed_secrets"] as const);
    const table = by.tables.find((one) => String(one.name) === from);
    assert.ok(table !== undefined);
    const statement =
      what === "keep_away"
        ? sql`UPDATE ${table} SET value = ${"{"} WHERE name = ${"kept_away"}`
        : sql`UPDATE ${table} SET subject = ${"another"}`;
    const producedBy = { component: by.name, version: "0" };
    value(
      transact(where, { producedBy, actor: actor("intruder") }, (tx) => {
        value(run(tx, statement));
        return { ok: true, value: true } as const;
      }),
    );
  }

  /** The receipt that the browser brings back once a person has signed in, or entered their token, with the keyholder. */
  const receiptFor = (connection: string): { readonly connection: ConnectionName; readonly receipt: Receipt } =>
    holder.given(connection as ConnectionName);

  return {
    spoil,
    receiptFor,
    get fay() {
      return fay;
    },
    /** Passes longer than a session lasts unused, and signs the founder in again. */
    later: async (ms: number) => {
      now += ms;
      fay = await signedIn("fay");
    },
    ops,
    store,
    root,
    secrets,
    seam,
    ownAis,
    keys,
    gateway,
    programs,
    holder,
    published,
    key,
    sent,
    service,
    tests,
    admit,
    act,
    done,
    look,
    member,
    signedIn,
    project,
    join,
    account,
    assistant,
    asked,
    choose,
    made,
    trouble,
    used,
    everything,
    suggests: suggestionsReader(root),
    kept: keepAwayReader(catalog),
    scheduler: SCHEDULER,
    now: () => now,
    pass: (ms: number) => {
      now += ms;
    },
    alarm: () => alarm,
    /** Passes time and fires the alarm. */
    fire: async (after = 0) => {
      now += after;
      const report = await fire(scheduler);
      assert.deepEqual(report.threw, []);
      return report.ran.map(String);
    },
    /** What is sealed for this package and not destroyed. */
    sealed: (): readonly SealedSecret[] => sealedSecrets(secrets).filter((secret) => secret.destroyed === null),
    purge: async (bundle: ProjectId) => value(await purge(store, name, { form: "bundle", bundle })),
    /** Deactivates a member, by the founder. */
    leave: (handle: string) => done(fay, deactivateMember, { member: actor(handle), reason: null }),
    place: (one: AiAccount): KeyPlace => {
      assert.ok(one.place !== null);
      return one.place;
    },
  };
}
