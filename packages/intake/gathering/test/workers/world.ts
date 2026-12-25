// The world of this package's tests: the package over the real packages beneath it, with a clock that stands until it is
// moved, a browser that reaches only the addresses a test gives it, and members who call by their names.
import assert from "node:assert/strict";
import { ATTESTATIONS_PACKAGE, startAttestations } from "@civicsmith/intake-attestations";
import {
  CAPTURE_PACKAGE,
  type Captured,
  captureHold,
  INFORMATION,
  startCapture,
  waitingFiles,
} from "@civicsmith/intake-capture";
import {
  CAPTURED_FILES_PACKAGE,
  fileHold,
  namingOf,
  registerFileUse,
  startCapturedFiles,
} from "@civicsmith/intake-captured-files";
import { FETCH_PACKAGE, registerUnattendedGate, startFetch } from "@civicsmith/intake-fetch";
import { MEMBER_SIGN_INS_PACKAGE, startMemberSignIns } from "@civicsmith/intake-member-sign-ins";
import { type Id, type Instant, type JsonValue, type Outcome, sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
import { bindItemPackage, createItemCatalog } from "@civicsmith/kernel-notice";
import {
  admitCaller,
  bindOpsPackage,
  createOps,
  type Nature,
  type Op,
  type ResolvedCaller,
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
  RECORD_PACKAGE,
  registerEveryProjectReader,
  registerProjectReader,
  registerTeamReader,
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
  openFiles,
  openStore,
  type PackageDeclaration,
  parseActor,
  parseStoreName,
  registerHoldCheck,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { LOOKS_PACKAGE, startLooks } from "@civicsmith/slice-looks";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { GATHERING_PACKAGE, type LargeArchives, startGathering } from "../../contract.ts";

export const DAY = 24 * 60 * 60_000;
export const TIPS = "PROJ-2026-aaaaaaaaaaaaaaaa" as Id<string>;
/** Ann and bo bring documents in, and see `TIPS`; cy is a member who holds no capability to. */
export type Who = "ann" | "bo" | "cy" | "scheduler";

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

type Page = { readonly type: string; readonly body: Uint8Array };

export async function world(state: DurableObjectState, env: CasesEnv, largeArchives: LargeArchives | null = null) {
  let now = Date.UTC(2026, 11, 22, 9, 30);
  const clock = { now: () => now };
  const randomness = { fill: (bytes: Uint8Array): void => void crypto.getRandomValues(bytes) };
  const name = value(parseStoreName(`team-${state.id.toString().toLowerCase()}`));
  const store = value(openStore(state.storage, name, clock, randomness));
  const scopes = value(bindEveryScope(store, RECORD_PACKAGE));
  value(registerHoldCheck(store, async () => false));

  // ---- members and calls ----

  const active = new Set<string>(["ann", "bo", "cy"]);
  const contributes = (member: string): boolean => active.has(member) && member !== "cy";
  const ops = createOps<string, string>(clock);
  value(
    registerClassResolver(ops, async (presented): Promise<Outcome<ResolvedCaller, string>> => {
      const who = presented as Who;
      const caller = actor(who);
      if (who === "scheduler") return { ok: true, value: { caller, class: "scheduler", actsFor: null, session: null } };
      return { ok: true, value: { caller, class: "interface", actsFor: caller, session: `s-${who}` as SessionId } };
    }),
  );
  value(
    registerSightProducer(ops, (caller) => ({
      ok: true,
      value: {
        projects: caller.class === "scheduler" ? "all" : caller.caller === "cy" ? [] : [TIPS],
        skeleton: [],
        administers: false,
      },
    })),
  );
  value(registerSourceKey(ops, "a key of the tests' own, long enough"));

  // ---- the packages beneath ----

  const record = createRecord(clock, randomness);
  value(registerTeamReader(record, () => "oakland-team" as TeamSlug));
  value(
    registerProjectReader(record, ((project: Id<string>) =>
      project === TIPS ? { owners: [actor("ann")], active: [actor("ann")] } : null) as never),
  );
  value(registerEveryProjectReader(record, () => [TIPS] as never));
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
  const captured = value(openFiles(env.FILES, name, "captured"));
  const keeping = value(startCapturedFiles({ ...files, files: captured }));
  value(registerFileUse(keeping, () => ({ use: "released" })));
  const own = holds(PROVENANCE_PACKAGE);
  const provenance = value(startProvenance(own.store, own.record, own.ops, clock));
  const pages = new Map<string, Page>();
  const unreachable = async () => ({ ok: false, unanswered: "worker-unreachable" }) as never;
  const browser = new Proxy(
    {
      send: async ({ address }: { readonly address: string }) => {
        const page = pages.get(address);
        if (page === undefined) return { ok: false, code: "unreachable" };
        const headers = [{ name: "content-type", value: page.type }];
        const at = new Date(now).toISOString() as Instant;
        return { ok: true, status: 200, headers, body: new Response(page.body).body, at };
      },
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
      joined: (_ctx, project) => project === TIPS,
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
      joined: (project, member) => project === TIPS && member !== "cy",
      everyProject: () => [TIPS] as never,
    }),
  );

  // ---- the package ----

  const given = holds(GATHERING_PACKAGE);
  const gathering = value(
    startGathering({
      ...given,
      items: value(bindItemPackage(createItemCatalog(), GATHERING_PACKAGE.name, [])),
      provenance,
      fetching,
      signIns,
      looks,
      fileHold: fileHold(keeping),
      capturing,
      captureHold: captureHold(capturing),
      largeArchives,
    }),
  );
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
  const settle = async (): Promise<void> => {
    for (let i = 0; i < 100; i += 1) {
      const report = await fire(scheduler);
      assert.deepEqual(report.threw, [], "a consumer threw");
      if (alarm === null || alarm > now) return;
    }
    assert.fail("the consumers never rest");
  };
  return {
    gathering,
    capturing,
    pages,
    active,
    ask,
    done: async <A, T extends JsonValue, C extends string, N extends Nature>(who: Who, op: Op<A, T, C, N>, args: A) =>
      value(await ask(who, op, args)),
    refused: async <A, T extends JsonValue, C extends string, N extends Nature>(
      who: Who,
      op: Op<A, T, C, N>,
      args: A,
    ) => codeOf(await ask(who, op, args)),
    as: async (who: Who) => value(await admitCaller(ops, who)),
    now: () => new Date(now).toISOString() as Instant,
    settle,
    pass: async (milliseconds: number): Promise<void> => {
      now += milliseconds;
      await settle();
    },
    /** Lets time pass and fires where the alarm is due, though a consumer be cut off, which a throw stands for. */
    stoppedIn: async (milliseconds: number): Promise<void> => {
      now += milliseconds;
      for (let i = 0; i < 100 && alarm !== null && alarm <= now; i += 1) await fire(scheduler);
    },
    waiting: waitingFiles(capturing),
    naming: (bytes: Uint8Array) => namingOf(fileHold(keeping), sha256(bytes)),
    /** A transaction of a package above, by this package's own handle, which stands in for theirs. */
    inOne: <R extends Outcome<unknown, string>>(work: (tx: Transaction) => R): R => {
      const producedBy = { component: GATHERING_PACKAGE.name, version: "0.1.0" };
      return transact(given.store, { producedBy, actor: actor("ann") }, work as never) as R;
    },
  };
}
export type World = Awaited<ReturnType<typeof world>>;
export const page = (filed: { readonly outcome: string }) => (filed as Captured).page;
