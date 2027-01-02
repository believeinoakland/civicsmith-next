// The world of this package's tests: the package over the real packages beneath it, with a clock that stands until it is
// moved, a browser that reaches only the addresses a test gives it, and members who call by their names. Stand-ins take
// the place of what is above it or beside it: who owns questions, what cites a document, and members' signing keys.

import assert from "node:assert/strict";
import { keepTime, MINUTE, START, timeless } from "@civicsmith/clock";
import type { Oversight, Visit } from "@civicsmith/fleet-browser";
import { captureAccountStatement, NS_RATIFY, normalizeKey, TSA_ENDPOINTS } from "@civicsmith/found-signatures";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import {
  addressServings,
  armCapture,
  arrivalsOf,
  CAPTURE_PACKAGE,
  captureHold,
  cutArrivals,
  forgetCaptured,
  holdingOf,
  INFORMATION,
  type InformationId,
  limitDocuments,
  openDocuments,
  startCapture,
  useJudged,
} from "@civicsmith/intake-capture";
import {
  CAPTURED_FILES_PACKAGE,
  fileHold,
  registerFileUse,
  startCapturedFiles,
} from "@civicsmith/intake-captured-files";
import { FETCH_PACKAGE, registerUnattendedGate, startFetch } from "@civicsmith/intake-fetch";
import {
  askForCapture,
  beginUpload,
  captureAddress,
  type FileStated,
  finishUpload,
  forgetGathered,
  GATHERING_ITEMS,
  GATHERING_PACKAGE,
  putUploadPart,
  startGathering,
} from "@civicsmith/intake-gathering";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { CREDENTIALS_PACKAGE, keyStanding, type SigningKey } from "@civicsmith/kernel-credentials";
import {
  declareIdKind,
  type Id,
  type Instant,
  type JsonValue,
  type Outcome,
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
  provideOp,
  type ResolvedCaller,
  type RunId,
  registerAssistantGate,
  registerClassResolver,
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
  restrictBundles,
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
  type CorpusScope,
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
import { bindWorkPackage, createWork, type RunReads, registerRunReads } from "@civicsmith/kernel-work";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  addCaptureAccount,
  cutReviewed,
  fitLinks,
  forgetReviewed,
  heldDocument,
  REVIEW_PACKAGE,
  registerContested,
  startReview,
} from "../../contract.ts";
import { deriveConsumer } from "../../src/consumer.ts";
import { State } from "../../src/state.ts";
import { granted, joined } from "./timestamps.ts";

export * from "@civicsmith/clock";

export const TIPS = "PROJ-2026-aaaaaaaaaaaaaaaa" as Id<string>;
export const DUES = "PROJ-2026-bbbbbbbbbbbbbbbb" as Id<string>;
/** Ann is in both projects, bo in `TIPS`, cy in `DUES`. Dee is in none, and holds no capability to contribute; the
 *  assistant works for ann, and in another run for bo. */
export type Who = "ann" | "bo" | "cy" | "dee" | "assistant" | "assistant-bo" | "assistant-dues" | "scheduler";
const IN: Readonly<Record<string, readonly Id<string>[]>> = { ann: [TIPS, DUES], bo: [TIPS], cy: [DUES] };

const packageName = (words: string) => value(parsePackageName(`@civicsmith/${words}`));
const machine = { states: ["open"], legacyStates: [], transitions: [], retired: [], lowest: "open" };
const typeOf = (name: string, prefix: string) => {
  const kind = value(declareIdKind(prefix, "opaque", null, false));
  const versions = [{ version: 1, headings: [], machine }];
  return { kind, type: value(declareBundleType(name as BundleType["name"], kind, versions as never)) };
};
/** The package that owns questions, and one that keeps readings of documents, which cite them. */
const INQUIRY = typeOf("inquiry", "INQ");
const READING = typeOf("reading", "READ");
const QUESTIONS: PackageDeclaration<"meaning"> = {
  name: packageName("questions-stand-in"),
  scope: "meaning",
  tables: [],
  idKinds: [INQUIRY.kind],
  dependsOn: [],
};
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
/** A page of a site whose every answer carries a state that it writes anew, and which nobody sees. */
export const stateful = (state: string, words: string): string =>
  `<!doctype html><html><body><form><input type="hidden" name="__VIEWSTATE" id="__VIEWSTATE" value="${state}" /><input type="hidden" name="__EVENTVALIDATION" id="__EVENTVALIDATION" value="${state}2" /></form><p>${words}</p></body></html>`;
export const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
export async function* stream(...chunks: readonly Uint8Array[]): AsyncIterable<Uint8Array> {
  yield* chunks;
}

/** What an address serves: its body and its type, with more of the answer where a case needs it; what stands in the way
 *  of an answer, by the browser's own code; and how it shows itself in a browser. */
type Page = {
  readonly type: string;
  readonly body: Uint8Array;
  readonly status?: number;
  readonly headers?: Readonly<Record<string, string>>;
  readonly stands?: string;
  /** Whether the body breaks off at its end. */
  readonly isBroken?: boolean;
  readonly shown?: {
    readonly html?: string;
    readonly parts?: readonly string[];
    readonly asksPassword?: boolean;
    readonly stands?: string;
  };
};

export async function world(state: DurableObjectState, env: CasesEnv) {
  const clock = keepTime(START);
  const randomness = { fill: (bytes: Uint8Array): void => void crypto.getRandomValues(bytes) };
  const name = value(parseStoreName(`team-${state.id.toString().toLowerCase()}`));
  const store = value(openStore(state.storage, name, clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  /** Whether a litigation hold stands, whatever is asked of. */
  const litigation = { stands: false };
  value(registerHoldCheck(store, async () => litigation.stands));

  // ---- members and calls ----

  const active = new Set<string>(["ann", "bo", "cy", "dee"]);
  const contributes = (member: string): boolean => active.has(member) && member !== "dee";
  const ops = createOps<string, string>(clock);
  value(
    registerClassResolver(ops, async (presented): Promise<Outcome<ResolvedCaller, string>> => {
      const who = presented as Who;
      const caller = actor(who);
      if (who === "assistant" || who === "assistant-bo") {
        const [id, member] = who === "assistant" ? ["run-1", "ann"] : ["run-2", "bo"];
        const run = { id: id as RunId, context: { kind: "record" } } as const;
        return { ok: true, value: { caller, class: "assistant", actsFor: actor(member), session: null, run } };
      }
      if (who === "assistant-dues") {
        const run = { id: "run-3" as RunId, context: { kind: "project", item: DUES } } as const;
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
        projects:
          caller.class === "scheduler"
            ? "all"
            : (IN[caller.actsFor ?? ""] ?? []).filter(
                (one) =>
                  caller.class !== "assistant" ||
                  one === (caller.run?.context.kind === "project" ? caller.run.context.item : null),
              ),
        skeleton: [],
        administers: false,
      },
    })),
  );
  value(registerAssistantGate(ops, () => ({ ok: true, value: true })));
  value(registerSourceKey(ops, "a key of the tests' own, long enough"));

  // ---- the packages beneath ----

  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  value(
    registerProjectReader(record, ((project: Id<string>) =>
      project === TIPS || project === DUES ? { owners: [actor("ann")], active: [actor("ann")] } : null) as never),
  );
  value(registerEveryProjectReader(record, () => [TIPS, DUES] as never));
  /** Why a document or a file is out of use; one not named here is in use. */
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
  /** The addresses a web archive's index lists, each copied once, and what the archive answers in place of them. */
  const index: { originals: readonly string[]; stands: string | null } = { originals: [], stands: null };
  const indexOf = (address: string): Page | undefined => {
    if (!address.startsWith("https://web.archive.org/cdx/")) return undefined;
    if (index.stands !== null) return { type: "application/json", body: new Uint8Array(), stands: index.stands };
    const rows = index.originals.map((original) => ["20200102000000", original, "text/html", "200", "A".repeat(32)]);
    const listed = [["timestamp", "original", "mimetype", "statuscode", "digest"], ...rows];
    return { type: "application/json", body: bytesOf(JSON.stringify(listed)) };
  };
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
    const page = pages.get(address) ?? indexOf(address);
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
    if (asked.what !== "rendered") return { ok: true, what: asked.what, observed, body };
    const { shown = {}, body: own } = pages.get(asked.address) as Page;
    if (shown.stands !== undefined) return refusal(shown.stands);
    for (const address of shown.parts ?? []) {
      const part = pages.get(address);
      const outcome = part === undefined ? "failed" : "completed";
      await asked.take({
        address,
        addressSha256: null,
        kind: "script",
        outcome,
        status: 200,
        bytes: part?.body ?? null,
        mementoDatetime: null,
      });
    }
    const document = shown.html === undefined ? own : bytesOf(shown.html);
    const engine = {
      engine: "Engine 1",
      window: null,
      locale: null,
      timeZone: null,
      origins: [new URL(asked.address).origin],
    };
    const asksPassword = shown.asksPassword === true;
    return { ok: true, what: "rendered", observed, document, ended: "settled", asksPassword, ...engine };
  };
  /** Whether the timestamp authorities answer. */
  const stamping = { answers: false };
  type Sent = { readonly address: string; readonly headers: readonly Asked[]; readonly body?: Uint8Array | null };
  const browser = new Proxy(
    {
      send: async ({ address, headers, body }: Sent) => {
        if (stands.browser !== null) return refusal(stands.browser);
        if (!stamping.answers || !TSA_ENDPOINTS.includes(address as never)) return served(address, headers);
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
  const captures = holds(CAPTURE_PACKAGE, [INFORMATION]);
  const capturing = value(
    startCapture({
      ...captures,
      fileHold: fileHold(keeping),
      provenance,
      attesting,
      joined: (project, member) => (IN[member] ?? []).includes(project),
      everyProject: () => [TIPS, DUES] as never,
    }),
  );

  const work = createWork({ fill: (bytes) => crypto.getRandomValues(bytes) });
  const gathering = value(
    startGathering({
      ...holds(GATHERING_PACKAGE),
      work: value(bindWorkPackage(work, GATHERING_PACKAGE.name, [])),
      items: value(bindItemPackage(createItemCatalog(), GATHERING_PACKAGE.name, GATHERING_ITEMS)),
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

  const questions = {
    store: value(bindPackage(store, QUESTIONS)),
    record: value(bindRecordPackage(record, scopes.meaning as never, QUESTIONS, [INQUIRY.type])),
  };
  const readings = holds(READINGS, [READING.type]);
  /** The key each member has registered. */
  const keys = new Map<string, string>();
  value(
    provideOp(
      value(bindOpsPackage(ops, CREDENTIALS_PACKAGE)),
      keyStanding,
      async (_ctx, { member, key }) => {
        const accepted = keys.get(member) === key;
        return { ok: true, value: { accepted, why: accepted ? null : ("key_absent" as const) } };
      },
      null,
      null,
    ),
  );

  // ---- the package ----

  const linksTo = value(registerEdgeKind(readings.record, "links_to", "A page carries a link to this document."));
  const given = holds(REVIEW_PACKAGE);
  /** Whether a call may see all that a run had read: any may, until a case says otherwise. */
  const reads: { seen: RunReads["seen"] } = { seen: () => () => true };
  value(registerRunReads(work, { seen: (of) => reads.seen(of) }));
  /** What stands in the way of putting a derived file, while set: the store fails, or the run is cut off there. */
  const putting: { stands: "fails" | "cut off" | "cut off before" | null } = { stands: null };
  const bucket = new Proxy(timeless(env.FILES), {
    get: (files, asked) => {
      const own = Reflect.get(files, asked);
      if (typeof own !== "function") return own;
      return (...of: unknown[]) => {
        if (putting.stands === "cut off before") return new Promise(() => {});
        if (asked === "put" && putting.stands !== null) {
          if (putting.stands === "fails") throw new Error("the store failed");
          // The file is put, and the run never hears of it.
          return Promise.resolve(Reflect.apply(own, files, of)).then(() => new Promise(() => {}));
        }
        return Reflect.apply(own, files, of);
      };
    },
  });
  const derived = value(openFiles(bucket, name, "derived", REVIEW_PACKAGE.name));
  const reviewing = value(
    startReview({
      ...given,
      work: value(bindWorkPackage(work, REVIEW_PACKAGE.name, [])),
      derived,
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
      systemsNamed: () => [
        { system: "agendas", name: "The agendas" },
        { system: "permits", name: "The permits" },
      ],
    }),
  );
  /** The documents caught in a contradiction, and whether that can be told. */
  const contested = { told: true, documents: new Set<string>() };
  value(registerContested(reviewing, (_ctx, document) => (contested.told ? contested.documents.has(document) : null)));
  await startScheduler(scheduler);

  async function ask<A, T extends JsonValue, C extends string, N extends Nature>(
    who: Who,
    op: Op<A, T, C, N>,
    args: A,
  ): Promise<{ readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }> {
    const name = op.description.name;
    const asked = { op: name, args, credential: who, dryRun: undefined, target: undefined, source: "192.0.2.1" };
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
  const askingFor = (address: string) => ({
    address,
    page: "as_served" as const,
    weighing: { classification: "fact", criticality: "supporting" } as const,
    purpose: { question: null, project: null },
    archiveSave: "declined" as const,
  });
  const fetchedAs = async (who: Who, address: string, over: object = {}): Promise<InformationId> => {
    clock.advance(1000);
    const outcome = await done(who, captureAddress, { ...askingFor(address), signIn: null, ...over });
    if (!("document" in outcome)) assert.fail(JSON.stringify(outcome));
    useJudged(capturing, [outcome.document]);
    return outcome.document;
  };
  /** One transaction of a package above in a member's call, as `intake/withholding` has it open: what it calls here must
   *  join it to reach this package's tables. */
  const acting = <R extends Outcome<unknown, string>>(ctx: CallContext, work: (tx: Transaction) => R): R =>
    transact(readings.store, written(READINGS.name, ctx.caller as string as Who), work as never) as R;
  const sign = async (who: Who, message: Uint8Array) => {
    const key = await newKey();
    keys.set(who, key.key);
    return { key: key.key, signature: await signed(key, message) };
  };
  return {
    reviewing,
    work,
    reads,
    litigation,
    keeping,
    gathering,
    looks,
    attesting,
    index,
    stamping,
    putting,
    derived,
    store,
    sent,
    capturing,
    linksTo,
    record: readings.record,
    pages,
    heldFor,
    contested,
    active,
    keys,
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
    /** Lets the consumer begin a run that is cut off once the store has a file, or before. */
    cutOff: async (isPut = true): Promise<void> => {
      putting.stands = isPut ? "cut off" : "cut off before";
      const run = deriveConsumer(State.of(reviewing)).run(
        await as("scheduler"),
        new Date(clock.now()).toISOString() as Instant,
      );
      await Promise.race([run, new Promise((resolve) => setTimeout(resolve, 100))]);
      putting.stands = null;
    },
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
    hold: captureHold(capturing),
    /** Says that a document is out of use, for a reason, or in use again. */
    use: (document: string, code: string | null): void => {
      if (code === null) heldFor.delete(document);
      else heldFor.set(document, code);
      useJudged(capturing, [document as Id<string>]);
    },
    /** A file that somebody gave a member, a second after what came before. */
    bring: async (who: Who, words: string | Uint8Array, over: Partial<FileStated> = {}): Promise<InformationId> => {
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
      const { document } = await done(who, finishUpload, { upload });
      useJudged(capturing, [document]);
      return document;
    },
    /** What an address serves now, captured in a member's own call, a second after what came before: a page, where the
     *  words begin as one. */
    fetched: async (who: Who, address: string, words: string, over: object = {}): Promise<InformationId> => {
      const isPage = words.startsWith("<");
      const page = words.startsWith("<!") ? words : `<!doctype html><title>t</title>${words}`;
      const body = bytesOf(isPage ? page : `%PDF-1.7\n${words}\n%%EOF`);
      pages.set(address, { type: isPage ? "text/html; charset=utf-8" : "application/pdf", body });
      return fetchedAs(who, address, over);
    },
    fetchedAs,
    /** Asks for an address that the system then captures as a request's act. */
    askedFor: async (who: Who, address: string, words: string): Promise<InformationId> => {
      pages.set(address, { type: "text/html; charset=utf-8", body: bytesOf(`<!doctype html>${words}`) });
      await done(who, askForCapture, askingFor(address));
      clock.advance(MINUTE);
      await settle();
      const [one] = addressServings(captureHold(capturing), { address });
      const document = one?.document ?? assert.fail("the request brought nothing in");
      useJudged(capturing, [document]);
      return document;
    },
    /** Signs an account of a capture and adds it; answers the key. */
    account: async (who: Who, document: Id<string>, words: string): Promise<string> => {
      const { capture } = await done(who, heldDocument, { document });
      const { key, signature } = await sign(who, captureAccountStatement(capture as never, words));
      await done(who, addCaptureAccount, { document, words, signature, key: key as SigningKey });
      return key;
    },
    /** Limits documents to projects, or opens them, as `intake/withholding` does. */
    limit: async (who: Who, documents: readonly Id<string>[], projects: readonly Id<string>[]) => {
      const ctx = await as(who);
      const outcome = acting(ctx, (tx) => {
        fitLinks(reviewing, tx, ctx, documents, projects);
        return limitDocuments(captureHold(capturing), tx, ctx, documents, projects, "It is theirs.");
      });
      await armCapture(capturing);
      return outcome;
    },
    /** Limits a document to projects by the record alone: capture keeps what was published open today, and what a read
     *  tells of a limited one does not rest on that. */
    restrict: async (document: Id<string>, restrictedTo: readonly Id<string>[]): Promise<void> => {
      const ctx = await as("ann");
      const asked = {
        bundles: [document],
        restrictedTo,
        projects: [TIPS, DUES],
        reason: "It was given in confidence.",
      };
      const by = written(CAPTURE_PACKAGE.name, "ann");
      value(transact(captures.store, by, (tx) => restrictBundles(captures.record, tx, ctx, asked)));
    },
    /** Opens documents, or shares them with more projects, in which case they are limited alike before. */
    open: async (who: Who, documents: readonly Id<string>[], projects: readonly Id<string>[] | null = null) => {
      const ctx = await as(who);
      value(
        acting(ctx, (tx) => {
          openDocuments(captureHold(capturing), tx, ctx, documents, "It is no secret.", projects);
          fitLinks(
            reviewing,
            tx,
            ctx,
            documents,
            holdingOf(captureHold(capturing), documents[0] as Id<string>).limitedTo,
          );
          return { ok: true, value: true } as const;
        }),
      );
      await armCapture(capturing);
    },
    /** Expunges a document, as `intake/withholding` does. */
    expunge: async (document: Id<string>): Promise<void> => {
      const ctx = await as("ann");
      const ground = { ground: "unlawful_to_hold" } as const;
      value(
        await askHold(readings.store, { form: "bundle", bundle: document }, (hold) =>
          acting(ctx, (tx) => {
            forgetGathered(gathering, tx, document, ground, ctx.caller, hold, "document");
            forgetReviewed(reviewing, tx, document, ground, ctx.caller, hold, "document");
            forgetCaptured(captureHold(capturing), tx, ctx, document, ground, "It names a child.", hold);
            return { ok: true, value: true } as const;
          }),
        ),
      );
      await armCapture(capturing);
    },
    /** Clears a document's rows, which leaves no tombstone. */
    purge: async (document: Id<string>): Promise<void> =>
      void value(await purge(store, name, { form: "bundle", bundle: document })),
    /** Cuts the address of ann's own arrival of a document back, as `intake/withholding` does. */
    cutBack: async (document: Id<string>, kept: string): Promise<void> => {
      const ctx = await as("ann");
      const [arrived] = arrivalsOf(capturing, document);
      value(
        await askHold(readings.store, { form: "whole" }, (hold) =>
          acting(ctx, (tx) => {
            const at = arrived?.at ?? assert.fail("it never arrived");
            const cut = cutArrivals(captureHold(capturing), tx, ctx, hold, document, at, kept);
            cutReviewed(reviewing, tx, ctx, cut, hold);
            return { ok: true, value: true } as const;
          }),
        ),
      );
      await armCapture(capturing);
    },
    /** The digests of the derived files that the store has. */
    filesDerived: async (): Promise<readonly string[]> =>
      (await env.FILES.list()).objects
        .map((one) => one.key)
        .filter((key) => key.includes(name) && key.includes("derived"))
        .map((key) => key.match(/[0-9a-f]{64}/g)?.at(-1) ?? assert.fail(key)),
    /** A question of the team's, or of some projects alone. */
    question: async (restrictedTo?: readonly Id<string>[]): Promise<Id<string>> => {
      const ctx = await as("ann");
      const restricted = restrictedTo === undefined ? {} : { restrictedTo };
      const outcome = transact(questions.store, written(QUESTIONS.name, "ann"), (tx) =>
        promote(questions.record, tx, ctx, {
          target: { create: INQUIRY.type.name, year: 2026, slug: null, ...restricted },
          writer: { writer: "authored" },
          files: [{ held: "inline", path: "bundle.md", text: frontOf("inquiry", null), sha256: null }],
          resolves: [],
        }),
      );
      return value(outcome).bundle;
    },
    /** A reading that cites a document. */
    citing: async (document: Id<string>): Promise<Id<string>> => {
      const ctx = await as("ann");
      const outcome = transact(readings.store, written(READINGS.name, "ann"), (tx) =>
        promote(readings.record, tx, ctx, {
          target: { create: READING.type.name, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [{ held: "inline", path: "bundle.md", text: frontOf("reading", document), sha256: null }],
          resolves: [],
        }),
      );
      return value(outcome).bundle;
    },
    /** Signs a statement as a member's own key does, once that key is registered. */
    sign,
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

// ---- a member's signing key, and a signature as `ssh-keygen` makes one ----

const u32 = (n: number): Uint8Array => new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const field = (of: string | Uint8Array): Uint8Array => {
  const its = typeof of === "string" ? bytesOf(of) : of;
  return joined(u32(its.length), its);
};
const base64 = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes));
type Key = { readonly key: string; readonly wire: Uint8Array; readonly priv: CryptoKey };
async function newKey(): Promise<Key> {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const raw = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  const wire = joined(field("ssh-ed25519"), field(raw));
  return { key: normalizeKey(base64(wire)) ?? assert.fail("the key made is none"), wire, priv: pair.privateKey };
}
async function signed(by: Key, message: Uint8Array): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-512", message));
  const stated = [field(NS_RATIFY), field(""), field("sha512")];
  const over = joined(bytesOf("SSHSIG"), ...stated, field(hash));
  const signature = new Uint8Array(await crypto.subtle.sign("Ed25519", by.priv, over));
  const blob = joined(
    bytesOf("SSHSIG"),
    u32(1),
    field(by.wire),
    ...stated,
    field(joined(field("ssh-ed25519"), field(signature))),
  );
  return `-----BEGIN SSH SIGNATURE-----\n${base64(blob).replace(/(.{70})/g, "$1\n")}\n-----END SSH SIGNATURE-----\n`;
}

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
