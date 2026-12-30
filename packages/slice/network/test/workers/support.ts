// Helpers shared by the cases run in workerd: network started over the case's own object as the composition root starts
// it, beside the published record; three packages whose records members work on (papers and plans, questions, and what a
// project keeps); and a stand-in for the timestamp authorities, which no case reaches.
import assert from "node:assert/strict";
import type { AttestFailure, Attesting } from "@civicsmith/intake-attestations";
import { CREDENTIALS_PACKAGE, keyStanding } from "@civicsmith/kernel-credentials";
import {
  declareIdKind,
  type Heading,
  type Id,
  type IdKind,
  type Instant,
  instantAt,
  type ObjectTypeName,
  type Outcome,
  parseSlug,
  sha256,
  type TeamSlug,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import {
  admitCaller,
  bindOpsPackage,
  type CallContext,
  type CallerClass,
  call,
  createOps,
  provideOp,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  type SessionId,
  type Sight,
} from "@civicsmith/kernel-ops";
import {
  annotate,
  bindRecordPackage,
  changeState,
  createRecord,
  declareBundleType,
  declareMechanicalOperation,
  deleteBundle,
  type MechanicalOperation,
  onProject,
  openProjector,
  type Promotion,
  promote,
  RECORD_PACKAGE,
  type RecordHold,
  readBundle,
  registerFocusReader,
  registerProjectReader,
  registerRestrictionJudge,
  registerTeamReader,
  restrictBundles,
  type StateName,
  type VersionKey,
  widenRestriction,
} from "@civicsmith/kernel-record";
import {
  bindSchedulerPackage,
  createScheduler,
  type FiringReport,
  fire,
  SCHEDULER_PACKAGE,
  type Scheduler,
  start as startScheduler,
} from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  bindEveryScope,
  bindPackage,
  openFiles,
  openStore,
  type PackageDeclaration,
  type PackageStore,
  type ProjectScopes,
  parseActor,
  parsePackageName,
  parseStoreName,
  projectStore,
  type Scope,
  type Store,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { PublicDocket } from "@civicsmith/slice-public-docket";
import type { Publication } from "@civicsmith/slice-publication";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { startPublishedFamily } from "@civicsmith/world-published";
import { type Key, newKey } from "@civicsmith/world-published/publishers";
import {
  armWeeklySeal,
  NETWORK_PACKAGE,
  type Network,
  type NetworkStart,
  type PreparationsWorked,
  type RowWorked,
  sealHealth,
  sealsBehind,
  weeksToOpen,
} from "../../contract.ts";
import type { Stamper } from "../../src/stamp.ts";
import { startWith } from "../../src/start.ts";
import { tokenOver } from "./tokens.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${JSON.stringify(outcome)}`);
  return outcome.value;
}

export const HOUR = 60 * 60_000;
export const DAY = 24 * HOUR;
export const WEEK = 7 * DAY;
/** The Monday the cases begin on, at 10:00: the first day of 2026-W50. */
export const MONDAY = Date.UTC(2026, 11, 7);

export const id = <P extends string>(text: string) => text as Id<P>;
/** The team these cases are of. */
export const TEAM = "harbor-watch" as TeamSlug;
/** Two projects Ana works on, and one hidden from her that Bo works on. */
export const LEASE = id<string>("PROJ-2026-4k7m2p9qa3xtn6bw");
export const DREDGING = id<string>("PROJ-2026-0c0c0c0c0c0c0c0c");
export const HIDDEN = id<string>("PROJ-2026-7h7h7h7h7h7h7h7h");

const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
export const actor = (name: string): Actor => value(parseActor(name));

// ---- the packages whose records are worked on ----

const machine = {
  states: ["draft", "retired"],
  legacyStates: [],
  transitions: [{ from: "draft", to: "retired", binds: false }],
  retired: ["retired"],
  lowest: "draft",
};
const HEADING = "## Text" as Heading;
const typeOf = (name: string, kind: IdKind<string>) =>
  value(declareBundleType(name as ObjectTypeName, kind, [{ version: 1, headings: [HEADING], machine }]));
const kind = <P extends string>(prefix: P) => value(declareIdKind(prefix, "sequential", null, true));

/** `paper` and `question` name the focus the case gives them, `null` unless given; `loose` has an owner that registered
 *  no reader; `note` is kept in a project. */
export type Kind = "paper" | "loose" | "question" | "note";
const KINDS = {
  paper: { type: "paper", prefix: kind("INFO"), scope: "corpus" },
  loose: { type: "loose", prefix: kind("LOOSE"), scope: "corpus" },
  question: { type: "question", prefix: kind("INQ"), scope: "meaning" },
  note: { type: "note", prefix: kind("NOTE"), scope: "project" },
} as const;

const owner = <S extends Scope>(name: string, scope: S): PackageDeclaration<S> => ({
  name: pkg(name),
  scope,
  tables: [],
  idKinds: Object.values(KINDS)
    .filter((one) => one.scope === scope)
    .map((one) => one.prefix),
  dependsOn: [],
});
const PAPERS = owner("slice-papers", "corpus");
const QUESTIONS = owner("slice-questions", "meaning");
const NOTES = owner("slice-notes", "project");

// ---- who asks ----

export type Caller = "ana" | "bo" | "admin" | "assistant" | "scheduler" | "operator";
const CLASSES: Readonly<Record<Caller, CallerClass>> = {
  ana: "interface",
  bo: "interface",
  admin: "interface",
  assistant: "assistant",
  scheduler: "scheduler",
  operator: "operator",
};
const ALL: Sight = { projects: "all", skeleton: [], administers: false };
const SIGHTS: Readonly<Record<Caller, Sight>> = {
  ana: { projects: [LEASE, DREDGING], skeleton: [], administers: false },
  bo: { projects: [HIDDEN], skeleton: [LEASE], administers: false },
  admin: { projects: [], skeleton: [], administers: true },
  assistant: { projects: [LEASE, DREDGING], skeleton: [], administers: false },
  scheduler: ALL,
  operator: ALL,
};

// ---- the timestamp authorities ----

/** How the authorities answer: a refusal, a host held until an instant, or a token of the maker's own; `good` gives one
 *  over the bytes sent. */
export type Answering =
  | "good"
  | AttestFailure
  | { readonly heldUntil: number }
  | { readonly token: (made: Uint8Array, now: number) => Uint8Array }
  | { readonly after: Promise<void> }
  | { readonly service: string }
  | { readonly throws: true };

const SERVICE = "http://timestamp.example";
const goodToken = (made: Uint8Array, now: number): Uint8Array => tokenOver(sha256(made), now);

// ---- what is kept as rows ----

const rowsOf =
  (all: () => readonly RowWorked[]) =>
  (after: number | null, limit: number): readonly RowWorked[] =>
    all()
      .filter(({ position }) => position > (after ?? 0))
      .slice(0, limit);

// ---- the world ----

export type World = {
  readonly state: DurableObjectState;
  readonly env: CasesEnv;
  readonly storage: unknown;
  readonly store: Store;
  readonly storeName: string;
  readonly given: NetworkStart;
  readonly network: Network;
  readonly docket: PublicDocket;
  readonly publication: Publication;
  readonly scheduler: Scheduler;
  readonly holds: Readonly<Record<Kind, { readonly store: PackageStore | ProjectScopes; readonly hold: RecordHold }>>;
  readonly mechanical: MechanicalOperation;
  readonly ctx: Readonly<Record<Caller, CallContext>>;
  readonly key: Key;
  readonly behind: (caller: Caller) => Promise<unknown>;
  readonly now: Now;
};

/** What is true now, which a case may change, and which a restart leaves as it is. */
export type Now = {
  at: number;
  projects: readonly Id<string>[] | null;
  team: TeamSlug | null;
  readonly focus: Map<string, Id<string> | readonly Id<string>[] | "unknown">;
  answering: Answering;
  /** The bytes each asking sent. */
  readonly asked: string[];
  /** The one alarm, which the runtime would fire by its own clock and not the case's. */
  alarm: number | null;
  /** What was done on steps, on the drafts of a project, and on hypotheses and what was noticed, and the rest, in order. */
  readonly steps: RowWorked[];
  readonly drafts: RowWorked[];
  /** What was done to prepare a project's cases, by the package that keeps it. */
  readonly preparations: Readonly<Record<keyof PreparationsWorked, RowWorked[]>>;
  readonly understanding: RowWorked[];
  readonly aspirations: RowWorked[];
  readonly cures: RowWorked[];
  readonly actions: RowWorked[];
  readonly dates: RowWorked[];
  /** How many more times the randomness may be drawn before it fails, as if the program were stopped there. */
  draws: number;
};

/** Network over the case's own object. Given the world of before, it is that copy started again. A budget given is how
 *  much one run does. */
export async function world(
  state: DurableObjectState,
  env: CasesEnv,
  before: World | null = null,
  storage: unknown = before?.storage ?? state.storage,
  budget?: number,
): Promise<World> {
  const { given, now, begin } = await bound(state, env, before, storage);
  return begin(value(startWith(given, stamperOf(now), budget)));
}

/** Everything bound as before network starts; `begin` takes its handle and serves the first call. */
export async function bound(
  state: DurableObjectState,
  env: CasesEnv,
  before: World | null = null,
  storage: unknown = state.storage,
) {
  const now: Now = before?.now ?? {
    at: MONDAY + 10 * HOUR,
    projects: [LEASE, DREDGING, HIDDEN],
    team: TEAM,
    focus: new Map(),
    answering: "good",
    asked: [],
    alarm: null,
    steps: [],
    drafts: [],
    preparations: { evidence: [], checks: [], prepared: [] },
    understanding: [],
    aspirations: [],
    cures: [],
    actions: [],
    dates: [],
    draws: Number.POSITIVE_INFINITY,
  };
  const clock = { now: () => now.at };
  const steady = { fill: (into: Uint8Array) => void crypto.getRandomValues(into) };
  const storeName = before?.storeName ?? `team-${crypto.randomUUID()}`;
  const name = value(parseStoreName(storeName));
  const store = value(openStore(storage, name, clock, steady));
  const stores = value(bindEveryScope(store, RECORD_PACKAGE));
  const record = createRecord(clock, steady);
  value(registerTeamReader(record, () => TEAM));
  value(registerProjectReader(record, () => ({ owners: [actor("ana")] })));

  const papers = value(bindPackage(store, PAPERS)) as PackageStore;
  const questions = value(bindPackage(store, QUESTIONS)) as PackageStore;
  const notes = value(bindPackage(store, NOTES)) as ProjectScopes;
  const paperTypes = [typeOf("paper", KINDS.paper.prefix), typeOf("loose", KINDS.loose.prefix)];
  const paperHold = value(bindRecordPackage(record, stores.corpus, PAPERS, paperTypes));
  const questionTypes = [typeOf("question", KINDS.question.prefix)];
  const questionHold = value(bindRecordPackage(record, stores.meaning, QUESTIONS, questionTypes));
  const noteHold = value(bindRecordPackage(record, stores.project, NOTES, [typeOf("note", KINDS.note.prefix)]));
  const focus = (bundle: Id<string>) => {
    const said = now.focus.get(bundle) ?? [];
    return said === "unknown"
      ? { ok: false as const, code: "focus_unknown" as const }
      : { ok: true as const, value: [said].flat() };
  };
  value(registerFocusReader(paperHold, "paper" as ObjectTypeName, focus));
  value(registerRestrictionJudge(paperHold, "paper" as ObjectTypeName, () => true));
  value(registerFocusReader(questionHold, "question" as ObjectTypeName, focus));
  const mechanical = value(declareMechanicalOperation(noteHold, "tidy", ["title"]));

  const ops = createOps<never, never>(clock);
  value(
    registerClassResolver(ops, async (presented) => {
      const who = presented as Caller;
      const actsFor = CLASSES[who] === "interface" ? actor(who) : null;
      const session = actsFor === null ? null : (`s-${who}` as SessionId);
      return { ok: true as const, value: { caller: actor(who), class: CLASSES[who], actsFor, session } };
    }),
  );
  value(registerSightProducer(ops, ({ caller }) => ({ ok: true as const, value: SIGHTS[caller as string as Caller] })));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  const key = before?.key ?? (await newKey());
  const credentials = value(bindOpsPackage(ops, CREDENTIALS_PACKAGE));
  value(
    provideOp(credentials, keyStanding, async () => ({ ok: true, value: { accepted: true, why: null } }), null, null),
  );
  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      "scheduler",
      clock,
      {
        get: async () => now.alarm,
        set: async (when) => void (now.alarm = when),
        remove: async () => void (now.alarm = null),
      },
      value(bindPackage(store, SCHEDULER_PACKAGE)) as PackageStore,
      60_000,
    ),
  );

  const team = () => now.team;
  const { docket, publication } = startPublishedFamily({
    holds: (of) => ({
      store: value(bindPackage(store, of)) as PackageStore,
      ops: value(bindOpsPackage(ops, of)),
      scheduler: value(bindSchedulerPackage(scheduler, of)),
    }),
    recordOf: (of, types) => value(bindRecordPackage(record, stores.published, of, types)),
    files: value(openFiles(env.FILES, name, "published")),
    clock,
    team: () => TEAM,
    displayName: () => null,
    projects: () => ({ owners: [actor("ana")] }),
  });
  const given: NetworkStart = {
    store: value(bindPackage(store, NETWORK_PACKAGE)) as PackageStore,
    record: value(bindRecordPackage(record, stores.head, NETWORK_PACKAGE, [])),
    ops: value(bindOpsPackage(ops, NETWORK_PACKAGE)),
    projector: value(openProjector(record, NETWORK_PACKAGE.name, ["head", "corpus", "meaning", "project"])),
    worked: {
      steps: rowsOf(() => now.steps),
      drafts: (project) => rowsOf(() => now.drafts.filter((one) => one.project === project)),
      preparations: (project) => {
        const of = (which: keyof PreparationsWorked) =>
          rowsOf(() => now.preparations[which].filter((one) => one.project === project));
        return { evidence: of("evidence"), checks: of("checks"), prepared: of("prepared") };
      },
      understanding: rowsOf(() => now.understanding),
      aspirations: rowsOf(() => now.aspirations),
      cures: rowsOf(() => now.cures),
      actions: rowsOf(() => now.actions),
      dates: rowsOf(() => now.dates),
    },
    scheduler: value(bindSchedulerPackage(scheduler, NETWORK_PACKAGE)),
    publication,
    projects: () => now.projects,
    team,
    attesting: Object.freeze({}) as Attesting,
    clock,
    randomness: {
      fill: (into) => {
        if (now.draws-- <= 0) throw new Error("stopped here");
        steady.fill(into);
      },
    },
  };
  const edge = value(
    bindOpsPackage(ops, { ...PAPERS, name: pkg("edge-test"), idKinds: [], dependsOn: [NETWORK_PACKAGE.name] }),
  );
  const begin = async (network: Network): Promise<World> => {
    await startScheduler(scheduler);
    const ctx = {} as Record<Caller, CallContext>;
    for (const who of Object.keys(CLASSES) as Caller[]) ctx[who] = value(await admitCaller(ops, who));
    return {
      state,
      env,
      storage,
      store,
      storeName,
      given,
      network,
      docket,
      publication,
      scheduler,
      holds: {
        paper: { store: papers, hold: paperHold },
        loose: { store: papers, hold: paperHold },
        question: { store: questions, hold: questionHold },
        note: { store: notes, hold: noteHold },
      },
      mechanical,
      ctx,
      key,
      behind: (caller) => call(edge, ctx[caller], sealsBehind, {}),
      now,
    };
  };
  return { given, now, begin };
}

const stamperOf =
  (now: Now): Stamper =>
  async (made) => {
    now.asked.push(new TextDecoder().decode(made));
    const how = now.answering;
    if (typeof how === "string" && how !== "good") return { ok: false, code: how };
    if (typeof how === "object" && "heldUntil" in how)
      return { ok: false, code: "host_held", until: instantAt(how.heldUntil, "millisecond") };
    if (typeof how === "object" && "throws" in how) throw new Error("the asking failed");
    if (typeof how === "object" && "after" in how) await how.after;
    const token = typeof how === "object" && "token" in how ? how.token(made, now.at) : goodToken(made, now.at);
    return {
      ok: true,
      value: { service: typeof how === "object" && "service" in how ? how.service : SERVICE, states: null, token },
    };
  };

// ---- working ----

const inTx = <T, C extends string>(store: PackageStore, work: (tx: Transaction) => Outcome<T, C>): T =>
  value(
    transact(store, { producedBy: { component: pkg("slice-notes"), version: "1.0.0" }, actor: actor("ana") }, work),
  );

function handleOf(w: World, of: Kind, project: Id<string>) {
  const { store, hold } = w.holds[of];
  return of === "note"
    ? { store: projectStore(store as ProjectScopes, project), hold: onProject(hold, project) }
    : { store: store as PackageStore, hold };
}

export type Written = {
  readonly id: Id<string>;
  readonly version: VersionKey;
  readonly kind: Kind;
  readonly project: Id<string>;
};
export type Citing = Id<string> | { readonly target: Id<string>; readonly status: "proposed" | "severed" };
type How = {
  readonly cites?: readonly Citing[];
  readonly by?: Caller;
  readonly in?: Id<string>;
  readonly focus?: Id<string> | readonly Id<string>[] | "unknown";
  readonly restrictedTo?: readonly Id<string>[];
  readonly slug?: string;
};

function promotion(of: Kind, target: Promotion["target"], how: How, title: string, writer: Promotion["writer"]) {
  const references = (how.cites ?? []).map((one) => ({
    kind: "cites",
    target: typeof one === "string" ? one : one.target,
    status: typeof one === "string" ? "confirmed" : one.status,
    note: "it rests on this",
  }));
  const text = writeDocument(
    {
      id: "NOTE-2026-0000",
      object_type: KINDS[of].type,
      schema: `${KINDS[of].type}@1`,
      title,
      current_state: "draft",
      prior_state: null,
      created: "2026-01-01T00:00:00Z",
      last_updated: "2026-01-01T00:00:00Z",
      produced_by: "tester",
      group: "harbor-watch",
      references,
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "## Text\nWords.\n",
  );
  return {
    target,
    writer,
    files: [{ held: "inline", path: "bundle.md", text, sha256: null }],
    resolves: [],
  } as Promotion;
}

/** Creates a record, as Ana in the lease project unless told otherwise. */
export function create(w: World, of: Kind, how: How = {}): Written {
  const project = how.in ?? LEASE;
  const { store, hold } = handleOf(w, of, project);
  const target = {
    create: KINDS[of].type as ObjectTypeName,
    year: 2026,
    slug: value(parseSlug(how.slug ?? "port-minutes")),
    ...(how.restrictedTo === undefined ? {} : { restrictedTo: how.restrictedTo }),
  };
  const made = inTx(store, (tx) =>
    promote(hold, tx, w.ctx[how.by ?? "ana"], promotion(of, target, how, "First", { writer: "authored" })),
  );
  assert.ok(made.landed === "promoted");
  if (how.focus !== undefined) w.now.focus.set(made.bundle, how.focus);
  return { id: made.bundle, version: made.version, kind: of, project };
}

/** Writes a record again over a version of it, which leaves a branch where that is not the live one. */
export function revise(w: World, one: Written, how: How & { readonly mechanical?: true } = {}): Written {
  const { store, hold } = handleOf(w, one.kind, one.project);
  const target = { bundle: one.id, base: one.version };
  const writer = how.mechanical
    ? ({ writer: "mechanical", operation: w.mechanical } as const)
    : ({ writer: "authored" } as const);
  const made = inTx(store, (tx) =>
    promote(hold, tx, w.ctx[how.by ?? "ana"], promotion(one.kind, target, how, `Again ${w.now.at}`, writer)),
  );
  return { ...one, version: made.landed === "promoted" ? made.version : one.version };
}

export function comment(w: World, one: Written): void {
  const { store, hold } = handleOf(w, one.kind, one.project);
  inTx(store, (tx) => annotate(hold, tx, w.ctx.ana, one.id, "Is this right?"));
}

export function retire(w: World, one: Written): void {
  const { store, hold } = handleOf(w, one.kind, one.project);
  inTx(store, (tx) =>
    changeState(hold, tx, w.ctx.ana, {
      bundle: one.id,
      base: one.version,
      to: "retired" as StateName,
      reason: "It is done.",
    }),
  );
}

/** Limits a record held openly to the lease project, which is its focus from then on. */
export function limit(w: World, one: Written): void {
  const { store, hold } = handleOf(w, one.kind, one.project);
  const reason = "It was given to me in confidence.";
  inTx(store, (tx) =>
    restrictBundles(hold, tx, w.ctx.ana, {
      bundles: [one.id],
      restrictedTo: [LEASE],
      projects: [LEASE, DREDGING, HIDDEN],
      reason,
    }),
  );
  w.now.focus.set(one.id, LEASE);
}

/** Shares a record limited to the lease project with the dredging one, as an owner of the first may. */
export function share(w: World, one: Written): void {
  const { store, hold } = handleOf(w, one.kind, one.project);
  const reason = "They work on the same dredging.";
  inTx(store, (tx) => widenRestriction(hold, tx, w.ctx.ana, { bundle: one.id, projects: [DREDGING], reason }));
}

export function remove(w: World, one: Written): void {
  const { store, hold } = handleOf(w, one.kind, one.project);
  const live = value(readBundle(hold, w.ctx.ana, one.id));
  inTx(store, (tx) =>
    deleteBundle(hold, tx, w.ctx.ana, { bundle: one.id, base: live.version, reason: "It was made by mistake." }),
  );
}

// ---- time ----

export const iso = (at: number): Instant => instantAt(at, "millisecond");
/** Moves the clock to the Monday that many weeks after the first, at 00:00:05, and arms as a write would. */
export async function mondayAfter(w: World, weeks: number): Promise<void> {
  w.now.at = MONDAY + weeks * WEEK + 5_000;
  await armWeeklySeal(w.network);
}

/** Fires until nothing is due now, as the runtime's alarm does, and returns the last report. */
export async function run(w: World): Promise<FiringReport> {
  for (let i = 0; i < 40; i++) {
    const report = await fire(w.scheduler);
    if (report.next === null || Date.parse(report.next) > w.now.at) return report;
    w.now.at += 1_000;
  }
  throw new Error("the alarm keeps firing");
}

/** The name the storage holds a table of network's by. */
function heldAs({ state }: World, name: string): string {
  const [held] = state.storage.sql.exec(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE ?",
    `%network%${name}`,
  );
  assert.ok(held !== undefined, name);
  return `"${String(held["name"])}"`;
}

/** Empties every table that does not travel, as in a copy made from an export. */
export function dropDerived(w: World): void {
  for (const { name, derivedFrom } of NETWORK_PACKAGE.tables)
    if (derivedFrom.length > 0) w.state.storage.sql.exec(`DELETE FROM ${heldAs(w, name)}`);
}

/** Every record a sealed line names, which no answer of network's tells. */
export const recordsSealed = (w: World): readonly string[] =>
  [...w.state.storage.sql.exec(`SELECT DISTINCT record FROM ${heldAs(w, "lines")}`)].map((row) =>
    String(row["record"]),
  );

/** The weeks a case of the project would open for a record, by name. */
export const weeksOf = (w: World, record: Id<string>, project: Id<string> = LEASE): readonly string[] =>
  weeksToOpen(w.network, w.ctx.ana, project, [record]).weeks;

export const health = (w: World) => sealHealth(w.network);
