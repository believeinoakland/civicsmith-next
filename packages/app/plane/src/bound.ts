// What every package is bound to: the store, the record, ops, the scheduler, the registry of dimensions, the catalog of
// items and the kinds of work, over one storage object. A package asks for the holds its start takes, by its own
// declaration.
import { bindDimensionPackage, createDimensions } from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { bindItemPackage, createItemCatalog, type ItemKind } from "@civicsmith/kernel-notice";
import { bindOpsPackage, createOps, registerWriteCount } from "@civicsmith/kernel-ops";
import { type BundleType, bindRecordPackage, createRecord, RECORD_PACKAGE } from "@civicsmith/kernel-record";
import { bindSchedulerPackage, createScheduler, SCHEDULER_PACKAGE } from "@civicsmith/kernel-scheduler";
import {
  type BoundStore,
  bindEveryScope,
  bindPackage,
  type Clock,
  type FileKind,
  type FileStore,
  openFiles,
  openStore,
  type PackageDeclaration,
  parseStoreName,
  type Randomness,
  type Scope,
  type Store,
  writesSoFar,
} from "@civicsmith/kernel-store";
import { bindWorkPackage, createWork, type WorkKind } from "@civicsmith/kernel-work";
import type { Installed } from "../contract.ts";

/** The object's storage, as the platform gives it: what the store opens, and its one alarm. */
export type AlarmStorage = {
  getAlarm(): Promise<number | null>;
  setAlarm(at: number): Promise<void>;
  deleteAlarm(): Promise<void>;
  /** Settles once everything written is kept. */
  sync(): Promise<void>;
};

/** Takes what a start, a binding or a registration answered, and returns its value. A refusal here is a defect of how
 *  the packages are put together, and stops the program from starting: it names the package that refused, never a value.
 *  Two packages name their refusal's own detail differently. */
// canon:p762cz — Logs carry codes, keys, ids and measured numbers only
export function kept<T>(outcome: Outcome<T, string, object>): T {
  if (outcome.ok) return outcome.value;
  const said = outcome as { readonly [detail: string]: unknown };
  const more = ["package", "packageCode", "kernel", "kernelCode", "heldBy", "name", "dimensionCode", "schedulerCode"]
    .flatMap((key) => (typeof said[key] === "string" ? [`${key}=${said[key]}`] : []))
    .join(" ");
  throw new Error(`app/plane: refused at start: ${outcome.code} ${more}`.trimEnd());
}

/** How long the consumers of one firing share, in milliseconds. The platform ends an alarm's run after 15 minutes, and a
 *  capture's one call may take ten. */
const FIRING_BUDGET = 10 * 60_000;

/** Kinds of item or of work, each typed by its own codes and proposals, which no list of several can keep. */
type Kinds = readonly unknown[];

/** Takes the object's storage, what the installation bound, the clock, the randomness and every package that keeps
 *  tables, binds each to the store, and returns the kernel's parts with what gives a package its holds.
 *
 *  A new copy, or a new release, runs migrations for seconds, and the platform starts an object over that takes too long:
 *  so what each package's made is kept before the next one's begin, and an object started over goes on from there. */
export async function bindKernel(
  storage: AlarmStorage,
  env: Installed,
  clock: Clock,
  randomness: Randomness,
  packages: readonly PackageDeclaration[],
) {
  const name = kept(parseStoreName(env.STORE_NAME));
  const store: Store = kept(openStore(storage, name, clock, randomness));
  const scopes = kept(bindEveryScope(store, RECORD_PACKAGE));
  const record = createRecord(clock, randomness);
  const ops = createOps<string, string>(clock);
  // canon:jc5qp7 — What a call has worked out is kept for that call, and worked out anew only after a write
  kept(registerWriteCount(ops, () => writesSoFar(store)));
  const dimensions = createDimensions();
  const catalog = createItemCatalog();
  const work = createWork(randomness);
  const asked: string[] = [];

  const opsOf = (declaration: PackageDeclaration) => kept(bindOpsPackage(ops, declaration));
  const stores = new Map<string, unknown>();
  for (const declaration of [SCHEDULER_PACKAGE, ...packages]) {
    stores.set(declaration.name, kept(bindPackage(store, declaration)));
    await storage.sync();
  }
  const storeOf = <S extends Scope>({ name: owner }: PackageDeclaration<S>): BoundStore<S> => {
    if (!stores.has(owner)) throw new Error(`app/plane: ${owner} is not among the packages bound`);
    // biome-ignore lint/plugin: a map of every package's store can't keep the scope each was declared with
    return stores.get(owner) as BoundStore<S>;
  };

  let scheduler: ReturnType<typeof started> | null = null;
  // The one alarm is the object's own.
  // canon:g6ht20 — Alarm
  const started = (credential: unknown, works: () => boolean) =>
    kept(
      createScheduler(
        opsOf(SCHEDULER_PACKAGE),
        credential,
        clock,
        {
          get: () => storage.getAlarm(),
          // canon:18xbfb — An idle instance holds no alarm and spends nothing
          set: async (at) => {
            if (works()) await storage.setAlarm(at);
          },
          remove: () => storage.deleteAlarm(),
        },
        storeOf(SCHEDULER_PACKAGE),
        FIRING_BUDGET,
      ),
    );
  const schedulerNow = () => {
    if (scheduler === null) throw new Error("app/plane: the scheduler is made before any package joins it");
    return scheduler;
  };

  return {
    name,
    store,
    scopes,
    record,
    ops,
    dimensions,
    catalog,
    work,
    opsOf,
    storeOf,
    schedulerNow,
    /** Makes the scheduler, once the credential it presents is there. `works` says whether the copy's clock may run:
     *  packages arm the alarm by their own holds, and while it may not none is set. */
    schedule: (credential: unknown, works: () => boolean) => {
      scheduler = started(credential, works);
    },
    /** What every start takes. */
    holds: <S extends Scope>(declaration: PackageDeclaration<S>) => ({
      store: storeOf(declaration),
      ops: opsOf(declaration),
      scheduler: kept(bindSchedulerPackage(schedulerNow(), declaration)),
      clock,
      randomness,
    }),
    recordOf: <S extends Scope>(declaration: PackageDeclaration<S>, types: readonly BundleType[] = []) =>
      // biome-ignore lint/plugin: a scope found by its name loses the type that the declaration gives it
      kept(bindRecordPackage(record, scopes[declaration.scope] as BoundStore<S>, declaration, types)),
    dimensionOf: (declaration: PackageDeclaration) => kept(bindDimensionPackage(dimensions, declaration)),
    itemsOf: (declaration: PackageDeclaration, kinds: Kinds) =>
      // biome-ignore lint/plugin: a list of several kinds of item can't keep the codes each was declared with
      kept(bindItemPackage(catalog, declaration.name, kinds as readonly ItemKind<string>[])),
    workOf: (declaration: PackageDeclaration, kinds: Kinds) => {
      // biome-ignore lint/plugin: of a list of several kinds of work, each typed by its own, the name alone is read
      asked.push(...(kinds as readonly WorkKind<never, never>[]).map(({ name: kind }) => kind));
      // biome-ignore lint/plugin: a list of several kinds of work can't keep the types each was declared with
      return kept(bindWorkPackage(work, declaration.name, kinds as readonly WorkKind<never, never>[] as never));
    },
    /** The name of every kind of work bound so far. */
    asked: (): readonly string[] => asked,
    /** A file store of the team's: what was published in a bucket of its own, all else in the other. */
    // canon:ddhejm — Three storage roles: the record, blobs and bulk
    filesOf: (kind: Exclude<FileKind, "derived">): FileStore =>
      kept(openFiles(kind === "published" ? env.PUBLISHED : env.CAPTURES, name, kind)),
    derivedOf: ({ name: keeper }: PackageDeclaration): FileStore =>
      kept(openFiles(env.CAPTURES, name, "derived", keeper)),
  };
}
