// The world the cases run in: the packages beneath, started as the composition root starts them, with this one over
// them; members known by name; a scanner that clears every file; storage that gives a file's bytes altered when a case
// says so; and an index and a listener that keep what they are told.
import assert from "node:assert/strict";
import { DAY, keepTime, MINUTE, START, timeless } from "@civicsmith/clock";
import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import type { Extent } from "@civicsmith/found-passages";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import { FETCH_PACKAGE, registerMandateReader, registerUnattendedGate, startFetch } from "@civicsmith/intake-fetch";
import {
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  type FileSafetyStart,
  judgeBytes,
  soundSince,
  startFileSafety,
  TOOL_KEY,
  useReader,
} from "@civicsmith/intake-file-safety";
import { beginUpload, finishUpload, putUploadPart } from "@civicsmith/intake-gathering";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { AUTHORITY_PACKAGE, startAuthority } from "@civicsmith/kernel-authority";
import { bindSecretsPackage, CREDENTIALS_PACKAGE, startCredentials } from "@civicsmith/kernel-credentials";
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
import { bindItemPackage, createItemCatalog } from "@civicsmith/kernel-notice";
import {
  type Answer,
  admitCaller,
  bindOpsPackage,
  type CallContext,
  call,
  createOps,
  declareOp,
  type Nature,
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
import {
  askHold,
  bindEveryScope,
  bindPackage,
  fileKey,
  type HoldAnswer,
  openFiles,
  openStore,
  type PackageDeclaration,
  parseActor,
  parsePackageName,
  parseStoreName,
  registerHoldCheck,
  type Transaction,
  tombstones,
  transact,
} from "@civicsmith/kernel-store";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";
import {
  type ReadingChanged,
  type ReadingId,
  registerKeptTexts,
  registerReadingListener,
  registerTextIndex,
  startText,
  TEXT_PACKAGE,
  type UnitIndexed,
} from "../../contract.ts";

export { DAY, HOUR, MINUTE, START } from "@civicsmith/clock";
export type { CasesEnv };

export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code} ${JSON.stringify(outcome)}`);
  return outcome.value;
}
export const codeOf = (outcome: { readonly ok: boolean; readonly code?: string }): string =>
  outcome.ok ? "accepted" : String(outcome.code);

const actor = (name: string) => value(parseActor(name));
const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
const none = (name: string, dependsOn: PackageDeclaration["dependsOn"]): PackageDeclaration<"corpus"> => ({
  name: pkg(name),
  scope: "corpus",
  tables: [],
  idKinds: [],
  dependsOn,
});
/** The package that reads documents, as the cases stand in for it: it opens the transactions. */
const READER = none("intake-reader", [TEXT_PACKAGE.name, ...CAPTURE_FAMILY.map(({ name }) => name)]);
const TIES = none("substrate-ties", []);

const session = (name: string): ResolvedCaller => ({
  caller: actor(name),
  class: "interface",
  actsFor: actor(name),
  session: `s-${name}` as SessionId,
});
const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: session("ann"),
  bo: session("bo"),
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  assistant: {
    caller: actor("agent"),
    class: "assistant",
    actsFor: actor("ann"),
    session: null,
    run: { id: "run-1" as RunId, context: { kind: "record" } },
  },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};
export type CallerName = "ann" | "bo" | "away" | "assistant" | "scheduler";
const TAKE_CONTEXT = value(
  declareOp<null, "one", boolean, never, "authored">({
    owner: READER.name,
    name: "take_context",
    classes: ["interface"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "authored",
    weight: { rung: null, ground: "machinery", neverUndone: false, effectOutside: false },
    asksPassword: false,
    parse: () => ({ ok: true, value: null }),
  }),
);

export type World = Awaited<ReturnType<typeof world>>;
export type Options = {
  /** Whether no index and no listener is registered. */
  readonly bare?: true;
  /** The projects that every member here has joined. */
  readonly projects?: readonly Id<"PROJ">[];
};
/** What the index holds of one document, as it was told. */
type Indexed = { current: ReadingId | null; readonly units: Map<number, { reading: ReadingId; unit: UnitIndexed }> };

export async function world(state: DurableObjectState, env: CasesEnv, options: Options = {}) {
  const clock = keepTime(START);
  const now = () => new Date(clock.now()).toISOString() as Instant;
  const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  const bound = <P extends PackageDeclaration>(declaration: P) => value(bindPackage(store, declaration));
  const ops = createOps<string, string>(clock);
  const holdOf = (declaration: PackageDeclaration) => value(bindOpsPackage(ops, declaration));
  const held = (declaration: PackageDeclaration) => ({ store: bound(declaration), ops: holdOf(declaration) });

  value(registerHoldCheck(store, async () => false));
  const members = value(startMembers(bound(MEMBERS_PACKAGE), holdOf(MEMBERS_PACKAGE), clock, randomness));
  value(startAuthority(bound(AUTHORITY_PACKAGE), holdOf(AUTHORITY_PACKAGE), clock, randomness, members.asked));
  const credentials = value(
    startCredentials(
      bound(CREDENTIALS_PACKAGE),
      holdOf(CREDENTIALS_PACKAGE),
      clock,
      randomness,
      undefined,
      "a seal key of these cases only, long enough",
    ),
  );
  value(
    registerClassResolver(ops, async (presented): Promise<Outcome<ResolvedCaller, string>> => {
      const found = typeof presented === "string" ? CALLERS[presented] : undefined;
      return found === undefined ? credentials.resolver(presented) : { ok: true, value: found };
    }),
  );
  value(
    registerSightProducer(
      ops,
      (caller): Outcome<Sight, string> => ({
        ok: true,
        value: {
          projects: caller.actsFor === null ? "all" : (options.projects ?? []),
          skeleton: [],
          administers: false,
        },
      }),
    ),
  );
  value(registerSourceKey(ops, "a test key of caller sources, long enough"));
  value(registerPasswordCheck(ops, async () => ({ ok: true, value: true })));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));

  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  value(registerProjectReader(record, () => null));
  const recordHold = (declaration: PackageDeclaration<"corpus">, types: Parameters<typeof bindRecordPackage>[3] = []) =>
    value(bindRecordPackage(record, scopes.corpus, declaration, types));
  const linksTo = value(registerEdgeKind(recordHold(TIES), "links_to", "the source of one links to the other"));
  const provenance = value(
    startProvenance(bound(PROVENANCE_PACKAGE), recordHold(PROVENANCE_PACKAGE), holdOf(PROVENANCE_PACKAGE), clock),
  );
  const looks = value(
    startLooks({
      ...held(LOOKS_PACKAGE),
      record: recordHold(LOOKS_PACKAGE),
      provenance,
      joined: () => true,
      demandKnown: () => true,
      clock,
      randomness,
    }),
  );

  let alarm: number | null = null;
  const alarms = {
    get: async () => alarm,
    set: async (instant: number) => void (alarm = instant),
    remove: async () => void (alarm = null),
  };
  const scheduler = value(
    createScheduler(holdOf(SCHEDULER_PACKAGE), "scheduler", clock, alarms, bound(SCHEDULER_PACKAGE), 60 * MINUTE),
  );
  const schedulerOf = (declaration: PackageDeclaration) => value(bindSchedulerPackage(scheduler, declaration));
  const contribute = (ctx: CallContext) => ctx.class === "interface";
  const activeMember = (member: string) => CALLERS[member]?.class === "interface";
  const unreachable = async () => ({ ok: false, unanswered: "worker-unreachable" }) as never;
  const browser = new Proxy({}, { get: () => unreachable }) as never;
  const fetching = value(
    startFetch({
      ...held(FETCH_PACKAGE),
      contribute,
      activeMember,
      memberContributes: () => true,
      ownHosts: () => ["team.example.org"],
      locale: () => null,
      ownNetwork: unreachable,
      browser,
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
      ...held(MEMBER_SIGN_INS_PACKAGE),
      scheduler: schedulerOf(MEMBER_SIGN_INS_PACKAGE),
      fetching,
      contribute,
      activeMember,
      lastDeparture: () => null,
      browser,
      clock,
      randomness,
    }),
  );
  const attesting = value(
    startAttestations({
      ...held(ATTESTATIONS_PACKAGE),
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
  const family = startCaptureFamily({
    holds: (of) => ({ ...held(of), scheduler: schedulerOf(of) }),
    recordOf: (of, types) => recordHold(of, types),
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, kinds)),
    derivedOf: (of) => value(openFiles(bucket, filesOf, "derived", of.name)),
    captured: value(openFiles(bucket, filesOf, "captured")),
    provenance,
    fetching,
    attesting,
    signIns,
    looks,
    linksTo,
    contribute,
    activeMember,
    joined: (project) => options.projects?.some((one) => one === project) ?? false,
    owners: () => null,
    everyProject: () => options.projects ?? [],
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown: () => true,
    redactor: null,
    largeArchives: null,
    forgetters: [FILE_SAFETY_PACKAGE.name, TEXT_PACKAGE.name],
    resting: [],
    clock,
    randomness,
  });
  const { keeping, capturing, withholding, rawFiles } = family;

  /** The files whose stored bytes are others than those captured. */
  const altered = new Set<string>();
  const raw: FileSafetyStart["raw"] = {
    size: rawFiles.size,
    read: async (digest, offset, length) => {
      const got = await rawFiles.read(digest, offset, length);
      return got.ok && altered.has(digest) ? { ok: true, value: got.value.map((byte) => byte ^ 1) } : got;
    },
  };
  const scanner = {
    scan: async (targets: readonly { readonly digest: string }[]) => ({
      ok: true,
      verdicts: targets.map(
        ({ digest }) =>
          ({
            result: "clean",
            digest,
            tool: "clamav",
            engine: "clamav",
            engineFamily: ["clamav"],
            engineVersion: "1.0",
            signatures: { main: 1, daily: 2, bytecode: 3, published: "2026-12-22T06:00:00.000Z" },
            definitionsAt: null,
            scannedAt: now(),
            latencyMs: 5,
            reference: null,
          }) as unknown as Verdict,
      ),
    }),
    tools: async () => ({ ok: true, readOn: "2026-12-01", offered: [], refused: [], held: [] }),
  };
  const safety = value(
    startFileSafety({
      ...held(FILE_SAFETY_PACKAGE),
      capturing,
      withholding,
      keeping,
      raw,
      derived: value(openFiles(bucket, filesOf, "derived", FILE_SAFETY_PACKAGE.name)),
      keyOf: (files, digest) =>
        files === "derived"
          ? fileKey(filesOf, files, digest, FILE_SAFETY_PACKAGE.name)
          : fileKey(filesOf, files, digest),
      scanner: new Proxy(scanner, {
        get: (target, name) =>
          Reflect.get(target, name) ?? (async () => ({ ok: false, code: "worker-unreachable", status: null })),
      }) as unknown as FileScanner,
      record: recordHold(FILE_SAFETY_PACKAGE),
      scheduler: schedulerOf(FILE_SAFETY_PACKAGE),
      secrets: value(bindSecretsPackage(credentials.sealed, FILE_SAFETY_PACKAGE.name, [TOOL_KEY])),
      items: value(bindItemPackage(catalog, FILE_SAFETY_PACKAGE.name, [...FILE_SAFETY_ITEMS])),
      provenance,
      contribute,
      activeMember,
      figures: null,
      clock,
      randomness,
    }),
  );
  value(registerUseReader(record, useReader(safety)));

  const own = held(TEXT_PACKAGE);
  const { text, landing } = value(
    startText({
      ...own,
      capturing,
      withholding,
      safety,
      ocr: true,
      record: recordHold(TEXT_PACKAGE),
      clock,
      randomness,
    }),
  );
  const index = new Map<string, Indexed>();
  const indexOf = (document: Id<string>): Indexed => {
    const found = index.get(document) ?? { current: null, units: new Map() };
    index.set(document, found);
    return found;
  };
  const changes: ReadingChanged[] = [];
  const here = {
    /** Has the listener throw, as one that can't mark what rests on a reading. */
    listenerThrows: false,
    /** The documents that hold a text kept inside the team, each with the test of where. */
    kept: new Map<string, (place: Extent) => boolean>(),
  };
  if (!options.bare) {
    registerKeptTexts(text, () => (document) => here.kept.get(document) ?? null);
    value(
      registerTextIndex(text, {
        take: (_, document, reading, units) => {
          for (const unit of units) indexOf(document).units.set(unit.unit, { reading, unit });
        },
        drop: (_, document, units) => {
          for (const unit of units) indexOf(document).units.delete(unit);
        },
        current: (_, document, reading) => {
          const of = indexOf(document);
          // What stands of the reading before is of the one named from here on.
          if (reading !== null)
            for (const [number, { unit, reading: was }] of of.units)
              if (was === of.current) of.units.set(number, { unit, reading });
          of.current = reading;
        },
      }),
    );
    value(
      registerReadingListener(text, (_, changed) => {
        if (here.listenerThrows) throw new Error("the listener can't");
        changes.push(changed);
      }),
    );
  }

  const readerStore = bound(READER);
  const readerOps = holdOf(READER);
  let taken: CallContext | undefined;
  value(
    provideOp(
      readerOps,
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

  /** The context of a call by a caller; a member's own comes through the door. */
  async function as(who: CallerName): Promise<CallContext> {
    if (who === "away" || who === "assistant" || who === "scheduler") return value(await admitCaller(ops, who));
    const asked = { op: "take_context", args: null, dryRun: undefined, target: undefined };
    value(await serve(ops, { ...asked, credential: who, browser: `Mozilla/5.0 (${who})` }));
    if (taken === undefined) throw new Error("the door made no context");
    return taken;
  }
  /** Calls an op as another package would: an authored op's answer is what it wrote. */
  async function ask<A, T extends JsonValue, C extends string, N extends Nature>(
    who: CallerName,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<Outcome<T, string>> {
    const answer = (await call(readerOps, await as(who), op, args)) as Outcome<Answer<T, N>, string>;
    if (!answer.ok) return answer;
    const written = answer.value as { readonly written?: T };
    return { ok: true, value: (op.description.nature === "authored" ? written.written : answer.value) as T };
  }
  const done = async <A, T extends JsonValue, C extends string, N extends Nature>(
    who: CallerName,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<T> => value(await ask(who, op, args));

  /** Runs what is due until nothing is, or the clock would have to move. */
  async function settle(): Promise<void> {
    for (let i = 0; i < 12 && alarm !== null && alarm <= clock.now(); i += 1)
      assert.deepEqual((await fire(scheduler)).threw, [], "a consumer threw");
  }
  /** A file brought in and scanned, so in use. */
  async function brought(
    given: string | Uint8Array,
    who: CallerName = "ann",
    limitedTo: readonly Id<string>[] | null = null,
  ): Promise<Id<string>> {
    const bytes = typeof given === "string" ? new TextEncoder().encode(given) : given;
    const { upload } = await done(who, beginUpload, {
      sha256: sha256(bytes),
      bytes: bytes.length,
      name: "minutes.pdf",
      mediaType: null,
      arrival: { came: "given", from: "a clerk at the counter", where: null },
      evidence: "document",
      letter: "B",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
      limitedTo,
    });
    await done(who, putUploadPart, { upload, index: 0, bytes });
    const { document } = await done(who, finishUpload, { upload });
    await settle();
    return document;
  }
  /** Expunges a document through the door, which alone asks for the member's password. */
  async function expunged(document: Id<string>): Promise<void> {
    const removal = { document, ground: { ground: "court_order", order: "24-117" }, reason: "the court ordered it" };
    value(
      await serve(ops, {
        op: expungeDocument.description.name,
        args: removal,
        dryRun: undefined,
        target: undefined,
        credential: "ann",
        browser: "Mozilla/5.0 (ann)",
        password: "a member's own",
        source: "192.0.2.1",
      }),
    );
  }
  /** Lets time pass, running what falls due on the way. */
  async function pass(milliseconds: number): Promise<void> {
    const until = clock.now() + milliseconds;
    for (let i = 0; i < 400 && alarm !== null && alarm <= until; i += 1) {
      if (alarm > clock.now()) clock.advance(alarm - clock.now());
      assert.deepEqual((await fire(scheduler)).threw, [], "a consumer threw");
    }
    if (clock.now() < until) clock.advance(until - clock.now());
  }
  /** Has the storage hold others in the place of a file's bytes, and file safety find it. */
  async function alter(words: string, document: Id<string>): Promise<void> {
    altered.add(sha256(words));
    clock.advance(MINUTE);
    assert.equal(value(await judgeBytes(safety, await as("scheduler"), document, null, now())), "altered");
  }
  /** Has the storage hold the bytes captured again, which file safety finds as it looks each day. */
  async function mend(words: string, document: Id<string>): Promise<void> {
    altered.delete(sha256(words));
    await pass(2 * DAY);
    assert.notEqual(soundSince(safety, document, null), null);
    clock.advance(MINUTE);
  }

  return {
    state,
    clock,
    now,
    text,
    landing,
    /** Runs the work with what the litigation hold's check answers of a document. */
    holding: <T>(document: Id<string>, work: (hold: HoldAnswer) => T): Promise<T> =>
      askHold(own.store, { form: "bundle", bundle: document }, work),
    /** What stands in the place of the package's rows that were expunged. */
    tombstones: () => tombstones(own.store, 0, 200).tombstones,
    here,
    changes,
    as,
    ask,
    done,
    settle,
    brought,
    expunged,
    alter,
    mend,
    pass,
    digestOf: (words: string): Sha256Hex => sha256(words),
    /** What a search would find of a document: the words the index holds of the reading it answers from, by number. */
    searched: (document: Id<string>) => {
      const { current, units: held } = indexOf(document);
      const units = [...held].filter(([, { reading }]) => reading === current);
      return {
        current,
        words: units.sort(([a], [b]) => a - b).map(([, { unit }]) => unit.text),
        numbers: units.map(([number]) => number).sort((a, b) => a - b),
      };
    },
    indexed: (document: Id<string>) => [...indexOf(document).units.values()].map(({ unit }) => unit),
    /** Runs the work in one transaction of the package that reads; what it refuses, or throws, is undone. */
    inTx: <T, C extends string>(work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> =>
      transact(
        readerStore,
        { producedBy: { component: READER.name, version: "1.0.0" }, actor: actor("scheduler") },
        work,
      ),
  };
}
