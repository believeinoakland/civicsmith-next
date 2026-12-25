// Helpers shared by the cases run in workerd: every package the inbox depends on, bound over the case's own object and
// started as the composition root starts them; callers known by name, and people with no account by their address; a
// package that stands for those above; and the inbox started over them, with the kind `answer` bound by the cases
// themselves, as `intake/sources` binds it.
import assert from "node:assert/strict";
import { DAY, HOUR, keepTime, MINUTE, START, timeless } from "@civicsmith/clock";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import type { WaitingFiles } from "@civicsmith/intake-capture";
import { FETCH_PACKAGE, registerMandateReader, registerUnattendedGate, startFetch } from "@civicsmith/intake-fetch";
import { type Arrival, beginUpload, type FileStated, finishUpload, putUploadPart } from "@civicsmith/intake-gathering";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { limitToProjects, openToTeam } from "@civicsmith/intake-withholding";
import { AUTHORITY_PACKAGE, startAuthority } from "@civicsmith/kernel-authority";
import { CREDENTIALS_PACKAGE, registerQuestionCheck, startCredentials } from "@civicsmith/kernel-credentials";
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
import { bindItemPackage, createItemCatalog, itemReader, type ReadItem, readItems } from "@civicsmith/kernel-notice";
import {
  type Answer,
  admitCaller,
  bindOpsPackage,
  type CallContext,
  call,
  createOps,
  type Nature,
  needs,
  type Op,
  type ResolvedCaller,
  type RunId,
  registerAssistantGate,
  registerClassResolver,
  registerSightProducer,
  registerSourceKey,
  type SessionId,
  type Sight,
  serve,
  type TargetKind,
} from "@civicsmith/kernel-ops";
import { PROVENANCE_PACKAGE, registerActReader, startProvenance } from "@civicsmith/kernel-provenance";
import {
  bindRecordPackage,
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
import * as storeContract from "@civicsmith/kernel-store";
import {
  bindEveryScope,
  bindPackage,
  hasFile,
  type LockedRow,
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
import { putBack, takeCopy } from "@civicsmith/workers-test/copies";
import { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";
import {
  type AnswerHold,
  bindAnswers,
  bindInboxKind,
  INBOX_PACKAGE,
  type InboxHold,
  type InboxItem,
  type InboxKindSpec,
  type InboxStart,
  inbox,
  inboxLocked,
  type KnockReceipt,
  pullItem,
  SOURCES_ITEMS,
  startInbox,
} from "../../contract.ts";

export type { CasesEnv };
export { DAY, HOUR, MINUTE };

export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code} ${JSON.stringify(outcome)}`);
  return outcome.value;
}

/** Holds an outcome to a refusal. */
export function refusedWith(outcome: object, code: string): void {
  const shown = outcome as Readonly<Record<string, unknown>>;
  assert.equal(shown.ok === true ? "accepted" : shown.code, code);
}

export const actor = (name: string) => value(parseActor(name));
export const id = (text: string) => text as Id<string>;
export const at = (ms: number) => new Date(ms).toISOString() as Instant;
export const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);

const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));

/** A package above the inbox, through which the cases call its ops. */
const ABOVE: PackageDeclaration<"corpus"> = {
  name: pkg("intake-above"),
  scope: "corpus",
  tables: [],
  idKinds: [],
  dependsOn: [
    INBOX_PACKAGE.name,
    ...CAPTURE_FAMILY.map(({ name }) => name),
    FETCH_PACKAGE.name,
    MEMBER_SIGN_INS_PACKAGE.name,
  ],
};
/** The package that keeps links between documents. */
const TIES: PackageDeclaration<"corpus"> = { ...ABOVE, name: pkg("substrate-ties"), dependsOn: [] };

const session = (name: string): ResolvedCaller => ({
  caller: actor(name),
  class: "interface",
  actsFor: actor(name),
  session: `s-${name}` as SessionId,
});

/** Two projects: ann owns and works in both, bo works in the first; cy works in the second alone. */
export const TIPS = id("PROJ-aaaaaaaaaaaaaaaaaaaaaaaaaa");
export const DUES = id("PROJ-bbbbbbbbbbbbbbbbbbbbbbbbbb");
const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: [TIPS, DUES], skeleton: [], administers: false },
  bo: { projects: [TIPS], skeleton: [], administers: false },
  cy: { projects: [DUES], skeleton: [], administers: false },
  adm: { projects: [], skeleton: [], administers: true },
};

/** The callers known by name: ann, bo and cy, members who contribute; adm, who administers; ann while she is away; the
 *  assistant in a run of ann's; the scheduler and the operator. */
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: session("ann"),
  bo: session("bo"),
  cy: session("cy"),
  adm: session("adm"),
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  run: {
    caller: actor("ai-1"),
    class: "assistant",
    actsFor: actor("ann"),
    session: null,
    run: { id: "RUN-1" as RunId, context: { kind: "project", item: TIPS } },
  },
  stranger: { caller: actor("stranger"), class: "stranger", actsFor: null, session: null },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
  operator: { caller: actor("operator"), class: "operator", actsFor: null, session: null },
};
export type CallerName = "ann" | "bo" | "cy" | "adm" | "away" | "run" | "scheduler" | "operator";

export const KEY = "a key of knockers' secrets, of these cases only";

export type Options = {
  readonly secretKey?: unknown;
  /** When it is started, for one made again over the same object: a restart. */
  readonly startedAt?: number;
  /** Whether nobody binds the kind `answer`. */
  readonly answersUnbound?: boolean;
  /** What stands in the way of the files that wait. */
  readonly files?: (waiting: WaitingFiles) => WaitingFiles;
};

export type World = Awaited<ReturnType<typeof world>>;

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const clock = keepTime(options.startedAt ?? START);
  // Nothing here leaves the team: no case fetches anything.
  const unreachable = async () => ({ ok: false, unanswered: "worker-unreachable" }) as never;
  const browser = new Proxy({}, { get: () => unreachable }) as never;
  const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  const stores = {
    members: value(bindPackage(store, MEMBERS_PACKAGE)),
    authority: value(bindPackage(store, AUTHORITY_PACKAGE)),
    credentials: value(bindPackage(store, CREDENTIALS_PACKAGE)),
    provenance: value(bindPackage(store, PROVENANCE_PACKAGE)),
    fetch: value(bindPackage(store, FETCH_PACKAGE)),
    signIns: value(bindPackage(store, MEMBER_SIGN_INS_PACKAGE)),
    attesting: value(bindPackage(store, ATTESTATIONS_PACKAGE)),
    looks: value(bindPackage(store, LOOKS_PACKAGE)),
    inbox: value(bindPackage(store, INBOX_PACKAGE)),
    above: value(bindPackage(store, ABOVE)),
    scheduler: value(bindPackage(store, SCHEDULER_PACKAGE)),
  };
  const ops = createOps<string, string>(clock);
  const holds = {
    members: value(bindOpsPackage(ops, MEMBERS_PACKAGE)),
    authority: value(bindOpsPackage(ops, AUTHORITY_PACKAGE)),
    credentials: value(bindOpsPackage(ops, CREDENTIALS_PACKAGE)),
    provenance: value(bindOpsPackage(ops, PROVENANCE_PACKAGE)),
    fetch: value(bindOpsPackage(ops, FETCH_PACKAGE)),
    signIns: value(bindOpsPackage(ops, MEMBER_SIGN_INS_PACKAGE)),
    attesting: value(bindOpsPackage(ops, ATTESTATIONS_PACKAGE)),
    looks: value(bindOpsPackage(ops, LOOKS_PACKAGE)),
    inbox: value(bindOpsPackage(ops, INBOX_PACKAGE)),
    above: value(bindOpsPackage(ops, ABOVE)),
    scheduler: value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
  };

  const here = {
    /** The members who are gone, and those who no longer contribute. */
    gone: new Set<string>(),
    idle: new Set<string>(),
    /** What the litigation hold's check answers. */
    hold: false as boolean | null,
    /** What the package that draws safe views was told to forget. */
    forgotten: [] as string[],
    /** Who may see each sender that only some may, and what is thrown at whoever asks, where something is. */
    seers: new Map<string, readonly string[]>(),
    unreadable: false,
  };
  value(registerHoldCheck(store, async () => here.hold));

  const members = value(startMembers(stores.members, holds.members, clock, randomness));
  value(startAuthority(stores.authority, holds.authority, clock, randomness, members.asked));
  const credentials = value(
    startCredentials(stores.credentials, holds.credentials, clock, randomness, undefined, `a seal key, ${KEY}`),
  );
  value(
    registerClassResolver(ops, async (presented): Promise<Outcome<ResolvedCaller, string>> => {
      if (typeof presented === "object" && presented !== null) return { ok: true, value: presented as ResolvedCaller };
      const name = presented === undefined ? "stranger" : presented;
      const found = typeof name === "string" && Object.hasOwn(CALLERS, name) ? CALLERS[name] : undefined;
      return found === undefined ? { ok: false, code: "credential_unknown" } : { ok: true, value: found };
    }),
  );
  value(
    registerSightProducer(ops, (caller): Outcome<Sight, string> => {
      const seen: Sight = { projects: caller.actsFor === null ? "all" : [], skeleton: [], administers: false };
      // A person with no account has the stranger's sight: no project.
      if (caller.class === "stranger") return { ok: true, value: { ...seen, projects: [] } };
      return { ok: true, value: SIGHTS[String(caller.actsFor)] ?? seen };
    }),
  );
  value(registerQuestionCheck(credentials.root, async () => true));
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));

  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  value(registerUseReader(record, () => ({ use: "released" })));
  const owners: InboxStart["owners"] = (project) =>
    project === TIPS || project === DUES
      ? { owners: [actor("ann")], active: here.gone.has("ann") ? [] : [actor("ann")] }
      : null;
  value(registerProjectReader(record, owners));
  const recordOf = (declaration: PackageDeclaration, types: Parameters<typeof bindRecordPackage>[3] = []) =>
    value(bindRecordPackage(record, scopes.corpus, declaration, types));
  const provenance = value(startProvenance(stores.provenance, recordOf(PROVENANCE_PACKAGE), holds.provenance, clock));
  const looks = value(
    startLooks({
      store: stores.looks,
      ops: holds.looks,
      record: recordOf(LOOKS_PACKAGE),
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
      HOUR_BUDGET,
    ),
  );
  const contribute = (ctx: CallContext) => ctx.class === "interface" && !here.idle.has(ctx.caller);
  const activeMember = (member: string) => CALLERS[member]?.class === "interface" && !here.gone.has(member);
  const fetching = value(
    startFetch({
      store: stores.fetch,
      ops: holds.fetch,
      contribute,
      activeMember,
      memberContributes: (member) => !here.idle.has(member),
      ownHosts: () => ["team.example.org"],
      locale: () => null,
      ownNetwork: unreachable,
      browser: browser,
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
      scheduler: value(bindSchedulerPackage(scheduler, MEMBER_SIGN_INS_PACKAGE)),
      fetching,
      contribute,
      activeMember,
      lastDeparture: () => null,
      browser: browser,
      clock,
      randomness,
    }),
  );
  const attesting = value(
    startAttestations({
      store: stores.attesting,
      ops: holds.attesting,
      scheduler: value(bindSchedulerPackage(scheduler, ATTESTATIONS_PACKAGE)),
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
  // Every case of a file shares one bucket, so each keeps its files under a name of its own.
  const filesOf = value(parseStoreName(`team-${state.id.toString().toLowerCase()}`));
  const files = value(openFiles(timeless(env.FILES), filesOf, "captured"));
  const { capturing, gathering, withholding, waitingFiles, registerFileUse } = startCaptureFamily({
    holds: (of) => ({
      store: value(bindPackage(store, of)),
      ops: value(bindOpsPackage(ops, of)),
      scheduler: value(bindSchedulerPackage(scheduler, of)),
    }),
    recordOf,
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, kinds)),
    derivedOf: (of) => value(openFiles(timeless(env.FILES), filesOf, "derived", of.name)),
    captured: files,
    provenance,
    fetching,
    attesting,
    signIns,
    looks,
    linksTo: value(registerEdgeKind(recordOf(TIES), "links_to", "the source of one links to the other")),
    contribute,
    activeMember,
    joined: (project, member) => {
      const { projects = [] } = SIGHTS[member] ?? {};
      return projects !== "all" && projects.includes(project) && activeMember(member);
    },
    owners,
    everyProject: () => [TIPS, DUES] as unknown as readonly never[],
    systemOf: () => null,
    systemKnown: () => false,
    demandKnown: (kind) => kind === "records_act_order",
    redactor: null,
    largeArchives: null,
    forgetters: [],
    resting: [],
    clock,
    randomness,
  });
  value(registerFileUse(() => ({ use: "released" })));

  const start: InboxStart = {
    store: stores.inbox,
    waiting: (options.files ?? ((waiting) => waiting))(waitingFiles),
    forgetWaiting: (_tx, item) => void here.forgotten.push(item),
    ops: holds.inbox,
    record: recordOf(INBOX_PACKAGE),
    scheduler: value(bindSchedulerPackage(scheduler, INBOX_PACKAGE)),
    items: value(bindItemPackage(catalog, INBOX_PACKAGE.name, [...SOURCES_ITEMS])),
    capturing,
    gathering,
    withholding,
    secretKey: "secretKey" in options ? options.secretKey : KEY,
    contribute,
    activeMember,
    owners,
    demandKnown: (kind) => kind === "records_act_order",
    clock,
    randomness,
  };
  const handle = value(startInbox(start));
  const bindTheAnswers = (): AnswerHold =>
    value(
      bindAnswers(handle, (ctx, { source, to }) => {
        if (here.unreadable) throw new Error("the source can't be read");
        const about = to !== "everything" && "confirm" in to ? to.confirm : source;
        return here.seers.get(about)?.includes(ctx.caller) ?? here.seers.get(source)?.includes(ctx.caller) ?? true;
      }),
    );
  const answers = options.answersUnbound === true ? null : bindTheAnswers();
  await startScheduler(scheduler);

  const as = async (who: CallerName): Promise<CallContext> => value(await admitCaller(ops, who));

  /** Calls an op as another package would, by a caller: an authored op's answer is what it wrote. */
  async function ask<A, T extends JsonValue, C extends string, N extends Nature>(
    who: CallerName,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<Outcome<T, string>> {
    const answer = (await call(holds.above, await as(who), op, args)) as Outcome<Answer<T, N>, string>;
    if (!answer.ok) return answer;
    const written = answer.value as { readonly written?: T };
    return { ok: true, value: (op.description.nature === "authored" ? written.written : answer.value) as T };
  }
  const done = async <A, T extends JsonValue, C extends string, N extends Nature>(
    who: CallerName,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<T> => value(await ask(who, op, args));

  /** Calls an op at the door as someone at an address, with no account unless a caller is named, its arguments as they
   *  come from outside. */
  async function atDoor(
    op: string,
    args: unknown,
    address: string | undefined = "192.0.2.1",
    credential?: CallerName,
  ): Promise<Outcome<JsonValue, string>> {
    const asked = { op, args, credential, dryRun: undefined, target: undefined };
    const answer = await serve(ops, address === undefined ? asked : { ...asked, source: address });
    if (!answer.ok) return answer as Outcome<JsonValue, string>;
    const given = answer.value as { readonly written?: JsonValue } | null;
    return { ok: true, value: given !== null && "written" in given ? (given.written as JsonValue) : answer.value };
  }

  /** The words of someone handing a thing over. */
  const knocking = (text: string, given: object = {}) => ({
    material: { text },
    note: null,
    contact: null,
    secret: null,
    ...given,
  });
  const ring = (text: string, given: object = {}, address = "192.0.2.1") =>
    atDoor("knock", knocking(text, given), address);
  /** Hands words over at the door, from an address of its own unless told, answering the receipt. */
  let callers = 0;
  const knocked = async (text: string, given: object = {}): Promise<KnockReceipt> => {
    callers += 1;
    return value(await ring(text, given, `198.51.100.${callers}`)) as unknown as KnockReceipt;
  };

  /** Runs what is due, firing after firing, until nothing is due any more or the clock would have to move. */
  async function settle(firings = 20): Promise<void> {
    for (let i = 0; i < firings; i += 1) {
      if (alarm === null || alarm > clock.now()) return;
      const report = await fire(scheduler);
      assert.deepEqual(report.threw, [], "a consumer threw");
    }
  }
  const wait = async (milliseconds: number): Promise<void> => {
    clock.advance(milliseconds);
    await settle();
  };

  /** Brings a file in as a member, answering its document. */
  async function bring(who: CallerName, text: string, given: Partial<FileStated> = {}): Promise<string> {
    const bytes = bytesOf(text);
    const { upload } = await done(who, beginUpload, statedOf(bytes, given));
    await done(who, putUploadPart, { upload, index: 0, bytes });
    return (await done(who, finishUpload, { upload })).document;
  }
  const items = async (who: CallerName, given: object = {}): Promise<readonly InboxItem[]> =>
    (await done(who, inbox, { ...EVERYTHING, ...given })).items;
  const itemOf = async (who: CallerName, item: string): Promise<InboxItem> =>
    (await items(who)).find((one) => one.item === item) ?? assert.fail(`${who} sees no such item`);
  /** The source of the only knock, or of the one given, as a caller who sees it is told it. */
  const sourceBy = async (item: string): Promise<string> =>
    (await itemOf("ann", item)).source ?? assert.fail("the item has no source");

  const pulled = async (
    who: CallerName,
    item: string,
    limitedTo: readonly Id<string>[] | null = null,
    project: Id<string> | null = null,
  ): Promise<string> => {
    const stated = { ...STATED, limitedTo, purpose: { question: null, project } };
    return (await done(who, pullItem, { item, stated, reason: "worth reading" })).filed.document;
  };

  return {
    state,
    env,
    store,
    clock,
    here,
    start,
    inbox: handle,
    get answers(): AnswerHold {
      return answers ?? assert.fail("nobody bound the kind answer");
    },
    capturing,
    as,
    ask,
    done,
    atDoor,
    knocking,
    ring,
    knocked,
    settle,
    wait,
    bring,
    items,
    itemOf,
    sourceBy,
    pulled,
    limited: (who: CallerName, document: string, projects: readonly Id<string>[]) =>
      done(who, limitToProjects, { documents: [document], projects, reason: "they asked for it" }),
    opened: (who: CallerName, document: string) =>
      done(who, openToTeam, { documents: [document], reason: "the giver agreed" }),
    bind: (kind: Partial<InboxKindSpec> = {}): InboxHold => value(bindInboxKind(handle, { ...KIND, ...kind })),
    isHeld: (digest: string) => hasFile(files, digest as Sha256Hex),
    /** What a member's queue holds of the inbox's. */
    notices: async (who: CallerName): Promise<readonly ReadItem[]> => {
      const reading = value(await readItems(itemReader(catalog), await as(who), 200, new Promise(() => undefined)));
      return reading.producers
        .filter(({ producer }) => producer.owner === INBOX_PACKAGE.name)
        .flatMap((one) => (one.answered ? one.items : assert.fail(`a producer failed: ${one.failure}`)));
    },
    needs: async (who: CallerName, kind: string, on: string) =>
      needs(holds.above, await as(who), { kind: kind as TargetKind, id: id(on) }),
    purge: () => purge(store, value(parseStoreName("oakland-team")), { form: "whole" }),
    /** What the part of one member holds, who is away. */
    part: async (who: CallerName): Promise<readonly LockedRow[]> => {
      const caller = actor(who);
      const away = { caller, class: "interface", actsFor: caller, session: null, away: true } as const;
      return inboxLocked(handle).seen(value(await admitCaller(ops, away)));
    },
    putBack: (rows: readonly LockedRow[]): number => inboxLocked(handle).putBack(rows, at(clock.now())),
    /** Writes as the package above does, in a commit that another's writes join. */
    write: <T>(work: (tx: Transaction) => T): T =>
      value(
        transact(stores.above, { producedBy: { component: ABOVE.name, version: "1" }, actor: actor("ann") }, (tx) => ({
          ok: true as const,
          value: work(tx),
        })),
      ),
    copy: () => takeCopy(storeContract, state, store, "@civicsmith/slice-export"),
    /** The instant the alarm is set for. */
    alarm: () => alarm,
    fire: () => fire(scheduler),
  };
}

/** Takes a team's copy with the parts of the members named, and puts the copy back in a new store over the emptied object,
 *  where every part is closed still. */
export async function moved<Who extends CallerName>(
  w: World,
  members: readonly Who[],
  options: Options = {},
  given: ReturnType<World["copy"]> | null = null,
) {
  const parts = Object.fromEntries(
    await Promise.all(members.map(async (who) => [who, await w.part(who)] as const)),
  ) as Readonly<Record<Who, readonly LockedRow[]>>;
  const copy = given ?? w.copy();
  await w.state.storage.deleteAll();
  const again = await world(w.state, w.env, { startedAt: w.clock.now() + DAY, ...options });
  putBack(storeContract, again.store, "@civicsmith/slice-restore", copy);
  return { w: again, parts };
}

const HOUR_BUDGET = 60 * 60_000;

/** Every row the inbox holds, as the text of it, that of bytes too, by which what must not be kept is looked for. */
export function kept(w: World): string {
  const asText = (_: string, held: unknown) => (held instanceof ArrayBuffer ? new TextDecoder().decode(held) : held);
  const { sql } = w.state.storage;
  return sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_cf%' ESCAPE '\\'")
    .toArray()
    .map(({ name }) => String(name))
    .filter((name) => name.includes("intake_inbox"))
    .map((name) => JSON.stringify(sql.exec(`SELECT * FROM "${name}"`).toArray(), asText))
    .join("\n");
}

// ---- arguments ----

export const NOTHING = { question: null, project: null } as const;
export const FACT = { classification: "fact", criticality: "supporting" } as const;
export const STATED = {
  evidence: "document",
  letter: "B",
  weighing: FACT,
  purpose: NOTHING,
  limitedTo: null,
} as const;
export const EVERYTHING = {
  kind: null,
  status: null,
  order: "received",
  descending: false,
  after: null,
  limit: 200,
} as const;
export const SECRET = "a secret of twenty letters";
/** A kind of inbox item of the package above. */
const KIND: InboxKindSpec = {
  name: "submission",
  bounds: { perSender: 2, inAll: 3, minutes: 60 },
  bytesMax: 100,
  discardable: true,
  seen: () => true,
};

/** A file given to a member by hand, unless told otherwise. */
const GIVEN: Arrival = { came: "given", from: "someone I met", where: null };

const statedOf = (bytes: Uint8Array, given: Partial<FileStated> = {}): FileStated => ({
  sha256: sha256(bytes),
  bytes: bytes.length,
  name: "memo.txt",
  mediaType: null,
  arrival: GIVEN,
  evidence: "document",
  letter: "B",
  weighing: FACT,
  purpose: NOTHING,
  limitedTo: null,
  ...given,
});
