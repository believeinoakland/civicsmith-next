// Helpers shared by the cases run in workerd: a store over the case's own object with one package whose tables hold
// every kind of row an export follows; export started over it as the composition root would; the callers it tells apart;
// and a holder who takes an export through its ops alone, keeping a copy that can be checked.
import assert from "node:assert/strict";
import { partLocks } from "@civicsmith/found-part-locks";
import type { SshPublicKey } from "@civicsmith/found-signatures";
import {
  registerLockedOwner,
  SOURCE_PARTS_ITEMS,
  SOURCE_PARTS_PACKAGE,
  SOURCE_PARTS_READINGS,
  type SourceParts,
  startSourceParts,
} from "@civicsmith/intake-source-parts";
import { keyStanding } from "@civicsmith/kernel-credentials";
import { canonicalJson, type JsonValue, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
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
  start as startScheduler,
} from "@civicsmith/kernel-scheduler";
import {
  askHold,
  bindPackage,
  type Clock,
  declareTable,
  type ExportClass,
  expunge,
  nameExporter,
  type OwnerLocked,
  type OwnerReadings,
  openFiles,
  openStore,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  putFile,
  type Randomness,
  type Row,
  type RowNames,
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
  beginExport,
  EXPORT_ITEMS,
  EXPORT_PACKAGE,
  EXPORT_READINGS,
  type ExportCopy,
  type ExportedFiles,
  type Exporting,
  type ExportStart,
  exportFiles,
  exportProgress,
  type FileHolding,
  type MarkersEntry,
  makeManifest,
  manifestPart,
  type OwnerLeavesOut,
  type PageEntry,
  readSourcePage,
  registerLeftOut,
  registerOwnerReadings,
  startExport,
  type TableStated,
  type TeamCopyKind,
  takeFile,
  takeMarkers,
  takePage,
  takeSourcePage,
} from "../../contract.ts";

export function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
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
export const DAY = 24 * 60 * 60 * 1000;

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

// ---- the package whose rows are exported ----

const NOTHING: RowNames = { names: [], texts: [], wholes: [], history: [], standsAt: [] };

export const table = (
  name: string,
  exportClass: ExportClass,
  key: readonly string[],
  columns: string,
  more: { readonly bundleColumn?: string; readonly derivedFrom?: readonly string[] } = {},
): TableDeclaration =>
  value(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "clear",
      exportClass,
      bundleColumn: more.bundleColumn ?? null,
      derivedFrom: more.derivedFrom ?? [],
      migrations: [{ step: 1, statements: (t) => [columnsOf(t, columns)] }],
    }),
  );

type Migrating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
// A statement's text is a template's, so the columns are given as one.
const columnsOf = (t: Migrating, columns: string): Statement => {
  const pieces = ["CREATE TABLE ", ` (${columns})`];
  return sql(Object.assign([...pieces], { raw: pieces }) as unknown as TemplateStringsArray, t);
};

/** Each version of an item, the files it names (as JSON: store, digest, size), and the text it names. */
export const VERSION = table(
  "version",
  "exported",
  ["item", "n"],
  "item TEXT, n INTEGER, base TEXT, files TEXT, body TEXT, PRIMARY KEY (item, n)",
  { bundleColumn: "item" },
);
export const BODY = table("body", "exported", ["sha256"], "sha256 TEXT PRIMARY KEY, body TEXT");
export const HEAD = table("head", "exported", ["item"], "item TEXT PRIMARY KEY, n INTEGER", { bundleColumn: "item" });
export const LISTING = table(
  "listing",
  "exported",
  ["whole", "n"],
  "whole TEXT, n INTEGER, parts TEXT, PRIMARY KEY (whole, n)",
);
export const BULK = table("bulk", "exported", ["id"], "id INTEGER PRIMARY KEY, held");
export const AUDIT = table("audit", "administrators_only", ["id"], "id TEXT PRIMARY KEY, act TEXT");
export const SECRET = table("secret", "never", ["id"], "id TEXT PRIMARY KEY, secret TEXT, item TEXT", {
  bundleColumn: "item",
});
export const CACHE = table("cache", "exported", ["item"], "item TEXT PRIMARY KEY, latest INTEGER", {
  derivedFrom: ["version"],
});
export const TABLES = [BODY, LISTING, VERSION, HEAD, BULK, AUDIT, SECRET, CACHE];

const reading = (says: TableReading["says"], read: (row: Row) => Partial<RowNames> | null): TableReading => ({
  says,
  read: (row) => {
    const said = read(row);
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
  accounts: ({ table: name, key }) => ({
    items: name === "version" ? [String(key.item)] : [],
    texts: name === "body" ? [key.sha256 as Sha256Hex] : [],
  }),
};

// ---- the world ----

const CLASSES: Readonly<Record<string, CallerClass>> = {
  operator: "operator",
  admin: "interface",
  member: "interface",
  scheduler: "scheduler",
};
export type Who = "operator" | "admin" | "member" | "scheduler";

export type World = {
  readonly clock: TestClock;
  readonly database: Store;
  readonly probe: PackageStore;
  readonly catalog: ItemCatalog;
  readonly exporting: Exporting;
  readonly start: ExportStart;
  readonly caller: PackageOps;
  readonly ctx: Readonly<Record<Who, CallContext>>;
  readonly custody: Custodians;
  /** Runs what is due until nothing is, as the parts of a complete copy whose passphrases have been chosen. */
  readonly settle: () => Promise<void>;
};

/** Who administers, and the administrator's keys as `kernel/credentials` would answer for them. */
export type Custodians = {
  readonly administrators: Set<string>;
  readonly approved: Set<string>;
  readonly revoked: Set<string>;
};

export type Options = {
  readonly clock?: TestClock;
  readonly tables?: readonly TableDeclaration[];
  readonly readings?: readonly OwnerReadings[];
  readonly leavesOut?: readonly OwnerLeavesOut[];
  /** The team's name, under which its files are held apart from another case's. */
  readonly name?: string;
  readonly files?: unknown;
  /** The owners whose tables leave locked. Where any are given, none among them, `intake/source-parts` is there, and a
   *  complete copy can be asked for. */
  readonly locked?: readonly OwnerLocked<CallContext>[];
  /** The team's short name as it is recorded, `null` before it is. */
  readonly team?: string | null;
};

type Beneath = {
  readonly database: Store;
  readonly ops: Parameters<typeof bindOpsPackage>[0];
  readonly catalog: ItemCatalog;
  readonly clock: Clock;
  readonly randomness: Randomness;
};
/** The real `intake/source-parts`, and what runs the work it has once its alarm has come. */
function partsOf({ database, ops, catalog, clock, randomness }: Beneath): {
  readonly parts: SourceParts;
  readonly settle: () => Promise<void>;
} {
  let alarm: number | null = null;
  const scheduler = value(
    createScheduler(
      value(bindOpsPackage(ops, SCHEDULER_PACKAGE)),
      "scheduler",
      clock,
      {
        get: async () => alarm,
        set: async (at) => {
          alarm = at;
        },
        remove: async () => {
          alarm = null;
        },
      },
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
      away: ((member: string) => ({ away: member })) as never,
      activeMember: () => true,
      activeMembers: () => ["admin", "member"].map((name) => value(parseActor(name))),
      locks: partLocks(randomness),
      clock,
      randomness,
    }),
  );
  return { parts, settle: () => runDue(scheduler, clock, () => alarm) };
}

async function runDue(scheduler: Scheduler, clock: Clock, alarm: () => number | null): Promise<void> {
  await startScheduler(scheduler);
  for (let at = alarm(); at !== null && at <= clock.now(); at = alarm()) {
    const { threw, held } = await fire(scheduler);
    assert.deepEqual([threw, held], [[], []], "a consumer threw, or was held");
  }
}

/** Every package's database handle, ops and callers, with export started and its readings registered. */
export async function world(
  state: DurableObjectState,
  env: { readonly FILES: R2Bucket },
  options: Options = {},
): Promise<World> {
  const clock = options.clock ?? testClock();
  const name = value(parseStoreName(options.name ?? "harbor-team"));
  const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
  const database = value(openStore(state.storage, name, clock, randomness));
  value(registerHoldCheck(database, async () => false));
  const declared = {
    name: PROBE,
    scope: "corpus" as const,
    tables: options.tables ?? TABLES,
    idKinds: [],
    dependsOn: [],
  };
  const probe = value(bindPackage(database, declared));
  const ops = createOps<"credential_unknown", never>(clock);
  value(
    registerClassResolver(ops, async (presented) => {
      const away = (presented as { readonly away?: unknown } | null)?.away;
      if (typeof away === "string") {
        const member = value(parseActor(away));
        return {
          ok: true as const,
          value: { caller: member, class: "interface" as const, actsFor: member, session: null, away: true as const },
        };
      }
      const known = CLASSES[String(presented)];
      if (known === undefined) return { ok: false as const, code: "credential_unknown" as const };
      const actor = value(parseActor(String(presented)));
      const session = known === "interface" ? (`s-${presented}` as SessionId) : null;
      return {
        ok: true as const,
        value: { caller: actor, class: known, actsFor: known === "interface" ? actor : null, session },
      };
    }),
  );
  value(
    registerSightProducer(ops, ({ caller }) => ({
      ok: true as const,
      value: { projects: "all" as const, skeleton: [], administers: String(caller) === "admin" },
    })),
  );
  const bucket = options.files ?? env.FILES;
  const catalog = createItemCatalog();
  const unread = {} as never;
  const custody: Custodians = { administrators: new Set(["admin"]), approved: new Set(), revoked: new Set() };
  value(
    provideOp(
      value(
        bindOpsPackage(ops, { name: pkg("kernel-credentials"), scope: "head", tables: [], idKinds: [], dependsOn: [] }),
      ),
      keyStanding,
      async (_ctx, { member, key }) => {
        const accepted = String(member) === "admin" && custody.approved.has(key) && !custody.revoked.has(key);
        return { ok: true, value: { accepted, why: accepted ? null : "key_absent" } };
      },
      null,
      null,
    ),
  );
  const { parts: sourceParts, settle } =
    options.locked === undefined
      ? { parts: unread, settle: async () => {} }
      : partsOf({ database, ops, catalog, clock, randomness });
  for (const owner of options.locked ?? []) value(registerLockedOwner(sourceParts, owner));
  const start: ExportStart = {
    store: value(bindPackage(database, EXPORT_PACKAGE)),
    ops: value(bindOpsPackage(ops, EXPORT_PACKAGE)),
    exporter: value(nameExporter(database, EXPORT_PACKAGE.name)),
    items: value(bindItemPackage(catalog, EXPORT_PACKAGE.name, EXPORT_ITEMS)),
    captured: value(openFiles(bucket, name, "captured")),
    published: value(openFiles(bucket, name, "published")),
    imported: value(openFiles(bucket, name, "imported")),
    team: () => (options.team === undefined ? "harbor-team" : options.team) as never,
    entities: unread,
    time: unread,
    money: unread,
    organisations: unread,
    people: unread,
    clock,
    sourceParts,
    custody: () => ({
      administrators: [...custody.administrators].map((name) => value(parseActor(name))),
      founder: null,
    }),
    keys: { revoked: (key: SshPublicKey) => (custody.approved.has(key) ? custody.revoked.has(key) : null) },
    zone: () => "America/Los_Angeles",
  };
  const exporting = value(startExport(start));
  const beneath = options.locked === undefined ? [] : [SOURCE_PARTS_READINGS];
  for (const readings of [...beneath, ...(options.readings ?? [EXPORT_READINGS, PROBE_READINGS])])
    value(registerOwnerReadings(exporting, readings));
  for (const leavesOut of options.leavesOut ?? []) value(registerLeftOut(exporting, leavesOut));
  const caller = value(
    bindOpsPackage(ops, {
      name: pkg("slice-test"),
      scope: "head",
      tables: [],
      idKinds: [],
      dependsOn: [EXPORT_PACKAGE.name, SOURCE_PARTS_PACKAGE.name],
    }),
  );
  const ctx = {
    operator: value(await admitCaller(ops, "operator")),
    admin: value(await admitCaller(ops, "admin")),
    member: value(await admitCaller(ops, "member")),
    scheduler: value(await admitCaller(ops, "scheduler")),
  };
  return { clock, database, probe, catalog, exporting, start, caller, ctx, custody, settle };
}

// ---- writing the record ----

const WRITER = { producedBy: { component: PROBE, version: "1.0.0" }, actor: value(parseActor("ann")) };

/** Runs the statements in one transaction, as the package that owns the tables. */
export function write(w: World, ...statements: readonly Statement[]): void {
  value(
    transact(w.probe, WRITER, (tx) => {
      for (const statement of statements) value(run(tx, statement));
      return { ok: true, value: true };
    }),
  );
}

/** Expunges rows of a table by their keys, in one act. */
export async function remove(w: World, of: TableDeclaration, ...keys: readonly Row[]): Promise<void> {
  await askHold(w.probe, { form: "whole" }, (hold) =>
    value(
      transact(w.probe, WRITER, (tx) => {
        for (const key of keys)
          value(expunge(tx, of, key, { ground: "unlawful_to_hold" }, value(parseActor("ann")), hold));
        return { ok: true, value: true };
      }),
    ),
  );
}

/** A position of a list as an op would write it, holding what no answer gave: what binds it to its list is no secret. */
export const forged = (list: readonly string[], after: string): string =>
  `${sha256(canonicalJson([...list, after])).slice(0, 16)}.${after}`;

export const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
export const digestOf = (text: string): Sha256Hex => sha256(text);

/** Writes a version of an item, naming files by their store, digest and size, and a text. */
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
export const bulk = (id: number, held: string): Statement =>
  sql`INSERT INTO ${BULK} (id, held) VALUES (${id}, ${held})`;

export const store = async (w: World, bytes: Uint8Array, kind: ExportedFiles = "captured"): Promise<Sha256Hex> => {
  const digest = sha256(bytes);
  value(await putFile(w.start[kind], digest, bytes));
  return digest;
};

// ---- calling ----

/** Calls an op with arguments from outside, as the operator unless said otherwise. */
export const act = <A, T extends JsonValue, C extends string, N extends "look" | "authored">(
  w: World,
  op: Op<A, T, C, N>,
  args: unknown,
  who: Who = "operator",
) => call(w.caller, w.ctx[who], op, args as A);

export const wrote = async <A, T extends JsonValue, C extends string>(
  w: World,
  op: Op<A, T, C, "authored">,
  args: unknown,
): Promise<T> => value(await act(w, op, args)).written;

export const looked = async <A, T extends JsonValue, C extends string>(
  w: World,
  op: Op<A, T, C, "look">,
  args: unknown,
  who: Who = "operator",
): Promise<T> => value(await act(w, op, args, who)) as T;

/** What the queue is given for a caller, every producer having answered to its end. */
export async function queued(w: World, who: Who): Promise<readonly ReadItem[]> {
  const { producers } = value(await readItems(itemReader(w.catalog), w.ctx[who], 200, new Promise(() => {})));
  return producers.flatMap((one) => {
    if (!one.answered) assert.fail(`${one.producer.name} failed with ${one.failure}`);
    assert.equal(one.next, null);
    return one.items;
  });
}

// ---- the holder ----

const SCOPES: readonly Scope[] = ["head", "corpus", "meaning", "project", "published"];
const keyOf = (entry: PageEntry | MarkersEntry): string =>
  entry.entry === "page"
    ? `${entry.scope} ${entry.owner} ${entry.table} ${entry.index}`
    : `${entry.scope} markers ${entry.index}`;

function fromBase64(text: string): Uint8Array {
  return Uint8Array.from(atob(text), (char) => char.charCodeAt(0));
}

/** One export being taken, and the copy it makes: every page's body, every file's bytes, and the manifest. */
export class Holder {
  readonly w: World;
  readonly export: string;
  readonly tables: readonly TableStated[];
  readonly pages = new Map<string, string>();
  readonly files = new Map<string, Uint8Array>();
  readonly holdings = new Map<string, FileHolding>();
  readonly parts: string[] = [];
  /** The pages of a complete copy's parts, sealed, of the making they were taken of. */
  readonly sources = new Map<string, Uint8Array>();
  making: number | null = null;
  manifest: unknown = null;

  constructor(w: World, id: string, tables: readonly TableStated[]) {
    this.w = w;
    this.export = id;
    this.tables = tables;
  }

  static async begin(
    w: World,
    reason = "The team is moving its copy.",
    kind: TeamCopyKind = "reduced",
  ): Promise<Holder> {
    const begun = await wrote(w, beginExport, { reason, kind });
    return new Holder(w, begun.export, begun.tables);
  }

  /** Takes one page of a table and keeps it. */
  async page(of: TableDeclaration | TableStated, index: number) {
    const stated = "scope" in of ? of : { scope: "corpus", owner: PROBE, table: of.name };
    const { scope, owner, table: name } = stated;
    const taken = await wrote(this.w, takePage, { export: this.export, scope, owner, table: name, index });
    this.pages.set(keyOf(taken.page), taken.body);
    return taken;
  }

  /** Takes a table whole, from its first page to its last. */
  async table(of: TableDeclaration | TableStated): Promise<number> {
    for (let index = 0; ; index += 1) if ((await this.page(of, index)).last) return index + 1;
  }

  async markers(scope: Scope, from = 0): Promise<void> {
    for (let index = from; ; index += 1) {
      const taken = await wrote(this.w, takeMarkers, { export: this.export, scope, index });
      this.pages.set(keyOf(taken.page), taken.body);
      if (taken.last) return;
    }
  }

  /** Every file listed, page by page. */
  async listed() {
    const all: { files: ExportedFiles; sha256: Sha256Hex; next: number | null; removed: boolean }[] = [];
    let after: string | null = null;
    do {
      const page: { readonly files: readonly (typeof all)[number][]; readonly after: string | null } = await looked(
        this.w,
        exportFiles,
        { export: this.export, after },
      );
      all.push(...page.files);
      after = page.after;
    } while (after !== null);
    return all;
  }

  /** Takes every file listed as not taken to its end, and destroys those told as removed. */
  async everyFile(): Promise<void> {
    for (const { files, sha256: digest, next, removed } of await this.listed()) {
      const key = `${files} ${digest}`;
      if (removed) this.files.delete(key);
      const chunks: Uint8Array[] = [];
      for (let offset = next; offset !== null && !removed; ) {
        const args = { export: this.export, files, sha256: digest, offset };
        const range: { holding: FileHolding; bytes: string; next: number | null } = await wrote(this.w, takeFile, args);
        chunks.push(fromBase64(range.bytes));
        this.holdings.set(key, range.holding);
        offset = range.next;
      }
      if (chunks.length > 0 && this.holdings.get(key) === "whole")
        this.files.set(key, new Uint8Array(await new Blob(chunks).arrayBuffer()));
    }
  }

  /** Takes everything there is, in the order advised. */
  async everything(): Promise<this> {
    for (const one of this.tables) if (one.carried === "rows") await this.table(one);
    for (const scope of SCOPES) await this.markers(scope);
    await this.everyFile();
    return this;
  }

  /** Takes every page of the parts that stand, having destroyed what it has of any other making. */
  async everySourcePage(): Promise<void> {
    const { sources } = await looked(this.w, exportProgress, { export: this.export });
    if (sources?.stands !== "made") assert.fail(`the parts are ${sources?.stands}`);
    const { making, parts, pages } = sources;
    if (making !== this.making) this.sources.clear();
    this.making = making;
    for (let part = 0; part < parts; part++)
      for (let page = 0; page < pages; page++) {
        const taken = await wrote(this.w, takeSourcePage, { export: this.export, making, part, page });
        this.sources.set(`${part} ${page}`, value(readSourcePage(taken.page, taken.body)));
      }
  }

  /** Has the manifest made and keeps it, with its parts; answers its fingerprint. */
  async make(): Promise<Sha256Hex> {
    const { manifest, fingerprint } = await wrote(this.w, makeManifest, { export: this.export });
    this.manifest = JSON.parse(JSON.stringify(manifest));
    this.parts.length = 0;
    for (const part of manifest.parts.keys())
      this.parts.push((await looked(this.w, manifestPart, { export: this.export, part })).body);
    return fingerprint;
  }

  copy(): ExportCopy {
    const answer = <T>(held: T | undefined | null) =>
      Promise.resolve(
        held === undefined || held === null
          ? { ok: false as const, code: "copy_lacks" as const }
          : { ok: true as const, value: held },
      );
    return {
      manifest: () => answer(this.manifest),
      part: (index) => answer(this.parts[index]),
      page: (entry) => answer(this.pages.get(keyOf(entry))),
      sourcePage: (making, { part, page }) =>
        answer(making === this.making ? this.sources.get(`${part} ${page}`) : null),
      file: (files, digest, offset) =>
        answer(this.files.get(`${files} ${digest}`)?.subarray(offset, offset + 1_000_000)),
    };
  }
}

/** A small record holding one of everything: two items with their histories, texts and files, a whole held in parts,
 *  an administrators' row, a secret and a cache. Answers its files' digests. */
export async function fill(w: World) {
  const letter = await store(w, bytesOf("The letter, as captured."));
  const edition = await store(w, bytesOf("The signed edition."), "published");
  const first = await store(w, bytesOf("The first half, "));
  const second = await store(w, bytesOf("and the second."));
  const whole = digestOf("The first half, and the second.");
  write(
    w,
    body("Draft one."),
    body("Draft two."),
    version("ITEM-1", 1, [["captured", letter, 24]], "Draft one."),
    version("ITEM-1", 2, [], "Draft two."),
    version("ITEM-2", 1, [
      ["captured", whole, 31],
      ["published", edition, 19],
    ]),
    stands("ITEM-1", 2),
    stands("ITEM-2", 1),
    sql`INSERT INTO ${LISTING} (whole, n, parts) VALUES (${whole}, 1, ${JSON.stringify([first, second])})`,
    bulk(1, "one"),
    bulk(2, "two"),
    sql`INSERT INTO ${AUDIT} (id, act) VALUES ('A-1', 'a sign-in')`,
    sql`INSERT INTO ${SECRET} (id, secret, item) VALUES ('S-1', 'the giver was Dana', 'ITEM-1')`,
    sql`INSERT INTO ${CACHE} (item, latest) VALUES ('ITEM-1', 2)`,
  );
  return { letter, edition, first, second, whole };
}
