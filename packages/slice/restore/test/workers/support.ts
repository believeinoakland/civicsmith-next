// Helpers shared by the cases: a copy of Civicsmith over the case's own object, with one package whose tables hold every
// kind of row an export follows, and export and restore started as the composition root would; an export taken from it
// through export's ops, kept as plain texts and bytes a case may change; and whoever gives one back.
import assert from "node:assert/strict";
import { lockFrom, partLocks } from "@civicsmith/found-part-locks";
import { copyStatement, NS_COPY } from "@civicsmith/found-signatures";
import {
  lockMyPart,
  registerLockedOwner,
  SOURCE_PARTS_ITEMS,
  SOURCE_PARTS_PACKAGE,
  SOURCE_PARTS_READINGS,
  type SourceParts,
  startSourceParts,
} from "@civicsmith/intake-source-parts";
import { CREDENTIALS_PACKAGE, type FirstEntry, keyStanding } from "@civicsmith/kernel-credentials";
import {
  canonicalJson,
  declareIdKind,
  type Id,
  type JsonValue,
  type Outcome,
  type Sha256Hex,
  sha256,
} from "@civicsmith/kernel-grammar";
import {
  bindItemPackage,
  createItemCatalog,
  type ItemCatalog,
  itemReader,
  type ReadItem,
  readItems,
} from "@civicsmith/kernel-notice";
import {
  admitCaller,
  bindOpsPackage,
  type CallContext,
  type CallerClass,
  call,
  createOps,
  type Op,
  type PackageOps,
  provideOp,
  registerClassResolver,
  registerSightProducer,
  type SessionId,
} from "@civicsmith/kernel-ops";
import {
  bindSchedulerPackage,
  createScheduler,
  fire,
  SCHEDULER_PACKAGE,
  type Scheduler,
} from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  bindPackage,
  type Clock,
  declareTable,
  type ExportClass,
  type Migration,
  nameExporter,
  nameRestorer,
  type OwnerLocked,
  type OwnerReadings,
  type OwnerRebuild,
  openFiles,
  openStore,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  putFile,
  type Row,
  type RowNames,
  read,
  readFile,
  registerHoldCheck,
  run,
  SAYS_NOTHING,
  type Scope,
  type Statement,
  type Store,
  sql,
  type TableDeclaration,
  type TableReading,
  transact,
} from "@civicsmith/kernel-store";
import {
  askForCompleteCopy,
  beginExport,
  EXPORT_ITEMS,
  EXPORT_PACKAGE,
  EXPORT_READINGS,
  type ExportCopy,
  type ExportedFiles,
  type ExportManifest,
  type ExportVerdict,
  exportFiles,
  exportProgress,
  fromBase64,
  type MarkersEntry,
  makeManifest,
  manifestPart,
  type OwnerLeavesOut,
  type PageEntry,
  registerLeftOut,
  registerOwnerReadings,
  type SourcePageEntry,
  startExport,
  takeFile,
  takeMarkers,
  takePage,
  takeSourcePage,
  toBase64,
} from "@civicsmith/slice-export";
import { type Key, newKey, sign } from "@civicsmith/world-published/publishers";
import {
  beginRestoration,
  checkPage,
  checkSourcePage,
  completeRestoration,
  filesWanted,
  giveFile,
  givePart,
  judgeCopy,
  RESTORE_ITEMS,
  RESTORE_PACKAGE,
  RESTORE_RANGE_BYTES,
  RESTORE_READINGS,
  type Restoring,
  registerOwnerRebuild,
  registerRestoredReadings,
  restorationProgress,
  startRestore,
  writePage,
  writeSourcePage,
} from "../../contract.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${JSON.stringify(outcome)}`);
  return outcome.value;
}

/** Asserts a refusal's code, and nothing else. */
export function refusedWith<T, C extends string, D extends object>(
  outcome: Outcome<T, C, D>,
  code: string,
  label?: string,
): void {
  assert.deepEqual(outcome.ok ? { ok: true } : { ok: false, code: outcome.code }, { ok: false, code }, label);
}

export type TestClock = Clock & { advance(milliseconds: number): void };

export function testClock(start = Date.UTC(2026, 11, 22, 9, 30)): TestClock {
  let now = start;
  return {
    now: () => now,
    advance(milliseconds) {
      now += milliseconds;
    },
  };
}

export const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
export const PROBE = pkg("slice-probe");
export const DOC = value(declareIdKind("DOC", "sequential", null, false));

// ---- the package whose rows travel ----

const NOTHING: RowNames = { names: [], texts: [], wholes: [], history: [], standsAt: [] };

export const table = (
  name: string,
  exportClass: ExportClass,
  key: readonly string[],
  more: { readonly bundleColumn?: string; readonly derivedFrom?: readonly string[] },
  ...steps: readonly Migration["statements"][]
): TableDeclaration =>
  value(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "clear",
      exportClass,
      bundleColumn: null,
      ...more,
      migrations: steps.map((statements, i) => ({ step: i + 1, statements })),
    }),
  );

/** Each version of an item, the files it names (as JSON: store, digest, size), and the text it names. */
export const VERSION = table("version", "exported", ["item", "n"], { bundleColumn: "item" }, (t) => [
  sql`CREATE TABLE ${t} (item TEXT, n INTEGER, base TEXT, files TEXT, body TEXT, PRIMARY KEY (item, n))`,
]);
export const BODY = table("body", "exported", ["sha256"], {}, (t) => [
  sql`CREATE TABLE ${t} (sha256 TEXT PRIMARY KEY, body TEXT)`,
]);
export const HEAD = table("head", "exported", ["item"], { bundleColumn: "item" }, (t) => [
  sql`CREATE TABLE ${t} (item TEXT PRIMARY KEY, n INTEGER)`,
]);
export const LISTING = table("listing", "exported", ["whole", "n"], {}, (t) => [
  sql`CREATE TABLE ${t} (whole TEXT, n INTEGER, parts TEXT, PRIMARY KEY (whole, n))`,
]);
export const BULK = table("bulk", "exported", ["id"], {}, (t) => [
  sql`CREATE TABLE ${t} (id INTEGER PRIMARY KEY, held)`,
]);
export const AUDIT = table("audit", "administrators_only", ["id"], {}, (t) => [
  sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, act TEXT)`,
]);
export const SECRET = table("secret", "never", ["id"], {}, (t) => [
  sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, secret TEXT)`,
]);
/** Each item's latest version, rebuilt from the versions. */
export const CACHE = table("cache", "exported", ["item"], { derivedFrom: ["version"] }, (t) => [
  sql`CREATE TABLE ${t} (item TEXT PRIMARY KEY, latest INTEGER)`,
]);
/** Who gave what, and the one member who may see it: rows that leave only locked. */
export const GIVER = table("giver", "leaves_locked", ["id"], {}, (t) => [
  sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, name TEXT, seen_by TEXT)`,
]);
export const TABLES = [BODY, LISTING, VERSION, HEAD, BULK, AUDIT, SECRET, CACHE];

const reading = (says: TableReading["says"], names: (row: Row) => Partial<RowNames> | null): TableReading => ({
  says,
  read: (row) => {
    const said = names(row);
    return said === null ? null : { ...NOTHING, ...said };
  },
});

export const PROBE_READINGS: OwnerReadings = {
  owner: PROBE,
  tables: {
    version: reading(["names", "history"], ({ item, n, base, files, body }) =>
      item === "unreadable"
        ? null
        : {
            names: [
              ...(JSON.parse(String(files ?? "[]")) as [ExportedFiles, Sha256Hex, number | null][]).map(
                ([kind, digest, size]) => ({ held: "file" as const, files: kind, sha256: digest, size }),
              ),
              ...(body === null ? [] : [{ held: "text" as const, sha256: body as Sha256Hex, size: null }]),
            ],
            history: [{ item: String(item), entry: String(n), place: Number(n), base: base as string | null }],
          },
    ),
    body: reading(["texts"], (row) => ({ texts: [{ sha256: row.sha256 as Sha256Hex, text: String(row.body) }] })),
    head: reading(["standsAt"], ({ item, n }) => ({ standsAt: [{ item: String(item), entry: String(n) }] })),
    listing: reading(["wholes"], ({ whole, n, parts }) => ({
      wholes: [{ sha256: whole as Sha256Hex, listing: Number(n), parts: JSON.parse(String(parts)) as Sha256Hex[] }],
    })),
    bulk: SAYS_NOTHING,
    audit: SAYS_NOTHING,
  },
  accounts: ({ table: name, key }) => {
    if (key.item === "a marker no owner reads") throw new Error("unread");
    return {
      items: name === "version" ? [String(key.item)] : [],
      texts: name === "body" ? [key.sha256 as Sha256Hex] : [],
    };
  },
};

// ---- a copy of Civicsmith ----

const CLASSES: Readonly<Record<string, CallerClass>> = {
  scheduler: "scheduler",
  operator: "operator",
  admin: "interface",
  member: "interface",
};
export type Who = "operator" | "admin" | "member";

export type World = {
  readonly clock: TestClock;
  readonly database: Store;
  readonly probe: PackageStore;
  readonly catalog: ItemCatalog;
  readonly restoring: Restoring;
  readonly scheduler: Scheduler;
  readonly parts: SourceParts;
  readonly files: Readonly<Record<ExportedFiles, ReturnType<typeof filesOf>>>;
  readonly caller: PackageOps;
  readonly ctx: Readonly<Record<Who, CallContext>>;
};

const filesOf = (bucket: unknown, name: string, kind: ExportedFiles) =>
  value(openFiles(bucket, value(parseStoreName(name)), kind));

export type Options = {
  readonly clock?: TestClock;
  /** The clock restore alone is given, where it is not the copy's. */
  readonly restoresBy?: Clock;
  readonly tables?: readonly TableDeclaration[];
  /** What the package of rows states of them, `null` for nothing. */
  readonly readings?: OwnerReadings | null;
  readonly rebuilds?: (probe: PackageStore) => readonly OwnerRebuild[];
  /** What the package of rows leaves out of what members wrote. */
  readonly leavesOut?: OwnerLeavesOut;
  /** The copy's name, under which its files are held apart from another's. */
  readonly name?: string;
  readonly files?: unknown;
  readonly firstEntry?: FirstEntry;
};

/** What a member who is away is looked for by. */
class Away {
  readonly member: Actor;
  constructor(member: Actor) {
    this.member = member;
  }
}

/** The one key of these cases, the administrator's. */
let KEY: Key | null = null;
const signingKey = async (): Promise<Key> => {
  KEY ??= await newKey();
  return KEY;
};
const [ADMIN, MEMBER] = [value(parseActor("admin")), value(parseActor("member"))];

/** A team none of whose administrators is told of. */
const NOBODY: FirstEntry = {
  choices: () => ({ founder: null, others: [] }),
  letIn: () => ({ ok: false, code: "administrator_absent" }),
  entered: () => null,
};

/** Rebuilds the cache from the versions, one item a call. */
export const rebuildsCache = (probe: PackageStore): OwnerRebuild => ({
  owner: PROBE,
  tables: ["cache"],
  rebuild: (after) => {
    const [row] = value(
      read(probe, sql`SELECT item, max(n) AS n FROM ${VERSION} WHERE item > ${after ?? ""} GROUP BY item LIMIT 1`),
    );
    if (row === undefined) return null;
    value(
      transact(probe, WRITER, (tx) =>
        run(tx, sql`INSERT OR REPLACE INTO ${CACHE} (item, latest) VALUES (${row.item ?? ""}, ${row.n ?? 0})`),
      ),
    );
    return String(row.item);
  },
});

/** What leaves of the giver's rows, each for the member who may see it, and comes back as it was. */
const lockedOf = (probe: PackageStore): OwnerLocked<CallContext> => ({
  owner: PROBE,
  seen: ({ caller }) =>
    value(read(probe, sql`SELECT * FROM ${GIVER} WHERE seen_by = ${caller} ORDER BY id`)).map((row) => ({
      table: GIVER.name,
      key: String(row.id),
      row,
    })),
  expungings: () => 0,
  putBack: (rows) => {
    value(
      transact(probe, WRITER, (tx) => {
        for (const { row } of rows)
          value(
            run(
              tx,
              sql`INSERT OR IGNORE INTO ${GIVER} (id, name, seen_by) VALUES (${row.id ?? null}, ${row.name ?? null}, ${row.seen_by ?? null})`,
            ),
          );
        return { ok: true as const, value: true };
      }),
    );
    return 0;
  },
});

/** The copy as its composition root starts it: again over the same object, it is the copy restarted. */
export async function world(
  state: DurableObjectState,
  env: { readonly FILES: R2Bucket },
  options: Options = {},
): Promise<World> {
  const clock = options.clock ?? testClock();
  const name = options.name ?? "harbor-team";
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const database = value(openStore(state.storage, value(parseStoreName(name)), clock, randomness));
  value(registerHoldCheck(database, async () => false));
  const tables = options.tables ?? TABLES;
  const declared = { name: PROBE, scope: "corpus" as const, tables, idKinds: [DOC], dependsOn: [] };
  const probe = value(bindPackage(database, declared));
  const ops = createOps<"credential_unknown", never>(clock);
  value(
    registerClassResolver(ops, async (presented) => {
      if (presented instanceof Away) {
        const { member } = presented;
        return {
          ok: true as const,
          value: { caller: member, class: "interface", actsFor: member, session: null, away: true },
        };
      }
      const known = CLASSES[String(presented)];
      if (known === undefined) return { ok: false as const, code: "credential_unknown" as const };
      const actor = value(parseActor(String(presented)));
      const isMember = known === "interface";
      const session = isMember ? (`s-${presented}` as SessionId) : null;
      return { ok: true as const, value: { caller: actor, class: known, actsFor: isMember ? actor : null, session } };
    }),
  );
  value(
    registerSightProducer(ops, ({ caller }) => ({
      ok: true as const,
      value: { projects: "all" as const, skeleton: [], administers: String(caller) === "admin" },
    })),
  );
  const bucket = options.files ?? env.FILES;
  const files = {
    captured: filesOf(bucket, name, "captured"),
    published: filesOf(bucket, name, "published"),
    imported: filesOf(bucket, name, "imported"),
  };
  const unread = {} as never;
  const catalog = createItemCatalog();
  // Its alarm is never kept: a case that asks for a complete copy fires it itself.
  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      "scheduler",
      clock,
      { get: async () => null, set: async () => {}, remove: async () => {} },
      value(bindPackage(database, SCHEDULER_PACKAGE)),
      10_000,
    ),
  );
  const parts = value(
    startSourceParts({
      store: value(bindPackage(database, SOURCE_PARTS_PACKAGE)),
      ops: value(bindOpsPackage(ops, SOURCE_PARTS_PACKAGE)),
      scheduler: value(bindSchedulerPackage(scheduler, SOURCE_PARTS_PACKAGE)),
      items: value(bindItemPackage(catalog, SOURCE_PARTS_PACKAGE.name, SOURCE_PARTS_ITEMS)),
      away: (member) => new Away(member) as never,
      activeMember: () => true,
      activeMembers: () => [ADMIN, MEMBER],
      locks: partLocks(randomness),
      clock,
      randomness,
    }),
  );
  if (tables.includes(GIVER)) value(registerLockedOwner(parts, lockedOf(probe)));
  value(
    provideOp(
      value(bindOpsPackage(ops, CREDENTIALS_PACKAGE)),
      keyStanding,
      async (_ctx, { member, key }) => {
        const accepted = member === ADMIN && (key as string) === (await signingKey()).key;
        return { ok: true, value: { accepted, why: accepted ? null : "key_absent" } };
      },
      null,
      null,
    ),
  );
  const exporting = value(
    startExport({
      store: value(bindPackage(database, EXPORT_PACKAGE)),
      ops: value(bindOpsPackage(ops, EXPORT_PACKAGE)),
      exporter: value(nameExporter(database, EXPORT_PACKAGE.name)),
      items: value(bindItemPackage(catalog, EXPORT_PACKAGE.name, EXPORT_ITEMS)),
      ...files,
      team: () => "harbor-team" as never,
      entities: unread,
      time: unread,
      money: unread,
      organisations: unread,
      people: unread,
      clock,
      sourceParts: parts,
      custody: () => ({ administrators: [ADMIN], founder: null }),
      keys: { revoked: () => false },
      zone: () => "UTC",
    }),
  );
  const restoring = value(
    startRestore({
      store: value(bindPackage(database, RESTORE_PACKAGE)),
      ops: value(bindOpsPackage(ops, RESTORE_PACKAGE)),
      restorer: value(nameRestorer(database, RESTORE_PACKAGE.name)),
      items: value(bindItemPackage(catalog, RESTORE_PACKAGE.name, RESTORE_ITEMS)),
      ...files,
      firstEntry: options.firstEntry ?? NOBODY,
      sourceParts: parts,
      clock: options.restoresBy ?? clock,
    }),
  );
  const own = options.readings === undefined ? PROBE_READINGS : options.readings;
  for (const readings of [SOURCE_PARTS_READINGS, EXPORT_READINGS, RESTORE_READINGS, ...(own === null ? [] : [own])]) {
    value(registerOwnerReadings(exporting, readings));
    value(registerRestoredReadings(restoring, readings));
  }
  if (options.leavesOut !== undefined) value(registerLeftOut(exporting, options.leavesOut));
  for (const rebuild of options.rebuilds?.(probe) ?? [rebuildsCache(probe)])
    value(registerOwnerRebuild(restoring, rebuild));
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-test"),
      scope: "head",
      tables: [],
      idKinds: [],
      dependsOn: [SOURCE_PARTS_PACKAGE.name, EXPORT_PACKAGE.name, RESTORE_PACKAGE.name],
    }),
  );
  const ctx = {
    operator: value(await admitCaller(ops, "operator")),
    admin: value(await admitCaller(ops, "admin")),
    member: value(await admitCaller(ops, "member")),
  };
  return { clock, database, probe, catalog, restoring, scheduler, parts, files, caller, ctx };
}

/** What the queue is given for a caller, every producer having answered to its end. */
export async function queued(w: World, who: Who): Promise<readonly ReadItem[]> {
  const { producers } = value(await readItems(itemReader(w.catalog), w.ctx[who], 200, new Promise(() => {})));
  return producers.flatMap((one) => {
    if (!one.answered) assert.fail(`${one.producer.name} failed with ${one.failure}`);
    assert.equal(one.next, null);
    return one.items;
  });
}

// ---- writing the record ----

export const WRITER = { producedBy: { component: PROBE, version: "1.0.0" }, actor: value(parseActor("ann")) };

/** Runs the statements in one transaction, as the package that owns the tables. */
export function write(w: World, ...statements: readonly Statement[]): void {
  value(
    transact(w.probe, WRITER, (tx) => {
      for (const statement of statements) value(run(tx, statement));
      return { ok: true, value: true };
    }),
  );
}

export const rowsOf = (w: World, of: TableDeclaration): readonly Row[] =>
  value(read(w.probe, sql`SELECT * FROM ${of}`));

export const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
export const digestOf = (text: string): Sha256Hex => sha256(text);

export const store = async (w: World, bytes: Uint8Array, kind: ExportedFiles = "captured"): Promise<Sha256Hex> => {
  const digest = sha256(bytes);
  value(await putFile(w.files[kind], digest, bytes));
  return digest;
};

export const fileIn = async (w: World, kind: ExportedFiles, digest: Sha256Hex): Promise<string> =>
  new TextDecoder().decode(value(await readFile(w.files[kind], digest, { offset: 0, length: 100 })).bytes);

export const version = (
  item: string,
  n: number,
  files: readonly (readonly [ExportedFiles, Sha256Hex, number | null])[] = [],
  body: string | null = null,
): Statement =>
  sql`INSERT INTO ${VERSION} (item, n, base, files, body) VALUES (${item}, ${n}, ${n === 1 ? null : String(n - 1)}, ${JSON.stringify(files)}, ${body === null ? null : digestOf(body)})`;
export const body = (text: string): Statement =>
  sql`INSERT INTO ${BODY} (sha256, body) VALUES (${digestOf(text)}, ${text})`;
export const stands = (item: string, n: number): Statement =>
  sql`INSERT OR REPLACE INTO ${HEAD} (item, n) VALUES (${item}, ${n})`;

const HALVES = ["The first half, ", "and the second."] as const;
export const WHOLE = digestOf(HALVES.join(""));
export const LETTER = "The letter, as captured.";
export const EDITION = "The signed edition.";

/** A small record holding one of everything: two items with their histories, texts and files, a whole held in parts, an
 *  administrators' row, a secret and a cache. */
export async function fill(w: World): Promise<void> {
  const letter = await store(w, bytesOf(LETTER));
  const edition = await store(w, bytesOf(EDITION), "published");
  const halves = [await store(w, bytesOf(HALVES[0])), await store(w, bytesOf(HALVES[1]))];
  write(
    w,
    body("Draft one."),
    body("Draft two."),
    version("DOC-2026-0001", 1, [["captured", letter, 24]], "Draft one."),
    version("DOC-2026-0001", 2, [], "Draft two."),
    version("DOC-2026-0002", 1, [
      ["captured", WHOLE, 31],
      ["published", edition, 19],
    ]),
    stands("DOC-2026-0001", 2),
    stands("DOC-2026-0002", 1),
    sql`INSERT INTO ${LISTING} (whole, n, parts) VALUES (${WHOLE}, 1, ${JSON.stringify(halves)})`,
    sql`INSERT INTO ${BULK} WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 1001) SELECT i, 'row ' || i FROM n`,
    sql`INSERT INTO ${AUDIT} (id, act) VALUES ('A-1', 'a sign-in')`,
    sql`INSERT INTO ${SECRET} (id, secret) VALUES ('S-1', 'the giver was Dana')`,
    sql`INSERT INTO ${CACHE} (item, latest) VALUES ('DOC-2026-0001', 2), ('DOC-2026-0002', 1)`,
  );
}

// ---- calling ----

/** Ends the stretch of storage work under way, so that what follows is another, as two requests are. The runtime resets
 *  an object whose one stretch takes 30 seconds, which hundreds of calls and tables on end can on a loaded machine. */
export const apart = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

/** Calls an op with arguments from outside, as the operator unless said otherwise. */
export const act = async <A, T extends JsonValue, C extends string, N extends "look" | "authored">(
  w: World,
  op: Op<A, T, C, N>,
  args: unknown = {},
  who: Who = "operator",
) => {
  await apart();
  return call(w.caller, w.ctx[who], op, args as A);
};

export const wrote = async <A, T extends JsonValue, C extends string>(
  w: World,
  op: Op<A, T, C, "authored">,
  args: unknown = {},
): Promise<T> => value(await act(w, op, args)).written;

export const looked = async <A, T extends JsonValue, C extends string>(
  w: World,
  op: Op<A, T, C, "look">,
  args: unknown = {},
  who: Who = "operator",
): Promise<T> => value(await act(w, op, args, who)) as T;

// ---- a copy, taken ----

const SCOPES: readonly Scope[] = ["head", "corpus", "meaning", "project", "published"];
type Entry = PageEntry | MarkersEntry;

const keyOf = (one: Entry): string =>
  one.entry === "page" ? `${one.scope} ${one.owner} ${one.table} ${one.index}` : `${one.scope} ${one.index}`;

/** An export as its holder has it: the manifest and its parts, each page listed with its body, and the files. */
export type Copy = {
  manifest: ExportManifest;
  parts: string[];
  readonly pages: { entry: Entry; body: string }[];
  /** The pages of a complete copy's parts, in base64. */
  readonly sources: { readonly entry: SourcePageEntry; body: string }[];
  readonly files: Map<string, Uint8Array>;
};
export const textOf = (copy: Copy): string => canonicalJson(copy.manifest as unknown as JsonValue);
export const fingerprintOf = (copy: Copy): Sha256Hex => sha256(textOf(copy));

/** The day by which passphrases are chosen in these cases. */
const DAY = "2026-12-25";
export const PASSPHRASES = { admin: "a passphrase of admin's", member: "a passphrase of member's" } as const;

/** Signs for a complete copy as the administrator, begins it, and has each member choose a passphrase; answers the
 *  export once its parts are made, and the pages of them. */
async function sourcesTaken(w: World): Promise<Pick<Copy, "sources"> & { readonly id: string }> {
  const reason = "The team is moving, sources and all.";
  const said = { team: "harbor-team", asking: 1, signer: ADMIN, day: DAY, reason };
  const text = copyStatement(said);
  if (!text.ok) assert.fail(text.code);
  const signature = await sign(await signingKey(), NS_COPY, bytesOf(text.text));
  value(await act(w, askForCompleteCopy, { asking: 1, day: DAY, reason, signature }, "admin"));
  const { export: id, signed } = await wrote(w, beginExport, { reason: "The team is moving.", kind: "complete" });
  assert.ok(signed !== null);
  for (const [member, passphrase] of Object.entries(PASSPHRASES)) {
    const made = await lockFrom(passphrase, id, member);
    if (!made.ok) assert.fail(made.code);
    value(await act(w, lockMyPart, { copy: id, lock: made.value }, member as Who));
  }
  w.clock.advance(Date.parse(signed.until) - w.clock.now());
  const { sources: parts } = await (async () => {
    for (;;) {
      const progress = await looked(w, exportProgress, { export: id });
      if (progress.sources?.stands === "made") return { sources: progress.sources };
      await fire(w.scheduler);
    }
  })();
  const sources: Copy["sources"] = [];
  for (let part = 0; part < parts.parts; part += 1)
    for (let page = 0; page < parts.pages; page += 1) {
      const { page: entry, body: sealed } = await wrote(w, takeSourcePage, {
        export: id,
        making: parts.making,
        part,
        page,
      });
      sources.push({ entry, body: sealed });
    }
  return { id, sources };
}

/** Takes an export whole through export's own ops. */
export async function taken(w: World, kind: "reduced" | "complete" = "reduced"): Promise<Copy> {
  const { id, sources } =
    kind === "complete"
      ? await sourcesTaken(w)
      : { id: (await wrote(w, beginExport, { reason: "The team is moving." })).export, sources: [] };
  const { tables } = await looked(w, exportProgress, { export: id });
  const pages: Copy["pages"] = [];
  for (const { scope, owner, table: name } of tables)
    for (let index = 0, last = false; !last; index += 1) {
      const page = await wrote(w, takePage, { export: id, scope, owner, table: name, index });
      pages.push({ entry: page.page, body: page.body });
      last = page.last;
    }
  for (const scope of SCOPES) {
    const page = await wrote(w, takeMarkers, { export: id, scope, index: 0 });
    pages.push({ entry: page.page, body: page.body });
  }
  const files: Copy["files"] = new Map();
  const listed: { readonly files: ExportedFiles; readonly sha256: Sha256Hex }[] = [];
  for (let after: string | null | undefined; after !== null; ) {
    const more: { readonly files: readonly (typeof listed)[number][]; readonly after: string | null } = await looked(
      w,
      exportFiles,
      {
        export: id,
        after: after ?? null,
      },
    );
    listed.push(...more.files);
    after = more.after;
  }
  for (const { files: kind, sha256: digest } of listed) {
    const chunks: Uint8Array[] = [];
    for (let offset: number | null = 0; offset !== null; ) {
      const args = { export: id, files: kind, sha256: digest, offset };
      const range: { holding: string; bytes: string; next: number | null } = await wrote(w, takeFile, args);
      if (range.holding === "whole") chunks.push(fromBase64(range.bytes) ?? new Uint8Array());
      offset = range.next;
    }
    if (chunks.length > 0) files.set(`${kind} ${digest}`, new Uint8Array(await new Blob(chunks).arrayBuffer()));
  }
  const { manifest } = await wrote(w, makeManifest, { export: id });
  const parts: string[] = [];
  for (const part of manifest.parts.keys()) parts.push((await looked(w, manifestPart, { export: id, part })).body);
  return {
    manifest: JSON.parse(canonicalJson(manifest as unknown as JsonValue)) as ExportManifest,
    parts,
    pages,
    sources,
    files,
  };
}

/** Empties the object, as a new copy's is; its files stay in their bucket, under the old copy's name. */
export const emptied = (state: DurableObjectState): Promise<void> => state.storage.deleteAll();

type Loose = { [field: string]: JsonValue };

/** A copy as it would be had its sender written it otherwise: `change` is given each page's body, the entries and the
 *  manifest as plain JSON, and every size, count and fingerprint is made again after it unless it says otherwise. */
export function rewritten(
  from: Copy,
  change: {
    /** Changes a page's rows or markers. */
    readonly page?: (items: Loose[], entry: Loose) => Loose[];
    readonly entries?: (entries: Loose[]) => Loose[];
    readonly manifest?: (manifest: Loose) => Loose;
  },
): Copy {
  const pages = from.pages.map(({ entry, body: text }) => {
    const list = entry.entry === "page" ? "rows" : "markers";
    const read = JSON.parse(text) as Loose;
    const items = change.page?.(read[list] as Loose[], entry as unknown as Loose) ?? (read[list] as Loose[]);
    const made = canonicalJson({ ...read, [list]: items });
    const listed = { ...entry, [list]: items.length, size: bytesOf(made).length, fingerprint: sha256(made) };
    return { entry: listed as Entry, body: made };
  });
  const others = from.parts
    .flatMap((part) => JSON.parse(part) as Loose[])
    .filter((one) => one.entry === "file" || one.entry === "source_page");
  const all = [...pages.map(({ entry }) => entry as unknown as Loose), ...others];
  const entries = change.entries?.(all) ?? all;
  const parts: string[] = [];
  for (let at = 0; at < entries.length; at += 1000) parts.push(canonicalJson(entries.slice(at, at + 1000)));
  const sum = (field: string) => entries.reduce((n, one) => n + (typeof one[field] === "number" ? one[field] : 0), 0);
  const ofFiles = entries.filter((one) => one.entry === "file");
  const ofParts = entries.filter((one) => one.entry === "source_page");
  const manifest: Loose = {
    ...(from.manifest as unknown as Loose),
    counts: {
      tables: from.manifest.tables.length,
      pages: entries.length - ofFiles.length - ofParts.length,
      rows: sum("rows"),
      rowsUnread: sum("unread"),
      markers: sum("markers"),
      files: ofFiles.length,
      filesAbsent: ofFiles.filter((one) => one.holding === "absent").length,
    },
    parts: parts.map((text) => ({ entries: (JSON.parse(text) as unknown[]).length, fingerprint: sha256(text) })),
  };
  const made = change.manifest?.(manifest) ?? manifest;
  return {
    manifest: made as unknown as ExportManifest,
    parts,
    pages,
    sources: [...from.sources],
    files: new Map(from.files),
  };
}

/** The copy as `verifyExport` is given one. */
export function copyOf(from: Copy): ExportCopy {
  const answer = <T>(held: T | undefined) =>
    Promise.resolve(
      held === undefined ? { ok: false as const, code: "copy_lacks" as const } : { ok: true as const, value: held },
    );
  const pages = new Map(from.pages.map(({ entry, body: text }) => [keyOf(entry), text]));
  return {
    manifest: () => answer<unknown>(from.manifest),
    part: (index) => answer(from.parts[index]),
    page: (entry) => answer(pages.get(keyOf(entry))),
    sourcePage: (_making, { part, page }) => {
      const held = from.sources.find(({ entry }) => entry.part === part && entry.page === page);
      return answer(held === undefined ? undefined : (fromBase64(held.body) ?? undefined));
    },
    file: (kind, digest, offset) => answer(from.files.get(`${kind} ${digest}`)?.subarray(offset, offset + 1_000_000)),
  };
}

// ---- a copy, given back ----

const given = ({ entry, body: text }: Copy["pages"][number]) => ({
  scope: entry.scope,
  owner: entry.entry === "page" ? entry.owner : null,
  table: entry.entry === "page" ? entry.table : null,
  index: entry.index,
  body: text,
});

/** Whoever gives a copy to a world: `next` is asked for the world before every call, so that a case may restart it. */
export class Giver {
  readonly copy: Copy;
  readonly next: () => Promise<World>;

  constructor(copy: Copy, next: World | (() => Promise<World>)) {
    this.copy = copy;
    this.next = typeof next === "function" ? next : async () => next;
  }

  async begin(fingerprint: string | null = fingerprintOf(this.copy)): Promise<void> {
    await wrote(await this.next(), beginRestoration, {
      manifest: textOf(this.copy),
      fingerprint,
      reason: "The team has moved.",
    });
  }

  async parts(): Promise<void> {
    for (const [part, text] of this.copy.parts.entries())
      await wrote(await this.next(), givePart, { part, body: text });
  }

  async pages(op: typeof checkPage | typeof writePage = checkPage): Promise<void> {
    for (const page of this.copy.pages) await wrote(await this.next(), op, given(page));
  }

  /** Gives the pages of the parts, from the one said. */
  async sources(op: typeof checkSourcePage | typeof writeSourcePage = checkSourcePage, from = 0): Promise<void> {
    for (const { entry, body: sealed } of this.copy.sources.slice(from))
      await wrote(await this.next(), op, { part: entry.part, page: entry.page, body: sealed });
  }

  async files(): Promise<void> {
    const wanted = (await looked(await this.next(), filesWanted)).files;
    for (const { files, sha256: digest, next } of wanted) {
      const bytes = this.copy.files.get(`${files} ${digest}`) ?? new Uint8Array();
      for (let offset: number | null = next; offset !== null; ) {
        const range = toBase64(bytes.subarray(offset, offset + RESTORE_RANGE_BYTES));
        const args: object = { files, sha256: digest, offset, bytes: range };
        offset = (await wrote(await this.next(), giveFile, args)).next;
      }
    }
  }

  async judge(): Promise<ExportVerdict> {
    for (;;) {
      const { verdict } = await wrote(await this.next(), judgeCopy);
      if (verdict !== null) return verdict;
    }
  }

  /** Gives everything to be checked, and answers the verdict. */
  async checked(fingerprint?: string | null): Promise<ExportVerdict> {
    await this.begin(fingerprint);
    await this.parts();
    const { step, verdict } = await looked(await this.next(), restorationProgress);
    if (step === "refused" && verdict !== null) return verdict;
    await this.pages();
    await this.sources();
    await this.files();
    return this.judge();
  }

  async complete(): Promise<string> {
    for (;;) {
      const { completed } = await wrote(await this.next(), completeRestoration);
      if (completed !== null) return completed;
    }
  }

  /** Puts the copy back whole; answers the verdict it was given. */
  async all(): Promise<ExportVerdict> {
    const verdict = await this.checked();
    assert.notEqual(verdict.verdict, "not_verified", JSON.stringify(verdict));
    await this.pages(writePage);
    await this.sources(writeSourcePage);
    await this.complete();
    return verdict;
  }
}

export const page = (copy: Copy, name: string | null, index = 0) => {
  const found = copy.pages.find(({ entry }) =>
    entry.entry === "page"
      ? entry.table === name && entry.owner === PROBE && entry.index === index
      : name === null && entry.scope === "corpus" && entry.index === index,
  );
  assert.ok(found !== undefined, `the copy has no page ${index} of ${name}`);
  return given(found);
};

export type AnyId = Id<string>;
