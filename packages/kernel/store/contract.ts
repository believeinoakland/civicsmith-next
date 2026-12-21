// The contract of `kernel/store`: the database handle, and a handle per package for its own scope's tables.
// Reads and writes are synchronous: a handle reaches only the storage object the call runs in. Purge, which may reach
// every object, and the scheduler's memory, which the runtime keeps beside the alarm, are asynchronous.

import type {
  Branded,
  Id,
  IdKind,
  Instant,
  JsonValue,
  Outcome,
  Slug,
  SlugMismatch,
  YearMalformed,
} from "@civicsmith/kernel-grammar";
import {
  bindEveryScope as bindEveryScopeImpl,
  bindPackage as bindPackageImpl,
  openStore as openStoreImpl,
  projectStore as projectStoreImpl,
} from "./src/bind.ts";
import { expunge as expungeImpl, tombstones as tombstonesImpl } from "./src/expunge.ts";
import { allocateId as allocateIdImpl, recordId as recordIdImpl } from "./src/ids.ts";
import { acquireLease as acquireLeaseImpl, releaseLease as releaseLeaseImpl } from "./src/leases.ts";
import { schedulerMemory as schedulerMemoryImpl } from "./src/memory.ts";
import {
  parseActor as parseActorImpl,
  parsePackageName as parsePackageNameImpl,
  parseStoreName as parseStoreNameImpl,
} from "./src/names.ts";
import {
  LOCATION_HINTS as LOCATION_HINTSImpl,
  obtainStorageObject as obtainStorageObjectImpl,
  storagePlace as storagePlaceImpl,
} from "./src/place.ts";
import { purge as purgeImpl, registerHoldCheck as registerHoldCheckImpl } from "./src/purge.ts";
import { sql as sqlImpl } from "./src/statements.ts";
import { declareExposure as declareExposureImpl, declareTable as declareTableImpl } from "./src/tables.ts";
import {
  append as appendImpl,
  joinTransaction as joinTransactionImpl,
  read as readImpl,
  run as runImpl,
  transact as transactImpl,
} from "./src/transactions.ts";

// ---- what the store is given ----

/** The clock the store reads, given to it at startup and never read directly. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export interface Clock {
  /** Returns the present as milliseconds since the epoch. */
  now(): number;
}

/** The randomness the store draws from, given to it at startup and never drawn directly. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export interface Randomness {
  /** Fills the array with bytes from a cryptographically secure source. */
  fill(bytes: Uint8Array): void;
}

// ---- the database handle ----

/** The database handle: the store over one storage object, held by the composition root alone. Every package's handle
 *  is bound from it; purge is called with it. */
export type Store = Branded<object, "Store">;

/** The name a store is confirmed by before a purge. Made by `parseStoreName`. */
export type StoreName = Branded<string, "StoreName">;

/** A value given as a store's name is not lower-case words of `[a-z0-9]` joined by hyphens. */
export type StoreNameMalformed = "store_name_malformed";

/** Takes a value from outside and returns it as a store's name, or refuses it. */
export const parseStoreName: (value: unknown) => Outcome<StoreName, StoreNameMalformed> = parseStoreNameImpl;

/** The runtime's storage binding given is not one the store can open. */
export type BindingUnusable = "binding_unusable";

/** Takes the runtime's storage binding (a storage object's own storage), its name, a clock and randomness, and
 *  returns the database handle over it, or refuses a binding it cannot open. Opening writes nothing. */
export const openStore: (
  binding: unknown,
  name: StoreName,
  clock: Clock,
  randomness: Randomness,
) => Outcome<Store, BindingUnusable> = openStoreImpl;

// ---- where the team's storage object is ----

/** A location hint: the region where the hosting platform runs a storage object it creates. A hint is for speed only
 *  and never a jurisdiction; the two are never combined. */
// canon:0gq1va — The region picker offers two honestly worded choices: near me, and keep my data in this region
export type LocationHint =
  "wnam" | "enam" | "sam" | "weur" | "eeur" | "apac" | "apac-ne" | "apac-se" | "oc" | "afr" | "me";

/** Every location hint the platform accepts. */
export const LOCATION_HINTS: readonly LocationHint[] = LOCATION_HINTSImpl;

/** Where a team's storage object is: the hint passed every time it is obtained (or `null` for none), the generation
 *  (1 for the object as it always was, 2 or more for a development copy's new object, the old one left untouched),
 *  and the name the platform knows the object by, which carries the generation. The store's name stays the logical
 *  name everywhere else. */
export type StoragePlace = {
  readonly hint: LocationHint | null;
  readonly generation: number;
  readonly objectName: string;
};

/** Takes the runtime's bindings, as given from outside, and a store's name, and returns where that storage object is.
 *  The hint and the generation are read from the bindings `STORE_LOCATION` and `STORE_GENERATION`, each plain text;
 *  a hint that is not one of `LOCATION_HINTS` is no hint, and
 *  a generation that is not a whole number of 2 or more, written without a sign, a leading zero or a fraction, is 1.
 *  Pure: it reads only the values given. */
// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
export const storagePlace: (bindings: unknown, name: StoreName) => StoragePlace = storagePlaceImpl;

/** The runtime's handle on a team's storage object, through which the Worker's entry routes a request to it. Made only
 *  by `obtainStorageObject`. */
export type StorageObjectStub = Branded<object, "StorageObjectStub">;

/** Takes the runtime's bindings and a store's name, and returns the handle on that storage object, obtained at its
 *  place with its hint through the storage objects' namespace bound as `STORE`, or refuses bindings that hold no such
 *  namespace the store can use. The platform
 *  creates the object where it is first obtained and never moves it, so every place that names or obtains the team's
 *  storage object goes through this item. */
// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
export const obtainStorageObject: (bindings: unknown, name: StoreName) => Outcome<StorageObjectStub, BindingUnusable> =
  obtainStorageObjectImpl;

// ---- scopes ----

/** The head: who is asking, what they may see, the lists every call needs, and the id ledger. */
// canon:6f95mq — The head: who is asking, what they may see, and the lists every call needs
export type HeadScope = "head";
/** The corpus: captures, their text and the text index, team-wide. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export type CorpusScope = "corpus";
/** Meaning: the dimensions, the norms, and the questions and findings projects share. */
// canon:zhpgtn — Meaning: the dimensions, the norms, and the questions and findings projects share
export type MeaningScope = "meaning";
/** A project: one project's own thinking; there is one such scope per project. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
export type ProjectScope = "project";
/** Published: signed editions, pinned by hash and read-only. */
// canon:3a0xv6 — Published: signed editions, pinned by hash and read-only, all the public door reads
export type PublishedScope = "published";

/** The scope a package lives in. A package declares exactly one, save the one package bound in every scope
 *  (`bindEveryScope`); a handle reaches only its own scope, and cannot tell whether two scopes share a storage object. */
// canon:hsyvbz — Scope, of the record
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
export type Scope = HeadScope | CorpusScope | MeaningScope | ProjectScope | PublishedScope;

// ---- tables ----

/** A package's name, as its `package.json` names it. Made by `parsePackageName`. */
export type PackageName = Branded<string, "PackageName">;

/** A value given as a package's name is not `@civicsmith/` followed by lower-case words of `[a-z0-9]` joined by
 *  hyphens. */
export type PackageNameMalformed = "package_name_malformed";

/** Takes a value from outside and returns it as a package's name, or refuses it. */
export const parsePackageName: (value: unknown) => Outcome<PackageName, PackageNameMalformed> = parsePackageNameImpl;

/** A table's name within its package. Unique within the package, never seen outside it. Made only by `declareTable`. */
export type TableName = Branded<string, "TableName">;

/** A column's name within its table. Made only by `declareTable` and `declareExposure`. */
export type ColumnName = Branded<string, "ColumnName">;

/** A table may be changed row by row. */
export type MutableTable = "mutable";
/** A table may only be added to: a row, once written, is never updated or deleted, save by purge and expunging. Such a
 *  table carries, besides its declared columns, the column `write_order` (`WriteOrderColumn`), which the store fills
 *  with a number greater than every earlier row's in the table; reading in write order is ordering by it. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:28aawv — The append-only surfaces
export type AppendOnlyTable = "append-only";

/** The column every append-only table carries, kept by the store, whose order is the order rows were written. A
 *  statement may read it and order by it; no row given to `append` names it. */
// canon:k297kf — Of two promotions at the same instant, the first written is the earlier
export type WriteOrderColumn = "write_order";

/** Purge clears this table's rows. */
export type PurgeClears = "clear";
/** Purge never clears this table, such as the instance's identity and its settings. */
// canon:a19qth — Purge clears declared tables only, and names the store it clears
export type PurgeExempt = "exempt";

/** The table a migration changes, as the migration's statements interpolate it; the store gives it when it runs the
 *  migration, so a migration names its table as every statement does, never by text. */
export type MigratingTable = Branded<object, "MigratingTable">;

/** A forward-only change to a table's shape, numbered from 1 in the order it runs, and run once. Its statements are
 *  made from the table being changed, which the store gives, and change only that table, its indexes and its
 *  triggers; an append-only table's rows, columns and guards stay as they are. A migration whose statement does more
 *  fails. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
export type Migration = {
  readonly step: number;
  readonly statements: (table: MigratingTable) => readonly Statement[];
};

/** A table as its owner declares it: its name, whether it is append-only and its key columns where it is, whether purge
 *  clears it, the column that names the bundle a row belongs to (which a single-bundle purge reads), and its
 *  migrations. Declaring a table is all that makes it reachable, and only by its owner. */
export type TableDeclaration = Branded<
  {
    readonly name: TableName;
    readonly mode: MutableTable | AppendOnlyTable;
    readonly key: readonly ColumnName[];
    readonly purge: PurgeClears | PurgeExempt;
    readonly bundleColumn: ColumnName | null;
    readonly migrations: readonly Migration[];
  },
  "TableDeclaration"
>;

/** A table name, a column name or a key is not lower-case words of `[a-z0-9]` joined by underscores. */
export type NameMalformed = "name_malformed";
/** An append-only table names no key columns. */
export type KeyMissing = "key_missing";
/** Migration steps do not run 1, 2, 3 and so on without a gap. */
export type MigrationsOutOfOrder = "migrations_out_of_order";

/** Takes a table's declaration and returns it as one the store accepts, or refuses it. The owner passes the result to
 *  `bindPackage`. */
export const declareTable: (table: {
  readonly name: string;
  readonly mode: MutableTable | AppendOnlyTable;
  readonly key: readonly string[];
  readonly purge: PurgeClears | PurgeExempt;
  readonly bundleColumn: string | null;
  readonly migrations: readonly Migration[];
}) => Outcome<TableDeclaration, NameMalformed | KeyMissing | MigrationsOutOfOrder> = declareTableImpl;

/** A table its owner exposes to packages that share its scope: the owning package, the table, the columns it promises
 *  to keep stable, and the reason the exposure is justified. The owner declares it as an item of its own contract;
 *  another package reads the table only by holding this value. `C` is the exposed columns' names. */
export type Exposure<C extends string> = Branded<
  {
    readonly owner: PackageName;
    readonly scope: Scope;
    readonly table: TableName;
    readonly columns: readonly C[];
    readonly reason: string;
  },
  "Exposure"
>;

/** An exposure names no columns, or gives no reason. */
export type ExposureMalformed = "exposure_malformed";

/** Takes the owner's package name, its scope, one of its table declarations, the columns to expose and the reason, and
 *  returns the exposure, or refuses it. */
export const declareExposure: <C extends string>(
  owner: PackageName,
  scope: Scope,
  table: TableDeclaration,
  columns: readonly C[],
  reason: string,
) => Outcome<Exposure<C>, ExposureMalformed> = declareExposureImpl;

// ---- binding a package ----

/** What a package declares to the store at startup: its name, its one scope, its tables, the kinds of id it mints,
 *  and the packages it depends on, whose exposures it may read. */
export type PackageDeclaration<S extends Scope = Scope> = {
  readonly name: PackageName;
  readonly scope: S;
  readonly tables: readonly TableDeclaration[];
  readonly idKinds: readonly IdKind<string>[];
  readonly dependsOn: readonly PackageName[];
};

/** A package's handle on its own scope: it names the package's own tables and the exposures of packages it depends on
 *  in the same scope, and nothing else. Held by that package alone. */
// canon:mxqax7 — No package issues SQL directly; storage is reached only through the store's handle
export type PackageStore = Branded<object, "PackageStore">;

/** A project-scoped package's handle before a project is named. It reaches no rows; `projectStore` opens from it the
 *  handle on one project's scope. Held by that package alone. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
export type ProjectScopes = Branded<object, "ProjectScopes">;

/** What binding returns for a declaration of scope `S`: a project-scoped package's handle names no project yet. */
export type BoundStore<S extends Scope> = [S] extends [ProjectScope] ? ProjectScopes : PackageStore;

/** Takes a project-scoped package's handle and a project's id, and returns the package's handle on that project's
 *  scope. Statements through it must key their rows by the project and read only that project's: whether it also
 *  reaches other projects' rows, which it does while they share a storage object, is not promised. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:hsyvbz — Scope, of the record
export const projectStore: (scopes: ProjectScopes, project: Id<string>) => PackageStore = projectStoreImpl;

/** A package of that name is already bound. */
export type PackageBound = "package_bound";
/** Two of the package's tables share a name. */
export type TableDuplicated = "table_duplicated";
/** An id kind's prefix is already declared by another package; the detail names it. */
export type PrefixTaken = "prefix_taken";
/** A migration failed against the stored data; nothing of that package's migrations is kept. */
export type MigrationFailed = "migration_failed";

/** Takes the database handle and a package's declaration, runs the package's outstanding migrations in order, and
 *  returns the package's handle, or refuses. Called once per package by the composition root, at startup. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
export const bindPackage: <S extends Scope>(
  store: Store,
  declaration: PackageDeclaration<S>,
) => Outcome<
  BoundStore<S>,
  PackageBound | TableDuplicated | MigrationFailed | PrefixTaken,
  { readonly heldBy?: PackageName }
> = bindPackageImpl;

/** What the one package that lives in every scope declares: its name, its tables (one set, kept in each scope), its id
 *  kinds and the packages it depends on. It names no scope. */
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
export type EveryScopeDeclaration = Omit<PackageDeclaration, "scope">;

/** The handles of the package that lives in every scope: one per scope, each reaching that scope's set of its tables
 *  and nothing else, and for the project scope a handle that names no project yet. */
export type EveryScopeStores = {
  readonly head: PackageStore;
  readonly corpus: PackageStore;
  readonly meaning: PackageStore;
  readonly project: ProjectScopes;
  readonly published: PackageStore;
};

/** Another package is already bound in every scope; the detail names it. */
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
export type EveryScopeTaken = "every_scope_taken";

/** Takes the database handle and the declaration of the package that keeps one set of its tables in every scope, runs
 *  that package's outstanding migrations in each scope, and returns its handle on each, or refuses. One package only
 *  is bound so; every other package is bound with `bindPackage` in its one scope. Called once by the composition root,
 *  at startup. */
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:h6t7f0 — Every change to a package's tables ships with its migration
export const bindEveryScope: (
  store: Store,
  declaration: EveryScopeDeclaration,
) => Outcome<
  EveryScopeStores,
  EveryScopeTaken | PackageBound | TableDuplicated | MigrationFailed | PrefixTaken,
  { readonly heldBy?: PackageName }
> = bindEveryScopeImpl;

// ---- statements ----

/** A value a statement binds or a row holds. */
export type SqlValue = null | number | bigint | string | Uint8Array;

/** One row read, by column name. */
export type Row = { readonly [column: string]: SqlValue };

/** A statement in SQLite's dialect, whose tables are named only by declarations and exposures, never by text. Made by
 *  `sql`. */
export type Statement = Branded<object, "Statement">;

/** Builds a statement from a template: each interpolated table declaration, exposure or migrating table stands for
 *  that table, and every other interpolated value is bound as a parameter, never spliced into the text. A table
 *  stands as a bare identifier, so a name written directly after it (`${table}_by_state`) names an index or a trigger
 *  of that table's own, distinct in every scope the table is kept in. */
// canon:mxqax7 — No package issues SQL directly; storage is reached only through the store's handle
export const sql: (
  text: TemplateStringsArray,
  ...parts: readonly (TableDeclaration | Exposure<string> | MigratingTable | SqlValue)[]
) => Statement = sqlImpl;

/** The statement or the table given names a table the handle cannot reach: not the package's own, and not an exposure
 *  of a package it depends on in its scope. A statement whose text could name a table (a name holding two underscores
 *  together, or beginning `sqlite_`, `pragma_` or `_cf_`) is refused so too. */
// canon:mxqax7 — No package issues SQL directly; storage is reached only through the store's handle
// canon:rzqj80 — Every use of another package names an item of its contract
export type TableUnreachable = "table_unreachable";
/** The statement reads a column of an exposed table that its exposure does not promise. */
export type ColumnUnexposed = "column_unexposed";
/** The statement writes to an exposed table; only its owner writes it. */
export type ExposureReadOnly = "exposure_read_only";
/** The statement updates or deletes rows of an append-only table, or adds a row to one, which only `append` does. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export type TableAppendOnly = "table_append_only";
/** The engine refused the statement, or the store did before the engine saw it: the statement is not one statement, or
 *  not of a kind its use allows (a read only reads, and a schema statement runs only in a migration), or binds a value
 *  past the platform's limit on one value or on all it binds. Where the engine refused, the detail carries its code. */
export type StatementRefused = "statement_refused";

/** Takes a package's handle and a statement that only reads (one beginning `SELECT`, `VALUES` or `WITH` that writes
 *  nothing), and returns the rows it reads, or refuses. */
export const read: (
  store: PackageStore,
  statement: Statement,
) => Outcome<readonly Row[], TableUnreachable | ColumnUnexposed | StatementRefused, { readonly engineCode?: string }> =
  readImpl;

// ---- transactions ----

/** A component and its version, as every write names what produced it. */
// canon:m86wyg — A write names the version of the component that produced it
export type ComponentVersion = { readonly component: PackageName; readonly version: string };

/** A named actor: a member's handle, or the name of a class of machine caller, as the call that writes names it. */
export type Actor = Branded<string, "Actor">;

/** A value given as an actor's name is empty. */
export type ActorUnnamed = "actor_unnamed";

/** Takes a value and returns it as an actor's name, or refuses it. No hold or write is ever made under no actor. */
// canon:6zg5ny — A lease is held by a named actor and expires by itself
export const parseActor: (value: unknown) => Outcome<Actor, ActorUnnamed> = parseActorImpl;

/** Who and what a transaction's writes are attributed to: the component and version that produced them, and the actor
 *  whose act or operation they are. */
// canon:m86wyg — A write names the version of the component that produced it
export type Attribution = { readonly producedBy: ComponentVersion; readonly actor: Actor };

/** A transaction open on one package's scope, valid only inside the function it was given to. */
export type Transaction = Branded<object, "Transaction">;

/** Takes a package's handle, the writes' attribution and a function, and runs the function as one transaction in the
 *  package's scope: everything it writes lands together, or, when it throws or returns a refusal, nothing does and the
 *  refusal is returned. A transaction never spans two scopes. Returns what the function returned. The work writes only
 *  through the transaction it is given, or through one joined to it with `joinTransaction`; opening another
 *  transaction while one is open on the same storage object is a defect and throws. Joining by value is the one way a
 *  second package's writes share a commit; nothing joins ambiently. */
// canon:fxd85v — Another package's handle may join a transaction open in the same scope
export const transact: <T, C extends string>(
  store: PackageStore,
  attribution: Attribution,
  work: (tx: Transaction) => Outcome<T, C>,
) => Outcome<T, C> = transactImpl;

/** Takes a transaction open on one package's handle, which its caller passes on, and another package's handle in the
 *  same scope (for a project scope, on the same project), and returns a transaction through which that package writes
 *  its own tables in the same commit, under the open transaction's attribution. It is valid only while the open
 *  transaction's work runs, and lands or is undone with it. A handle in another scope, or on another project, cannot
 *  join: passing one is a defect and throws. */
// canon:fxd85v — Another package's handle may join a transaction open in the same scope
// canon:p832q6 — No transaction spans two scopes
export const joinTransaction: (open: Transaction, store: PackageStore) => Transaction = joinTransactionImpl;

/** Takes a transaction and a statement that reads or writes rows (one beginning `SELECT`, `VALUES`, `WITH`, `INSERT`,
 *  `REPLACE`, `UPDATE` or `DELETE`), runs it, and returns the rows it returns, or refuses; a refusal ends nothing by
 *  itself, and the work decides whether to return it. */
export const run: (
  tx: Transaction,
  statement: Statement,
) => Outcome<
  readonly Row[],
  TableUnreachable | ColumnUnexposed | ExposureReadOnly | TableAppendOnly | StatementRefused,
  { readonly engineCode?: string }
> = runImpl;

/** The row was written. */
export type Appended = "appended";
/** A row identical in every column already held the key; nothing was written. */
export type AlreadyHeld = "already_held";

/** The table given is not one of the package's own append-only tables. */
export type NotAppendOnly = "not_append_only";
/** A different row already holds the key; nothing was written. */
// canon:cwtj5p — The write path refuses a history key the bundle already holds
export type KeyHeld = "key_held";
/** The row lacks a key column, names a column the table does not have, or holds a value past the platform's limit on
 *  one value or on a row; or an expunging's key names a column that is not one of the table's key or bundle columns. */
export type RowMalformed = "row_malformed";

/** Takes a transaction, one of the package's append-only tables and a row, and adds the row, or answers that an
 *  identical row already holds its key, or refuses a different row under a held key. The row is given the next
 *  `write_order`, so rows read ordered by it come back in the order they were written. */
// canon:cwtj5p — The write path refuses a history key the bundle already holds
// canon:k297kf — Of two promotions at the same instant, the first written is the earlier
export const append: (
  tx: Transaction,
  table: TableDeclaration,
  row: Row,
) => Outcome<Appended | AlreadyHeld, NotAppendOnly | KeyHeld | RowMalformed> = appendImpl;

// ---- ids ----

/** The kind is not one the package declared. */
export type KindUndeclared = "kind_undeclared";
/** No free opaque id could be drawn after repeated tries; nothing was allocated. */
export type IdsExhausted = "ids_exhausted";

/** Takes a transaction, one of the package's id kinds, the year and a slug (or `null`), and returns a new id of that
 *  kind for the creation the transaction makes: unique within the instance and never issued again, purge or not. The
 *  id ledger is the store's own and kept in the head, never in the caller's scope; the transaction only ties the id to
 *  its creation. Whether an id allocated in a transaction that rolls back may be issued again is not promised; no
 *  caller relies on it either way. */
// canon:y3v11t — A canonical id is assigned at creation and never changes
// canon:bj5zn3 — An id is unique within one instance and never reissued
// canon:d6fmy1 — The id ledger stays in the head, and an id is minted before the commit that uses it
export const allocateId: <P extends string>(
  tx: Transaction,
  kind: IdKind<P>,
  year: number,
  slug: Slug | null,
) => Outcome<Id<P>, KindUndeclared | IdsExhausted | YearMalformed | SlugMismatch> = allocateIdImpl;

/** The id is already in the ledger; it was issued, recorded or seen before. */
export type IdSpent = "id_spent";

/** Takes a transaction and an id this instance did not allocate (one another instance chose), and records it in the
 *  ledger so it is never allocated here, or refuses an id already held. */
// canon:bj5zn3 — An id is unique within one instance and never reissued
export const recordId: <P extends string>(
  tx: Transaction,
  kind: IdKind<P>,
  id: Id<P>,
) => Outcome<Id<P>, KindUndeclared | IdSpent> = recordIdImpl;

// ---- leases ----

/** A lease held: its holder and when it expires. */
export type Lease = { readonly holder: Actor; readonly expires: Instant };

/** Another actor holds a live lease on the bundle; the detail names the holder and when it expires. */
// canon:6zg5ny — A lease is held by a named actor and expires by itself
export type LeaseHeld = "lease_held";
/** The term given is not a positive whole number of milliseconds. */
export type TermMalformed = "term_malformed";

/** Takes a package's handle, a bundle's id, the actor and a term in milliseconds, and leases the bundle to the actor
 *  until the term ends, renewing the actor's own lease; or refuses while another actor's lease is live. A lease
 *  expires by itself, without its holder. A lease is kept in the scope of the handle that takes it, so a bundle is
 *  leased through a handle in the bundle's own scope, where every actor seeking it looks. */
// canon:f0tttn — Lease
// canon:6zg5ny — A lease is held by a named actor and expires by itself
export const acquireLease: (
  store: PackageStore,
  bundle: Id<string>,
  actor: Actor,
  termMilliseconds: number,
) => Outcome<Lease, LeaseHeld | TermMalformed, { readonly heldBy?: Actor; readonly until?: Instant }> =
  acquireLeaseImpl;

/** Takes a package's handle, a bundle's id and the actor, and ends that actor's own lease on the bundle, returning
 *  whether one was ended. A lease another actor holds is left as it is. */
// canon:6zg5ny — A lease is held by a named actor and expires by itself
export const releaseLease: (store: PackageStore, bundle: Id<string>, actor: Actor) => boolean = releaseLeaseImpl;

// ---- the scheduler's memory ----

/** What the scheduler remembers between firings, kept as one value beside the alarm of the storage object the handle
 *  reaches: no table, no statement, and no record content. The scheduler re-derives its state from it at every run. */
// canon:thky7q — What the scheduler remembers is one value beside the alarm, kept by the store and reached through its handle
export interface SchedulerMemory {
  /** Returns the value last written, or `null` when none was, as stored: it enters as `unknown`. */
  read(): Promise<unknown>;
  /** Replaces the value kept. */
  write(value: JsonValue): Promise<void>;
}

/** Another package already holds the scheduler's memory; the detail names it. */
// canon:thky7q — What the scheduler remembers is one value beside the alarm, kept by the store and reached through its handle
export type SchedulerMemoryHeld = "scheduler_memory_held";

/** Takes a package's handle and returns the one value kept beside the alarm of the storage object the handle reaches,
 *  or refuses when another package already holds it. The first package to ask holds it; the scheduler asks once, at
 *  startup. */
// canon:thky7q — What the scheduler remembers is one value beside the alarm, kept by the store and reached through its handle
export const schedulerMemory: (
  store: PackageStore,
) => Outcome<SchedulerMemory, SchedulerMemoryHeld, { readonly heldBy?: PackageName }> = schedulerMemoryImpl;

// ---- expunging ----

/** The material is unlawful to hold. */
export type UnlawfulToHold = { readonly ground: "unlawful_to_hold" };
/** The material is confidential. */
export type Confidential = { readonly ground: "confidential" };
/** A recorded court order requires it; the order is named. */
export type CourtOrder = { readonly ground: "court_order"; readonly order: string };
/** A lawful demand of a kind the jurisdiction profile lists requires it; the kind and the demand are named. The caller
 *  has checked the kind against the profile. */
export type LawfulDemand = { readonly ground: "lawful_demand"; readonly demandKind: string; readonly demand: string };

/** The four grounds an expunging may rest on. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ExpungeGround = UnlawfulToHold | Confidential | CourtOrder | LawfulDemand;

/** What remains of an expunging: what was affected (table and key), the ground, the member, and the instant; never
 *  the content. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type Tombstone = {
  readonly owner: PackageName;
  readonly table: TableName;
  readonly key: Row;
  readonly ground: ExpungeGround;
  readonly by: Actor;
  readonly at: Instant;
};

/** The ground names no order or demand where it needs one. */
export type GroundIncomplete = "ground_incomplete";
/** No row of the table holds the key. */
export type NothingToExpunge = "nothing_to_expunge";

/** Takes a transaction, one of the package's own tables, the key of the rows to remove, the ground and the member, and
 *  removes those rows, append-only or not, leaving a tombstone in their place; or refuses. The key names some of the
 *  table's declared key columns and its bundle column, and no other, so the tombstone never holds content; a table that
 *  declares neither cannot be expunged. The published scope's past editions are beyond expunging: there every table is
 *  unreachable. The tombstone is append-only and outlives every purge and every later expunging. The act is admitted as
 *  a member's before it reaches here. */
// canon:2fvj3r — Expunging
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const expunge: (
  tx: Transaction,
  table: TableDeclaration,
  key: Row,
  ground: ExpungeGround,
  by: Actor,
) => Outcome<Tombstone, TableUnreachable | RowMalformed | GroundIncomplete | NothingToExpunge> = expungeImpl;

/** Takes a package's handle, a position to read after (0 for the start) and a limit, and returns the tombstones of the
 *  package's scope in the order written, with the position to read the next page after. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const tombstones: (
  store: PackageStore,
  after: number,
  limit: number,
) => { readonly tombstones: readonly Tombstone[]; readonly next: number } = tombstonesImpl;

// ---- purge ----

/** Purge every declared table's rows in every scope. */
export type WholeStore = { readonly form: "whole" };
/** Purge only the rows keyed to one bundle. */
export type OneBundle = { readonly form: "bundle"; readonly bundle: Id<string> };

/** Asks whether a hold stands: for the whole store, whether any hold is in place; for one bundle, whether it is under
 *  a hold or its project cannot be determined. Answers `null` when it cannot tell. Registered by the package that owns
 *  holds. */
export type HoldCheck = (target: WholeStore | OneBundle) => Promise<boolean | null>;

/** A hold check is already registered. */
export type HoldCheckRegistered = "hold_check_registered";

/** Takes the database handle and the hold check, and registers it; there is one. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const registerHoldCheck: (store: Store, check: HoldCheck) => Outcome<true, HoldCheckRegistered> =
  registerHoldCheckImpl;

/** What a purge did: its form, and a count of rows cleared for every declared table, by package and table. */
export type PurgeReport = {
  readonly form: "whole" | "bundle";
  readonly counts: readonly { readonly owner: PackageName; readonly table: TableName; readonly cleared: number }[];
};

/** The name given does not match the store's; nothing was read or written. */
// canon:a19qth — Purge clears declared tables only, and names the store it clears
export type NameMismatch = "name_mismatch";
/** A hold stands over what would be purged. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
export type HoldInPlace = "hold_in_place";
/** The hold could not be asked: no check is registered, or it could not tell. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
export type HoldUnknown = "hold_unknown";

/** Takes the database handle, the store's name as confirmation, and the target, and clears the rows of every table
 *  declared with purge `clear`: all of them, or those whose bundle column names the bundle. It never clears an exempt
 *  table, the id ledger or a tombstone. Returns the report once every table it clears is cleared. */
// canon:0c6kn6 — Purge
// canon:a19qth — Purge clears declared tables only, and names the store it clears
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const purge: (
  store: Store,
  confirm: StoreName,
  target: WholeStore | OneBundle,
) => Promise<Outcome<PurgeReport, NameMismatch | HoldInPlace | HoldUnknown>> = purgeImpl;
