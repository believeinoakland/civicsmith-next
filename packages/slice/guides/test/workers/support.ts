// Helpers shared by the cases run in workerd: a store over the case's own object; guides bound to it as the composition
// root would, over real profiles read as one; a stand-in for credentials that answers whom a run is for; callers
// admitted through ops; and a rules check a case may replace.
import assert from "node:assert/strict";
import { combine, get, type Profile, type ProfileId } from "@civicsmith/found-jurisdictions";
import { CREDENTIALS_PACKAGE, type Run, runOf } from "@civicsmith/kernel-credentials";
import type { Id, JsonValue, Outcome, TeamSlug } from "@civicsmith/kernel-grammar";
import {
  type Answer,
  admitCaller,
  bindOpsPackage,
  type CallContext,
  type CallerRun,
  call,
  createOps,
  dryRun,
  type Nature,
  needs,
  type Op,
  type PackageOps,
  provideOp,
  type ResolvedCaller,
  type RunId,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
  type SessionId,
  type Sight,
} from "@civicsmith/kernel-ops";
import {
  type Actor,
  bindPackage,
  type HoldCheck,
  openStore,
  type PackageDeclaration,
  parseActor,
  parsePackageName,
  parseStoreName,
  purge,
  registerHoldCheck,
  type Store,
  tombstones,
} from "@civicsmith/kernel-store";
import {
  bindWorkPackage,
  createWork,
  type LeftWordsTaker,
  leftWordsTakers,
  registerRunReads,
  type WordsForgetter,
  type WorkHold,
  wordsForgetters,
} from "@civicsmith/kernel-work";
import {
  adoptGuide,
  type Given,
  GUIDE_TARGET,
  GUIDE_WORK_KINDS,
  GUIDES_PACKAGE,
  type Guide,
  type GuideBody,
  type GuideId,
  type GuideProposal,
  type GuidesStart,
  type LibraryGuide,
  type LibraryGuideId,
  type ProcedureItem,
  proposeGuide,
  type ReadingItem,
  type RulesCheck,
  registerRulesCheck,
  startGuides,
  writeGuide,
} from "../../contract.ts";
import { libraryOf } from "../../src/library.ts";
import { startOver } from "../../src/start.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

export function refusedWith(outcome: Outcome<unknown, string, object>, code: string, label?: string): void {
  assert.deepEqual(outcome.ok ? { ok: true } : { ok: false, code: outcome.code }, { ok: false, code }, label);
}

export const START = Date.UTC(2026, 11, 21, 9, 30, 0, 250);

const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
const actor = (name: string): Actor => value(parseActor(name));

/** The project Ann has joined and no one else has. */
export const TIPS = "PRJ-2026-0001" as Id<string>;

/** A package that uses guides, as the edge does. */
const USER: PackageDeclaration<"meaning"> = {
  name: pkg("slice-user"),
  scope: "meaning",
  tables: [],
  idKinds: [],
  dependsOn: [GUIDES_PACKAGE.name],
};

const session = (name: string): ResolvedCaller => ({
  caller: actor(name),
  class: "interface",
  actsFor: actor(name),
  session: `s-${name}` as SessionId,
});

const over = (id: string, kind: "project" | "question", item: string): CallerRun => ({
  id: id as RunId,
  context: { kind, item: item as Id<string> },
});

const assistant = (run: CallerRun | null, actsFor: string | null): ResolvedCaller => ({
  caller: actor("ai-1"),
  class: "assistant",
  actsFor: actsFor === null ? null : actor(actsFor),
  session: null,
  run,
});

/** Dee holds no capability. Each run is for the member it names, over a project or a question; one is for the team, and
 *  one is a run credentials does not answer. The assistant may also call in no run. */
const CALLERS = {
  ann: session("ann"),
  bo: session("bo"),
  cy: session("cy"),
  dee: session("dee"),
  eve: session("eve"),
  annRun: assistant(over("RUN-1", "project", TIPS), "ann"),
  annOtherRun: assistant(over("RUN-2", "question", "QST-1"), "ann"),
  boRun: assistant(over("RUN-3", "question", "QST-1"), "bo"),
  teamRun: assistant(over("RUN-4", "question", "QST-1"), null),
  lostRun: assistant(over("RUN-9", "question", "QST-1"), "ann"),
  noRun: assistant(null, "ann"),
} as const satisfies Readonly<Record<string, ResolvedCaller>>;
export type CallerName = keyof typeof CALLERS;

const PRINCIPALS: Readonly<Record<string, Run["principal"]>> = {
  "RUN-1": actor("ann"),
  "RUN-2": actor("ann"),
  "RUN-3": actor("bo"),
  "RUN-4": "team",
};

const sightOf = (name: string | null): Sight => ({
  projects: name === "ann" || name === "eve" ? [TIPS] : [],
  skeleton: [],
  administers: false,
});

export type World = {
  readonly state: DurableObjectState;
  readonly store: Store;
  readonly user: PackageOps;
  readonly work: WorkHold;
  /** Who may not see all that the assistant's runs had read. */
  readonly blind: Set<CallContext["caller"]>;
  /** What guides gave that removes an AI's words. */
  readonly forgets: WordsForgetter;
  /** What guides gave that takes what a hold kept of them. */
  readonly takesLeft: LeftWordsTaker;
  readonly ctx: Readonly<Record<CallerName, CallContext>>;
  readonly guides: Parameters<typeof registerRulesCheck>[0];
  /** What guides was started with. */
  readonly start: GuidesStart;
  readonly tick: (milliseconds: number) => void;
  /** Moves the clock on at every read of it from here on. */
  readonly runClock: () => void;
  /** What a case may change as it goes: the rules check registered, the kinds of action, the profiles and the team. */
  readonly now: {
    rules: RulesCheck;
    kinds: readonly string[];
    profiles: readonly (ProfileId | Profile)[];
    team: string | null;
  };
};

/** The profile whose place is made up for tests, and which gives one procedure guide. */
export const ELLERY = "test-port-ellery" as ProfileId;
export const COMPLAINT = "bylaw_complaint";

/** That profile under another id, changed as told. */
export function profile(id: string, change: (copy: { [section: string]: any }) => void = () => {}): Profile {
  const copy = structuredClone(get(ELLERY)) as unknown as { [section: string]: any };
  copy.id = id;
  change(copy);
  return copy as unknown as Profile;
}

/** Guides started over a store, with a rules check that finds nothing unless told not to register one: as a release
 *  starts them, or over the library given. Made again over one storage object, it is a restart. */
export async function world(
  state: DurableObjectState,
  options: {
    readonly library?: readonly LibraryGuide[];
    readonly unregistered?: boolean;
    readonly admitNoOne?: boolean;
    readonly holds?: HoldCheck;
  } = {},
): Promise<World> {
  let time = START;
  let step = 0;
  const clock = {
    now: () => {
      time += step;
      return time;
    },
  };
  const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  value(registerHoldCheck(store, options.holds ?? (async () => false)));
  const guidesStore = value(bindPackage(store, GUIDES_PACKAGE));
  const ops = createOps<"credential_unknown", never>(clock);
  value(registerClassResolver(ops, async (name) => ({ ok: true, value: CALLERS[name as CallerName] })));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerSightProducer(ops, (caller) => ({ ok: true, value: sightOf(caller.actsFor) })));
  value(
    provideOp(
      value(bindOpsPackage(ops, CREDENTIALS_PACKAGE)),
      runOf,
      async (_ctx, { run }) => {
        const principal = PRINCIPALS[run];
        return principal === undefined
          ? { ok: false, code: "run_absent" }
          : { ok: true, value: { id: run, principal } as unknown as Run };
      },
      null,
      null,
    ),
  );
  const kernel = createWork(randomness);
  const blind = new Set<CallContext["caller"]>();
  value(
    registerRunReads(kernel, {
      seen:
        ({ caller }) =>
        () =>
          !blind.has(caller),
    }),
  );
  const work = value(bindWorkPackage(kernel, GUIDES_PACKAGE.name, GUIDE_WORK_KINDS));
  const now: World["now"] = {
    rules: () => [],
    kinds: ["records_request", "request_for_comment", "other", COMPLAINT],
    profiles: [ELLERY],
    team: "oakland-team",
  };
  const start: GuidesStart = {
    store: guidesStore,
    ops: value(bindOpsPackage(ops, GUIDES_PACKAGE)),
    work,
    contribute: (ctx) => ctx.caller !== "dee",
    jurisdiction: () => {
      const read = combine(now.profiles);
      if (!read.ok) assert.fail(JSON.stringify(read.errors));
      return read;
    },
    actionKinds: () => now.kinds,
    team: () => now.team as TeamSlug | null,
    clock,
    randomness,
  };
  const guides = value(
    options.library === undefined ? startGuides(start) : startOver(start, libraryOf(options.library)),
  );
  if (options.unregistered !== true) value(registerRulesCheck(guides, (body) => now.rules(body)));
  const user = value(bindOpsPackage(ops, USER));
  const ctx: Record<string, CallContext> = {};
  // Once a caller is admitted, no op may be provided.
  for (const name of options.admitNoOne === true ? [] : Object.keys(CALLERS))
    ctx[name] = value(await admitCaller(ops, name));
  const [given] = wordsForgetters(kernel);
  return {
    state,
    store,
    user,
    work,
    blind,
    forgets: given?.forget ?? assert.fail("nothing was given that removes an AI's words"),
    takesLeft: leftWordsTakers(kernel)[0]?.take ?? assert.fail("nothing was given that takes what a hold kept"),
    guides,
    start,
    ctx: ctx as World["ctx"],
    tick: (milliseconds) => {
      time += milliseconds;
    },
    runClock: () => {
      step = 1;
    },
    now,
  };
}

export const purged = async (w: World, bundle: Id<string> | null): Promise<void> =>
  void value(
    await purge(
      w.store,
      value(parseStoreName("oakland-team")),
      bundle === null ? { form: "whole" } : { form: "bundle", bundle },
    ),
  );

/** What each expunging left: its table, its key, and what the litigation hold was asked of and answered. */
export const expungings = (w: World) =>
  tombstones(w.start.store, 0, 100).tombstones.map(({ table, key, hold }) => [table, key, hold.over, hold.stands]);

/** Whether a text stands anywhere in what guides holds. */
export const holdsText = (w: World, text: string): boolean => rowsHeld(w).includes(text);

/** Calls an op by a caller, as another package would. */
export const ask = <A, T extends JsonValue, C extends string, N extends Nature>(
  w: World,
  who: CallerName,
  op: Op<A, T, C, N>,
  args: A,
): ReturnType<typeof call<A, T, C, N>> => call(w.user, w.ctx[who], op, args);

/** What an act wrote. */
export async function act<A, T extends JsonValue, C extends string>(
  w: World,
  who: CallerName,
  op: Op<A, T, C, "authored">,
  args: A,
): Promise<T> {
  return (value(await ask(w, who, op, args)) as Answer<T, "authored">).written;
}

/** What a read answers. */
export const look = async <A, T extends JsonValue, C extends string>(
  w: World,
  who: CallerName,
  op: Op<A, T, C, "look">,
  args: A,
): Promise<T> => value(await ask(w, who, op, args)) as T;

/** Every row guides holds, by which a refusal is shown to have written nothing. */
function rowsHeld(w: World): string {
  const names = w.state.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%guides%' ORDER BY name")
    .toArray()
    .map((row) => String(row.name));
  assert.notEqual(names.length, 0);
  return JSON.stringify(names.map((name) => w.state.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()));
}

/** Holds an act to be refused with the codes given, as its dry run lists them and as the act itself stops at the first
 *  of them, having written nothing. */
// canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
export async function refuses<A, T extends JsonValue, C extends string>(
  w: World,
  who: CallerName,
  op: Op<A, T, C, "authored">,
  args: A,
  ...codes: readonly [C, ...C[]]
): Promise<void> {
  const before = rowsHeld(w);
  const foreseen = value(await dryRun(w.user, w.ctx[who], op, args));
  assert.deepEqual(
    foreseen.map((one) => one.code),
    codes,
    "the dry run",
  );
  refusedWith(await ask(w, who, op, args), codes[0], "the act");
  assert.equal(rowsHeld(w), before, "nothing was written");
}

/** Holds an act's dry run to foresee nothing and to write nothing. */
export async function foreseesNothing<A, T extends JsonValue, C extends string>(
  w: World,
  who: CallerName,
  op: Op<A, T, C, "authored">,
  args: A,
): Promise<void> {
  const before = rowsHeld(w);
  assert.deepEqual(value(await dryRun(w.user, w.ctx[who], op, args)), []);
  assert.equal(rowsHeld(w), before, "nothing was written");
}

/** What each act on a guide is published to need of the caller, by the op's name. */
// canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
export async function published(w: World, who: CallerName, id: string): Promise<Readonly<Record<string, string[]>>> {
  const acts = await needs(w.user, w.ctx[who], { kind: GUIDE_TARGET, id: id as Id<string> });
  return Object.fromEntries(acts.map(({ op, refusals }) => [op.name, refusals.map((one) => String(one.code))]));
}

// ---- guides ----

export const item = (label = "Quorum", lookFor = "Look for who was present"): ReadingItem => ({
  label,
  lookFor,
  where: "the roll call",
});

type Reading = Extract<GuideBody, { purpose: "reading" }>;
type Procedure = Extract<GuideBody, { purpose: "procedure" }>;

/** A reading guide for a kind recognized, or for one in a member's own words. */
export const reading = (kind = "meeting_minutes", ...items: readonly ReadingItem[]): Reading => ({
  purpose: "reading",
  document: { by: "recognized", key: kind },
  items: items.length === 0 ? [item()] : items,
});
export const namedReading = (name: string, ...items: readonly ReadingItem[]): Reading => ({
  ...reading("", ...items),
  document: { by: "named", name },
});

export const route = (given: Partial<ProcedureItem> = {}): ProcedureItem => ({
  route: "Ask the clerk to place the complaint before the board",
  expect: null,
  citation: "P.E.B.L. § 9(1)",
  after: [],
  ...given,
});
export const procedure = (action = COMPLAINT, ...items: readonly ProcedureItem[]): Procedure => ({
  purpose: "procedure",
  action,
  items: items.length === 0 ? [route()] : items,
});

/** A guide of Civicsmith's, as a release would carry one. */
export const library = (id: string, given: Partial<LibraryGuide> = {}): LibraryGuide => ({
  id: id as LibraryGuideId,
  body: reading(),
  approvedBy: "Bob",
  measured: { summary: "found every roll call in 40 minutes", on: "2026-11-30" },
  current: true,
  ...given,
});

export const write = (
  w: World,
  who: CallerName,
  body: GuideBody = reading(),
  basedOn: GuideProposal["basedOn"] = null,
): Promise<Guide> => act(w, who, writeGuide, { body, basedOn, draft: null });

/** Writes a guide and makes it the team's, by its author. */
export async function teams(w: World, who: CallerName, body: GuideBody = reading()): Promise<Guide> {
  const { id } = await write(w, who, body);
  return (await act(w, who, adoptGuide, { guide: id })).guide;
}

export const propose = async (w: World, who: CallerName, body: GuideBody, basedOn: GuideProposal["basedOn"] = null) =>
  (value(await ask(w, who, proposeGuide, { request: null, proposal: { body, basedOn } })) as { proposal: never })
    .proposal;

/** What a read gave, or a failure where it was withheld. */
export function given<T extends JsonValue>(one: Given<T> | null): T {
  if (one === null || !one.given) assert.fail(`not given: ${JSON.stringify(one)}`);
  return one.value;
}

export const held = (id: string): GuideId => id as GuideId;
