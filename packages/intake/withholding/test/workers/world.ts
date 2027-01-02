// The world of this package's tests: the package over the real packages beneath it, with a clock that stands until it is
// moved, a browser that reaches only the addresses a test gives it, and members who call by their names. Stand-ins take
// the place of what is above it: what cites a document, and whoever a case names as keeping something of one.

import assert from "node:assert/strict";
import { keepTime, START, timeless } from "@civicsmith/clock";
import type { Oversight, Visit } from "@civicsmith/fleet-browser";
import { TSA_ENDPOINTS } from "@civicsmith/found-signatures";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import {
  CAPTURE_PACKAGE,
  captureHold,
  INFORMATION,
  type InformationId,
  startCapture,
  waitingFiles,
} from "@civicsmith/intake-capture";
import {
  CAPTURED_FILES_PACKAGE,
  fileHold,
  registerFileUse,
  startCapturedFiles,
} from "@civicsmith/intake-captured-files";
import { FETCH_PACKAGE, registerUnattendedGate, startFetch } from "@civicsmith/intake-fetch";
import {
  beginUpload,
  captureAddress,
  type FileStated,
  finishUpload,
  GATHERING_ITEMS,
  GATHERING_PACKAGE,
  putUploadPart,
  startGathering,
} from "@civicsmith/intake-gathering";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { REVIEW_PACKAGE, startReview } from "@civicsmith/intake-review";
import {
  declareIdKind,
  type Id,
  type Instant,
  type JsonValue,
  type Outcome,
  sha256,
  type TeamSlug,
} from "@civicsmith/kernel-grammar";
import { bindItemPackage, createItemCatalog, itemReader, type ReadItem, readItems } from "@civicsmith/kernel-notice";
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
import { PROVENANCE_PACKAGE, startProvenance } from "@civicsmith/kernel-provenance";
import {
  type BundleType,
  bindRecordPackage,
  createRecord,
  declareBundleType,
  promote,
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
import * as storeContract from "@civicsmith/kernel-store";
import {
  bindEveryScope,
  bindPackage,
  type CorpusScope,
  openFiles,
  openStore,
  type PackageDeclaration,
  type PackageName,
  parseActor,
  parsePackageName,
  parseStoreName,
  purge,
  registerHoldCheck,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { bindWorkPackage, createWork, type RunReads, registerRunReads } from "@civicsmith/kernel-work";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { holding, takeCopy } from "@civicsmith/workers-test/copies";
import {
  type Redactor,
  registerSentLetters,
  startWithholding,
  WITHHOLDING_ITEMS,
  WITHHOLDING_PACKAGE,
} from "../../contract.ts";
import { granted } from "./timestamps.ts";

export * from "@civicsmith/clock";

export const TIPS = "PROJ-2026-aaaaaaaaaaaaaaaa" as Id<string>;
export const DUES = "PROJ-2026-bbbbbbbbbbbbbbbb" as Id<string>;
/** Hidden from whoever isn't in it; the other two are discoverable. */
export const HIDDEN = "PROJ-2026-cccccccccccccccc" as Id<string>;
/** Ann is in the two first projects, bo in `TIPS`, cy in `DUES`. Dee is in `HIDDEN`, and holds no capability to contribute; the
 *  assistant works for ann, and so does another run. */
export type Who = "ann" | "bo" | "cy" | "dee" | "assistant" | "another_run" | "scheduler";
const IN: Readonly<Record<string, readonly Id<string>[]>> = {
  ann: [TIPS, DUES],
  bo: [TIPS],
  cy: [DUES],
  dee: [HIDDEN],
};

const packageName = (words: string) => value(parsePackageName(`@civicsmith/${words}`));
const machine = { states: ["open"], legacyStates: [], transitions: [], retired: [], lowest: "open" };
const typeOf = (name: string, prefix: string) => {
  const kind = value(declareIdKind(prefix, "opaque", null, false));
  const versions = [{ version: 1, headings: [], machine }];
  return { kind, type: value(declareBundleType(name as BundleType["name"], kind, versions as never)) };
};
/** A package that keeps readings of documents, which cite them. */
const READING = typeOf("reading", "READ");
const READINGS: PackageDeclaration<CorpusScope> = {
  name: packageName("readings-stand-in"),
  scope: "corpus",
  tables: [],
  idKinds: [READING.kind],
  dependsOn: [CAPTURE_PACKAGE.name],
};

export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused: ${JSON.stringify(outcome)}`);
  return outcome.value;
}
export const codeOf = (outcome: { readonly ok: boolean; readonly code?: string }): string | undefined => outcome.code;
export const actor = (name: string) => value(parseActor(name));
export const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
export async function* stream(...chunks: readonly Uint8Array[]): AsyncIterable<Uint8Array> {
  yield* chunks;
}

/** What an address serves: its body and its type, with more of the answer where a case needs it; what stands in the way
 *  of an answer, by the browser's own code. */
type Page = {
  readonly type: string;
  readonly body: Uint8Array;
  readonly status?: number;
  readonly headers?: Readonly<Record<string, string>>;
  readonly stands?: string;
  /** Whether the body breaks off at its end. */
  readonly isBroken?: boolean;
};

/** What a case gives in place of what is above the package: who must forget a document, who names what rests on one, and
 *  the maker of redacted copies. */
type Above = {
  readonly forgetters?: readonly PackageName[];
  readonly namesAlone?: readonly PackageName[];
  readonly resting?: readonly PackageName[];
  readonly redactor?: Redactor | null;
  /** Whether nobody says which documents are letters that the team sent. */
  readonly withoutSendings?: boolean;
  /** The object whose files the store reads, for a team's copy put back into it. */
  readonly team?: string;
};

export async function world(state: DurableObjectState, env: CasesEnv, above: Above = {}) {
  const clock = keepTime(START);
  const randomness = { fill: (bytes: Uint8Array): void => void crypto.getRandomValues(bytes) };
  const name = value(parseStoreName(`team-${(above.team ?? state.id.toString()).toLowerCase()}`));
  const store = value(openStore(state.storage, name, clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  /** What the check of litigation holds answers now. */
  const hold: { stands: boolean | null } = { stands: false };
  value(registerHoldCheck(store, async () => hold.stands));

  // ---- members and calls ----

  const active = new Set<string>(["ann", "bo", "cy", "dee"]);
  /** Whose projects' material is kept away from whom. */
  const keptAway = new Map<string, readonly Id<string>[]>();
  const contributes = (member: string): boolean => active.has(member) && member !== "dee";
  const ops = createOps<string, string>(clock);
  value(
    registerClassResolver(ops, async (presented): Promise<Outcome<ResolvedCaller, string>> => {
      const who = presented as Who;
      const caller = actor(who);
      if (who === "assistant" || who === "another_run") {
        const run = { id: (who === "assistant" ? "run-1" : "run-2") as RunId, context: { kind: "record" } } as const;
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
        keptAway: keptAway.get(caller.actsFor ?? "") ?? [],
        administers: false,
      },
    })),
  );
  value(registerPasswordCheck(ops, async () => ({ ok: true, value: true })));
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(registerSourceKey(ops, "a key of the tests' own, long enough"));

  // ---- the packages beneath ----

  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  value(
    registerProjectReader(record, ((project: Id<string>) =>
      project === TIPS || project === DUES || project === HIDDEN
        ? { owners: [actor("ann")], active: [actor("ann")] }
        : null) as never),
  );
  value(registerEveryProjectReader(record, () => [TIPS, DUES] as never));
  /** Why a document, or a file by its digest, is out of use; what is not named here is in use. */
  const heldFor = new Map<string, string>();
  const use: Parameters<typeof registerUseReader>[1] = (document, files) => {
    const code = [document, ...files].map((one) => heldFor.get(one)).find((one) => one !== undefined);
    return code === undefined ? { use: "released" } : { use: "held", code: code as never };
  };
  value(registerUseReader(record, use));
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
  const holds = (of: PackageDeclaration<CorpusScope>, types: readonly BundleType[] = []) => ({
    store: value(bindPackage(store, of)),
    ops: value(bindOpsPackage(ops, of)),
    scheduler: value(bindSchedulerPackage(scheduler, of)),
    record: value(bindRecordPackage(record, scopes.corpus as never, of, types)),
    clock,
    randomness,
    contribute: (ctx: { readonly class: string; readonly caller: string }) =>
      ctx.class === "interface" && contributes(ctx.caller),
    activeMember: (member: string) => active.has(member),
  });
  const files = holds(CAPTURED_FILES_PACKAGE);
  const captured = value(openFiles(timeless(env.FILES), name, "captured"));
  const keeping = value(startCapturedFiles({ ...files, files: captured }));
  value(registerFileUse(keeping, use));
  const own = holds(PROVENANCE_PACKAGE);
  const provenance = value(startProvenance(own.store, own.record, own.ops, clock));
  /** What each address serves. */
  const pages = new Map<string, Page>();
  const unreachable = async () => ({ ok: false, unanswered: "worker-unreachable" }) as never;
  /** Every request that left, in order: its address, and what it was asked with. */
  const sent: { readonly address: string; readonly headers: Readonly<Record<string, string>>; readonly as: unknown }[] =
    [];
  /** What the team's browser does in place of anything asked of it, by its own code, while set. */
  const stands: { browser: string | null; source: string | null } = { browser: null, source: null };
  const refusal = (code: string) => {
    if (code === "throws") throw new Error("the call was cut off");
    if (code === "browser-full") return { ok: false, code, until: new Date(clock.now() + 60_000).toISOString() };
    return { ok: false, code, status: null };
  };
  type Asked = { readonly name: string; readonly value: string };
  const served = (address: string, asked: readonly Asked[], as: unknown = null) => {
    const headers = Object.fromEntries(asked.map(({ name, value }) => [name, value]));
    sent.push({ address, headers, as });
    const page = pages.get(address);
    if (page === undefined) return refusal("unreachable");
    if (page.stands !== undefined) return refusal(page.stands);
    const etag = page.headers?.etag;
    const isSame = etag !== undefined && headers["if-none-match"] === etag;
    const from = /^bytes=([0-9]+)-$/.exec(headers.range ?? "")?.[1];
    const isRest = from !== undefined && headers["if-range"] === etag;
    const at = Number(isRest ? from : 0);
    const range = isRest ? { "content-range": `bytes ${at}-${page.body.length - 1}/${page.body.length}` } : {};
    const all = Object.entries({ "content-type": page.type, ...page.headers, ...range });
    const body = bodyOf(isSame ? new Uint8Array() : page.body.subarray(at), page.isBroken === true && !isRest);
    const status = isSame ? 304 : isRest ? 206 : (page.status ?? 200);
    return { ok: true, status, headers: all.map(([name, value]) => ({ name, value })), body, at: when() };
  };
  const when = () => new Date(clock.now()).toISOString() as Instant;
  const visit = async (asked: Visit, oversight: Oversight) => {
    if (stands.browser !== null) return refusal(stands.browser);
    const rule = await oversight.rule({
      address: asked.address,
      given: "whole",
      for: "document",
      by: "asked",
      kind: "document",
    });
    if (!rule.go) return { ok: false, code: "stopped" };
    const got = served(asked.address, asked.headers, asked.as);
    if (!got.ok || !("body" in got)) return got;
    const { status, headers, body, at } = got;
    oversight.answered(new URL(asked.address).hostname, status, null);
    const observed = { sent: [], redirects: [], servedFrom: asked.address, status, headers, at };
    return { ok: true, what: asked.what, observed, body };
  };
  type Sent = { readonly address: string; readonly headers: readonly Asked[]; readonly body?: Uint8Array | null };
  const browser = new Proxy(
    {
      send: async ({ address, headers, body }: Sent) => {
        if (stands.browser !== null) return refusal(stands.browser);
        if (!TSA_ENDPOINTS.includes(address as never)) return served(address, headers);
        // The timestamp authorities answer, or the consumers would ask them again and again as time goes by.
        const type = { name: "content-type", value: "application/timestamp-reply" };
        const answer = granted(body ?? new Uint8Array(), when());
        return { ok: true, status: 200, headers: [type], body: bodyOf(answer, false), at: when() };
      },
      visit,
    },
    { get: (target, asked) => Reflect.get(target, asked) ?? unreachable },
  ) as never;
  const fetching = value(
    startFetch({
      ...holds(FETCH_PACKAGE),
      memberContributes: contributes,
      ownHosts: () => ["team.example.org"],
      locale: () => null,
      ownNetwork: unreachable,
      browser,
      settings: { appetitePerMinute: 60 },
    }),
  );
  value(registerUnattendedGate(fetching, () => true));
  const signIns = value(
    startMemberSignIns({ ...holds(MEMBER_SIGN_INS_PACKAGE), fetching, lastDeparture: () => null, browser }),
  );
  const looks = value(
    startLooks({
      ...holds(LOOKS_PACKAGE),
      provenance,
      joined: () => true,
      demandKnown: () => true,
    }),
  );
  const attesting = value(
    startAttestations({ ...holds(ATTESTATIONS_PACKAGE), provenance, fetching, signIns, signingKey: undefined }),
  );
  const capturing = value(
    startCapture({
      ...holds(CAPTURE_PACKAGE, [INFORMATION]),
      fileHold: fileHold(keeping),
      provenance,
      attesting,
      joined: (project, member) => (IN[member] ?? []).includes(project),
      everyProject: () => [TIPS, DUES] as never,
    }),
  );

  const catalog = createItemCatalog();
  const work = createWork(randomness);
  /** How what runs had read stands to a call: everything seen, and what they are over by nobody,
   *  until a case says otherwise. */
  const reads: { seen: RunReads["seen"]; overSeen: NonNullable<RunReads["overSeen"]> } = {
    seen: () => () => true,
    overSeen: () => () => false,
  };
  value(registerRunReads(work, { seen: (of) => reads.seen(of), overSeen: (of) => reads.overSeen(of) }));
  const gathering = value(
    startGathering({
      ...holds(GATHERING_PACKAGE),
      work: value(bindWorkPackage(work, GATHERING_PACKAGE.name, [])),
      items: value(bindItemPackage(catalog, GATHERING_PACKAGE.name, GATHERING_ITEMS)),
      provenance,
      fetching,
      signIns,
      looks,
      fileHold: fileHold(keeping),
      capturing,
      captureHold: captureHold(capturing),
      largeArchives: null,
    }),
  );

  // ---- the stand-ins ----

  const readings = holds(READINGS, [READING.type]);
  // ---- the package ----

  const linksTo = value(registerEdgeKind(readings.record, "links_to", "A page carries a link to this document."));
  const given = holds(REVIEW_PACKAGE);
  const reviewing = value(
    startReview({
      ...given,
      work: value(bindWorkPackage(work, REVIEW_PACKAGE.name, [])),
      derived: value(openFiles(timeless(env.FILES), name, "derived", REVIEW_PACKAGE.name)),
      provenance,
      fetching,
      attesting,
      looks,
      fileHold: fileHold(keeping),
      capturing,
      captureHold: captureHold(capturing),
      gathering,
      linksTo,
      // Two hosts that each name one system, and any other that names none.
      systemOf: (address) => /^https:\/\/(agendas|permits)\./.exec(address)?.[1] ?? null,
      systemKnown: (system) => system === "agendas" || system === "permits",
    }),
  );
  const withholding = value(
    startWithholding({
      ...holds(WITHHOLDING_PACKAGE),
      items: value(bindItemPackage(catalog, WITHHOLDING_PACKAGE.name, WITHHOLDING_ITEMS)),
      work: value(bindWorkPackage(work, WITHHOLDING_PACKAGE.name, [])),
      provenance,
      attesting,
      looks,
      fileHold: fileHold(keeping),
      capturing,
      captureHold: captureHold(capturing),
      gathering,
      reviewing,
      joined: (project, member) => (IN[member] ?? []).includes(project),
      everyProject: () => [TIPS, DUES] as never,
      fence: (ctx, project) =>
        project === TIPS || project === DUES || (IN[ctx.caller] ?? []).includes(project) ? "open" : "fenced",
      demandKnown: (kind) => kind === "records_statute",
      redactor: above.redactor ?? null,
      forgetters: above.forgetters ?? [],
      namesAlone: above.namesAlone ?? [],
      resting: above.resting ?? [],
    }),
  );
  /** The documents that are letters the team sent. */
  const letters = new Set<string>();
  if (!above.withoutSendings) value(registerSentLetters(withholding, (document) => letters.has(document)));
  await startScheduler(scheduler);

  async function ask<A, T extends JsonValue, C extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<{ readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }> {
    const name = op.description.name;
    const asked = {
      op: name,
      args,
      credential: who,
      dryRun: undefined,
      target: undefined,
      password: "theirs",
      source: "192.0.2.1",
    };
    const answer = await serve(ops, asked);
    if (!answer.ok) return answer;
    const got = answer.value as unknown;
    return { ok: true, value: (op.description.nature === "authored" ? (got as { written: T }).written : got) as T };
  }
  const as = async (who: Who) => value(await admitCaller(ops, who));
  const settle = async (): Promise<void> => {
    for (let i = 0; i < 100; i += 1) {
      const report = await fire(scheduler);
      assert.deepEqual(report.threw, [], "a consumer threw");
      if (alarm === null || alarm > clock.now()) return;
    }
    assert.fail("the consumers never rest");
  };
  const written = (component: PackageDeclaration["name"], who: Who) => ({
    producedBy: { component, version: "0.1.0" },
    actor: actor(who),
  });
  const done = async <A, T extends JsonValue, C extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, C, N>,
    args: A,
  ) => value(await ask(who, op, args));
  /** The whole of a file sent by a member, and not filed yet. */
  const uploaded = async (who: Who, words: string | Uint8Array, over: Partial<FileStated> = {}) => {
    clock.advance(1000);
    const bytes = typeof words === "string" ? bytesOf(words) : words;
    const { upload } = await done(who, beginUpload, {
      sha256: sha256(bytes),
      bytes: bytes.length,
      name: "minutes.txt",
      mediaType: null,
      arrival: { came: "given", from: "a clerk at the counter", where: null },
      evidence: "document",
      letter: "B",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
      limitedTo: null,
      ...over,
    });
    await done(who, putUploadPart, { upload, index: 0, bytes });
    return upload;
  };
  const bring = async (who: Who, words: string | Uint8Array, over: Partial<FileStated> = {}): Promise<InformationId> =>
    (await done(who, finishUpload, { upload: await uploaded(who, words, over) })).document;
  return {
    withholding,
    work,
    reads,
    letters,
    attesting,
    provenance,
    reviewing,
    gathering,
    capturing,
    looks,
    readings,
    store,
    pages,
    heldFor,
    litigation: hold,
    active,
    keptAway,
    ask,
    done,
    refused: async <A, T extends JsonValue, C extends string, N extends Nature>(
      who: Who,
      op: Op<A, T, C, N>,
      args: A,
    ) => codeOf(await ask(who, op, args)),
    as,
    now: () => new Date(clock.now()).toISOString() as Instant,
    settle,
    /** Lets time go by, with nothing fired. */
    wait: (milliseconds: number): void => clock.advance(milliseconds),
    pass: async (milliseconds: number): Promise<void> => {
      clock.advance(milliseconds);
      await settle();
    },
    /** One transaction of a package above in a call. */
    inOne: async <R extends Outcome<unknown, string>>(
      who: Who,
      work: (tx: Transaction, ctx: CallContext) => R,
    ): Promise<R> => {
      const ctx = await as(who);
      return transact(readings.store, written(READINGS.name, who), ((tx: Transaction) => work(tx, ctx)) as never) as R;
    },
    /** One transaction of a package above, under a call's context already made, with nothing awaited. */
    inTurn: <R extends Outcome<unknown, string>>(ctx: CallContext, work: (tx: Transaction) => R): R =>
      transact(
        readings.store,
        { producedBy: { component: READINGS.name, version: "0.1.0" }, actor: ctx.caller },
        work as never,
      ) as R,
    /** How many rows of any package hold some words. */
    finds: (words: string): number =>
      Object.values(holding(state))
        .flat()
        .filter((row) => row.includes(words)).length,
    captureHold: captureHold(capturing),
    fileHold: fileHold(keeping),
    /** Everything this package puts before a member. */
    items: async (who: Who): Promise<readonly ReadItem[]> => {
      const read = value(await readItems(itemReader(catalog), await as(who), 50, new Promise<never>(() => {})));
      const [one] = read.producers.filter(({ producer }) => producer.owner === WITHHOLDING_PACKAGE.name);
      return one !== undefined && "items" in one ? one.items : assert.fail(JSON.stringify(read));
    },
    uploaded,
    /** A file that somebody gave a member, a second after what came before. */
    bring,
    /** The same of a letter that the team sent, the bytes as they went out. */
    sends: async (...given: Parameters<typeof bring>): Promise<InformationId> => {
      const letter = await bring(...given);
      letters.add(letter);
      return letter;
    },
    /** What an address serves now, captured in a member's own call, a second after what came before. */
    fetched: async (who: Who, address: string, words: string, over: object = {}): Promise<InformationId> => {
      clock.advance(1000);
      const isPage = words.startsWith("<");
      const body = bytesOf(isPage ? `<!doctype html><title>t</title>${words}` : `%PDF-1.7\n${words}\n%%EOF`);
      pages.set(address, { type: isPage ? "text/html; charset=utf-8" : "application/pdf", body });
      const outcome = await done(who, captureAddress, {
        address,
        page: "as_served",
        weighing: { classification: "fact", criticality: "supporting" },
        purpose: { question: null, project: null },
        archiveSave: "declined",
        signIn: null,
        ...over,
      });
      return "document" in outcome ? outcome.document : assert.fail(JSON.stringify(outcome));
    },
    /** A reading that cites a document, limited to projects or open. */
    citing: async (document: Id<string>, restrictedTo?: readonly Id<string>[]): Promise<Id<string>> => {
      const ctx = await as("ann");
      const outcome = transact(readings.store, written(READINGS.name, "ann"), (tx) =>
        promote(readings.record, tx, ctx, {
          target: {
            create: READING.type.name,
            year: 2026,
            slug: null,
            ...(restrictedTo === undefined ? {} : { restrictedTo }),
          },
          writer: { writer: "authored" },
          files: [{ held: "inline", path: "bundle.md", text: frontOf("reading", document), sha256: null }],
          resolves: [],
        }),
      );
      return value(outcome).bundle;
    },
    /** Clears a document as a purge does. */
    purge: async (bundle: Id<string>): Promise<void> =>
      void value(await purge(store, name, { form: "bundle", bundle })),
    /** How many rows a table of the package has. */
    keeps: (table: string): number =>
      Number(state.storage.sql.exec(`SELECT count(*) AS n FROM corpus__intake_withholding__${table}`).one().n),
    /** The rows of a table of the package, as an export carries them. */
    rows: (table: string) => state.storage.sql.exec(`SELECT * FROM corpus__intake_withholding__${table}`).toArray(),
    /** The reasons that members gave for setting documents aside and restoring them, as `intake/review` keeps them. */
    asideReasons: () =>
      state.storage.sql
        .exec("SELECT reason FROM corpus__intake_review__aside_act")
        .toArray()
        .map((row) => row.reason),
    /** A copy of the team's record, as an export carries it. */
    copy: () => takeCopy(storeContract, state, store, "@civicsmith/slice-export"),
    /** The bytes that wait outside the record. */
    outside: waitingFiles(capturing),
  };
}

const frontOf = (type: string, cites: string | null): string =>
  [
    "---",
    "id:",
    `object_type: ${type}`,
    `schema: ${type}@1`,
    "title: Who approved the lease?",
    "current_state: open",
    "prior_state:",
    "created: 2026-12-22T09:30:00.000Z",
    "last_updated: 2026-12-22T09:30:00.000Z",
    "produced_by:",
    "group:",
    ...(cites === null
      ? ["references: []"]
      : ["references:", "  - kind: cites", `    target: ${cites}`, "    status: confirmed", "    note: rests on it"]),
    "state_history: []",
    "annotations_open: 0",
    "reeval_pending:",
    "visuals:",
    "---",
    "",
  ].join("\n");

/** A body in two pieces, that may break off before its end. */
function bodyOf(bytes: Uint8Array, isBroken: boolean): ReadableStream<Uint8Array> {
  const half = bytes.length >> 1;
  const pieces = isBroken ? [bytes.slice(0, half)] : [bytes.slice(0, half), bytes.slice(half)];
  return new ReadableStream<Uint8Array>({
    pull(controller) {
      const piece = pieces.shift();
      if (piece !== undefined) controller.enqueue(piece);
      else if (isBroken) controller.error(new Error("broke off", { cause: "broke-off" }));
      else controller.close();
    },
  });
}
export type World = Awaited<ReturnType<typeof world>>;
