// What the store holds for one storage object, and the handles it gives out. Every handle is a frozen value with a
// private brand; the store recovers what it holds from a handle, and a look-alike is a defect.
//
// Every table lives in the storage object under a name the store makes: the scope, the owning package and the table,
// joined by two underscores (`head__kernel_record__bundles`). No declared name holds two underscores together, so two
// declarations never share a name, whether or not their scopes share an object. The store's own tables begin with
// `store__`, which no scope does.
import type { IdKind } from "@civicsmith/kernel-grammar";
import type {
  Attribution,
  Clock,
  HoldCheck,
  LockJudge,
  PackageName,
  PackageStore,
  ProjectScopes,
  Randomness,
  RemovalSaid,
  Scope,
  Store,
  StoreName,
  TableDeclaration,
  Transaction,
} from "../contract.ts";
import type { CountedEngine, EngineValue } from "./engine.ts";
import type { Asked, Going } from "./locks.ts";

/** Every scope, in the order the store keeps them. */
export const SCOPES: readonly Scope[] = Object.freeze(["head", "corpus", "meaning", "project", "published"]);

/** A package bound to the store: its declaration, and `every` for the one package kept in every scope. */
export type PackageEntry = {
  readonly name: PackageName;
  readonly scope: Scope | "every";
  readonly tables: readonly TableDeclaration[];
  readonly idKinds: readonly IdKind<string>[];
  readonly dependsOn: ReadonlySet<string>;
};

/** The store over one storage object. */
export class StoreState {
  readonly #brand = true;
  readonly engine: CountedEngine;
  readonly name: StoreName;
  readonly clock: Clock;
  readonly randomness: Randomness;
  /** The bound packages, in the order they were bound. */
  readonly bound: PackageEntry[] = [];
  /** Which package declared each id prefix. */
  readonly prefixes = new Map<string, PackageName>();
  /** Whether the store's own tables have been made in this object. */
  prepared = false;
  holdCheck: HoldCheck | null = null;
  lockJudge: LockJudge | null = null;
  /** The reader of what a member answered of the removal in the call under way, or `null` while none is registered. */
  removalSaid: (() => RemovalSaid | null) | null = null;
  /** The number that each act's locked copies are held back by, by the one object that its answer is: that of the act's
   *  first such commit that stood. */
  readonly heldBackAs = new WeakMap<RemovalSaid, number>();
  /** What the asking whose work runs now said and was answered, where locks are registered; else `null`. */
  asked: Asked | null = null;
  /** Whether the tables of locked copies were found to be made. */
  hasLockTables = false;
  memoryHolder: PackageName | null = null;
  /** The package named to export the record, or `null` while none is. */
  exporter: PackageName | null = null;
  /** The package named to read locked copies, or `null` while none is. */
  lockedReader: PackageName | null = null;
  /** The package named to put a copy back, or `null` while none is. */
  restorer: PackageName | null = null;
  /** The transaction open on this object, or `null`. */
  open: RootTransaction | null = null;
  /** What each statement's literal text was judged to be, by its use and the text (`write`). */
  readonly judged = new Map<string, "table_unreachable" | "statement_refused" | null>();

  constructor(engine: CountedEngine, name: StoreName, clock: Clock, randomness: Randomness) {
    this.engine = engine;
    this.name = name;
    this.clock = clock;
    this.randomness = randomness;
  }

  static of(value: Store): StoreState {
    if (typeof value !== "object" || value === null || !(#brand in value)) throw new TypeError("not a store");
    return value as unknown as StoreState;
  }

  /** Runs one statement, binding the values given, and returns its rows as the engine gives them. */
  exec(query: string, ...bindings: EngineValue[]): Record<string, unknown>[] {
    return this.engine.sql.exec(query, ...bindings).toArray();
  }

  /** The bound package of that name, or `undefined`. */
  entry(name: string): PackageEntry | undefined {
    return this.bound.find((entry) => entry.name === name);
  }
}

/** A package's handle on one scope, and for the project scope on one project. */
export class Handle {
  readonly #brand = true;
  readonly store: StoreState;
  readonly owner: PackageEntry;
  readonly scope: Scope;
  readonly project: string | null;

  constructor(store: StoreState, owner: PackageEntry, scope: Scope, project: string | null) {
    this.store = store;
    this.owner = owner;
    this.scope = scope;
    this.project = project;
    Object.freeze(this);
  }

  static of(value: PackageStore): Handle {
    if (typeof value !== "object" || value === null || !(#brand in value))
      throw new TypeError("not a package's handle");
    return value as unknown as Handle;
  }

  /** The name the store keeps one of this handle's package's tables under. */
  physical(table: TableDeclaration): string {
    return physicalName(this.scope, this.owner.name, table.name);
  }
}

/** A project-scoped package's handle before a project is named. */
export class Unopened {
  readonly #brand = true;
  readonly store: StoreState;
  readonly owner: PackageEntry;

  constructor(store: StoreState, owner: PackageEntry) {
    this.store = store;
    this.owner = owner;
    Object.freeze(this);
  }

  static of(value: ProjectScopes): Unopened {
    if (typeof value !== "object" || value === null || !(#brand in value))
      throw new TypeError("not a project's handle");
    return value as unknown as Unopened;
  }
}

/** The transaction `transact` opened: its attribution, whether it is still open, and whether anything was written. */
export class RootTransaction {
  isOpen = true;
  wrote = false;
  /** Whether it wrote in the ledger of ids, which is the head's and not its own scope's. */
  minted = false;
  /** Whether it was found that no restoration is open, which stays so until one is opened. */
  restoresNothing = false;
  /** The full-text tables to make again before the transaction commits, since rows of their package were expunged. */
  readonly remake = new Set<string>();
  /** What goes in it, where it runs in the work of an asking and locks are registered; else `null`. */
  readonly going: Going | null;
  readonly store: StoreState;
  readonly attribution: Attribution;
  readonly handle: Handle;

  constructor(store: StoreState, attribution: Attribution, handle: Handle, going: Going | null) {
    this.store = store;
    this.attribution = attribution;
    this.handle = handle;
    this.going = going;
  }
}

/** A transaction as one package writes through it: the transaction it belongs to, and that package's handle. */
export class Tx {
  readonly #brand = true;
  readonly root: RootTransaction;
  readonly handle: Handle;

  constructor(root: RootTransaction, handle: Handle) {
    this.root = root;
    this.handle = handle;
    Object.freeze(this);
  }

  /** Returns the transaction given, which must still be open; using one after its work returned is a defect. */
  static of(value: Transaction): Tx {
    if (typeof value !== "object" || value === null || !(#brand in value)) throw new TypeError("not a transaction");
    const tx = value as unknown as Tx;
    if (!tx.root.isOpen) throw new Error("the transaction is no longer open");
    return tx;
  }
}

/** The short form of a package's name inside a table's name: `@civicsmith/kernel-record` is `kernel_record`. */
export const shortName = (pkg: string): string => pkg.slice(pkg.indexOf("/") + 1).replaceAll("-", "_");

/** The name the store keeps a package's table under in one scope. */
export const physicalName = (scope: Scope, pkg: string, table: string): string =>
  `${scope}__${shortName(pkg)}__${table}`;

/** The store's own tables: the migrations run, the permit that lets the store add to and remove from an append-only
 *  table, how far the full-text indexes of a copy being put back are made, the id ledger and its counters in the head,
 *  and in each scope the leases, the claims, the tombstones, the
 *  purges, the commits, how many rows moved in the tables an export has read, whether they were written in since and, while a copy is being put back, how
 *  far each of its tables has come. */
export const MIGRATIONS = "store__migrations";
export const PERMIT = "store__permit";
export const CLOSING = "store__closing";
export const IDS = "store__head__ids";
export const COUNTERS = "store__head__counters";
export const leasesOf = (scope: Scope): string => `store__${scope}__leases`;
export const claimsOf = (scope: Scope): string => `store__${scope}__claims`;
export const tombstonesOf = (scope: Scope): string => `store__${scope}__tombstones`;
export const purgesOf = (scope: Scope): string => `store__${scope}__purges`;
export const restoredOf = (scope: Scope): string => `store__${scope}__restored`;
export const commitsOf = (scope: Scope): string => `store__${scope}__commits`;

export const movesOf = (scope: Scope): string => `store__${scope}__moves`;
export const writesOf = (scope: Scope): string => `store__${scope}__writes`;

/** The message an append-only table's guard raises; a refusal is told by it. */
export const APPEND_ONLY_MARK = "civicsmith:table_append_only";

/** Makes the store's own tables, once per store; every step leaves an object that already holds them unchanged. */
export function prepare(store: StoreState): void {
  if (store.prepared) return;
  store.exec(
    `CREATE TABLE IF NOT EXISTS ${MIGRATIONS} (package TEXT NOT NULL, scope TEXT NOT NULL, table_name TEXT NOT NULL, step INTEGER NOT NULL, PRIMARY KEY (package, scope, table_name))`,
  );
  store.exec(`CREATE TABLE IF NOT EXISTS ${PERMIT} (target TEXT NOT NULL, act TEXT NOT NULL)`);
  store.exec(
    `CREATE TABLE IF NOT EXISTS ${IDS} (id TEXT PRIMARY KEY, stem TEXT NOT NULL, at TEXT NOT NULL, source TEXT NOT NULL)`,
  );
  store.exec(`CREATE INDEX IF NOT EXISTS ${IDS}__stem ON ${IDS} (stem)`);
  store.exec(`CREATE TABLE IF NOT EXISTS ${COUNTERS} (stem TEXT PRIMARY KEY, next INTEGER NOT NULL)`);
  store.exec(
    `CREATE TABLE IF NOT EXISTS ${CLOSING} (physical TEXT PRIMARY KEY, after TEXT, whole INTEGER NOT NULL, mark TEXT)`,
  );
  for (const scope of SCOPES) {
    store.exec(
      `CREATE TABLE IF NOT EXISTS ${leasesOf(scope)} (bundle TEXT PRIMARY KEY, holder TEXT NOT NULL, expires INTEGER NOT NULL)`,
    );
    store.exec(
      `CREATE TABLE IF NOT EXISTS ${claimsOf(scope)} (owner TEXT NOT NULL, project TEXT NOT NULL, claimed TEXT NOT NULL, holder TEXT NOT NULL, expires INTEGER NOT NULL, mark TEXT NOT NULL, PRIMARY KEY (owner, project, claimed))`,
    );
    const tombstones = tombstonesOf(scope);
    store.exec(
      `CREATE TABLE IF NOT EXISTS ${tombstones} (position INTEGER PRIMARY KEY AUTOINCREMENT, project TEXT, owner TEXT NOT NULL, table_name TEXT NOT NULL, key_json TEXT NOT NULL, ground_json TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold_over TEXT, hold_stands INTEGER)`,
    );
    store.exec(
      `CREATE INDEX IF NOT EXISTS ${tombstones}__by_table ON ${tombstones} (owner, table_name, project, position)`,
    );
    // canon:d5kpaf — An expunging leaves a tombstone, never the content
    for (const event of ["UPDATE", "DELETE"]) {
      store.exec(
        `CREATE TRIGGER IF NOT EXISTS ${tombstones}__kept_${event.toLowerCase()} BEFORE ${event} ON ${tombstones} BEGIN SELECT RAISE(ABORT, '${APPEND_ONLY_MARK}'); END`,
      );
    }
    store.exec(
      `CREATE TABLE IF NOT EXISTS ${purgesOf(scope)} (position INTEGER PRIMARY KEY AUTOINCREMENT, form TEXT NOT NULL, at TEXT NOT NULL, cleared TEXT NOT NULL)`,
    );
    store.exec(
      `CREATE TABLE IF NOT EXISTS ${restoredOf(scope)} (owner TEXT NOT NULL, table_name TEXT NOT NULL, step INTEGER NOT NULL, pages INTEGER NOT NULL, held INTEGER NOT NULL, weight INTEGER NOT NULL DEFAULT 0, added INTEGER NOT NULL DEFAULT 0, disturbed INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (owner, table_name))`,
    );
    store.exec(
      `CREATE TABLE IF NOT EXISTS ${commitsOf(scope)} (position INTEGER PRIMARY KEY AUTOINCREMENT, project TEXT, owner TEXT NOT NULL, component TEXT NOT NULL, version TEXT NOT NULL, actor TEXT NOT NULL, at TEXT NOT NULL)`,
    );
    store.exec(`CREATE TABLE IF NOT EXISTS ${movesOf(scope)} (watched TEXT PRIMARY KEY, moves INTEGER NOT NULL)`);
    store.exec(
      `CREATE TABLE IF NOT EXISTS ${writesOf(scope)} (watched TEXT PRIMARY KEY, writes INTEGER NOT NULL, is_read INTEGER NOT NULL)`,
    );
  }
  store.prepared = true;
}

/** Returns the names of a table's columns, none when it does not exist. */
export function columnsOf(store: StoreState, physical: string): readonly string[] {
  return store.exec(`PRAGMA table_info(${physical})`).map((column) => String(column.name));
}

/** The name the engine's own number of a row is read by in a table of these columns: the engine has three, and a column
 *  of the same name, in any letter case, hides one. `null` when the columns hide all three. */
export function rowNumberOf(columns: readonly string[]): string | null {
  const taken = new Set(columns.map((column) => column.toLowerCase()));
  return ["rowid", "_rowid_", "oid"].find((name) => !taken.has(name)) ?? null;
}

/** Whether a table of that name exists in the object. */
export const tableExists = (store: StoreState, physical: string): boolean =>
  store.exec("SELECT 1 AS here FROM sqlite_master WHERE type = 'table' AND name = ?", physical).length > 0;

/** What the store's permit lets it do to an append-only table: add a row (`append`) or remove rows (purge and
 *  expunging). Nothing updates a row of one. */
export type PermittedAct = "insert" | "delete";

/** Runs the work with the permit held for one act on one table, so the store itself may add to or remove from that
 *  append-only table and no other, and lets it go however the work ends. Called inside a transaction, which takes the
 *  permit back with everything else on a throw. No statement a package gives can name the permit's table. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export function withPermit<T>(store: StoreState, physical: string, act: PermittedAct, work: () => T): T {
  const [permit] = store.exec(
    `INSERT INTO ${PERMIT} (target, act) VALUES (?, ?) RETURNING rowid AS permit`,
    physical,
    act,
  );
  try {
    return work();
  } finally {
    store.exec(`DELETE FROM ${PERMIT} WHERE rowid = ?`, Number(permit?.permit));
  }
}
