// The world of this package's tests: the package over the real packages beneath it, with a clock that stands until it is
// moved, members who call by their names, a scanner that finds every file clean, and no network. The text index and the
// reading listener are stand-ins that keep what they were told.
import assert from "node:assert/strict";
import { DAY, keepTime, MINUTE, START, timeless } from "@civicsmith/clock";
import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import type { OcrClient } from "@civicsmith/fleet-ocr-worker";
import type { PdfWorker } from "@civicsmith/fleet-pdf-worker";
import { combine, get } from "@civicsmith/found-jurisdictions";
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
  UPLOAD_PART_BYTES,
} from "@civicsmith/intake-gathering";
import {
  INTERPRETATION_PACKAGE,
  interpretationRebuild,
  READING_WORK,
  startInterpretation,
} from "@civicsmith/intake-interpretation";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import {
  type ReadingId,
  registerReadingListener,
  registerRegisterFiles,
  registerTextIndex,
  startText,
  TEXT_PACKAGE,
  textRebuild,
} from "@civicsmith/intake-text";
import { bindSecretsPackage, CREDENTIALS_PACKAGE, startCredentials } from "@civicsmith/kernel-credentials";
import { type Id, type Instant, type JsonValue, type Outcome, sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
import {
  bindItemPackage,
  createItemCatalog,
  itemProducers,
  itemReader,
  type ReadItem,
  readItemsAfter,
} from "@civicsmith/kernel-notice";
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
import { PROVENANCE_PACKAGE, registerActReader, startProvenance } from "@civicsmith/kernel-provenance";
import {
  type BundleType,
  bindRecordPackage,
  createRecord,
  RECORD_PACKAGE,
  registerEdgeKind,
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
  fileKey,
  openFiles,
  openStore,
  type PackageDeclaration,
  parseActor,
  parsePackageName,
  parseStoreName,
  registerHoldCheck,
} from "@civicsmith/kernel-store";
import { bindWorkPackage, createWork, registerRoute, type WorkRequest } from "@civicsmith/kernel-work";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { startCaptureFamily } from "@civicsmith/world-capture";
import {
  ACQUISITION_ITEMS,
  ACQUISITION_PACKAGE,
  acquisitionRebuild,
  type RereadAsked,
  readAgain,
  recordCalibration,
  rereadCost,
  startAcquisition,
  textOf,
} from "../../contract.ts";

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

/** Stands in for `substrate/ties`, whose edge kind a page's links are written as. */
const TIES: PackageDeclaration = {
  name: packageName("ties-stand-in"),
  scope: "corpus",
  tables: [],
  idKinds: [],
  dependsOn: [],
};
/** What the index holds: the words of each unit it was given and not told is gone; which reading a search answers; and
 *  the documents in the order it was given words of them. */
type Indexed = {
  readonly units: Map<string, string>;
  readonly current: Map<string, ReadingId | null>;
  readonly order: Set<string>;
};
/** What a case gives the world: whether a text index and a reading listener are there, which they are unless it says; and
 *  what stands in for the PDF worker and the OCR worker, which a copy has none of unless it says. */
export type Given = {
  readonly reads?: boolean;
  readonly pdf?: PdfWorker;
  readonly ocr?: OcrClient;
  /** The world of the program that ran over the same storage before this one, which was cut short. */
  readonly afterwards?: {
    readonly clock: ReturnType<typeof keepTime>;
    readonly digests: Map<string, string>;
    readonly index: Indexed;
  };
};

export async function world(state: DurableObjectState, env: CasesEnv, given: Given = {}) {
  const clock = given.afterwards?.clock ?? keepTime(START);
  const randomness = { fill: (bytes: Uint8Array): void => void crypto.getRandomValues(bytes) };
  const name = value(parseStoreName(`team-${state.id.toString().toLowerCase()}`));
  const store = value(openStore(state.storage, name, clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  value(registerHoldCheck(store, async () => false));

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
  /** What members were asked to do. */
  const requests: WorkRequest[] = [];
  value(
    registerRoute(work, {
      route: "member",
      registered: () => undefined,
      take: async (_, request) => {
        requests.push(request);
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
  const profile = get("oakland-alameda" as never) ?? assert.fail("the profile is not held");
  const place = combine([profile]);
  if (!place.ok) assert.fail("the jurisdiction's profile does not combine");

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
  const linksTo = value(registerEdgeKind(recordOf(TIES), "links_to", "the source of one links to the other"));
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
    linksTo,
    joined: ((project: Id<string>, member: string) => (IN[member] ?? []).includes(project)) as never,
    owners,
    everyProject,
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown: () => false,
    redactor: null,
    largeArchives: null,
    forgetters: [FILE_SAFETY_PACKAGE, INTERPRETATION_PACKAGE, ACQUISITION_PACKAGE, TEXT_PACKAGE].map((of) => of.name),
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
  /** The files the storage does not give now, by their digests; and what happens as a file is read. */
  const lost = new Set<string>();
  const meanwhile: {
    reads: (digest: string, offset: number) => void | Promise<void>;
    indexes: (document: string) => void;
    judges: () => void;
    /** What happens as a document's reading is told to be another. */
    changes: () => void;
    /** Whether the scanner answers. */
    isScanned: boolean;
  } = {
    reads: () => undefined,
    indexes: () => undefined,
    judges: () => undefined,
    changes: () => undefined,
    isScanned: true,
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
          await meanwhile.reads(digest, offset);
          if (lost.has(digest)) return { ok: false, code: "files_unavailable" } as const;
          const got = await family.rawFiles.read(digest, offset, length);
          return got.ok && altered.has(digest) ? { ok: true, value: got.value.map((byte) => byte ^ 1) } : got;
        },
      },
      derived: derivedOf(FILE_SAFETY_PACKAGE),
      keyOf: (files, digest) =>
        files === "derived" ? fileKey(name, files, digest, FILE_SAFETY_PACKAGE.name) : fileKey(name, files, digest),
      scanner: new Proxy(scanner, {
        get: (target, asked) => (meanwhile.isScanned ? Reflect.get(target, asked) : undefined) ?? absent,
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
  const { text, landing } = value(
    startText({ ...beneath, ...holds(TEXT_PACKAGE), record: recordOf(TEXT_PACKAGE), ocr: given.ocr !== undefined }),
  );
  const index: Indexed = given.afterwards?.index ?? {
    units: new Map<string, string>(),
    current: new Map<string, ReadingId | null>(),
    order: new Set<string>(),
  };
  /** The words the index holds of a document that a search answers from now, in the order they came. */
  const found = (document: string): readonly string[] =>
    (index.current.get(document) ?? null) === null
      ? []
      : [...index.units].filter(([unit]) => unit.startsWith(`${document} `)).map(([, words]) => words);
  /** Which documents are a register's files. */
  const registers = new Set<string>();
  value(registerRegisterFiles(text, (document) => registers.has(document)));
  /** Registers what a text cannot land without. */
  const listen = (): void => {
    value(
      registerTextIndex(text, {
        take: (_, document, __, units) => {
          meanwhile.indexes(document);
          index.order.add(document);
          for (const { unit, text: words } of units) index.units.set(`${document} ${unit}`, words);
        },
        drop: (_, document, units) => {
          for (const unit of units) index.units.delete(`${document} ${unit}`);
        },
        current: (_, document, reading) => void index.current.set(document, reading),
      }),
    );
    value(registerReadingListener(text, () => meanwhile.changes()));
  };
  if (given.reads !== false) listen();
  const { interpreting, kinds } = value(
    startInterpretation({
      ...beneath,
      ...holds(INTERPRETATION_PACKAGE),
      record: recordOf(INTERPRETATION_PACKAGE),
      reviewing,
      text,
      looks,
      work: value(bindWorkPackage(work, INTERPRETATION_PACKAGE.name, [READING_WORK])),
      view: () => {
        meanwhile.judges();
        return place.view;
      },
    }),
  );
  const own = holds(ACQUISITION_PACKAGE);
  const acquiring = value(
    startAcquisition({
      ...beneath,
      ...own,
      reviewing,
      looks,
      text,
      landing,
      kinds,
      pdf: given.pdf ?? null,
      ocr: given.ocr ?? null,
      build: "program-1",
      record: recordOf(ACQUISITION_PACKAGE),
      items: itemsOf(ACQUISITION_PACKAGE, ACQUISITION_ITEMS),
      position: (ctx, project) =>
        ctx.sight.projects !== "all" && ctx.sight.projects.includes(project) ? "joined" : null,
    }),
  );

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
  /** One of the package's tables, or of the package's named, as the storage names it. */
  function tableOf(table: string, of = "acquisition"): string {
    const named = [...state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
      .map(({ name: held }) => String(held))
      .filter((held) => new RegExp(`intake.${of}_`).test(held) && held.endsWith(`_${table}`));
    const [held, ...more] = named;
    if (held === undefined || more.length > 0) assert.fail(`no one table is ${table}: ${named.join(", ")}`);
    return held;
  }
  /** Every digest that the storage keeps of a document in a row that says a word, whichever package has it. */
  const digestsOf = (document: string, word: string): ReadonlySet<string> =>
    new Set(
      [...state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'corpus%'")]
        .flatMap(({ name: table }) => [...state.storage.sql.exec(`SELECT * FROM "${table}"`)])
        .map((row) => JSON.stringify(row))
        .filter((row) => row.includes(document) && row.includes(word))
        .flatMap((row) => row.match(/\b[0-9a-f]{64}\b/g) ?? []),
    );
  /** The rows of one of the package's tables, as the storage holds them. */
  const rowsOf = (table: string): readonly Readonly<Record<string, unknown>>[] => [
    ...state.storage.sql.exec(`SELECT * FROM "${tableOf(table)}"`),
  ];
  /** Has the state of every reading under way be one that this program doesn't read, as after it changed. */
  const spoil = (): void =>
    void state.storage.sql.exec(`UPDATE "${tableOf("saved")}" SET held = '{"form":"another"}' WHERE part = 0`);

  /** Has a member ask for a reading again, as they do: shown what it takes, and then asking. */
  async function askAgain(who: Who, documents: readonly RereadAsked[], reason = "The chart is needed.") {
    const { seen } = await done(who, rereadCost, { documents });
    const answers = await done(who, readAgain, { documents, seen, reason });
    return answers.map(({ outcome }) => outcome);
  }
  /** The items a member is told of by this package, as the feed reads them. */
  async function itemsFor(who: Who): Promise<readonly ReadItem[]> {
    const reader = itemReader(catalog);
    const ctx = await as(who);
    const all: ReadItem[] = [];
    for (const { name: producer } of itemProducers(reader).filter(({ owner }) => owner === ACQUISITION_PACKAGE.name)) {
      const read = value(await readItemsAfter(reader, ctx, producer, null, 100, new Promise(() => {})));
      all.push(...(read.answered ? read.items : assert.fail(`${producer} did not answer: ${read.failure}`)));
    }
    return all;
  }

  /** Where a document's text stands, as a member is told. */
  const standing = (document: Id<string>, who: Who = "ann") => done(who, textOf, { document });
  /** Has a member record a measurement of the OCR worker's engine, as it is made now unless the case says when. */
  const calibrate = (letter: string | null, probe = "ten pages", more: { at?: Instant; version?: string } = {}) =>
    done("ann", recordCalibration, {
      ...{ engine: "tesseract", version: "5.5", at: when(), letter, probe, ...more },
      ...{ inputs: { pages: 10 }, scores: { right: 0.9 }, figures: "accuracy", decision: "whether to rest on it" },
    });
  /** Has the storage hold what a team's copy put back would: no row of a table that never leaves, before the packages
   *  take up again what they do then. */
  function putBack(): void {
    // The index makes itself again there.
    for (const held of [index.units, index.current, index.order]) held.clear();
    for (const [of, { tables }] of Object.entries({
      acquisition: ACQUISITION_PACKAGE,
      interpretation: INTERPRETATION_PACKAGE,
      text: TEXT_PACKAGE,
    }))
      for (const { derivedFrom, exportClass, name: table } of tables)
        if (exportClass === "never" || derivedFrom.length > 0)
          state.storage.sql.exec(`DELETE FROM "${tableOf(table, of)}"`);
    for (const { rebuild } of [textRebuild(text), interpretationRebuild(interpreting), acquisitionRebuild(acquiring)])
      for (let after = rebuild(null); after !== null; after = rebuild(after));
  }

  /** One firing of the scheduler, and no more. */
  const once = async (): Promise<void> => assert.deepEqual((await fire(scheduler)).threw, [], "a consumer threw");

  // ---- documents ----

  /** Each document's digest, by which its file is stored. */
  const digests = given.afterwards?.digests ?? new Map<string, string>();

  const evidence = { classification: "fact", criticality: "supporting" } as const;
  const purpose = { question: null, project: null } as const;
  /** Has a member bring in a file, and settles, so that it is scanned and read. */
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
    for (let index = 0; index * UPLOAD_PART_BYTES < bytes.length; index += 1) {
      const from = index * UPLOAD_PART_BYTES;
      await done(who, putUploadPart, { upload, index, bytes: bytes.subarray(from, from + UPLOAD_PART_BYTES) });
    }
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

  return {
    clock,
    acquiring,
    text,
    interpreting,
    looks,
    safety,
    capturing,
    whole,
    threats,
    registers,
    index,
    found,
    listen,
    lost,
    altered,
    meanwhile,
    digests,
    alter,
    mend,
    pass,
    rowsOf,
    spoil,
    askAgain,
    itemsFor,
    standing,
    calibrate,
    putBack,
    digestsOf,
    when,
    as,
    ask,
    done,
    settle,
    once,
    bring,
    capture,
  };
}
export type World = Awaited<ReturnType<typeof world>>;
