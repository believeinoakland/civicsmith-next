// The world of this package's tests: the package over the real packages beneath it, with a clock that stands until it is
// moved, members who call by their names, a scanner that finds every file clean, and no network. A stand-in takes the
// place of `intake/acquisition`: it has a text landed by `intake/text`'s own promises, and has its kind read and landed
// here in the same transaction.
import assert from "node:assert/strict";
import { DAY, keepTime, MINUTE, START, timeless } from "@civicsmith/clock";
import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import type { DocumentFormat } from "@civicsmith/found-formats";
import { combine, get } from "@civicsmith/found-jurisdictions";
import { checkExtentBounds, type Extent } from "@civicsmith/found-passages";
import { readPicture } from "@civicsmith/found-reading";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import { FETCH_PACKAGE, registerMandateReader, registerUnattendedGate, startFetch } from "@civicsmith/intake-fetch";
import {
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  judgeBytes,
  soundSince,
  startFileSafety,
  TOOL_KEY,
  useReader,
} from "@civicsmith/intake-file-safety";
import {
  beginUpload,
  captureAddress,
  type FileStated,
  finishUpload,
  putUploadPart,
} from "@civicsmith/intake-gathering";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import {
  type BodyEnded,
  beginBody,
  bodyText,
  citedFacts,
  endBody,
  landPicture,
  landPiece,
  type PictureGave,
  registerKeptTexts,
  registerReadingListener,
  registerTextIndex,
  startText,
  TEXT_PACKAGE,
  type TextKeeping,
  type TextLanding,
  textsHeld,
} from "@civicsmith/intake-text";
import { bindSecretsPackage, CREDENTIALS_PACKAGE, startCredentials } from "@civicsmith/kernel-credentials";
import { bindDimensionPackage, createDimensions, dimensionsReader } from "@civicsmith/kernel-dimension";
import {
  type Id,
  type Instant,
  type JsonValue,
  type Outcome,
  type Sha256Hex,
  sha256,
  type TeamSlug,
} from "@civicsmith/kernel-grammar";
import { bindItemPackage, createItemCatalog } from "@civicsmith/kernel-notice";
import {
  admitCaller,
  bindOpsPackage,
  type CallContext,
  createOps,
  type Nature,
  type Op,
  type ResolvedCaller,
  type RunId,
  registerAssistantGate,
  registerClassResolver,
  registerPasswordCheck,
  registerSightProducer,
  registerSourceKey,
  type SessionId,
  serve,
} from "@civicsmith/kernel-ops";
import { readPassage, registerPassageReader } from "@civicsmith/kernel-passages";
import { PROVENANCE_PACKAGE, registerActReader, startProvenance } from "@civicsmith/kernel-provenance";
import {
  type BundleType,
  bindRecordPackage,
  createRecord,
  heldAndVisible,
  RECORD_PACKAGE,
  registerEveryProjectReader,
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
  type CorpusScope,
  fileKey,
  openFiles,
  openStore,
  type PackageDeclaration,
  parseActor,
  parsePackageName,
  parseStoreName,
  registerHoldCheck,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import {
  bindWorkPackage,
  createWork,
  type RunReads,
  registerRoute,
  registerRunReads,
  type WorkRequest,
} from "@civicsmith/kernel-work";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
import { createEntity, ENTITIES_PACKAGE, registerPassageJudge, startEntities } from "@civicsmith/substrate-entities";
import { linksTo, startTies, THEME_PLACEMENT_WORK, TIES_PACKAGE } from "@civicsmith/substrate-ties";
import { registerHypothesisTest, startTime, TIME_PACKAGE, TIME_WORK_KIND } from "@civicsmith/substrate-time";
import { startTraverse, TRAVERSE_PACKAGE } from "@civicsmith/substrate-traverse";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { startCaptureFamily } from "@civicsmith/world-capture";
import {
  followPicture,
  INTERPRETATION_PACKAGE,
  type Interpreting,
  interpretationRebuild,
  judgeKind,
  type KindLanding,
  landKind,
  READING_WORK,
  readAsKind,
  registerDimensions,
  startInterpretation,
} from "../../contract.ts";
import { readingFrom } from "./files.ts";
import { type Format, type How, pictureOf, readingOf } from "./pieces.ts";

export * from "@civicsmith/clock";

export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused with ${JSON.stringify(outcome)}`);
  return outcome.value;
}
const actor = (name: string) => value(parseActor(name));
const packageName = (words: string) => value(parsePackageName(`@civicsmith/${words}`));
const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);

/** Ann is in both projects, bo in `TIPS`, cy in `DUES`, dee in none; dee may not contribute. The assistant works for ann. */
export const TIPS = "PROJ-2026-aaaaaaaaaaaaaaaa" as Id<string>;
export const DUES = "PROJ-2026-bbbbbbbbbbbbbbbb" as Id<string>;
export type Who = "ann" | "bo" | "cy" | "dee" | "assistant" | "scheduler";
const IN: Readonly<Record<string, readonly Id<string>[]>> = { ann: [TIPS, DUES], bo: [TIPS], cy: [DUES] };

/** Stands in for `intake/acquisition`, which opens the transactions that land a text. */
const READER: PackageDeclaration<CorpusScope> = {
  name: packageName("acquisition-stand-in"),
  scope: "corpus",
  tables: [],
  idKinds: [],
  dependsOn: [TEXT_PACKAGE.name, INTERPRETATION_PACKAGE.name],
};

/** What stands in for `intake/text` in a case that reads no text: whatever asks it fails. */
export const NO_TEXT = Object.freeze({}) as object as TextKeeping;

export async function world(state: DurableObjectState, env: CasesEnv, given: { readonly text: boolean }) {
  const clock = keepTime(START);
  const randomness = { fill: (bytes: Uint8Array): void => void crypto.getRandomValues(bytes) };
  const name = value(parseStoreName(`team-${state.id.toString().toLowerCase()}`));
  const store = value(openStore(state.storage, name, clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  /** Whether a litigation hold stands, whatever is asked of. */
  const litigation = { stands: false };
  value(registerHoldCheck(store, async () => litigation.stands));

  // ---- members and calls ----

  const contributes = (member: string): boolean => ["ann", "bo", "cy"].includes(member);
  const ops = createOps<string, string>(clock);
  value(
    registerClassResolver(ops, async (presented): Promise<Outcome<ResolvedCaller, string>> => {
      const who = presented as Who;
      const caller = actor(who);
      if (who === "assistant") {
        const run = { id: "run-1" as RunId, context: { kind: "record" } } as const;
        return { ok: true, value: { caller, class: "assistant", actsFor: actor("ann"), session: null, run } };
      }
      if (who === "scheduler") return { ok: true, value: { caller, class: "scheduler", actsFor: null, session: null } };
      return { ok: true, value: { caller, class: "interface", actsFor: caller, session: `s-${who}` as SessionId } };
    }),
  );
  value(
    registerSightProducer(ops, (caller) => ({
      ok: true,
      value: {
        projects: caller.class === "scheduler" ? "all" : (IN[caller.actsFor ?? ""] ?? []),
        skeleton: [],
        administers: false,
      },
    })),
  );
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(registerPasswordCheck(ops, async () => ({ ok: true, value: true })));
  value(registerSourceKey(ops, "a key of the tests' own, long enough"));
  const contribute = (ctx: CallContext): boolean => ctx.class === "interface" && contributes(ctx.caller);
  const activeMember = () => true;

  // ---- the kernel ----

  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  const owners = ((project: Id<string>) =>
    project === TIPS || project === DUES ? { owners: [actor("ann")], active: [actor("ann")] } : null) as never;
  value(registerProjectReader(record, owners));
  const everyProject = (() => [TIPS, DUES]) as never;
  value(registerEveryProjectReader(record, everyProject));
  const catalog = createItemCatalog();
  const work = createWork(randomness);
  /** Whether a call may see all that a run had read: any may, until a case says otherwise. */
  const reads: { seen: RunReads["seen"] } = { seen: () => () => true };
  value(registerRunReads(work, { seen: (of) => reads.seen(of) }));
  /** What members were asked to do. */
  const requests: WorkRequest[] = [];
  /** Whether the program ends once they were asked, before it answers. */
  const route = { ends: false };
  value(
    registerRoute(work, {
      route: "member",
      registered: () => undefined,
      take: async (_, request) => {
        requests.push(request);
        if (route.ends) throw new Error("the program ended");
        return { ok: true, value: true };
      },
    }),
  );
  let alarm: number | null = null;
  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      "scheduler",
      clock,
      {
        get: async () => alarm,
        set: async (at) => void (alarm = at),
        remove: async () => void (alarm = null),
      },
      value(bindPackage(store, SCHEDULER_PACKAGE)),
      60 * 60_000,
    ),
  );
  const holds = <S extends PackageDeclaration>(of: S) => ({
    store: value(bindPackage(store, of)),
    ops: value(bindOpsPackage(ops, of)),
    scheduler: value(bindSchedulerPackage(scheduler, of)),
  });
  const recordOf = (of: PackageDeclaration, types: readonly BundleType[] = []) =>
    value(bindRecordPackage(record, scopes[of.scope] as never, of, types));
  const itemsOf = (of: PackageDeclaration, kinds: readonly unknown[]) =>
    value(bindItemPackage(catalog, of.name, kinds as never));
  const bucket = timeless(env.FILES);
  const derivedOf = (of: PackageDeclaration) => value(openFiles(bucket, name, "derived", of.name));
  const base = { clock, randomness, contribute, activeMember };

  // ---- the packages beneath ----

  const receipts = holds(PROVENANCE_PACKAGE);
  const provenance = value(startProvenance(receipts.store, recordOf(PROVENANCE_PACKAGE), receipts.ops, clock));
  const reader = { ...holds(READER), record: recordOf(READER) };
  let text: TextKeeping = NO_TEXT;
  const profile = get("oakland-alameda" as never) ?? assert.fail("the profile is not held");
  const place = combine([profile]);
  if (!place.ok) assert.fail("the jurisdiction's profile does not combine");

  // What is drawn is given to these; `linksTo` is what a page's links are written as.
  const dimensions = createDimensions();
  const dimensionOf = (of: PackageDeclaration) => value(bindDimensionPackage(dimensions, of));
  const jurisdiction = (() => place) as never;
  const own = holds(ENTITIES_PACKAGE);
  const isSeen = (ctx: CallContext, document: string) => heldAndVisible(reader.record, ctx, document as never).ok;
  const entities = value(startEntities(own.store, own.ops, dimensionOf(ENTITIES_PACKAGE), jurisdiction, isSeen, clock));
  value(
    registerPassageJudge(
      entities,
      async (ctx, passage) => {
        const read = await readPassage(reader.record, ctx, passage as never, null);
        return read.ok ? { ok: true, value: { bounds: read.value.bounds } } : (read as never);
      },
      (ctx, document) => {
        const held = heldAndVisible(reader.record, ctx, document);
        return held.ok && held.value.held === "bundle"
          ? { inUse: held.value.inUse, heldFor: held.value.heldFor }
          : { inUse: false, heldFor: null };
      },
    ),
  );
  value(
    registerPassageReader(record, ({ document, extent }) => {
      const facts = citedFacts(text, document);
      return facts.ok
        ? checkExtentBounds(extent as never, facts.value.facts)
        : { citable: false, why: "not_citable_yet" };
    }),
  );
  const traverse = value(startTraverse(holds(TRAVERSE_PACKAGE).ops, dimensionsReader(dimensions)));
  const ties = value(
    startTies({
      ...holds(TIES_PACKAGE),
      dimension: dimensionOf(TIES_PACKAGE),
      record: recordOf(TIES_PACKAGE),
      work: value(bindWorkPackage(work, TIES_PACKAGE.name, [THEME_PLACEMENT_WORK])),
      entities,
      traverse,
      jurisdiction,
      origin: () => ({ origin: null }),
      clock,
    }),
  );
  const time = value(
    startTime({
      ...holds(TIME_PACKAGE),
      dimension: dimensionOf(TIME_PACKAGE),
      record: recordOf(TIME_PACKAGE),
      work: value(bindWorkPackage(work, TIME_PACKAGE.name, [TIME_WORK_KIND])),
      entities,
      jurisdiction,
      clock,
    }),
  );
  value(registerHypothesisTest(time, () => false));

  /** What each address serves; one that isn't here can't be reached. */
  const pages = new Map<string, { readonly type: string; readonly body: Uint8Array }>();
  const unreachable = async () => ({ ok: false, unanswered: "worker-unreachable" }) as never;
  const send = async ({ address }: { readonly address: string }) => {
    const page = pages.get(address);
    if (page === undefined) return { ok: false, code: "unreachable" };
    const headers = [{ name: "content-type", value: page.type }];
    return { ok: true, status: 200, headers, body: new Response(page.body).body, at: when() };
  };
  const when = () => new Date(clock.now()).toISOString() as Instant;
  const browser = new Proxy({ send }, { get: (target, asked) => Reflect.get(target, asked) ?? unreachable }) as never;
  const fetching = value(
    startFetch({
      ...base,
      ...holds(FETCH_PACKAGE),
      memberContributes: contributes as never,
      ownHosts: () => ["team.example.org"],
      locale: () => null,
      ownNetwork: unreachable,
      browser,
      settings: { appetitePerMinute: 60 },
    }),
  );
  for (const kind of ["sweep", "follow", "run"] as const) {
    value(registerMandateReader(fetching, kind, () => null));
    value(registerActReader(provenance, kind, () => true));
  }
  value(registerUnattendedGate(fetching, () => true));
  const signIns = value(
    startMemberSignIns({ ...base, ...holds(MEMBER_SIGN_INS_PACKAGE), fetching, lastDeparture: () => null, browser }),
  );
  const attesting = value(
    startAttestations({
      ...base,
      ...holds(ATTESTATIONS_PACKAGE),
      provenance,
      fetching,
      signIns,
      signingKey: undefined,
    }),
  );
  const joined = ((ctx: CallContext, project: Id<string>) =>
    ctx.sight.projects === "all" || ctx.sight.projects.includes(project)) as never;
  const looks = value(
    startLooks({
      ...base,
      ...holds(LOOKS_PACKAGE),
      record: recordOf(LOOKS_PACKAGE),
      provenance,
      joined,
      demandKnown: () => false,
    }),
  );
  const family = startCaptureFamily({
    ...base,
    holds,
    recordOf,
    itemsOf,
    derivedOf,
    captured: value(openFiles(bucket, name, "captured")),
    provenance,
    fetching,
    attesting,
    signIns,
    looks,
    linksTo: linksTo(ties),
    joined: ((project: Id<string>, member: string) => (IN[member] ?? []).includes(project)) as never,
    owners,
    everyProject,
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown: () => false,
    redactor: null,
    largeArchives: null,
    forgetters: [FILE_SAFETY_PACKAGE.name, INTERPRETATION_PACKAGE.name, ...(given.text ? [TEXT_PACKAGE.name] : [])],
    resting: [],
  });
  const { capturing, reviewing, withholding } = family;
  const credentials = value(
    startCredentials(
      value(bindPackage(store, CREDENTIALS_PACKAGE)),
      value(bindOpsPackage(createOps<string, string>(clock), CREDENTIALS_PACKAGE)),
      clock,
      randomness,
      undefined,
      "a seal key of these cases only, long enough",
    ),
  );
  /** What the scanner finds in a file, by its digest; every other is clean. */
  const threats = new Map<string, readonly string[]>();
  const scanner = {
    scan: async (targets: readonly { readonly digest: string }[]) => ({
      ok: true,
      verdicts: targets.map(({ digest }) => {
        const findings = threats.get(digest);
        return {
          ...(findings === undefined ? { result: "clean" } : { result: "found", findings }),
          digest,
          tool: "clamav",
          engine: "clamav",
          engineFamily: ["clamav"],
          engineVersion: "1.0",
          signatures: { main: 1, daily: 2, bytecode: 3, published: when() },
          definitionsAt: null,
          scannedAt: when(),
          latencyMs: 5,
          reference: null,
        } as Verdict;
      }),
    }),
    tools: async () => ({ ok: true, readOn: "2026-12-01", offered: [], refused: [], held: [] }),
  };
  /** The files whose stored bytes are others than those captured. */
  const altered = new Set<string>();
  const absent = async () => ({ ok: false, code: "worker-unreachable", status: null });
  const safety = value(
    startFileSafety({
      ...base,
      ...holds(FILE_SAFETY_PACKAGE),
      keeping: family.keeping,
      capturing,
      withholding,
      raw: {
        size: family.rawFiles.size,
        read: async (digest, offset, length) => {
          const got = await family.rawFiles.read(digest, offset, length);
          return got.ok && altered.has(digest) ? { ok: true, value: got.value.map((byte) => byte ^ 1) } : got;
        },
      },
      derived: derivedOf(FILE_SAFETY_PACKAGE),
      keyOf: (files, digest) =>
        files === "derived" ? fileKey(name, files, digest, FILE_SAFETY_PACKAGE.name) : fileKey(name, files, digest),
      scanner: new Proxy(scanner, {
        get: (target, asked) => Reflect.get(target, asked) ?? absent,
      }) as unknown as FileScanner,
      record: recordOf(FILE_SAFETY_PACKAGE),
      secrets: value(bindSecretsPackage(credentials.sealed, FILE_SAFETY_PACKAGE.name, [TOOL_KEY])),
      items: itemsOf(FILE_SAFETY_PACKAGE, FILE_SAFETY_ITEMS),
      provenance,
      figures: null,
    }),
  );
  value(registerUseReader(record, useReader(safety)));
  const beneath = { ...base, capturing, withholding, safety };
  let landing: TextLanding | null = null;
  /** What of a document is kept inside the team, as a case has it. */
  const keptIn = new Map<string, (place: Extent) => boolean>();
  if (given.text) {
    const started = value(
      startText({ ...beneath, ...holds(TEXT_PACKAGE), record: recordOf(TEXT_PACKAGE), ocr: false }),
    );
    ({ text, landing } = started);
    value(registerTextIndex(text, { take: () => undefined, drop: () => undefined, current: () => undefined }));
    value(registerReadingListener(text, () => undefined));
    registerKeptTexts(text, () => (document) => keptIn.get(document) ?? null);
  }
  /** What happens as the package asks which profiles are active, which it does in the midst of its work. */
  const meanwhile: { done: () => void } = { done: () => undefined };
  const { interpreting, kinds }: { readonly interpreting: Interpreting; readonly kinds: KindLanding } = value(
    startInterpretation({
      ...beneath,
      ...holds(INTERPRETATION_PACKAGE),
      record: recordOf(INTERPRETATION_PACKAGE),
      reviewing,
      text,
      looks,
      work: value(bindWorkPackage(work, INTERPRETATION_PACKAGE.name, [READING_WORK])),
      view: () => {
        meanwhile.done();
        return place.view;
      },
    }),
  );

  value(registerDimensions(interpreting, { entities, time }));

  const whole = value(await admitCaller(ops, "scheduler"));
  await startScheduler(scheduler);

  // ---- calls, and time ----

  const as = async (who: Who): Promise<CallContext> => value(await admitCaller(ops, who));
  async function ask<A, T extends JsonValue, C extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, C, N>,
    args: A,
  ) {
    const answer = await serve(ops, {
      op: op.description.name,
      args,
      credential: who,
      dryRun: undefined,
      target: undefined,
      password: "a member's own",
      source: "192.0.2.1",
    });
    if (!answer.ok) return answer;
    const got = answer.value as unknown;
    return {
      ok: true,
      value: (op.description.nature === "authored" ? (got as { written: T }).written : got) as T,
    } as const;
  }
  async function done<A, T extends JsonValue, C extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, C, N>,
    args: A,
  ) {
    const answer = await ask(who, op, args);
    return answer.ok ? answer.value : assert.fail(`${op.description.name} refused with ${JSON.stringify(answer)}`);
  }
  /** Runs what is due until nothing is, or the clock would have to move. */
  async function settle(): Promise<void> {
    for (let i = 0; i < 80; i += 1) {
      if (i > 0 && (alarm === null || alarm > clock.now())) return;
      const report = await fire(scheduler);
      assert.deepEqual(report.threw, [], "a consumer threw");
    }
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
  /** Has the storage hold others in the place of a document's bytes, and file safety find it. */
  async function alter(document: Id<string>): Promise<void> {
    altered.add(digests.get(document) ?? "");
    clock.advance(MINUTE);
    assert.equal(value(await judgeBytes(safety, whole, document, null, when())), "altered");
  }
  /** Has the storage hold the bytes captured again, which file safety finds as it looks each day. */
  async function mend(document: Id<string>): Promise<void> {
    altered.delete(digests.get(document) ?? "");
    await pass(2 * DAY);
    assert.notEqual(soundSince(safety, document, null), null);
    clock.advance(MINUTE);
  }
  /** The package's tables as the storage names them. */
  function tablesHeld() {
    const all = [...state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
      .map(({ name: table }) => String(table))
      .filter((table) => table.includes("interpretation"));
    return INTERPRETATION_PACKAGE.tables.map((table) => {
      const [held, ...more] = all.filter((one) => one.endsWith(`_${table.name}`));
      if (held === undefined || more.length > 0) assert.fail(`no one table is ${table.name}: ${all.join(", ")}`);
      return { held, table };
    });
  }
  /** Has the storage hold what a team's copy put back would: no row of a table that never leaves, or that is made again,
   *  before the package makes it again. */
  function putBack(): void {
    for (const { held, table } of tablesHeld())
      if (table.exportClass === "never" || table.derivedFrom.length > 0)
        state.storage.sql.exec(`DELETE FROM "${held}"`);
    const { rebuild } = interpretationRebuild(interpreting);
    for (let after = rebuild(null); after !== null; after = rebuild(after));
  }
  /** Whether any row of the package holds some words. */
  const holdsWords = (words: string): boolean =>
    tablesHeld().some(({ held }) =>
      [...state.storage.sql.exec(`SELECT * FROM "${held}"`)].some((row) => JSON.stringify(row).includes(words)),
    );

  /** One firing of the scheduler, and no more. */
  const once = async (): Promise<void> => assert.deepEqual((await fire(scheduler)).threw, [], "a consumer threw");

  // ---- documents ----

  /** Each document's digest, as the stand-in for acquisition is told it. */
  const digests = new Map<string, string>();

  const evidence = { classification: "fact", criticality: "supporting" } as const;
  const purpose = { question: null, project: null } as const;
  /** Has a member bring in a file, and settles, so that it is scanned. */
  async function bring(file: string | Uint8Array, stated: Partial<FileStated> = {}, who: Who = "ann") {
    const bytes = typeof file === "string" ? bytesOf(file) : file;
    const { upload } = await done(who, beginUpload, {
      sha256: sha256(bytes),
      bytes: bytes.length,
      name: "file",
      mediaType: null,
      arrival: { came: "given", from: "a clerk at the counter", where: null },
      evidence: "document",
      letter: "B",
      weighing: evidence,
      purpose,
      limitedTo: null,
      ...stated,
    });
    await done(who, putUploadPart, { upload, index: 0, bytes });
    const { document } = await done(who, finishUpload, { upload });
    digests.set(document, sha256(bytes));
    await settle();
    return document as Id<string>;
  }
  /** Has a member capture an address that serves this now. */
  async function capture(address: string, body: string | Uint8Array, type = "text/html", who: Who = "ann") {
    const bytes = typeof body === "string" ? bytesOf(body) : body;
    pages.set(address, { type, body: bytes });
    const ended = await done(who, captureAddress, {
      address,
      page: "as_served",
      weighing: evidence,
      purpose,
      archiveSave: "declined",
      signIn: null,
    });
    if (ended.outcome !== "captured") assert.fail(`not captured: ${JSON.stringify(ended)}`);
    digests.set(ended.document, sha256(bytes));
    await settle();
    return ended.document as Id<string>;
  }

  /** Has a document's kind judged from a text of its own, a paragraph a line, as the ladder would give it. */
  const judge = (document: Id<string>, format: Format, words: string) =>
    judgeKind(
      kinds,
      whole,
      document,
      {
        detected: { ok: true, format, variant: null, by: "content", declared: "none" },
        classify: { text: { document: words }, scope: null },
      },
      null,
    );
  const records = { producedBy: { component: READER.name, version: "1" }, actor: actor("reader") };
  /** Reads a document as `intake/acquisition` does, its text a unit a line, or a page a page of a PDF: the text is landed
   *  and ended, and what its kind's reader found is landed with it. One that is refused is judged and ended alone. */
  async function read(
    document: Id<string>,
    format: Format,
    words: string | readonly string[],
    how: How = {},
  ): Promise<BodyEnded> {
    if (landing === null) assert.fail("this world reads no text");
    const own = landing;
    const texts = typeof words === "string" ? words.split("\n") : words;
    const judged = await judge(document, format, texts.join("\n"));
    const { piece, finished, build } = readingOf(format, texts, how);
    const capture = (digests.get(document) ?? assert.fail("the document's digest is not known")) as Sha256Hex;
    const [held] = textsHeld(text, whole, [document]);
    const reads = typeof held === "object" && held?.stands === "read" ? "whole" : "first";
    const reading = value(
      transact(reader.store, records, (tx) =>
        beginBody(own, tx, whole, document, { reads, capture, build, asked: null, again: null }),
      ),
    );
    const given = { piece, profile: judged, digestChecked: true };
    /** Lands the next batch of the piece, and says whether that was the last. */
    const lands = () =>
      value(transact(reader.store, records, (tx) => landPiece(own, tx, whole, document, reading, given))).whole;
    if (finished.stated === null) while (!lands());
    const body = value(bodyText(own, document, reading, finished));
    const found = body === null ? null : await readAsKind(kinds, whole, document, body);
    return value(
      transact(reader.store, records, (tx) => {
        const ended = endBody(own, tx, whole, document, reading, finished, finished.stated === null ? null : judged);
        if (ended.ok && ended.value.took && ended.value.reading !== null)
          landKind(kinds, tx, whole, document, found, ended.value.pages);
        return ended;
      }),
    );
  }
  /** Reads a document as its own file has it, unit by unit. */
  async function readFile(document: Id<string>, format: Format & DocumentFormat, file: string | Uint8Array) {
    const { units = [], ...rest } = await readingFrom(typeof file === "string" ? bytesOf(file) : file, format);
    return read(
      document,
      format,
      units.map(({ text: words }) => words),
      { units, ...rest },
    );
  }
  /** Puts a person, a body or an office in the registry, by the name it goes by. */
  const entity = async (kind: string, label: string): Promise<string> =>
    (await done("ann", createEntity, { kind, label, aliases: [] })).entity;

  /** Lands the words an engine read in the picture that a page shows beside its text. */
  function picture(document: Id<string>, page: number, words: string): void {
    const own = landing ?? assert.fail("this world reads no text");
    const [held] = textsHeld(text, whole, [document]);
    if (typeof held !== "object" || held === null) assert.fail("no text is held");
    const engine = { name: "tesseract", version: "5" };
    const source = { kind: "pdf-page", page: 0, rect: [0, 0, 1, 1], space: "user" } as const;
    const line = { text: words, confidence: { basis: "engine", value: 0.95 }, source } as const;
    const answer = {
      ok: true,
      build: "o1",
      engine,
      page: 0,
      lines: [line],
      legibility: { words: 1, read: 1 },
    } as const;
    const gave = {
      picture: pictureOf(page),
      reading: held.reading.reading,
      asked: { by: actor("ann"), at: when(), reason: `to know whether it says ${words}` },
      read: readPicture(answer, { engine: null, confidenceFloor: null, conversion: null }),
      digestChecked: true,
    } as PictureGave;
    value(
      transact(reader.store, records, (tx) => {
        const landed = landPicture(own, tx, whole, document, gave);
        if (landed.ok) followPicture(kinds, tx, document, pictureOf(page));
        return landed;
      }),
    );
  }

  /** Runs what `intake/acquisition` does beside a landing, in a transaction of its own, as `voidKind` in `voidText`'s. */
  const inTransaction = (does: (tx: Transaction) => void): void =>
    void value(
      transact(reader.store, records, (tx) => {
        does(tx);
        return { ok: true as const, value: true };
      }),
    );

  return {
    clock,
    work,
    reads,
    litigation,
    inTransaction,
    landing: () => landing ?? assert.fail("this world reads no text"),
    ops,
    looks,
    safety,
    capturing,
    withholding,
    reviewing,
    text,
    keptIn,
    interpreting,
    kinds,
    whole,
    threats,
    requests,
    route,
    meanwhile,
    alter,
    mend,
    pass,
    putBack,
    holdsWords,
    digests,
    as,
    ask,
    done,
    settle,
    once,
    bring,
    capture,
    judge,
    read,
    readFile,
    entity,
    picture,
  };
}
export type World = Awaited<ReturnType<typeof world>>;
