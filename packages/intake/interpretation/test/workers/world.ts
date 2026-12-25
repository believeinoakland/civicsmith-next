// The world of this package's tests: the package over the real packages beneath it, with a clock that stands until it is
// moved, members who call by their names, a scanner that finds every file clean, and no network. A stand-in takes the
// place of `intake/acquisition`: it has a text landed by `intake/text`'s own promises, and has its kind read and landed
// here in the same transaction.
import assert from "node:assert/strict";
import { keepTime, START, timeless } from "@civicsmith/clock";
import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import { combine, get } from "@civicsmith/found-jurisdictions";
import type { Extent } from "@civicsmith/found-passages";
import type { FinishedReading, ReadingPiece } from "@civicsmith/found-reading";
import { layerChain } from "@civicsmith/found-text-chain";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import { FETCH_PACKAGE, registerMandateReader, registerUnattendedGate, startFetch } from "@civicsmith/intake-fetch";
import {
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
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
  endBody,
  landPiece,
  registerReadingListener,
  registerTextIndex,
  startText,
  TEXT_PACKAGE,
  type TextKeeping,
  type TextLanding,
} from "@civicsmith/intake-text";
import { bindSecretsPackage, CREDENTIALS_PACKAGE, startCredentials } from "@civicsmith/kernel-credentials";
import { type Id, type Instant, type JsonValue, type Outcome, sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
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
import { bindWorkPackage, createWork } from "@civicsmith/kernel-work";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { startCaptureFamily } from "@civicsmith/world-capture";
import {
  INTERPRETATION_PACKAGE,
  type Interpreting,
  judgeKind,
  type KindLanding,
  landKind,
  readAsKind,
  startInterpretation,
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
  const linksTo = value(registerEdgeKind(reader.record, "links_to", "A page carries a link to this document."));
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
    linksTo,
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
  const absent = async () => ({ ok: false, code: "worker-unreachable", status: null });
  const safety = value(
    startFileSafety({
      ...base,
      ...holds(FILE_SAFETY_PACKAGE),
      keeping: family.keeping,
      capturing,
      withholding,
      raw: family.rawFiles,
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
  let text: TextKeeping = NO_TEXT;
  let landing: TextLanding | null = null;
  if (given.text) {
    const started = value(
      startText({ ...beneath, ...holds(TEXT_PACKAGE), record: recordOf(TEXT_PACKAGE), ocr: false }),
    );
    ({ text, landing } = started);
    value(registerTextIndex(text, { take: () => undefined, drop: () => undefined, current: () => undefined }));
    value(registerReadingListener(text, () => undefined));
  }
  const profile = get("oakland-alameda" as never) ?? assert.fail("the profile is not held");
  const place = combine([profile]);
  if (!place.ok) assert.fail("the jurisdiction's profile does not combine");
  const { interpreting, kinds }: { readonly interpreting: Interpreting; readonly kinds: KindLanding } = value(
    startInterpretation({
      ...beneath,
      ...holds(INTERPRETATION_PACKAGE),
      record: recordOf(INTERPRETATION_PACKAGE),
      reviewing,
      text,
      looks,
      work: value(bindWorkPackage(work, INTERPRETATION_PACKAGE.name, [])),
      view: () => place.view,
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
  async function capture(address: string, body: string, type = "text/html", who: Who = "ann") {
    pages.set(address, { type, body: bytesOf(body) });
    const ended = await done(who, captureAddress, {
      address,
      page: "as_served",
      weighing: evidence,
      purpose,
      archiveSave: "declined",
      signIn: null,
    });
    if (ended.outcome !== "captured") assert.fail(`not captured: ${JSON.stringify(ended)}`);
    digests.set(ended.document, sha256(bytesOf(body)));
    await settle();
    return ended.document as Id<string>;
  }

  /** Has a document's kind judged from a text of its own, a paragraph a line, as the ladder would give it. */
  const judge = (document: Id<string>, format: "text" | "html" | "delimited" | "pdf", words: string) =>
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
  /** Reads a document as `intake/acquisition` does, its text a unit a line, or a page a page of a PDF: the text is landed
   *  and ended, and what its kind's reader found is landed with it. */
  async function read(
    document: Id<string>,
    format: "text" | "html" | "delimited" | "pdf",
    words: string | readonly string[],
  ): Promise<BodyEnded> {
    if (landing === null) assert.fail("this world reads no text");
    const own = landing;
    const texts = typeof words === "string" ? words.split("\n") : words;
    const judged = await judge(document, format, texts.join("\n"));
    const chain = value(
      ((made) => ("ok" in made ? made : { ok: true as const, value: made }))(
        layerChain({ engine: "tests", version: "1" } as never) as never,
      ),
    );
    const placeOf = (n: number): Extent =>
      (format === "pdf"
        ? { kind: "pdf-page", page: n }
        : format === "delimited"
          ? { kind: "sheet-range", sheet: "", range: `A${n + 1}:H${n + 1}` }
          : { kind: "doc-para", para: n }) as Extent;
    const counters = { written: texts.length, skipped: 0, owed: 0, failed: 0 };
    const isPaged = format === "pdf";
    const piece = {
      n: 0,
      units: texts.flatMap((text, seq) =>
        text.trim() === ""
          ? []
          : [
              {
                seq,
                kind: format === "delimited" ? "sheet-rows" : "body",
                place: placeOf(seq),
                text,
                lead: "",
                words: 1,
                hidden: false,
                level: null,
                cell: null,
                anchor: null,
                lineRows: null,
              },
            ],
      ),
      pages: isPaged
        ? texts.map((text, page) => ({
            page,
            producers: [],
            chars: text.length,
            glyphs: text.length,
            textSha256: sha256(text),
            marks: [],
            unread: null,
            refusal: null,
            pictures: [],
            unreadPictures: 0,
            legible: null,
            partlyLegible: false,
          }))
        : [],
      kept: [],
      lines: [],
      chain,
      unread: [],
      notes: [],
      structure: null,
      counters,
      progress: { of: isPaged ? "pages" : "bytes", read: 1, total: 1 },
      first: {
        detection: { ok: true, format, variant: null, by: "content", declared: "none" },
        title: null,
        head: null,
        pageCount: isPaged ? texts.length : null,
        notes: [],
      },
      classify: null,
    } as unknown as ReadingPiece;
    const finished = {
      completeness: "whole",
      stated: null,
      chain,
      tier: 1,
      provenance: {
        scheme: "reading-provenance/1",
        textSha256: null,
        noDigest: null,
        chars: 1,
        scope: null,
        producers: [],
        pages: null,
      },
      facts: null,
      counters,
      words: { read: 1, total: 1 },
      totals: null,
      owed: [],
      cut: null,
    } as unknown as FinishedReading;
    const records = { producedBy: { component: READER.name, version: "1" }, actor: actor("reader") };
    const capture = digests.get(document) ?? assert.fail("the document's digest is not known");
    const reading = value(
      transact(reader.store, records, (tx) => {
        const begun = beginBody(own, tx, whole, document, {
          reads: "first",
          capture,
          build: null,
          asked: null,
          again: null,
        } as never);
        if (!begun.ok) return begun;
        const landed = landPiece(own, tx, whole, document, begun.value, {
          piece,
          profile: judged,
          digestChecked: true,
        });
        return landed.ok ? begun : landed;
      }),
    );
    const body = value(bodyText(own, document, reading, finished)) ?? assert.fail("the document was refused whole");
    const found = await readAsKind(kinds, whole, document, body);
    return value(
      transact(reader.store, records, (tx) => {
        const ended = endBody(own, tx, whole, document, reading, finished, null);
        if (ended.ok && ended.value.took) landKind(kinds, tx, whole, document, found, ended.value.pages);
        return ended;
      }),
    );
  }

  /** Runs what `intake/acquisition` does beside a landing, in a transaction of its own, as `voidKind` in `voidText`'s. */
  const inTransaction = (does: (tx: Transaction) => void): void =>
    void value(
      transact(reader.store, { producedBy: { component: READER.name, version: "1" }, actor: actor("reader") }, (tx) => {
        does(tx);
        return { ok: true as const, value: true };
      }),
    );

  return {
    clock,
    inTransaction,
    landing: () => landing ?? assert.fail("this world reads no text"),
    ops,
    looks,
    safety,
    capturing,
    withholding,
    reviewing,
    text,
    interpreting,
    kinds,
    whole,
    threats,
    digests,
    as,
    ask,
    done,
    settle,
    bring,
    capture,
    judge,
    read,
  };
}
