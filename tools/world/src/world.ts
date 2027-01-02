// The world a slice's tests run in: a store over the case's own object, ops with members who call by their names, the
// record, the scheduler, work and items; and what every starter beside this file begins its package over. It starts
// `kernel` alone. Each other package is started by the module of its name, with whatever it rests on, the first time a
// test asks for it: `contentsOf(w)` starts content, and before it capture, file safety, acquisition and the rest.
import assert from "node:assert/strict";
import { keepTime, START, timeless } from "@civicsmith/clock";
import { combine, get } from "@civicsmith/found-jurisdictions";
import type { KeptTexts } from "@civicsmith/intake-text";
import type * as Authority from "@civicsmith/kernel-authority";
import type { Id, Instant, JsonValue, Outcome, TeamSlug } from "@civicsmith/kernel-grammar";
import {
  bindItemPackage,
  createItemCatalog,
  type ItemHold,
  itemProducers,
  itemReader,
  type ReadItem,
  readItemsAfter,
} from "@civicsmith/kernel-notice";
import {
  type Answer,
  admitCaller,
  bindOpsPackage,
  type CallContext,
  createOps,
  type Nature,
  type OffendingItems,
  type Op,
  type PackageOps,
  type ResolvedCaller,
  type RunId,
  type RunSubject,
  registerAssistantGate,
  registerClassResolver,
  registerPasswordCheck,
  registerSightProducer,
  registerSourceKey,
  registerWriteCount,
  type SessionId,
  type Sight,
  serve,
} from "@civicsmith/kernel-ops";
import {
  type BundleType,
  bindRecordPackage,
  createRecord,
  RECORD_PACKAGE,
  type RecordHold,
  registerEveryProjectReader,
  registerProjectReader,
  registerTeamReader,
} from "@civicsmith/kernel-record";
import {
  bindSchedulerPackage,
  createScheduler,
  fire,
  SCHEDULER_PACKAGE,
  type SchedulerHold,
  start as startScheduler,
} from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  type BoundStore,
  bindEveryScope,
  bindPackage,
  type FileKind,
  type FileStore,
  openFiles,
  openStore,
  type PackageDeclaration,
  parseActor,
  parsePackageName,
  parseStoreName,
  purge,
  registerHoldCheck,
  type Scope,
  writesSoFar,
} from "@civicsmith/kernel-store";
import {
  bindWorkPackage,
  createWork,
  registerRoute,
  registerRunReads,
  type WorkHold,
  type WorkRequest,
  wordsForgetters,
} from "@civicsmith/kernel-work";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { PartsReader } from "@civicsmith/substrate-norm-binding";
import type { CasesEnv } from "@civicsmith/workers-test/cases";

export { DAY, HOUR, MINUTE, SECOND, START, type TestClock, WEEK } from "@civicsmith/clock";

/** What an outcome holds; a refusal fails the test and shows itself whole. */
export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused with ${JSON.stringify(outcome)}`);
  return outcome.value;
}
export const actor = (name: string): Actor => value(parseActor(name));
export const id = (text: string): Id<string> => text as Id<string>;
export const at = (milliseconds: number): Instant => new Date(milliseconds).toISOString() as Instant;
export const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
/** A package's declared name, from the words after `@civicsmith/`. */
export const packageName = (words: string) => value(parsePackageName(`@civicsmith/${words}`));

/** Three projects. Ann owns `MINE`, which is hidden and which nobody else ever joined; she owns the others too, and has
 *  bo joined to `TIPS` and cy to `DUES`. Dee joined none. A test changes any of it in `w.here`. */
export const TIPS = id("PROJ-2026-aaaaaaaaaaaaaaaa");
export const DUES = id("PROJ-2026-bbbbbbbbbbbbbbbb");
export const MINE = id("PROJ-2026-cccccccccccccccc");

export type Member = {
  administers: boolean;
  contributes: boolean;
  /** Whether they are still on the team. */
  active: boolean;
  cover: string | null;
};
export type Project = {
  owners: Set<string>;
  joined: Set<string>;
  invited: Set<string>;
  hidden: boolean;
  lastHidden: Instant | null;
  /** Whether it is a counsel matter. */
  counsel: boolean;
  /** Whether nobody but its creator ever joined it, and it is hidden. */
  ownMatter: boolean;
  active: boolean;
};
export const member = (over: Partial<Member> = {}): Member => ({
  administers: false,
  contributes: true,
  active: true,
  cover: null,
  ...over,
});
export const project = (owners: readonly string[], joined: readonly string[] = [], over: Partial<Project> = {}) =>
  ({
    owners: new Set(owners),
    joined: new Set(joined),
    invited: new Set(),
    hidden: false,
    lastHidden: null,
    counsel: false,
    ownMatter: false,
    active: true,
    ...over,
  }) satisfies Project as Project;

/** Who a call is made by: a member by name, in a session they signed in to; a member who is away, or who acts by
 *  something other than a session; the assistant, in a run a member started over a project, a question or the record;
 *  the scheduler; or somebody with no account. */
export type Who =
  | string
  | { readonly away: string }
  | { readonly unsigned: string }
  | { readonly ai: string; readonly over: RunSubject; readonly run?: string }
  | typeof SCHEDULER
  | typeof STRANGER;
export const SCHEDULER = Object.freeze({ scheduler: true } as const);
export const STRANGER = Object.freeze({ stranger: true } as const);
/** The assistant in a run a member started over a project. */
export const aiIn = (project: Id<string>, member = "ann"): Who => ({
  ai: member,
  over: { kind: "project", item: project },
});
export const passwordOf = (member: string): string => `the password of ${member}`;

function resolved(who: Who): ResolvedCaller {
  if (typeof who === "string")
    return { caller: actor(who), class: "interface", actsFor: actor(who), session: `s-${who}` as SessionId };
  if ("away" in who)
    return { caller: actor(who.away), class: "interface", actsFor: actor(who.away), session: null, away: true };
  if ("unsigned" in who)
    return { caller: actor(who.unsigned), class: "interface", actsFor: actor(who.unsigned), session: null };
  if ("ai" in who)
    return {
      caller: actor("ai-1"),
      class: "assistant",
      actsFor: actor(who.ai),
      session: null,
      run: { id: (who.run ?? "RUN-1") as RunId, context: who.over },
    };
  if ("scheduler" in who) return { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null };
  return { caller: actor("stranger"), class: "stranger", actsFor: null, session: null };
}

/** What a test may change of the world before anything starts. */
export type Given = {
  readonly members?: Readonly<Record<string, Member>>;
  readonly projects?: Readonly<Record<string, Project>>;
  /** The packages whose own things rest on documents: the package under test where it registers a resting reader, and
   *  inquiry's or another's where a test limits a document one of theirs rests on. */
  readonly resting?: readonly PackageDeclaration["name"][];
  /** The packages that must give a document up before its expunging ends, beside those this world starts: each registers
   *  what it does as it starts, so one named here is started too. */
  readonly forgetters?: readonly PackageDeclaration["name"][];
  /** The profile of the place the team works in; the test one by default. */
  readonly jurisdiction?: string;
  /** Whether the test starts `slice/find` itself, whose index then takes the text that is read, and which forgets a
   *  document expunged. */
  readonly finds?: boolean;
  /** Whether the test starts `slice/standing-acts` itself, whose pause is then the gate of unattended fetching. */
  readonly standsBehind?: boolean;
  /** The OCR worker that reads a scan, for a test that has one stand in (`OcrClient` of `fleet/ocr-worker`). */
  readonly ocr?: object;
};

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
export type Refusal = { readonly ok: false; readonly code: string } & OffendingItems;

/** A package's holds on the kernel, each made when it is first taken: what a start function is given of its own. */
export type Holds<S extends Scope> = {
  readonly store: BoundStore<S>;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly record: (types?: readonly BundleType[]) => RecordHold;
  readonly work: (kinds: readonly unknown[]) => WorkHold;
  readonly items: (kinds: readonly unknown[]) => ItemHold;
};

export type World = ReturnType<typeof begin>;

/** Begins a world over the object a case runs in. */
export const world = (state: DurableObjectState, env: CasesEnv, given: Given = {}): World => begin(state, env, given);

/** Makes a starter: the function that starts one package in a world the first time it is asked, and afterwards answers
 *  the handle it made. */
export function starter<T>(name: string, make: (w: World) => T): (w: World) => T {
  const made = new WeakMap<World, { readonly value: T }>();
  return (w) => {
    const held = made.get(w);
    if (held !== undefined) return held.value;
    if (w.isRunning()) assert.fail(`${name} was asked for after the first call: name every starter before it`);
    const value = make(w);
    made.set(w, { value });
    return value;
  };
}

/** The office read in a corrected one's place, and what a body is part of: each itself, and part of nothing, until
 *  organisations are started and say so. */
export const readAsOf = starter(
  "the offices read",
  (): { office: (body: EntityId) => EntityId; parts: PartsReader } => ({
    office: (body) => body,
    parts: () => ({ lines: [], removed: [] }),
  }),
);

/** Which texts are kept inside the team: none, until norms are started and say so. */
export const keptOf = starter("the kept texts", (): { texts: KeptTexts } => ({ texts: () => null }));

function begin(state: DurableObjectState, env: CasesEnv, given: Given) {
  const clock = keepTime(START);
  const randomness = { fill: (bytes: Uint8Array): void => void crypto.getRandomValues(bytes) };
  const team = "oakland-team" as TeamSlug;
  const name = value(parseStoreName("oakland-team"));
  const store = value(openStore(state.storage, name, clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));

  /** What is true now, which a test may change at any moment. */
  const here = {
    members: new Map<string, Member>(
      Object.entries(
        given.members ?? { ann: member({ administers: true }), bo: member(), cy: member(), dee: member() },
      ),
    ),
    projects: new Map<string, Project>(
      Object.entries(
        given.projects ?? {
          [TIPS]: project(["ann"], ["bo"]),
          [DUES]: project(["ann"], ["cy"]),
          [MINE]: project(["ann"], [], { hidden: true, lastHidden: at(START), ownMatter: true }),
        },
      ),
    ),
    /** Whether a litigation hold stands: over everything, or over the one thing whose id is given; `null` where that
     *  can't be told. */
    hold: false as boolean | null | string,
    /** The kinds of lawful demand the team's jurisdiction lists. */
    demandKinds: ["records_act_order"] as readonly string[],
    /** Whether a call may see all that the assistant's runs had read: none may until a test says so, as where something of
     *  that is gone for everybody, so that what they propose is there without its words. */
    seesRuns: ((): boolean => false) as (ctx: CallContext) => boolean,
  };
  value(
    registerHoldCheck(store, async (over) =>
      typeof here.hold !== "string" ? here.hold : over.form === "whole" || over.bundle === here.hold,
    ),
  );

  // ---- members, projects, and authority's readers over them ----

  const ofProject = (project: string) => here.projects.get(project);
  const isIn = (one: Project, member: string): boolean =>
    here.members.get(member)?.active === true && (one.owners.has(member) || one.joined.has(member));
  const inOrder = (names: Iterable<string>): readonly Actor[] => [...names].sort().map(actor);
  const sightOf = (caller: ResolvedCaller): Sight => {
    if (caller.class === "stranger") return { projects: [], skeleton: [], administers: false };
    if (caller.actsFor === null) return { projects: "all", skeleton: [], administers: false };
    const who = String(caller.actsFor);
    const all = [...here.projects] as [Id<string>, Project][];
    return {
      projects: all.filter(([, one]) => isIn(one, who)).map(([project]) => project),
      skeleton: all.filter(([, one]) => !isIn(one, who) && one.invited.has(who)).map(([project]) => project),
      administers: caller.class === "interface" && here.members.get(who)?.administers === true,
    };
  };
  const sees = (ctx: CallContext, project: Id<string>): boolean =>
    ctx.sight.projects === "all" || ctx.sight.projects.includes(project);
  const isActive = (member: string): boolean => here.members.get(member)?.active === true;
  const contributes = (member: string): boolean => {
    const one = here.members.get(member);
    return one?.active === true && (one.contributes || one.administers);
  };
  /** Authority's readers, each in the shape its contract gives, over the members and projects of `here`. */
  const authority = {
    contribute: ((ctx) =>
      ctx.class === "interface" && ctx.session !== null && contributes(ctx.caller)) as Authority.ContributeReader,
    position: ((ctx, project) => {
      const one = ofProject(project);
      if (one === undefined) return null;
      if (ctx.class === "interface") {
        if (isIn(one, ctx.caller)) return one.owners.has(ctx.caller) ? "owner" : "joined";
        if (one.invited.has(ctx.caller)) return "invited";
        return one.hidden ? null : "uninvited";
      }
      if (ctx.class === "assistant")
        return ctx.run?.context.kind === "project" && ctx.run.context.item === project && sees(ctx, project)
          ? "joined"
          : null;
      return ctx.class === "stranger" ? null : "uninvited";
    }) as Authority.PositionReader,
    owners: ((project) => {
      const one = ofProject(project);
      if (one === undefined) return null;
      return { owners: inOrder(one.owners), active: inOrder([...one.owners].filter(isActive)) };
    }) as Authority.ProjectReader,
    everyProject: (() => [...here.projects.keys()]) as never as Authority.EveryProjectReader,
    activeMember: ((member: Actor) => isActive(member)) as Authority.ActiveMemberReader,
    memberContributes: ((member) => contributes(member)) as Authority.MemberContributesReader,
    joined: ((project, member) => {
      const one = ofProject(project);
      return one !== undefined && isIn(one, member);
    }) as Authority.JoinedReader,
    hidden: ((project) => {
      const one = ofProject(project);
      return one === undefined ? null : { hidden: one.hidden, lastHidden: one.lastHidden };
    }) as Authority.HiddenReader,
    ownMatter: ((project) => ofProject(project)?.ownMatter ?? true) as Authority.OwnMatterReader,
    counselMatter: ((project) => ofProject(project)?.counsel ?? true) as Authority.CounselMatterReader,
    activeProject: ((project) => ofProject(project)?.active ?? false) as Authority.ActiveProjectReader,
    cover: ((member: Actor) => here.members.get(member)?.cover ?? null) as never as Authority.CoverReader,
    /** Whether a project's own thinking is open to the call: it is in its sight, or anybody may find it. */
    fence: (ctx: CallContext, project: Id<string>): "open" | "fenced" =>
      sees(ctx, project) || ofProject(project)?.hidden === false ? "open" : "fenced",
    sees,
  };

  // ---- the kernel ----

  const ops = createOps<string, string>(clock);
  value(registerWriteCount(ops, () => writesSoFar(store)));
  value(
    registerClassResolver(ops, async (presented): Promise<Outcome<ResolvedCaller, string>> => {
      const caller = resolved(presented as Who);
      const isKnown = caller.actsFor === null || here.members.has(caller.actsFor);
      return isKnown ? { ok: true, value: caller } : { ok: false, code: "credential_unknown" };
    }),
  );
  value(registerSightProducer(ops, (caller) => ({ ok: true, value: sightOf(caller) })));
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(
    registerPasswordCheck(ops, async (ctx, password) =>
      password === passwordOf(ctx.caller) ? { ok: true, value: true } : { ok: false, code: "password_wrong" },
    ),
  );
  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => team));
  value(registerProjectReader(record, authority.owners));
  value(registerEveryProjectReader(record, authority.everyProject));
  const catalog = createItemCatalog();
  const work = createWork(randomness);
  value(registerRunReads(work, { seen: (ctx) => () => here.seesRuns(ctx) || "gone" }));
  /** What packages asked to be done, in the order asked. */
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
  let alarm: number | null = null;
  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      SCHEDULER,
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
      value(bindPackage(store, SCHEDULER_PACKAGE)),
      60 * 60_000,
    ),
  );

  const profile = get((given.jurisdiction ?? "test-port-ellery") as never);
  const combined = combine(profile === null ? [] : [profile]);
  if (!combined.ok) assert.fail("the jurisdiction's profile does not combine");
  const place = { view: combined.view, conflicts: combined.conflicts };

  const bucket = timeless(env.FILES);
  const filesName = value(parseStoreName(`team-${state.id.toString().toLowerCase()}`));

  const held = new Map<PackageDeclaration["name"], Holds<Scope>>();
  /** A package's own holds, the first time and every time after. */
  function holds<S extends Scope>(declaration: PackageDeclaration<S>): Holds<S> {
    const before = held.get(declaration.name);
    if (before !== undefined) return before as Holds<S>;
    const once = <A extends readonly unknown[], T>(make: (...args: A) => T) => {
      let made: { readonly value: T } | undefined;
      return (...args: A): T => {
        made ??= { value: make(...args) };
        return made.value;
      };
    };
    const toStore = once(() => value(bindPackage(store, declaration)));
    const toOps = once(() => value(bindOpsPackage(ops, declaration)));
    const toScheduler = once(() => value(bindSchedulerPackage(scheduler, declaration)));
    const made: Holds<S> = {
      get store() {
        return toStore();
      },
      get ops() {
        return toOps();
      },
      get scheduler() {
        return toScheduler();
      },
      record: once((types: readonly BundleType[] = []) =>
        value(bindRecordPackage(record, scopes[declaration.scope] as never, declaration, types)),
      ),
      work: once((kinds: readonly unknown[]) => value(bindWorkPackage(work, declaration.name, kinds as never))),
      items: once((kinds: readonly unknown[]) => value(bindItemPackage(catalog, declaration.name, kinds as never))),
    };
    held.set(declaration.name, made as unknown as Holds<Scope>);
    return made;
  }
  /** What a starter asks the record through where no package of its own is asking, such as for entities' judge. */
  const nobody: PackageDeclaration<"meaning"> = {
    name: packageName("world-reader"),
    scope: "meaning",
    tables: [],
    idKinds: [],
    dependsOn: [],
  };
  const reader = holds(nobody).record();

  // ---- calls, and time ----

  let whole: CallContext | null = null;
  let starting: Promise<void> | null = null;
  /** Starts the scheduler, as the composition root does once every package has started. The first call does it. */
  const ready = (): Promise<void> => {
    starting ??= (async () => {
      whole = value(await admitCaller(ops, SCHEDULER));
      await startScheduler(scheduler);
    })();
    return starting;
  };
  /** The context a call of this caller carries, for an item that takes one. */
  async function as(who: Who): Promise<CallContext> {
    await ready();
    return value(await admitCaller(ops, who));
  }
  /** Calls an op at the door, as a request from outside does: its arguments go through its parser, and an act that asks
   *  for the member's password is given theirs, or the one named. An act answers what it wrote. */
  async function ask<A, T extends JsonValue, C extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, C, N>,
    args: A,
    more: { readonly password?: string | null; readonly source?: string } = {},
  ): Promise<{ readonly ok: true; readonly value: T } | Refusal> {
    await ready();
    const { password = typeof who === "string" ? passwordOf(who) : null, source = "192.0.2.1" } = more;
    const answer = await serve(ops, {
      op: op.description.name,
      args,
      credential: who,
      dryRun: undefined,
      target: undefined,
      source,
      ...(password === null ? {} : { password }),
    });
    if (!answer.ok) return answer;
    const got = answer.value as unknown as Answer<T, N>;
    return { ok: true, value: (op.description.nature === "authored" ? (got as { written: T }).written : got) as T };
  }
  /** Calls an op that is to be accepted, and answers its value. */
  async function done<A, T extends JsonValue, C extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<T> {
    const answer = await ask(who, op, args);
    return answer.ok ? answer.value : assert.fail(`${op.description.name} refused with ${JSON.stringify(answer)}`);
  }
  /** Calls an op, and answers the code it refuses with, or "accepted". */
  async function refused<A, T extends JsonValue, C extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, C, N>,
    args: A,
    more: { readonly password?: string | null; readonly source?: string } = {},
  ): Promise<string> {
    const answer = await ask(who, op, args, more);
    return answer.ok ? "accepted" : answer.code;
  }

  async function firing(): Promise<void> {
    const report = await fire(scheduler);
    assert.deepEqual(report.threw, [], "a consumer threw");
  }
  /** Runs what is due, firing after firing, until nothing is due or the clock would have to move. */
  async function settle(firings = 80): Promise<void> {
    await ready();
    for (let i = 0; i < firings; i += 1) {
      // What a call left to do arms nothing by itself here, so one firing asks every consumer afresh.
      if (i > 0 && (alarm === null || alarm > clock.now())) return;
      await firing();
    }
  }
  /** Lets time pass, running on the way what falls due. */
  async function pass(milliseconds: number): Promise<void> {
    await ready();
    const until = clock.now() + milliseconds;
    for (let i = 0; i < 600 && alarm !== null && alarm <= until; i += 1) {
      if (alarm > clock.now()) clock.advance(alarm - clock.now());
      await firing();
    }
    if (clock.now() < until) clock.advance(until - clock.now());
  }
  /** What a package puts before a member now. */
  async function items(who: Who, of: PackageDeclaration, limit = 100): Promise<readonly ReadItem[]> {
    const ctx = await as(who);
    const reader = itemReader(catalog);
    const all: ReadItem[] = [];
    for (const { name } of itemProducers(reader).filter(({ owner }) => owner === of.name)) {
      const read = value(await readItemsAfter(reader, ctx, name, null, limit, new Promise(() => {})));
      if (!read.answered) assert.fail(`the items of ${name} were not answered: ${read.failure}`);
      all.push(...read.items);
    }
    return all;
  }

  /** The tables of a package in which a text stands anywhere: none, once it was expunged. */
  function keeps(of: PackageDeclaration, text: string): readonly string[] {
    const words = of.name.replace("@civicsmith/", "").replaceAll("-", "_");
    const { sql } = state.storage;
    return sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
      .toArray()
      .map((row) => String(row.name))
      .filter((table) => table.includes(words))
      .filter((table) =>
        sql
          .exec(`SELECT * FROM "${table}"`)
          .toArray()
          .some((row) => JSON.stringify(row).includes(text)),
      );
  }

  return {
    state,
    store,
    ops,
    clock,
    randomness,
    here,
    team: () => team,
    authority,
    catalog,
    requests,
    /** What a package gave to remove an AI's words, once something the run had read is expunged. */
    forgetterOf: (owner: PackageDeclaration["name"]) =>
      wordsForgetters(work).find((one) => one.owner === owner)?.forget ??
      assert.fail(`${owner} gave nothing that removes them`),
    resting: given.resting ?? [],
    forgetters: given.forgetters ?? [],
    finds: given.finds === true,
    standsBehind: given.standsBehind === true,
    ocr: given.ocr ?? null,
    demandKnown: (kind: string) => here.demandKinds.includes(kind),
    demandKinds: () => here.demandKinds,
    /** The jurisdiction the team works in, with its conflicts; `.view` is the combined profile. */
    jurisdiction: () => place,
    holds,
    recordKernel: record,
    reader,
    /** One of the team's file stores; a package's own space of derived files is opened by its name. */
    files: (kind: FileKind, keeper?: PackageDeclaration["name"]): FileStore =>
      value(
        kind === "derived"
          ? openFiles(bucket, filesName, kind, keeper ?? assert.fail("derived files have a keeper"))
          : openFiles(bucket, filesName, kind),
      ),
    filesName,
    /** The context over the whole record that some packages are given to work by, once the world is running. */
    whole: (): CallContext => whole ?? assert.fail("nothing is asked of the whole record before the first call"),
    isRunning: () => starting !== null,
    ready,
    as,
    ask,
    done,
    refused,
    settle,
    pass,
    items,
    keeps,
    /** Purges the whole store, or the rows of one bundle. */
    purge: async (bundle: string | null): Promise<void> => {
      value(await purge(store, name, bundle === null ? { form: "whole" } : { form: "bundle", bundle: id(bundle) }));
      await settle();
    },
  };
}
