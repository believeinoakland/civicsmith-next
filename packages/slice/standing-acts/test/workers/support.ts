// Helpers shared by the cases run in workerd: every package beneath, bound over the case's own object and started as the
// composition root starts them; callers known by name; an internet that answers as a case has it; and standing acts
// started over them, with stand-ins for the three kinds, kept by a package above that takes each turn as it comes.
import assert from "node:assert/strict";
import { keepTime, START, timeless } from "@civicsmith/clock";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import { CAPTURE_PACKAGE, documentFacts, INFORMATION } from "@civicsmith/intake-capture";
import { FETCH_PACKAGE, startFetch } from "@civicsmith/intake-fetch";
import { captureAddress } from "@civicsmith/intake-gathering";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { expungeDocument, registerDocumentForgetter } from "@civicsmith/intake-withholding";
import type { Id, Instant, JsonValue, Outcome, TeamSlug } from "@civicsmith/kernel-grammar";
import { bindItemPackage, createItemCatalog, itemReader, type ReadItem, readItems } from "@civicsmith/kernel-notice";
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
} from "@civicsmith/kernel-ops";
import { PROVENANCE_PACKAGE, startProvenance } from "@civicsmith/kernel-provenance";
import {
  bindRecordPackage,
  createRecord,
  RECORD_PACKAGE,
  registerEdgeKind,
  registerProjectReader,
  registerTeamReader,
  restrictBundles,
} from "@civicsmith/kernel-record";
import {
  bindSchedulerPackage,
  createScheduler,
  fire,
  heal,
  parsePhase,
  registerConsumer,
  SCHEDULER_PACKAGE,
  arm as setAlarm,
  start as startScheduler,
} from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  bindEveryScope,
  bindPackage,
  declareTable,
  joinTransaction,
  openFiles,
  openStore,
  type PackageDeclaration,
  parseActor,
  parsePackageName,
  parseStoreName,
  type Row,
  read,
  registerHoldCheck,
  run,
  type SqlValue,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";
import {
  type ActId,
  type ActKind,
  type ActKindHold,
  type ActKindSpec,
  type ActPace,
  type ActUptake,
  actFetches,
  armActs,
  closeAddress,
  dueActs,
  type FieldFinding,
  haltAct,
  makeAct,
  noteTurn,
  OPERATIONS_BUNDLES,
  registerActKind,
  registerProjectStanding,
  registerWords,
  registerWorkOrder,
  STANDING_ACTS_ITEMS,
  STANDING_ACTS_PACKAGE,
  type StandingAct,
  type StandingActs,
  type StandingActsStart,
  setGoing,
  startStandingActs,
  stopAct,
  type WordsBeneath,
  type WordsHeld,
} from "../../contract.ts";

export * from "@civicsmith/clock";
export type { CasesEnv };

export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code} ${JSON.stringify(outcome)}`);
  return outcome.value;
}
export const code = (outcome: { readonly ok: boolean; readonly code?: string }): string =>
  outcome.ok ? "accepted" : String(outcome.code);

export const actor = (name: string) => value(parseActor(name));
export const id = (text: string) => text as Id<string>;
export const at = (ms: number) => new Date(ms).toISOString() as Instant;
export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
export const SITE = "https://city.example.org";

/** What the package above keeps of an act beside it, as a kind's own package does: the document it is judged against, its
 *  pace as JSON, what holds it, whether it waits with its project, and words of its own; and the proposals. */
const kept = value(
  declareTable({
    name: "kept",
    mode: "mutable",
    key: ["act"],
    purge: "clear",
    exportClass: "exported",
    derivedFrom: [],
    bundleColumn: "act",
    migrations: [
      {
        step: 1,
        statements: (t) => [
          sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, over TEXT, pace TEXT NOT NULL, holds TEXT, waits INTEGER NOT NULL, words TEXT)`,
        ],
      },
    ],
  }),
);
const proposal = value(
  declareTable({
    name: "proposal",
    mode: "mutable",
    key: ["id"],
    purge: "clear",
    exportClass: "never",
    derivedFrom: [],
    bundleColumn: "project",
    migrations: [
      {
        step: 1,
        statements: (t) => [sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, project TEXT, act TEXT, words TEXT NOT NULL)`],
      },
    ],
  }),
);

/** The package above, which supplies the three kinds and through which the cases call ops. */
const ABOVE: PackageDeclaration<"corpus"> = {
  name: pkg("slice-above"),
  scope: "corpus",
  tables: [kept, proposal],
  idKinds: [],
  dependsOn: [STANDING_ACTS_PACKAGE.name, ...CAPTURE_FAMILY.map(({ name }) => name), LOOKS_PACKAGE.name],
};
/** Whose kind of edge a page's links are written as. */
const TIES: PackageDeclaration<"corpus"> = { ...ABOVE, name: pkg("substrate-ties"), tables: [], dependsOn: [] };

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
  sam: { projects: [HUSH], skeleton: [], administers: false },
  ada: { projects: [TIPS, DUES], skeleton: [], administers: true },
};
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: session("ann"),
  bo: session("bo"),
  cy: session("cy"),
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
export type CallerName = "ann" | "bo" | "cy" | "sam" | "ada" | "run" | "away" | "scheduler";

// ---- fields, and what is wrong with them ----

export type Fields = { readonly [field: string]: JsonValue };
/** What an act of each kind says, where a case doesn't say otherwise. */
export const FIELDS: Readonly<Record<ActKind, Fields>> = {
  watch: { address: `${SITE}/minutes.txt` },
  request: { title: "The budget", description: null, addresses: [`${SITE}/budget.txt`] },
  sweep: { title: "The council's agendas", pages: [`${SITE}/council`] },
};
const WORDS = { watch: [], request: ["title", "description"], sweep: ["title"] } as const;

const faults = (kind: ActKind, fields: unknown): readonly FieldFinding[] => {
  const given = Object(fields) as Fields;
  return Object.keys(FIELDS[kind]).flatMap((field): readonly FieldFinding[] => {
    const text = given[field];
    if (text === undefined) return [{ field, at: null, fault: "malformed" }];
    return typeof text === "string" && (text.trim() === "" || text.includes("\n"))
      ? [{ field, at: null, fault: "blank_or_lines" }]
      : [];
  });
};

// ---- the world ----

/** What a case says of an act it makes: what it is and of which project, and what its kind keeps beside it. */
export type Made = {
  readonly project?: Id<string> | null;
  readonly fields?: Fields;
  readonly from?: ActUptake | null;
  readonly over?: string | null;
  readonly pace?: ActPace;
  readonly words?: string;
};
export const every = (hours: number, ends: Instant | null = null): ActPace => ({ turns: "every", hours, ends });
export type World = Awaited<ReturnType<typeof world>>;

export async function world(state: DurableObjectState, env: CasesEnv) {
  const clock = keepTime(START);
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
    /** Members whose browser was never read, as whom nothing can be sent. */
    unread: new Set<string>(),
    /** What each project's standing is, `null` for one that cannot be told. */
    standing: new Map<string, "open" | "closed" | "deactivated" | null>(),
    serves: new Map<string, "objective_gap" | "aspiration">(),
    hold: false as boolean | null,
    /** What one bundle, or the `whole` store, is answered instead. */
    holds: new Map<string, boolean | null>(),
    /** Who is told any word of something proposed, by its name, where not everybody is. */
    told: new Map<string, WordsBeneath["told"]>(),
    /** The names of what rests on what an AI's run had read. */
    resting: new Set<string>(),
    /** What happens while a hold is asked. */
    asked: null as (() => Promise<void>) | null,
    /** How many acts the package above takes up at once. */
    batch: 25,
  };
  value(
    registerHoldCheck(store, async (target) => {
      await here.asked?.();
      const own = here.holds.get(target.form === "whole" ? target.form : target.bundle);
      return own === undefined ? here.hold : own;
    }),
  );
  value(
    registerClassResolver(
      ops,
      async (presented): Promise<Outcome<ResolvedCaller, string>> => ({
        ok: true,
        value: CALLERS[String(presented)] ?? assert.fail(`nobody is called ${String(presented)}`),
      }),
    ),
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

  const unreachable = async () => ({ ok: false, unanswered: "worker-unreachable" }) as never;
  /** What each address answers, as text. */
  const pages = new Map<string, string>();
  const browser = {
    send: async ({ address }: { readonly address: string }) => {
      const page = pages.get(address);
      if (page === undefined) return { ok: true, status: 404, headers: [], body: null, at: at(clock.now()) };
      const headers = [{ name: "content-type", value: "text/plain" }];
      return { ok: true, status: 200, headers, body: new Response(page).body, at: at(clock.now()) };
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
  const aboveRecord = corpus(ABOVE);
  // The cases limit a document by the record alone, through capture's own holds.
  const [captureStore, captureRecord] = [bound(CAPTURE_PACKAGE), corpus(CAPTURE_PACKAGE, [INFORMATION])];
  const { capturing, withholding, registerFileUse } = startCaptureFamily({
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
    linksTo: value(registerEdgeKind(corpus(TIES), "links_to", "the source of one links to the other")),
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
    forgetters: [ABOVE.name],
    resting: [],
    clock,
    randomness,
  });
  value(registerFileUse(() => ({ use: "released" })));

  const start: StandingActsStart = {
    store: bound(STANDING_ACTS_PACKAGE),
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
  };
  const acts: StandingActs = value(startStandingActs(start));
  value(
    registerProjectStanding(acts, (project) =>
      here.standing.has(project) ? (here.standing.get(project) ?? null) : "open",
    ),
  );
  value(registerWorkOrder(acts, ({ act }) => here.serves.get(act) ?? null));

  // ---- the package above ----

  const aboveScheduler = schedulerOf(ABOVE);
  const rows = (statement: Statement): readonly Row[] => value(read(aboveStore, statement));
  const write = (tx: Transaction, statement: Statement): readonly Row[] => value(run(tx, statement));
  /** Runs work in a transaction of the package above, which a refusal undoes. */
  const within = <T, C extends string>(actorOf: Actor, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> =>
    transact(aboveStore, { producedBy: { component: ABOVE.name, version: "1.0.0" }, actor: actorOf }, work);
  const did = <T>(work: (tx: Transaction) => T): T =>
    value(within(actor("above"), (tx) => ({ ok: true, value: work(tx) })));
  const keptOf = (act: string): Row | null => rows(sql`SELECT * FROM ${kept} WHERE act = ${act}`)[0] ?? null;
  /** Every move told of, as the act stood by then and was called. */
  const moves: (readonly [string, string, string, string])[] = [];
  /** Every act whose words were to be forgotten, as it was called by then. */
  const forgot: (readonly [string, string])[] = [];
  const specOf = (kind: ActKind): ActKindSpec => ({
    kind,
    words: WORDS[kind],
    offers: [stopAct as never],
    faults: (fields) => faults(kind, fields),
    addresses: (fields) => {
      const { address, addresses } = fields as { readonly address?: string; readonly addresses?: readonly string[] };
      return address === undefined ? (addresses ?? []) : [address];
    },
    fetched: (fields) => {
      const { title: _title, description: _description, ...fetched } = fields as Fields;
      return fetched;
    },
    over: (act) => (keptOf(act)?.over ?? null) as ReturnType<ActKindSpec["over"]>,
    pace: ({ act }) => {
      const own = keptOf(act);
      return own === null ? every(24) : (JSON.parse(String(own.pace)) as ActPace);
    },
    withProject: ({ act }) => kind === "sweep" || Number(keptOf(act)?.waits) === 1,
    holds: ({ act }) => (keptOf(act)?.holds ?? null) as ReturnType<ActKindSpec["holds"]>,
    moved: (_, act, move) => void moves.push([act.act, move, act.state, act.called]),
    forget: (open, { act, called }) => {
      const tx = joinTransaction(open, aboveStore);
      forgot.push([act, called]);
      write(tx, sql`UPDATE ${kept} SET words = NULL WHERE act = ${act}`);
      return null;
    },
    arm: async () => void (await setAlarm(aboveScheduler)),
  });
  const holds: Readonly<Record<ActKind, ActKindHold>> = {
    watch: value(registerActKind(acts, specOf("watch"))),
    request: value(registerActKind(acts, specOf("request"))),
    sweep: value(registerActKind(acts, specOf("sweep"))),
  };
  const heldOf = (row: Row): WordsHeld => ({
    project: row.project === null ? null : id(String(row.project)),
    act: row.act === null ? null : (String(row.act) as ActId),
    ...(here.resting.has(String(row.id)) && { rests: true }),
    take: (tx) => {
      write(joinTransaction(tx, aboveStore), sql`DELETE FROM ${proposal} WHERE id = ${String(row.id)}`);
      return null;
    },
  });
  value(
    registerWords(holds.sweep, {
      of: "proposal",
      find: (ctx, item) => {
        const [row] = rows(sql`SELECT * FROM ${proposal} WHERE id = ${item.proposal}`);
        if (row === undefined) return null;
        const { projects } = ctx.sight;
        const sees = row.project === null || projects === "all" || projects.includes(id(String(row.project)));
        return sees ? heldOf(row) : null;
      },
      under: (_ctx, act) =>
        rows(sql`SELECT * FROM ${proposal} WHERE act = ${act} ORDER BY id`).map((row) => ({
          ...heldOf(row),
          told: here.told.get(String(row.id)) ?? "to_all",
        })),
    }),
  );
  // Forgets a document as `slice/operations` is to: its address is closed, every act over it stopped, whoever made it,
  // and what stays names it no longer.
  value(
    registerDocumentForgetter(withholding, ABOVE.name, (open, document) => {
      const [facts = null] = documentFacts(capturing, [document]);
      if (facts !== null && facts.address !== null && facts.limitedTo === null)
        closeAddress(holds.watch, open, facts.address);
      for (const { act } of rows(sql`SELECT act FROM ${kept} WHERE over = ${document}`))
        for (const hold of [holds.watch, holds.request])
          haltAct(hold, open, null, id(String(act)), "document_removed" as string as ForeignCode);
      write(joinTransaction(open, aboveStore), sql`UPDATE ${kept} SET over = NULL WHERE over = ${document}`);
    }),
  );
  /** Every turn the package above took: of which act, as whom. */
  const turns: (readonly [string, string])[] = [];
  const wake = () =>
    Object.values(holds)
      .map((hold) => dueActs(hold, 0).next)
      .reduce((a, b) => (a === null || (b !== null && b < a) ? b : a), null);
  value(
    registerConsumer(aboveScheduler, {
      name: "above-turns",
      phase: value(parsePhase(4)),
      holdsItself: false,
      wake,
      due: wake,
      run: async () => {
        for (const hold of Object.values(holds))
          for (const of of dueActs(hold, here.batch).due) {
            const member = actFetches(hold, of.act) ?? assert.fail("an act that runs may fetch");
            const isUnread = here.unread.has(member);
            if (!isUnread) turns.push([of.act, member]);
            did((tx) =>
              noteTurn(hold, tx, of, isUnread ? { turn: "unsent" } : { turn: "taken", next: null, by: member }),
            );
          }
        return { endedRows: true };
      },
    }),
  );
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
  ): Promise<string> => code(await ask(who, op, args));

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

  /** Makes an act as the package of its kind does: the act, what that keeps beside it, and its turn worked out. */
  async function made(who: CallerName, kind: ActKind, given: Made = {}): Promise<Outcome<StandingAct, string>> {
    const ctx = await as(who);
    const { project = kind === "sweep" ? TIPS : null, fields = {}, from = null, over = null, pace = every(24) } = given;
    const outcome = within(ctx.caller, (tx): Outcome<StandingAct, string> => {
      const act = makeAct(holds[kind], tx, ctx, { project, fields: { ...FIELDS[kind], ...fields }, from });
      if (!act.ok) return act;
      const { act: name } = act.value;
      write(
        tx,
        sql`INSERT INTO ${kept} (act, over, pace, waits, words) VALUES (${name}, ${over}, ${JSON.stringify(pace)}, 0, ${given.words ?? null})`,
      );
      noteTurn(holds[kind], tx, act.value, { turn: "anew" });
      return act;
    });
    if (outcome.ok) await armActs(acts);
    return outcome;
  }
  const make = async (who: CallerName, kind: ActKind, given: Made = {}): Promise<StandingAct> =>
    value(await made(who, kind, given));

  /** Writes an act through the hold of its kind, in a transaction of the package above, and has the alarm set. */
  async function through<T, C extends string>(
    who: CallerName,
    work: (tx: Transaction, ctx: CallContext) => Outcome<T, C>,
  ): Promise<Outcome<T, C>> {
    const ctx = await as(who);
    const outcome = within(ctx.caller, (tx) => work(tx, ctx));
    if (outcome.ok) await armActs(acts);
    return outcome;
  }
  const go = (who: CallerName, kind: ActKind, act: string) =>
    through(who, (tx, ctx) => setGoing(holds[kind], tx, ctx, act, { fields: null, version: null, from: null }));

  return {
    acts,
    holds,
    start,
    state,
    store,
    clock,
    here,
    pages,
    turns,
    moves,
    forgot,
    as,
    ask,
    done,
    refused,
    settle,
    pass,
    made,
    make,
    through,
    go,
    did,
    aboveRecord,
    /** A sweep in force, by an owner of its project. */
    inForce: async (given: Made = {}): Promise<StandingAct> => {
      const { act } = await make("ann", "sweep", given);
      return value(await go("ann", "sweep", act));
    },
    /** Has what the package above keeps of an act changed, and its turn worked out anew. */
    keeps: async (act: StandingAct, given: { readonly [column: string]: SqlValue }): Promise<void> => {
      did((tx) => {
        for (const [column, to] of Object.entries(given)) {
          if (column === "over") write(tx, sql`UPDATE ${kept} SET over = ${to} WHERE act = ${act.act}`);
          if (column === "pace") write(tx, sql`UPDATE ${kept} SET pace = ${to} WHERE act = ${act.act}`);
          if (column === "holds") write(tx, sql`UPDATE ${kept} SET holds = ${to} WHERE act = ${act.act}`);
          if (column === "waits") write(tx, sql`UPDATE ${kept} SET waits = ${to} WHERE act = ${act.act}`);
        }
        noteTurn(holds[act.kind], tx, act, { turn: "anew" });
      });
      await armActs(acts);
    },
    /** Something proposed, of a project or none, and the act taken up from it, where one was. */
    propose: (name: string, project: Id<string> | null, act: string | null, words: string): void =>
      void did((tx) =>
        write(
          tx,
          sql`INSERT OR REPLACE INTO ${proposal} (id, project, act, words) VALUES (${name}, ${project}, ${act}, ${words})`,
        ),
      ),
    /** Has a member capture an address, which answers so, and answers the document. */
    fetched: async (who: CallerName, address: string, body: string): Promise<Id<"INFO">> => {
      pages.set(address, body);
      const outcome = await done(who, captureAddress, {
        address,
        page: "as_served",
        weighing: { classification: "fact", criticality: "supporting" },
        purpose: { question: null, project: null },
        archiveSave: "declined",
        signIn: null,
      });
      if (outcome.outcome !== "captured" && outcome.outcome !== "already_held")
        assert.fail(`not captured: ${JSON.stringify(outcome)}`);
      return outcome.document;
    },
    /** Limits a document to projects by the record alone. */
    limit: async (who: CallerName, document: string, restrictedTo: readonly Id<string>[]): Promise<void> => {
      const ctx = await as(who);
      const reason = "it was given in confidence";
      const asked = { bundles: [id(document)], restrictedTo, projects: [TIPS, DUES, HUSH], reason };
      const by = { producedBy: { component: CAPTURE_PACKAGE.name, version: "1.0.0" }, actor: ctx.caller };
      value(transact(captureStore, by, (tx) => restrictBundles(captureRecord, tx, ctx, asked)));
    },
    expungeDocument: (document: string) =>
      done(
        "ann",
        expungeDocument as never,
        {
          document,
          ground: { ground: "unlawful_to_hold" },
          reason: "it may not be held",
        } as never,
      ),
    /** What is put before a caller here, each producer having answered as its contract asks. */
    items: async (who: CallerName, name: string): Promise<readonly ReadItem[]> => {
      const reading = value(await readItems(itemReader(catalog), await as(who), 200, new Promise(() => undefined)));
      return reading.producers
        .filter(({ producer }) => producer.owner === STANDING_ACTS_PACKAGE.name)
        .flatMap((one) => (one.answered ? one.items : assert.fail(`${one.producer.name} failed with ${one.failure}`)))
        .filter(({ kind }) => String(kind.name) === name);
    },
    /** Has the alarm looked at as any request that reaches the copy does. */
    wake: async (): Promise<void> => void (await heal(scheduler)),
    alarm: () => alarm,
  };
}

const tablesOf = (w: World): readonly string[] =>
  w.state.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_cf\\_%' ESCAPE '\\'")
    .toArray()
    .map(({ name }) => String(name));
/** The tables, of any package, that hold a word anywhere in a row. */
export const holding = (w: World, word: string): readonly string[] =>
  tablesOf(w).filter((name) =>
    JSON.stringify(w.state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(word),
  );
/** The name of one of this package's tables, for what a case writes as a stopped program would have left it. */
export const own = (name: string): string => `corpus__slice_standing_acts__${name}`;
