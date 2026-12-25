// The world of this package's tests: the package over the real store, its files in a real bucket and the real scheduler,
// with a clock that stands until it is moved.
import assert from "node:assert/strict";
import { type Id, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { bindOpsPackage, createOps, registerClassResolver, registerSightProducer } from "@civicsmith/kernel-ops";
import {
  bindSchedulerPackage,
  createScheduler,
  fire,
  SCHEDULER_PACKAGE,
  start as startScheduler,
} from "@civicsmith/kernel-scheduler";
import * as storeContract from "@civicsmith/kernel-store";
import {
  bindPackage,
  type FileKind,
  fileKey,
  openFiles,
  openStore,
  parseActor,
  parseStoreName,
  purge,
  registerHoldCheck,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { type Taken, takeCopy } from "@civicsmith/workers-test/copies";
import {
  CAPTURED_FILES_PACKAGE,
  type CaptureFeedPosition,
  type FileNaming,
  fileHold,
  filesTaken,
  keptFiles,
  letFilesGo,
  nameFile,
  startCapturedFiles,
} from "../../contract.ts";

export const DAY = 24 * 60 * 60_000;
export const MiB = 1024 * 1024;

export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused: ${JSON.stringify(outcome)}`);
  return outcome.value;
}
export const codeOf = (outcome: { readonly ok: boolean; readonly code?: string }): string | undefined => outcome.code;

/** Bytes of a size that no two seeds share, and that no format claims. */
export function bytesOf(size: number, seed: number): Uint8Array {
  const words = new Uint32Array(Math.ceil(size / 4));
  let x = seed * 2_654_435_761 + 1;
  for (let i = 0; i < words.length; i += 1) {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    words[i] = x;
  }
  const bytes = new Uint8Array(words.buffer, 0, size);
  if (size > 0) bytes[0] = 0;
  return bytes;
}
export function joined(...parts: readonly Uint8Array[]): Uint8Array {
  const all = new Uint8Array(parts.reduce((sum, { length }) => sum + length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
}
/** A document's id, as a stand-in for capture's. */
export const doc = (n: number): Id<string> => `INFO-2026-${String(n).padStart(4, "0")}-x` as Id<string>;
export const asDocument = (document: Id<string>, name: string | null = null): FileNaming => ({
  as: "document",
  document,
  name,
  mediaType: null,
  fetched: false,
});

export async function world(state: DurableObjectState, env: CasesEnv, team = state.id.toString()) {
  let now = Date.UTC(2026, 11, 22, 9, 30);
  const clock = { now: () => now };
  const name = value(parseStoreName(`team-${team.toLowerCase()}`));
  const store = value(openStore(state.storage, name, clock, { fill: (bytes) => void crypto.getRandomValues(bytes) }));
  value(registerHoldCheck(store, async () => false));
  const ops = createOps<string, string>(clock);
  const actor = value(parseActor("scheduler"));
  value(
    registerClassResolver(ops, async (): Promise<Outcome<never, string>> => {
      const caller = { caller: actor, class: "scheduler", actsFor: null, session: null };
      return { ok: true, value: caller as never };
    }),
  );
  value(registerSightProducer(ops, () => ({ ok: true, value: { projects: "all", skeleton: [], administers: false } })));
  let alarm: number | null = null;
  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      "the scheduler",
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
  /** What stands between the package and the bucket: a bucket that is down, and what else happens as it is asked. */
  const bucket = {
    isDown: false,
    before: async (_method: string, _key: string): Promise<void> => {},
    after: async (_method: string, _key: string): Promise<void> => {},
  };
  const asked = new Proxy(env.FILES, {
    get(target, method) {
      const held = Reflect.get(target, method) as unknown;
      if (typeof held !== "function") return held;
      // The one method that answers at once: it asks the bucket nothing.
      if (method === "resumeMultipartUpload") return held.bind(target);
      return async (key: string, ...given: readonly unknown[]) => {
        await bucket.before(String(method), key);
        if (bucket.isDown) throw new Error("the bucket is down");
        const answer = (await Reflect.apply(held, target, [key, ...given])) as unknown;
        await bucket.after(String(method), key);
        return answer;
      };
    },
  });
  const files = (kind: Exclude<FileKind, "derived">) => value(openFiles(asked, name, kind));
  const own = value(bindPackage(store, CAPTURED_FILES_PACKAGE));
  const start = {
    store: own,
    files: files("captured"),
    scheduler: value(bindSchedulerPackage(scheduler, CAPTURED_FILES_PACKAGE)),
    clock,
  };
  const started = startCapturedFiles(start);
  const keeping = value(started);
  const hold = fileHold(keeping);
  const kept = keptFiles(hold);
  await startScheduler(scheduler);

  /** A transaction of one of the packages above, by this package's own handle, which stands in for theirs. */
  const inOne = <T>(work: (tx: Transaction) => T): T =>
    value(
      transact(own, { producedBy: { component: CAPTURED_FILES_PACKAGE.name, version: "0.1.0" }, actor }, (tx) => ({
        ok: true,
        value: work(tx),
      })),
    );
  /** Runs firing after firing until none is due before the clock would have to move. */
  const settle = async (): Promise<void> => {
    for (let i = 0; i < 100; i += 1) {
      const report = await fire(scheduler);
      assert.deepEqual(report.threw, [], "a consumer threw");
      if (alarm === null || alarm > now) return;
    }
    assert.fail("the consumers never rest");
  };
  return {
    start,
    files,
    keeping,
    hold,
    kept,
    bucket,
    store,
    settle,
    inOne,
    alarm: () => alarm,
    now: () => now,
    name: (capture: Sha256Hex, named: FileNaming): void => inOne((tx) => nameFile(hold, tx, capture, named)),
    letGo: (named: Parameters<typeof letFilesGo>[2], captures: readonly Sha256Hex[] | null = null): void =>
      inOne((tx) => letFilesGo(hold, tx, named, captures)),
    given: (after: CaptureFeedPosition | null = null) => filesTaken(hold, after, 100).files,
    /** Lets time pass, and runs what is due then. */
    pass: async (milliseconds: number): Promise<void> => {
      now += milliseconds;
      await settle();
    },
    /** Everything the bucket holds of this team, by its digests, whatever the package says it holds. */
    stored: async (): Promise<readonly string[]> => {
      const prefix = fileKey(name, "captured", sha256("")).slice(0, -64);
      const { objects } = await env.FILES.list({ prefix });
      return objects.map(({ key }) => key.slice(-64)).sort();
    },
    /** Puts other bytes under a digest, as no act of the program can. */
    spoil: async (capture: Sha256Hex, bytes: Uint8Array): Promise<void> =>
      void (await env.FILES.put(fileKey(name, "captured", capture), bytes)),
    /** Purges one document, or with `null` the whole store. */
    purge: async (document: Id<string> | null): Promise<void> =>
      void value(
        await purge(store, name, document === null ? { form: "whole" } : { form: "bundle", bundle: document }),
      ),
    copy: (): Taken => takeCopy(storeContract, state, store, "@civicsmith/slice-export"),
  };
}
export type World = Awaited<ReturnType<typeof world>>;

/** Keeps a file in the parts given, to its end. */
export async function inParts(w: World, parts: readonly Uint8Array[], is: Sha256Hex | null = null) {
  const begun = await w.kept.begin(is, null);
  for (const [index, bytes] of parts.entries()) value(await w.kept.part(begun, index, bytes));
  let whole = value(await w.kept.finish(begun));
  let calls = 1;
  for (; whole === null; calls += 1) whole = value(await w.kept.finish(begun));
  return { begun, whole, calls };
}
export async function* stream(...chunks: readonly Uint8Array[]): AsyncIterable<Uint8Array> {
  yield* chunks;
}
