// The kernel this package's tests run over: a store in the case's own object, ops with members who call by their names,
// the record, the scheduler, work and items. `world.ts` starts everything else over it.
import assert from "node:assert/strict";
import { keepTime, START, timeless } from "@civicsmith/clock";
import { combine, get } from "@civicsmith/found-jurisdictions";
import type * as Authority from "@civicsmith/kernel-authority";
import { bindDimensionPackage, createDimensions } from "@civicsmith/kernel-dimension";
import type { Id, Instant, JsonValue, Outcome, TeamSlug } from "@civicsmith/kernel-grammar";
import {
  bindItemPackage,
  createItemCatalog,
  type ItemHold,
  itemProducers,
  itemReader,
  type ProducerReading,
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
  registerHoldCheck,
  type Scope,
} from "@civicsmith/kernel-store";
import {
  bindWorkPackage,
  createWork,
  leftWordsTakers,
  registerRoute,
  registerRunReads,
  type WorkHold,
  type WorkRequest,
  wordsForgetters,
} from "@civicsmith/kernel-work";
import type { CasesEnv } from "@civicsmith/workers-test/cases";

export { DAY, HOUR, MINUTE, START, WEEK } from "@civicsmith/clock";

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
export const packageName = (words: string) => value(parsePackageName(`@civicsmith/${words}`));

/** Ann administers, and owns the three projects. Bo joined `TIPS` and cy `DUES`; `MINE` is hidden and nobody else is in
 *  it; dee joined none. A test changes any of it in `w.here`. */
export const TIPS = id("PROJ-2026-aaaaaaaaaaaaaaaa");
export const DUES = id("PROJ-2026-bbbbbbbbbbbbbbbb");
export const MINE = id("PROJ-2026-cccccccccccccccc");

export type Member = { administers: boolean; contributes: boolean; active: boolean };
export type Project = { owners: Set<string>; joined: Set<string>; hidden: boolean; active: boolean };
export const member = (over: Partial<Member> = {}): Member => ({
  administers: false,
  contributes: true,
  active: true,
  ...over,
});
const project = (joined: readonly string[], hidden = false): Project => ({
  owners: new Set(["ann"]),
  joined: new Set(joined),
  hidden,
  active: true,
});

/** Who a call is made by: a member by name, in their own session; the assistant, in a run a member started over a
 *  project; or the scheduler. */
export type Who = string | { readonly ai: string; readonly over: Id<string> } | typeof SCHEDULER;
export const SCHEDULER = Object.freeze({ scheduler: true } as const);
export const passwordOf = (member: string): string => `the password of ${member}`;

function resolved(who: Who): ResolvedCaller {
  if (typeof who === "string")
    return { caller: actor(who), class: "interface", actsFor: actor(who), session: `s-${who}` as SessionId };
  if ("ai" in who)
    return {
      caller: actor("ai-1"),
      class: "assistant",
      actsFor: actor(who.ai),
      session: null,
      run: { id: "RUN-1" as RunId, context: { kind: "project", item: who.over } },
    };
  return { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null };
}

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
export type Refusal = { readonly ok: false; readonly code: string } & OffendingItems;

/** A package's holds on the kernel, each made when it is first taken. */
export type Holds<S extends Scope> = {
  readonly store: BoundStore<S>;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly record: (types?: readonly BundleType[]) => RecordHold;
  readonly work: (kinds: readonly unknown[]) => WorkHold;
  readonly items: (kinds: readonly unknown[]) => ItemHold;
};

export type Kernel = ReturnType<typeof kernel>;

export function kernel(state: DurableObjectState, env: CasesEnv) {
  const clock = keepTime(START);
  const randomness = { fill: (bytes: Uint8Array): void => void crypto.getRandomValues(bytes) };
  const team = "oakland-team" as TeamSlug;
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));

  /** What is true now, which a test may change at any moment. */
  const here = {
    members: new Map<string, Member>([
      ["ann", member({ administers: true })],
      ["bo", member()],
      ["cy", member()],
      ["dee", member()],
    ]),
    projects: new Map<string, Project>([
      [TIPS, project(["bo"])],
      [DUES, project(["cy"])],
      [MINE, project([], true)],
    ]),
    /** Whether a litigation hold stands: over everything, or over the one thing whose id is given; `null` where that
     *  can't be told. */
    hold: false as boolean | null | string,
    /** Who may not see all that the assistant's runs had read: something of it is gone. */
    blind: new Set<string>(),
    demandKinds: ["records_act_order"] as readonly string[],
    /** The zone the team's days are read in. */
    zone: "America/Los_Angeles" as string | null,
  };
  value(
    registerHoldCheck(store, async (over) =>
      typeof here.hold !== "string" ? here.hold : over.form === "whole" || over.bundle === here.hold,
    ),
  );

  // ---- members, projects, and authority's readers over them ----

  const isActive = (member: string): boolean => here.members.get(member)?.active === true;
  const isIn = (one: Project, member: string): boolean =>
    isActive(member) && (one.owners.has(member) || one.joined.has(member));
  const inOrder = (names: Iterable<string>): readonly Actor[] => [...names].sort().map(actor);
  const sightOf = (caller: ResolvedCaller): Sight => {
    if (caller.actsFor === null) return { projects: "all", skeleton: [], administers: false };
    const who = String(caller.actsFor);
    const all = [...here.projects] as [Id<string>, Project][];
    return {
      projects: all.filter(([, one]) => isIn(one, who)).map(([project]) => project),
      skeleton: [],
      administers: caller.class === "interface" && here.members.get(who)?.administers === true,
    };
  };
  const sees = (ctx: CallContext, project: Id<string>): boolean =>
    ctx.sight.projects === "all" || ctx.sight.projects.includes(project);
  const contributes = (member: string): boolean => {
    const one = here.members.get(member);
    return one?.active === true && (one.contributes || one.administers);
  };
  const authority = {
    contribute: ((ctx) =>
      ctx.class === "interface" && ctx.session !== null && contributes(ctx.caller)) as Authority.ContributeReader,
    position: ((ctx, project) => {
      const one = here.projects.get(project);
      if (one === undefined) return null;
      if (ctx.class === "assistant")
        return ctx.run?.context.kind === "project" && ctx.run.context.item === project && sees(ctx, project)
          ? "joined"
          : null;
      if (ctx.class !== "interface") return "uninvited";
      if (isIn(one, ctx.caller)) return one.owners.has(ctx.caller) ? "owner" : "joined";
      return one.hidden ? null : "uninvited";
    }) as Authority.PositionReader,
    owners: ((project) => {
      const one = here.projects.get(project);
      if (one === undefined) return null;
      return { owners: inOrder(one.owners), active: inOrder([...one.owners].filter(isActive)) };
    }) as Authority.ProjectReader,
    everyProject: (() => [...here.projects.keys()]) as never as Authority.EveryProjectReader,
    activeMember: ((member: Actor) => isActive(member)) as Authority.ActiveMemberReader,
    memberContributes: ((member) => contributes(member)) as Authority.MemberContributesReader,
    joined: ((project, member) => {
      const one = here.projects.get(project);
      return one !== undefined && isIn(one, member);
    }) as Authority.JoinedReader,
    activeProject: ((project) => here.projects.get(project)?.active ?? false) as Authority.ActiveProjectReader,
    sees,
  };

  // ---- the kernel ----

  const ops = createOps<string, string>(clock);
  value(
    registerClassResolver(ops, async (presented): Promise<Outcome<ResolvedCaller, string>> => {
      return { ok: true, value: resolved(presented as Who) };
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
  const dimensions = createDimensions();
  const work = createWork(randomness);
  value(
    registerRunReads(work, {
      seen:
        ({ caller }) =>
        () =>
          !here.blind.has(caller) || "gone",
    }),
  );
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

  const profile = get("test-port-ellery" as never);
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

  // ---- calls, and time ----

  let starting: Promise<void> | null = null;
  /** Starts the scheduler, as the composition root does once every package has started. The first call does it. */
  const ready = (): Promise<void> => {
    starting ??= startScheduler(scheduler).then(() => undefined);
    return starting;
  };
  /** The context a call of this caller carries, for an item that takes one. */
  async function as(who: Who): Promise<CallContext> {
    await ready();
    return value(await admitCaller(ops, who));
  }
  /** Calls an op at the door, as a request from outside does. An act answers what it wrote. */
  async function ask<A, T extends JsonValue, C extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, C, N>,
    args: A,
    password: string | null = typeof who === "string" ? passwordOf(who) : null,
  ): Promise<{ readonly ok: true; readonly value: T } | Refusal> {
    await ready();
    const answer = await serve(ops, {
      op: op.description.name,
      args,
      credential: who,
      dryRun: undefined,
      target: undefined,
      source: "192.0.2.1",
      browser: typeof who === "string" ? "Mozilla/5.0 (X11; Linux x86_64)" : undefined,
      ...(password === null ? {} : { password }),
    } as Parameters<typeof serve>[1]);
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
  ): Promise<string> {
    const answer = await ask(who, op, args);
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
  /** What a package puts before a member now, read so many at a time. */
  async function items(who: Who, of: PackageDeclaration, limit = 100): Promise<readonly ReadItem[]> {
    const ctx = await as(who);
    const reader = itemReader(catalog);
    const all: ReadItem[] = [];
    for (const { name } of itemProducers(reader).filter(({ owner }) => owner === of.name))
      for (let after: string | null = null, going = true; going; going = after !== null) {
        const read: ProducerReading = value(
          await readItemsAfter(reader, ctx, name, after, limit, new Promise(() => {})),
        );
        if (!read.answered) assert.fail(`the items of ${name} were not answered: ${read.failure}`);
        all.push(...read.items);
        after = read.next;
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
    store,
    ops,
    clock,
    randomness,
    here,
    authority,
    requests,
    /** What a package gave that removes the words of an AI's, once something the run had read is expunged. */
    forgetterOf: (of: PackageDeclaration) =>
      wordsForgetters(work).find(({ owner }) => owner === of.name)?.forget ?? assert.fail("nothing was given"),
    /** What a package gave that takes for good what a hold kept of an AI's words. */
    takerOf: (of: PackageDeclaration) =>
      leftWordsTakers(work).find(({ owner }) => owner === of.name)?.take ?? assert.fail("nothing was given"),
    /** The jurisdiction the team works in, with its conflicts; `.view` is the combined profile. */
    jurisdiction: () => place,
    holds,
    dimensionOf: (of: PackageDeclaration) => value(bindDimensionPackage(dimensions, of)),
    recordKernel: record,
    /** One of the team's file stores; a package's own space of derived files is opened by its name. */
    files: (kind: FileKind, keeper?: PackageDeclaration["name"]): FileStore =>
      value(
        kind === "derived"
          ? openFiles(bucket, filesName, kind, keeper ?? assert.fail("derived files have a keeper"))
          : openFiles(bucket, filesName, kind),
      ),
    filesName,
    ready,
    as,
    ask,
    done,
    refused,
    settle,
    pass,
    items,
    keeps,
  };
}
