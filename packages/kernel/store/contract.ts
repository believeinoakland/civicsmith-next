// The contract of `kernel/store`: the database handle, and a handle per package for its own scope's tables.
// Reads and writes are synchronous: a handle reaches only the storage object the call runs in. Purge, which may reach
// every object, the scheduler's memory, which the runtime keeps beside the alarm, and files, which are held outside
// the storage object, are asynchronous.
//
// Rule: locked copies. Where locks are registered, each commit an asking's work opens keeps every row it updates or
// removes as it was, if the judge answers `locked`; the package hears that no hold stands. Left out is a table derived
// from others, as a full-text one must then be. Only the one reader named can read a copy. It goes once the last hold ended, and with what
// is destroyed on a ground that no hold stops. Nothing may go in a commit that the work didn't open. Where no locks are
// registered, `askHoldOf` is `askHold` and the other items do nothing and find nothing.

import type {
  Branded,
  Id,
  IdKind,
  Instant,
  JsonValue,
  Outcome,
  Sha256Hex,
  Sha256Snapshot,
  Slug,
  SlugMismatch,
  YearMalformed,
} from "@civicsmith/kernel-grammar";
import {
  bindEveryScope as bindEveryScopeImpl,
  bindPackage as bindPackageImpl,
  openStore as openStoreImpl,
  projectStore as projectStoreImpl,
  writesSoFar as writesSoFarImpl,
} from "./src/bind.ts";
import { acquireClaim as acquireClaimImpl, releaseClaim as releaseClaimImpl } from "./src/claims.ts";
import {
  exportIdFloors as exportIdFloorsImpl,
  exportPurges as exportPurgesImpl,
  exportRows as exportRowsImpl,
  exportTables as exportTablesImpl,
  exportTombstones as exportTombstonesImpl,
  exportWrites as exportWritesImpl,
  nameExporter as nameExporterImpl,
} from "./src/export.ts";
import {
  expunge as expungeImpl,
  tombstonesFor as tombstonesForImpl,
  tombstones as tombstonesImpl,
} from "./src/expunge.ts";
import {
  abandonFile as abandonFileImpl,
  beginFile as beginFileImpl,
  completeFile as completeFileImpl,
  deleteFile as deleteFileImpl,
  deletePublishedFile as deletePublishedFileImpl,
  deleteUnnamedFile as deleteUnnamedFileImpl,
  FILE_PART_MIN as FILE_PART_MINImpl,
  fileKeeperOf as fileKeeperOfImpl,
  fileKey as fileKeyImpl,
  fileKindOf as fileKindOfImpl,
  fileSize as fileSizeImpl,
  hasFile as hasFileImpl,
  openFiles as openFilesImpl,
  parseFileUpload as parseFileUploadImpl,
  putFile as putFileImpl,
  putFilePart as putFilePartImpl,
  readFile as readFileImpl,
} from "./src/files.ts";
import {
  askHold as askHoldImpl,
  askHoldOf as askHoldOfImpl,
  registerHoldCheck as registerHoldCheckImpl,
  registerLocks as registerLocksImpl,
} from "./src/holds.ts";
import { allocateId as allocateIdImpl, recordId as recordIdImpl } from "./src/ids.ts";
import { acquireLease as acquireLeaseImpl, releaseLease as releaseLeaseImpl } from "./src/leases.ts";
import {
  lockedRemovals as lockedRemovalsImpl,
  lockedRows as lockedRowsImpl,
  nameLockedReader as nameLockedReaderImpl,
} from "./src/locked-reader.ts";
import {
  destroyLocked as destroyLockedImpl,
  fileGoes as fileGoesImpl,
  isLocked as isLockedImpl,
  releaseLocked as releaseLockedImpl,
  removedWhileHeld as removedWhileHeldImpl,
} from "./src/locks.ts";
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
import {
  lastWholePurge as lastWholePurgeImpl,
  purge as purgeImpl,
  purgesSoFar as purgesSoFarImpl,
} from "./src/purge.ts";
import { SAYS_NOTHING as SAYS_NOTHINGImpl, versionsReading as versionsReadingImpl } from "./src/readings.ts";
import {
  closeRestoration as closeRestorationImpl,
  isNewCopy as isNewCopyImpl,
  nameRestorer as nameRestorerImpl,
  openRestoration as openRestorationImpl,
  restorableTables as restorableTablesImpl,
  restoredSoFar as restoredSoFarImpl,
  restoreRows as restoreRowsImpl,
  restoreTombstones as restoreTombstonesImpl,
} from "./src/restore.ts";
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

/** Takes the database handle and returns a number that has grown wherever anything was written through it since the
 *  number was last asked, by whatever package and in whatever way: in a transaction still open, by an expunging, a purge,
 *  a migration or a page of a copy put back; and wherever what was written was undone. While it is the same, every read
 *  through any package's handle finds what it found. It tells neither what was written nor how much, and a statement
 *  that ran and changed nothing leaves it. It is kept in memory, so asking costs no statement, and it starts anew when
 *  the store is opened: it is compared, never stored. The scheduler's memory and the files, which are only read by
 *  waiting for them, do not count. */
// canon:jc5qp7 — What a call has worked out is kept for that call, and worked out anew only after a write
export const writesSoFar: (store: Store) => number = writesSoFarImpl;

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
 *  (`bindEveryScope`); a handle reaches only its own scope, and cannot tell whether two scopes share a storage
 *  object. */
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

/** The table's rows travel in a full export. */
export type Exported = "exported";
/** The table's rows travel in a full export marked for administrators alone: security and audit rows. */
export type AdministratorsOnly = "administrators_only";
/** The table's rows never leave: the export names the table and carries no row of it. Such as secrets, and
 *  digests of secrets. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type NeverExported = "never";
/** The table's rows are a source's, or words that may name whoever gave the team something: they leave in a complete
 *  copy alone, and there only locked, each member's part under a passphrase of their own. No reader of an export is
 *  given one, in either kind of copy: every copy names the table and carries no row of it outside those parts, and the
 *  table's owner answers, member by member, what is to be locked (`OwnerLocked`). */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:xvmk0h — A source's records are exempt from purge and never leak
export type LeavesLocked = "leaves_locked";

/** How a table's rows may leave the team, which every table states. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
export type ExportClass = Exported | AdministratorsOnly | LeavesLocked | NeverExported;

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
 *  clears it, its export class, what it can be rebuilt from, the column that names the bundle a row belongs to (which a
 *  single-bundle purge reads), and its migrations. Declaring a table is all that makes it reachable, and only by its
 *  owner.
 *
 *  `derivedFrom` names what every row of the table can be rebuilt from: tables of the same package by their names, or
 *  another package by its own; empty for a table that cannot be rebuilt. A derivable table's rows never travel in an
 *  export, only this rule. Its tombstones and its purges go by its class, as any table's do. So a table made from one
 *  whose class is `never` or `leaves_locked`, a full-text index of its rows included, states a class that withholds as
 *  much, or a copy would tell of what the other keeps back.
 *
 *  A mutable table may be a full-text index, created by its migration with `CREATE VIRTUAL TABLE ${t} USING fts5(…)`
 *  and searched with `MATCH`. It holds its own text, or indexes the rows of one other table of its package
 *  (`content='${other}'`): it then indexes every row of that table, states that it is derived from it, and holds no
 *  rows of its own, so a purge counts none cleared and an expunging names the other table's rows. Whenever purge or an
 *  expunging removes rows, every full-text table of that package in that scope is made again in the same commit from
 *  the rows that remain, so a removed word is gone from the index's own tables too; the cost grows with the index. A
 *  row removed by a statement leaves its words there until the engine merges them. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:sp4px8 — The text index is kept inside the protected store
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export type TableDeclaration = Branded<
  {
    readonly name: TableName;
    readonly mode: MutableTable | AppendOnlyTable;
    readonly key: readonly ColumnName[];
    readonly purge: PurgeClears | PurgeExempt;
    readonly exportClass: ExportClass;
    readonly derivedFrom: readonly (TableName | PackageName)[];
    readonly bundleColumn: ColumnName | null;
    readonly migrations: readonly Migration[];
  },
  "TableDeclaration"
>;

/** A table name, a column name or a key is not lower-case words of `[a-z0-9]` joined by underscores, or a name a table
 *  is derived from is neither that nor a package's. */
export type NameMalformed = "name_malformed";
/** An append-only table names no key columns. */
export type KeyMissing = "key_missing";
/** Migration steps do not run 1, 2, 3 and so on without a gap. */
export type MigrationsOutOfOrder = "migrations_out_of_order";

/** Takes a table's declaration and returns it as one the store accepts, or refuses it. The owner passes the result to
 *  `bindPackage`. A declaration that states no export class is a defect and throws; one that states nothing to derive
 *  the table from (`derivedFrom` left out) declares it not derivable. */
export const declareTable: (table: {
  readonly name: string;
  readonly mode: MutableTable | AppendOnlyTable;
  readonly key: readonly string[];
  readonly purge: PurgeClears | PurgeExempt;
  readonly exportClass: ExportClass;
  readonly derivedFrom?: readonly string[];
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
/** A migration failed against the stored data, or made a virtual table the store cannot clear of a removed word: one
 *  that is not a full-text index, is append-only, keeps no text to be made again from (a contentless one), or indexes
 *  rows other than those of a table of its package it says it is derived from, or columns that table lacks, as after a
 *  column is renamed there alone; or left a table whose columns take all three names the engine reads its row number by
 *  (`rowid`, `_rowid_` and `oid`). At a binding nothing of that package's migrations is kept. */
export type MigrationFailed = "migration_failed";
/** A table says it is derived from itself, directly or through other tables of its package, or from a table its package
 *  does not declare. */
export type SourceUndeclared = "source_undeclared";

/** Takes the database handle and a package's declaration, runs the package's outstanding migrations in order, and
 *  returns the package's handle, or refuses. Called once per package by the composition root, at startup. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
export const bindPackage: <S extends Scope>(
  store: Store,
  declaration: PackageDeclaration<S>,
) => Outcome<
  BoundStore<S>,
  PackageBound | TableDuplicated | SourceUndeclared | MigrationFailed | PrefixTaken,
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
  EveryScopeTaken | PackageBound | TableDuplicated | SourceUndeclared | MigrationFailed | PrefixTaken,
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
 *  its creation. One that writes nothing else leaves nothing in the caller's scope, the record of its commit included,
 *  which is the head's. Whether an id allocated in a transaction that rolls back may be issued again is not promised; no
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
/** The term given is not a positive whole number of milliseconds, or ends after the year 9999, past every instant that
 *  can be written. */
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

// ---- claims ----

/** A claim held on a key: the key, its holder, when it expires, and the mark that tells it from every other claim ever
 *  made on the key. A plain value its holder may keep and give back. */
export type Claim = { readonly key: string; readonly holder: Actor; readonly expires: Instant; readonly mark: string };

/** A live claim stands on the key; the detail names its holder and when it expires. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export type ClaimHeld = "claim_held";
/** The key given is not a string of 1 to 512 characters. */
export type ClaimKeyMalformed = "claim_key_malformed";

/** Takes a package's handle, a key naming what is claimed (an id, a digest or a code, never words or content, since no
 *  purge clears it), the actor and a term in milliseconds, and claims the key until the term ends, or refuses while any
 *  claim on it is live, the same actor's included: two runs of one operation act under one name, and only one may
 *  proceed. A claim expires by itself, and is never renewed, so its term is longer than its holder can run. The key is
 *  the package's own, in the handle's scope (and project); another package's claim on the same key is another claim. A
 *  bundle is held with `acquireLease`, never with this. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
export const acquireClaim: (
  store: PackageStore,
  key: string,
  actor: Actor,
  termMilliseconds: number,
) => Outcome<
  Claim,
  ClaimHeld | ClaimKeyMalformed | TermMalformed,
  { readonly heldBy?: Actor; readonly until?: Instant }
> = acquireClaimImpl;

/** Takes a package's handle and a claim it made, and ends that claim, returning whether it was live. A later claim on
 *  the same key is left as it is. */
// canon:amzw46 — A claim carries its time and expires by itself
export const releaseClaim: (store: PackageStore, claim: Claim) => boolean = releaseClaimImpl;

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

/** What the litigation hold's check answered of the material an expunging removes: what it was asked of, one bundle or
 *  the whole store, and whether a hold stood over it (`null` when it could not tell, or no check is registered). */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type HoldFound = { readonly over: WholeStore | OneBundle; readonly stands: boolean | null };

/** What the hold's check answered, held for the one act it was asked for. Made only by `askHold`, and valid only inside
 *  the function it was given to. */
export type HoldAnswer = Branded<HoldFound, "HoldAnswer">;

/** What remains of an expunging: what was affected (table and key), the ground, the member, the instant, and what the
 *  litigation hold's check answered of it, so that an expunging that went ahead under a hold says so; never the
 *  content. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type Tombstone = {
  readonly owner: PackageName;
  readonly table: TableName;
  readonly key: Row;
  readonly ground: ExpungeGround;
  readonly by: Actor;
  readonly at: Instant;
  readonly hold: HoldFound;
};

/** The ground names no order or demand where it needs one; or, for a published file, it is another than that a document
 *  is unlawful to hold. */
export type GroundIncomplete = "ground_incomplete";
/** No row of the table holds the key. */
export type NothingToExpunge = "nothing_to_expunge";

/** Takes a package's handle, what an act would expunge, or clear on a schedule (the bundle its rows belong to, or the
 *  whole store for rows of no bundle), and the act's work, asks the registered hold check of it, and runs the work with
 *  the answer; and returns what the work returned. Nothing written in the storage object lies between the asking and
 *  the work: where something was, the check is asked again, and answers `null` when that goes on. The work opens its
 *  transaction itself and does not wait: once it returns, the answer is spent, and using it is a defect and throws. A
 *  check that is not registered, that fails, or that cannot tell answers `null`. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const askHold: <T>(
  store: PackageStore,
  over: WholeStore | OneBundle,
  work: (hold: HoldAnswer) => T,
) => Promise<T> = askHoldImpl;

/** Takes a transaction, one of the package's own tables, the key of the rows to remove, the ground, the member and what
 *  the hold's check answered (`askHold`), and removes those rows, append-only or not, leaving a tombstone in their
 *  place; or refuses. While a hold stands, or it cannot be told whether one does, the confidential ground is refused;
 *  the other three proceed, and the tombstone keeps what was answered. An answer asked of one bundle covers only rows
 *  whose bundle column names it; giving it for any other row is a defect and throws, and rows of no bundle need the
 *  answer asked of the whole store. It tells no one: when the ground is that the material is unlawful to hold and a
 *  hold stood, whoever placed the hold and the administrators are owed word of it, which is given by the package that
 *  keeps the holds, since only it knows who placed one; each package that removes tells it of such acts by a feed of
 *  its own. The key names some of the table's declared key columns and its bundle column, and no other, so the
 *  tombstone never holds content; a table that declares neither cannot be expunged. In the published scope an edition
 *  stands, and its tables are unreachable, but on the one ground for destroying a document in it: that the document is
 *  unlawful to hold. The tombstone is append-only and outlives every purge and every later expunging. The act is
 *  admitted as a member's before it reaches here. */
// canon:2fvj3r — Expunging
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expunge: (
  tx: Transaction,
  table: TableDeclaration,
  key: Row,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
) => Outcome<
  Tombstone,
  TableUnreachable | RowMalformed | GroundIncomplete | NothingToExpunge | HoldInPlace | HoldUnknown
> = expungeImpl;

/** Takes a package's handle, a position to read after (0 for the start) and a limit, and returns the tombstones of the
 *  package's scope in the order written, at most 1,000 whatever the limit, with the position to read the next page
 *  after. None remain once a page holds none; a limit that is not a positive whole number reads none. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const tombstones: (
  store: PackageStore,
  after: number,
  limit: number,
) => { readonly tombstones: readonly Tombstone[]; readonly next: number } = tombstonesImpl;

/** Takes a package's handle, one of the package's own tables, a key of it, a position to read after (0 for the start)
 *  and a limit, and returns, as `tombstones` does, those left in that table by expungings whose own key agrees with the
 *  key given; or refuses. Two keys agree where they name a column in common and give every such column the same value:
 *  so a bundle's key finds the expungings of all its rows and of single ones, and a single row's key finds its own and
 *  any that took it with others of its bundle. An expunging whose key names no column of the one given may have reached
 *  the same rows, which nothing left of them can tell, and is not returned. The key is formed as `expunge` takes one.
 *  A whole number is one value, given as a number or as a bigint; a number and a text that writes it are two values
 *  here, though `expunge` may match a row by either.
 *  Only the table's own tombstones are read, however many the scope holds. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const tombstonesFor: (
  store: PackageStore,
  table: TableDeclaration,
  key: Row,
  after: number,
  limit: number,
) => Outcome<{ readonly tombstones: readonly Tombstone[]; readonly next: number }, TableUnreachable | RowMalformed> =
  tombstonesForImpl;

// ---- locked copies ----

/** What an asking says of what its work removes: what it is `over`, as `askHold` takes it; the `ground`, left out where
 *  a schedule clears it; the bundles `about` whose holds may refuse it too; whose `own` a thing is that its member alone
 *  ever saw; the document whose removal it `follows`; and `unseen`, where whoever removes it doesn't see all it is over,
 *  so that no hold on that refuses it. */
export type HoldAsking = {
  readonly over: WholeStore | OneBundle;
  readonly ground?: ExpungeGround["ground"];
  readonly about?: readonly Id<string>[];
  readonly own?: { readonly member: Actor; readonly thing: string };
  readonly follows?: Id<string>;
  readonly unseen?: boolean;
};

/** Asks as `askHold` does, saying more; given as a function, anew at each asking, since whose a thing is may change
 *  meanwhile. The work is told too whether a judge of locks was asked. One that `follows` a removal is never refused: it
 *  goes for good if that did, and else is locked. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const askHoldOf: <T>(
  store: PackageStore,
  asking: HoldAsking | (() => HoldAsking),
  work: (hold: HoldAnswer, isJudged: boolean) => T,
) => Promise<T> = askHoldOfImpl;

/** An asking as it is judged; one over the whole of a project's store is over that project. */
export type LockAsked = {
  readonly over: WholeStore | OneBundle;
  readonly about: readonly Id<string>[];
  readonly own: NonNullable<HoldAsking["own"]> | null;
  readonly ground: ExpungeGround["ground"] | null;
};
/** No hold stands; or one does, and this goes for good, is locked, or is covered so that it is refused as confidential;
 *  or it can't be told, which refuses too. */
export type LockJudged = "no_hold" | "free" | "locked" | "covered" | "unknown";
/** Judges an asking, and writes nothing. One that fails is `unknown`. */
export type LockJudge = (asked: LockAsked) => Promise<LockJudged>;
/** A judge of locks is already registered. */
export type LocksRegistered = "locks_registered";
/** Takes the database handle and the judge that every asking but a purge's goes to from now on, and registers it. */
export const registerLocks: (store: Store, judge: LockJudge) => Outcome<true, LocksRegistered> = registerLocksImpl;

/** Says, in the commit that lets a file go, which it is, `of` what thing's id, and whether it is that thing's whole file
 *  or a part. A file destroyed whole takes every locked thing that has it, whole or as a part; one part takes none. */
export const fileGoes: (
  tx: Transaction,
  file: { readonly digest: Sha256Hex; readonly of: string; readonly isWhole: boolean },
) => void = fileGoesImpl;

/** Whether a locked copy names the file, whose bytes then stay; with `null`, whether any copy stands. */
export const isLocked: (store: PackageStore, digest: Sha256Hex | null) => boolean = isLockedImpl;

/** Drops the oldest copies, so many rows at most, and answers whether more are left; `null`, and none, while a hold stands
 *  or it can't be told. */
export const releaseLocked: (store: PackageStore, most: number) => Promise<boolean | null> = releaseLockedImpl;

/** Destroys what is locked of a document or a thing by its id, on a ground other than confidential, and has what follows
 *  go for good. The caller refuses the id of anything wider, as a project or an action. */
export const destroyLocked: (tx: Transaction, id: string, ground: ExpungeGround, by: Actor) => void = destroyLockedImpl;

/** A commit that expunged something while a hold stood, or may have, and locked it or rested on its being unlawful to
 *  hold: what it was asked `about`, by id, and in which project's store. */
export type HeldRemoval = {
  readonly project: Id<string> | null;
  readonly about: readonly string[];
  readonly ground: ExpungeGround["ground"] | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly isLocked: boolean;
};
/** The removals after a position (0 for the start), of every scope, as `tombstones` pages. */
export const removedWhileHeld: (
  store: PackageStore,
  after: number,
  limit: number,
) => { readonly removed: readonly HeldRemoval[]; readonly next: number } = removedWhileHeldImpl;

/** The one reader of locked copies, held by the package the composition root names. */
export type LockedReader = Branded<object, "LockedReader">;
/** One is named already; the detail names its package. */
export type LockedReaderNamed = "locked_reader_named";
/** Takes the database handle, the package that takes copies out for a lawyer, and the tables of the class `never` whose
 *  values it is given, as they hold people's words and no secret; and returns its reader. One is named, once. Whether a
 *  call may read is judged before, and what `leaves_locked` is for the reader to hold back. */
// canon:5q5z28 — A package's tables are private by default; exposing one widens its interface and must be justified
export const nameLockedReader: (
  store: Store,
  consumer: PackageName,
  told: readonly { readonly owner: PackageName; readonly table: string }[],
) => Outcome<LockedReader, LockedReaderNamed, { readonly heldBy?: PackageName }> = nameLockedReaderImpl;

/** A commit that locked something: by `ids` what its removal was of, none where it was asked over the whole store; the
 *  files it let go, `of` what each; how many `rows`. What a schedule cleared has no `ground`. */
export type LockedRemoval = {
  readonly removal: number;
  readonly at: Instant;
  readonly by: Actor;
  readonly project: Id<string> | null;
  readonly ground: "confidential" | null;
  readonly ids: readonly string[];
  readonly files: readonly { readonly digest: Sha256Hex; readonly of: string }[];
  readonly rows: number;
};
/** Those made at an instant or later, after a number (0 for the start), paged as `tombstones`. */
export const lockedRemovals: (
  reader: LockedReader,
  from: Instant,
  after: number,
  limit: number,
) => { readonly removals: readonly LockedRemoval[]; readonly next: number } = lockedRemovalsImpl;

/** A row as it was, and its table with the class it has now, `null` where no bound package declares it. `values` is
 *  `null` for such a one, and for a table of the class `never` that wasn't named. */
export type LockedCopy = {
  readonly from: { readonly owner: PackageName; readonly table: TableName; readonly exportClass: ExportClass } | null;
  readonly key: readonly string[];
  readonly values: Row | null;
};
/** The rows of one removal, in the order they went, paged as `tombstones`, and as `exportRows` by size. */
export const lockedRows: (
  reader: LockedReader,
  removal: number,
  after: number,
  limit: number,
) => { readonly rows: readonly LockedCopy[]; readonly next: number } = lockedRowsImpl;

// ---- purge ----

/** Purge every declared table's rows in every scope. */
export type WholeStore = { readonly form: "whole" };
/** Purge only the rows keyed to one bundle. */
export type OneBundle = { readonly form: "bundle"; readonly bundle: Id<string> };

/** Asks whether a hold stands: for the whole store, whether any hold is in place; for one bundle, whether it is
 *  under a hold or its project cannot be determined. Answers `null` when it cannot tell. Asked by a purge and by an
 *  expunging, more than once where the storage object changes meanwhile, so it writes nothing. Registered by the
 *  package that owns holds. */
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
/** A hold stands over what would be purged, or expunged as confidential. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
export type HoldInPlace = "hold_in_place";
/** The hold could not be asked: no check is registered, or it could not tell. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
export type HoldUnknown = "hold_unknown";

/** Takes the database handle, the store's name as confirmation, and the target, and clears the rows of every table
 *  declared with purge `clear`: all of them, or those whose bundle column names the bundle. A package's tables are
 *  cleared in the order it declares them. It never clears an exempt table, the id ledger or a tombstone. Each scope
 *  keeps, in the same commit, when it was purged and which of its tables lost rows (`lastWholePurge`, `exportPurges`).
 *  Returns the report once every table it clears is cleared. */
// canon:0c6kn6 — Purge
// canon:a19qth — Purge clears declared tables only, and names the store it clears
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const purge: (
  store: Store,
  confirm: StoreName,
  target: WholeStore | OneBundle,
) => Promise<Outcome<PurgeReport, NameMismatch | HoldInPlace | HoldUnknown>> = purgeImpl;

/** Takes a package's handle and returns when a purge of the whole store last cleared the package's scope, or `null`
 *  when none ever has. The instant is the store's own, written in the purge's commit and cleared by none, so nothing a
 *  package does moves it. */
// canon:0c6kn6 — Purge
export const lastWholePurge: (store: PackageStore) => Instant | null = lastWholePurgeImpl;

/** Takes a package's handle and returns how many purges have changed the package's scope: each of the whole store, and
 *  each of one bundle that cleared a row of any table there, whosever. It only grows, so a package that kept what it
 *  read knows by it that some of that may have been cleared since. That the number changed says that something was
 *  purged, so it is told to nobody. */
// canon:0c6kn6 — Purge
export const purgesSoFar: (store: PackageStore) => number = purgesSoFarImpl;

// ---- the export ----

/** The one reader of every declared table, held by the package the composition root names. It reads and never writes a
 *  row of one. */
export type Exporter = Branded<object, "Exporter">;

/** An exporter is already named; the detail names the package. */
export type ExporterNamed = "exporter_named";

/** Takes the database handle and the package that exports the record, and returns the reader that package is given.
 *  One is named, once; while none is, no table is read but by its owner. Whether a call may export is judged before. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:5q5z28 — A package's tables are private by default; exposing one widens its interface and must be justified
export const nameExporter: (
  store: Store,
  consumer: PackageName,
) => Outcome<Exporter, ExporterNamed, { readonly heldBy?: PackageName }> = nameExporterImpl;

/** A declared table as an export states it: the last step of its migrations, which its rows are in the shape of, the
 *  columns they are read in the order of, and what it is rebuilt from (empty for a table that cannot be). */
export type ExportedTable = {
  readonly owner: PackageName;
  readonly table: TableName;
  readonly exportClass: ExportClass;
  readonly step: number;
  readonly key: readonly string[];
  readonly derivedFrom: readonly (TableName | PackageName)[];
};

/** Returns every table the bound packages keep in a scope, in the order declared, those whose rows do not travel among
 *  them, and none of the store's own. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:4e3p4d — In corpus export each scope exports its part, and the verifier checks hashes across the whole
export const exportTables: (exporter: Exporter, scope: Scope) => readonly ExportedTable[] = exportTablesImpl;

/** No bound package keeps a table of that name in that scope. */
export type TableUnknown = "table_unknown";
/** No reader of an export is given the table's rows: its class is `never` or `leaves_locked`, or it is derivable and
 *  travels as its rule. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export type RowsWithheld = "rows_withheld";
/** The position given is not one a page of that table answered. */
export type PositionMalformed = "position_malformed";
/** The limit given is not a positive whole number. */
export type LimitMalformed = "limit_malformed";

/** One page of a table's rows: the table's class, which marks every row of it; the rows, each with every column
 *  (`write_order` included); the position to read the next page after, or `null` when no row remains; and `moves`, which
 *  has grown wherever a row of the table was removed, or given another place in the order its rows are read in, since an
 *  earlier page was read. A row that moved from ahead of the reading to behind it is in no page, and one that moved the
 *  other way is in two: where the last page gives another count than the first, the table is read again from its start,
 *  or whoever reads the copy is told. A row added, or changed in its place, does not count, nor is one seen that an
 *  `OR REPLACE` removed for a value it held outside its primary key.
 *
 *  `writes` has grown wherever anything was written in the table since, a row added or changed in its place too, or a
 *  migration run: while it is the same (`exportWrites`), every page read at it stands as it was read. It does not tell
 *  how much was written. Counting begins with the first reading of a table's first page and does not end with the
 *  export: from then on every row written in the table costs a look-up of its count. Both are `null` for a full-text
 *  table, of which they can't be told, and `writes` for one the storage object does not hold yet. */
export type ExportedRows = {
  readonly exportClass: Exported | AdministratorsOnly;
  readonly rows: readonly Row[];
  readonly next: string | null;
  readonly moves: number | null;
  readonly writes: number | null;
};

/** Takes the position to read after (`null` for the start) too, and returns the table's next rows in the order of its
 *  primary key, else its declared key, else that the engine keeps its rows in, which also orders rows of one key. A page
 *  holds at most the limit, at most 1,000 rows, and at most 256 KiB of values, save a single larger row, which travels
 *  alone. While the table does not change, one position and limit always answer the same page, so each is read, checked
 *  and resumed alone. In the project scope it reads the rows of every project the storage object holds. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
export const exportRows: (
  exporter: Exporter,
  scope: Scope,
  owner: PackageName,
  table: string,
  after: string | null,
  limit: number,
) => Outcome<ExportedRows, TableUnknown | RowsWithheld | PositionMalformed | LimitMalformed> = exportRowsImpl;

/** How the `writes` of a table stand now. */
export type ExportedWrites = { readonly owner: PackageName; readonly table: TableName; readonly writes: number };

/** How the `writes` of every table of a scope stand whose rows travel and of which a page was ever read, where any is
 *  told. It reads no row of them, and writes nothing. The tables whose every page was read at the count they have now
 *  stand together as they were read, at this one moment. */
export const exportWrites: (exporter: Exporter, scope: Scope) => readonly ExportedWrites[] = exportWritesImpl;

/** A tombstone as it travels, with the class of the table it stands in and, in the project scope, the project it was
 *  left in (`null` in any other), and without what the litigation hold's check answered: whoever reads the export may
 *  not see what the hold was placed on. */
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export type ExportedTombstone = Omit<Tombstone, "hold"> & {
  readonly exportClass: Exported | AdministratorsOnly;
  readonly project: Id<string> | null;
};

/** One page of a scope's tombstones: those that travel, and how many more it passed over as withheld. */
export type ExportedTombstones = {
  readonly tombstones: readonly ExportedTombstone[];
  readonly withheld: number;
  readonly next: number | null;
};

/** Returns the scope's next tombstones, every project's in the project scope, in the order written, after a position (0
 *  for the start; `next` is `null` at the end). A page passes over at most the limit, and at most 1,000. A tombstone in a table whose class is `never` or `leaves_locked`, or that no bound package declares, is
 *  withheld and counted, since its key alone may tell what never leaves, or leaves only locked. */
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
// canon:xvmk0h — A source's records are exempt from purge and never leak
export const exportTombstones: (
  exporter: Exporter,
  scope: Scope,
  after: number,
  limit: number,
) => Outcome<ExportedTombstones, LimitMalformed> = exportTombstonesImpl;

/** A purge as it changed one scope: its form, its instant, and the tables there that lost rows. It names no bundle and
 *  counts nothing. */
// canon:0c6kn6 — Purge
export type ExportedPurge = {
  readonly form: PurgeReport["form"];
  readonly at: Instant;
  readonly tables: readonly { readonly owner: PackageName; readonly table: TableName }[];
};

/** Returns the scope's next purges after a position (0 for the start), at most 1,000, in the order they ran, with the
 *  position to read on after, which also tells a later purge from these. None remain once a page holds none. One of the
 *  whole store is given whether or not it cleared a row; one of a bundle only where it cleared a row of a table it names.
 *  A table whose class is `never` or `leaves_locked`, or that no bound package declares, is left out, since that its rows
 *  were cleared tells that it held some. In the project scope it is of every project the storage object holds. */
// canon:0c6kn6 — Purge
// canon:xvmk0h — A source's records are exempt from purge and never leak
export const exportPurges: (
  exporter: Exporter,
  scope: Scope,
  after: number,
  limit: number,
) => Outcome<{ readonly purges: readonly ExportedPurge[]; readonly next: number }, LimitMalformed> = exportPurgesImpl;

/** The number the sequential ids of one prefix and year go on from in a copy put back. */
export type IdFloor = { readonly prefix: string; readonly year: number; readonly from: number };

/** Returns, for every sequential kind of id a bound package declares and every year in which this instance issued or
 *  recorded an id of any kind, a number past every one the ledger holds of that prefix and year, so that a copy put back
 *  issues none of them again. The ledger knows of ids whose rows were removed or never leave, and what it holds is not
 *  told: each number stands at a whole hundred, plus one, and always past the first, so it says no more than how many
 *  hundreds were issued, and not whether any was. An opaque id has none: one whose row does not travel is not told of,
 *  and would be drawn again only by a chance of one in 36 to the sixteenth power. */
// canon:bj5zn3 — An id is unique within one instance and never reissued
// canon:xvmk0h — A source's records are exempt from purge and never leak
export const exportIdFloors: (exporter: Exporter) => readonly IdFloor[] = exportIdFloorsImpl;

// ---- putting a copy back ----
//
// Whether the export was checked, and whether the call may put one back, is judged before it reaches here.

/** The one writer of every declared table, held by the package the composition root names. It writes only while a
 *  restoration it opened is open. */
export type Restorer = Branded<object, "Restorer">;

/** A restorer is already named; the detail names the package. */
export type RestorerNamed = "restorer_named";

/** Takes the database handle and the package that puts a copy back, and returns its writer. One is named, once. */
// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
// canon:5q5z28 — A package's tables are private by default; exposing one widens its interface and must be justified
export const nameRestorer: (
  store: Store,
  consumer: PackageName,
) => Outcome<Restorer, RestorerNamed, { readonly heldBy?: PackageName }> = nameRestorerImpl;

/** Takes the tables whose rows are to be put back, and returns whether the copy is new and empty for them: no declared
 *  table whose class is neither `never` nor `leaves_locked`, and none of those given, holds a row in any scope, the
 *  ledger holds no id, and nothing was ever expunged or purged. Any other table whose rows never leave, or leave locked,
 *  is passed over, since a package may write one as it starts. One given is not, its class having become one of those two
 *  since the copy was taken: what its owner wrote there is neither lost under the rows put back nor mixed with them. */
// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
export const isNewCopy: (restorer: Restorer, tables: readonly Omit<RestoredTable, "step">[]) => boolean = isNewCopyImpl;

/** A declared table as the restorer sees it: its scope and what an export states of it here, and whether the store makes
 *  it again by itself, as it does a full-text index of another table's rows. */
export type RestorableTable = ExportedTable & { readonly scope: Scope; readonly madeByStore: boolean };

/** Every table the bound packages keep in every scope, in the order declared. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const restorableTables: (restorer: Restorer) => readonly RestorableTable[] = restorableTablesImpl;

/** A table whose rows are to be put back: where it belongs, and the step of its migrations its rows are in the shape
 *  of. */
export type RestoredTable = {
  readonly scope: Scope;
  readonly owner: PackageName;
  readonly table: string;
  readonly step: number;
};

/** The copy is not new and empty for the tables given (`isNewCopy`), or a restoration was opened in it already. */
export type CopyNotEmpty = "copy_not_empty";
/** The table's rows are in the shape of a step its owner does not declare yet: they were taken by a later release. The
 *  detail names the table. */
export type TableNewer = "table_newer";
/** The table is made from what it is rebuilt from, and takes no rows. The detail names the table. */
export type TableDerived = "table_derived";

/** Takes the tables whose rows are to be put back and the floors of the ids, and opens the restoration; or refuses, and
 *  nothing is changed. A table whose rows are of an earlier step is made again, empty, as that step left it, and
 *  `closeRestoration` runs the steps after it over the rows, as an update would have; meanwhile binding its package runs
 *  none of them. The sequential ids of each floor go on from it. One restoration is ever opened in a copy, and it stays
 *  open, over restarts, until it is closed. */
// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
// canon:h6t7f0 — Every change to a package's tables ships with its migration
// canon:bj5zn3 — An id is unique within one instance and never reissued
export const openRestoration: (
  restorer: Restorer,
  tables: readonly RestoredTable[],
  floors: readonly IdFloor[],
) => Outcome<true, CopyNotEmpty | TableUnknown | TableNewer | TableDerived, { readonly table?: RestoredTable }> =
  openRestorationImpl;

/** No restoration is open; or, for a page not put back before, the one that is open is being closed. */
export type RestorationClosed = "restoration_closed";
/** The page does not follow the last one put back of its table, or of its scope's tombstones. */
export type PageOutOfOrder = "page_out_of_order";

/** Takes whom the writes are attributed to, a table the restoration was opened with, a page's number and its rows as an
 *  export carries them, and adds them, all or none, in the commit that keeps the number; or answers that a page of that
 *  number was put back already, comparing nothing. Pages are put back from 0, and one may be empty. Each row names every
 *  column the table has, `write_order` included; a generated column is made again. The number the engine keeps a row by
 *  is not kept, but in a column that declares it. An id of a kind a bound package declares, held in a column of the
 *  table's key or in its bundle column, is recorded in the ledger, so it is never allocated here. A row that names
 *  another column or lacks one, holds a value the engine cannot, or that the table's own constraints refuse is
 *  `row_malformed`. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
// canon:bj5zn3 — An id is unique within one instance and never reissued
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const restoreRows: (
  restorer: Restorer,
  attribution: Attribution,
  table: Omit<RestoredTable, "step">,
  page: number,
  rows: readonly Row[],
) => Outcome<Appended | AlreadyHeld, RestorationClosed | TableUnknown | PageOutOfOrder | RowMalformed> =
  restoreRowsImpl;

/** Adds a page of a scope's tombstones in their order, as `restoreRows` adds rows, recording the ids their keys hold.
 *  What the litigation hold's check answered did not travel, so each reads as asked of the whole store and not told. */
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const restoreTombstones: (
  restorer: Restorer,
  attribution: Attribution,
  scope: Scope,
  page: number,
  tombstones: readonly ExportedTombstone[],
) => Outcome<Appended | AlreadyHeld, RestorationClosed | PageOutOfOrder> = restoreTombstonesImpl;

/** For each table of an open restoration, and for each scope's tombstones, how many pages were put back and how many
 *  rows or tombstones they held. */
export type RestoredSoFar = {
  readonly tables: readonly (Omit<RestoredTable, "step"> & { readonly pages: number; readonly rows: number })[];
  readonly tombstones: readonly { readonly scope: Scope; readonly pages: number; readonly held: number }[];
};

/** How far the open restoration has come, or `null` when none is open. */
export const restoredSoFar: (restorer: Restorer) => RestoredSoFar | null = restoredSoFarImpl;

/** Something else wrote in the copy meanwhile: in a table that travels or takes rows, a row was added, changed or
 *  removed, though as many may be held; or a scope's tombstones are not as many. Of a full-text table that keeps its own
 *  text, which no trigger watches, a purge or a package's statement counts that wrote and names the table, or one with a
 *  trigger that names it. The restoration stays open: the copy is to be discarded, and another made. */
export type CopyDisturbed = "copy_disturbed";

/** Closes the restoration, as much as one call may: it is called until it answers `true`; `false` says that it goes on.
 *  Every call first holds every table that travels or took rows, and every scope's tombstones, to what was put back, so
 *  what anything else wrote between two calls is found too. Then it runs each table's outstanding migrations over its
 *  rows, in the order declared, and after them makes every full-text index of another table's rows again, so many rows
 *  at a time.
 *
 *  What a call did stays done once it returned, and a restart goes on after it. The platform keeps what is written
 *  without a pause together: a call broken off leaves nothing, and calls made without an `await` between them are kept,
 *  or lost, as one. Until it is closed no further page is put back, one table's rows may be in the shape of a later step
 *  than another's, and an index may give a part of its rows: nothing else is to run over the copy. A refusal undoes
 *  nothing done before it. After `migration_failed` the tables brought forward stay so and the step that failed changed
 *  nothing; asked again, it tries that step again.
 *
 *  `work` is what one call does at most, in rows: those in the tables whose steps it runs, and those it indexes, where a
 *  row counts for more the more bytes its text and blobs hold; left out, a figure well within one stretch of storage
 *  work. One step of one table is never divided, and has a call of its own where its table holds more. Only the
 *  migration's own statements bound it, as in an update of an installed team, where all of a package's outstanding steps
 *  run in one commit.
 *
 *  Tables rebuilt from others, but for such indexes, are empty until their owners rebuild them (`OwnerRebuild`). */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
export const closeRestoration: (
  restorer: Restorer,
  work?: number,
) => Outcome<boolean, RestorationClosed | CopyDisturbed | MigrationFailed> = closeRestorationImpl;

/** What one package does over its own tables once a team's copy is put back, which its contract offers: the tables it
 *  rebuilds, by name, being every one of its own that states what it is derived from, but for a full-text index of
 *  another table's rows; and the work, which takes a position (`null` at first), does as much as one call may and returns
 *  the position to go on from, or `null` when done. The rows it reads are the ones put back. The same work starts again
 *  what the owner keeps in a table whose rows never leave and cannot do without, as the last number given of a count.
 *  Asked again from any position it returned, or from the start, it comes to the same. `inPart` names those of its
 *  tables whose rows never leave that the work gives a part of their rows again, from rows that did leave. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export type OwnerRebuild = {
  readonly owner: PackageName;
  readonly tables: readonly string[];
  readonly inPart?: readonly string[];
  readonly rebuild: (after: string | null) => string | null;
};

// ---- what an exported row names, as its owner reads it ----

/** A file a row names by the digest of its bytes: one in a file store, with the size its writer stated (`null` when it
 *  states none), or a text the record holds in a row of its own. No exported row names a derived file, which is made
 *  again where the row goes. */
// canon:nh7zae — A stored digest is of the stored bytes
export type NamedBytes =
  | {
      readonly held: "file";
      readonly files: CapturedFiles | PublishedFiles | ImportedFiles;
      readonly sha256: Sha256Hex;
      readonly size: number | null;
    }
  | { readonly held: "text"; readonly sha256: Sha256Hex; readonly size: number | null };

/** One entry of an item's history: the item, the entry's own key, its place counted from 1 without a gap, and the key
 *  of the entry it was written over, or `null` for the first. */
export type HistoryEntry = {
  readonly item: string;
  readonly entry: string;
  readonly place: number;
  readonly base: string | null;
};

/** What one row says that a check follows: the bytes it names; the texts it holds, each under its digest; the parts, in
 *  order, a whole file's bytes are held in, each a captured file (the list last stated for a whole governs, by
 *  `listing`; an empty one says the bytes are held whole); the history entries it is; and the entry it says an item now
 *  stands at. A list with nothing is empty. */
export type RowNames = {
  readonly names: readonly NamedBytes[];
  readonly texts: readonly { readonly sha256: Sha256Hex; readonly text: string }[];
  readonly wholes: readonly {
    readonly sha256: Sha256Hex;
    readonly listing: number;
    readonly parts: readonly Sha256Hex[];
  }[];
  readonly history: readonly HistoryEntry[];
  readonly standsAt: readonly { readonly item: string; readonly entry: string }[];
};

/** What the rows of a table may say, by the list of `RowNames` that holds it. */
export type RowSays = keyof RowNames;

/** One table's reading, as its owner states it: which lists of `RowNames` its rows may fill, empty for a table whose
 *  rows say nothing a check follows; and the reader, which takes a row as an export carries it and the scope it was
 *  read in, and answers what it says, or `null` for a row it cannot read. A row that fills a list `says` leaves out
 *  counts as one it cannot read. A row is read in the shape of every step the table has had, so one of an earlier step,
 *  which lacks a later column, is read too: a copy taken by an earlier release is checked by a later one. Pure, so that
 *  whoever sends an export and whoever receives it read a row alike. */
export type TableReading = {
  readonly says: readonly RowSays[];
  readonly read: (row: Row, scope: Scope) => RowNames | null;
};

/** The reading of a table whose rows name no file, text or history: it says nothing of any row. */
export const SAYS_NOTHING: TableReading = SAYS_NOTHINGImpl;

/** Takes a word for what the table's rows are versions of, the column naming the one a row is a version of, the column
 *  holding the version's number, and the lowest number a row of it can hold (1 unless given), and returns the reading
 *  of a table with one row for each version, each written over the one before: a row is one entry of its item's
 *  history, in the version's place, and names no file or text. The item is the word and the name joined by a colon,
 *  which is all that tells two tables' histories apart: nothing checks the word, so its caller chooses one no other
 *  table's reading uses, in any package. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const versionsReading: (of: string, item: string, version: string, first?: number) => TableReading =
  versionsReadingImpl;

/** What a tombstone accounts for, so that its absence is no fault: the items some of whose history entries were
 *  removed, and the texts. */
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export type MarkerAccounts = { readonly items: readonly string[]; readonly texts: readonly Sha256Hex[] };

/** One package's statement about its own tables, which its contract offers: a reading for every table whose rows
 *  travel, by the table's name, one whose rows say nothing included; and a reader of what a tombstone in one of its
 *  tables accounts for. A table whose rows never leave, leave locked, or travel as its rule, has none. Pure, as
 *  every reader here. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export type OwnerReadings = {
  readonly owner: PackageName;
  readonly tables: Readonly<Record<string, TableReading>>;
  readonly accounts: (marker: ExportedTombstone) => MarkerAccounts;
};

// ---- what leaves locked, as its owner answers it ----

/** One row that is to be locked, as one member may see it: its table, by its name; a key, the same for every member who
 *  may see the row, by which it is told whether it is in anybody's part; and the row, without what that member may not
 *  see, and without a word that anything is left out. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export type LockedRow = { readonly table: string; readonly key: string; readonly row: Row };

/** What one package offers of its tables of the class `leaves_locked`, which its contract gives. `seen` takes the
 *  context of a call made for one member, who may be away, `kernel/ops`' own (`Call`), answers as in a session of
 *  theirs, and answers every row that member may see, at once, whole and awaiting nothing, so that all that is locked
 *  is of one instant. `seesAny`, where a package gives it, answers whether one of those rows says something beside its
 *  key, and stops at the first; it is for whoever asks no more than that, at each look. `expungings` answers how many
 *  rows were ever expunged of these tables, and, where a purge of one bundle clears rows of any, how many purges there
 *  were besides (`purgesSoFar`), by which it is known that what was read before is to be read anew. `putBack` takes
 *  rows as `seen` answered them, whoever they were for, and the instant their part was opened, and writes them into
 *  its tables in one transaction of its own, keeping what is held there: the same rows again change nothing, and what
 *  two parts say of one row is put together, but nothing comes back that was expunged there, or that another part says
 *  was expunged. It answers how many of them it couldn't read, which it leaves out. What it puts back is seen by
 *  nobody who couldn't have seen it where it came from, unless a member's act here has shown its document to more
 *  members since. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export type OwnerLocked<Call> = {
  readonly owner: PackageName;
  readonly seen: (call: Call) => readonly LockedRow[];
  readonly seesAny?: (call: Call) => boolean;
  readonly expungings: () => number;
  readonly putBack: (rows: readonly LockedRow[], opened: Instant) => number;
};

// ---- files ----

/** The files the team captured. */
export type CapturedFiles = "captured";
/** The files the team published, which stay, but for cause (`FilesStand`). */
export type PublishedFiles = "published";
/** The files the system made from captured ones, such as a safe view or the picture of a page as it looked: none is
 *  ever taken for a capture. Each package that makes some keeps them in a space of its own, so that one that removes a
 *  file no row of its own names never removes another's, though both made the same bytes. */
// canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
export type DerivedFiles = "derived";
/** The files another team published and this team brought in, held as that team made them: none is ever taken for a
 *  capture or for this team's own publication. */
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export type ImportedFiles = "imported";
/** Which of a team's four file stores: they are never mixed, even where one bucket holds them all. */
// canon:ddhejm — Three storage roles: the record, blobs and bulk
export type FileKind = CapturedFiles | PublishedFiles | DerivedFiles | ImportedFiles;

/** A team's captured files, its published files, those it imported or those one package derived from captured ones, held
 *  outside the record by the digest of their bytes: what is read under a digest was put under it as the bytes it is the
 *  digest of. Opened by the composition root alone, which gives each to the package that owns those files. */
// canon:ddhejm — Three storage roles: the record, blobs and bulk
export type FileStore = Branded<object, "FileStore">;

/** Takes the name of a team's store, a kind, a digest and, for a derived file alone, the package that keeps it, and
 *  returns the key the file is held under in its bucket.
 *  The main program composes every file's key here, and gives a worker of the fleet the key beside the digest: a worker
 *  composes none.
 *  The name comes from the installed instance's bindings, never from a file. A digest that is not one, a derived file
 *  with no keeper, and a keeper of any other, are defects and throw. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
// canon:ye16js — No instance shares another's file stores
export const fileKey: {
  (name: StoreName, kind: Exclude<FileKind, DerivedFiles>, digest: Sha256Hex): string;
  (name: StoreName, kind: DerivedFiles, digest: Sha256Hex, keeper: PackageName): string;
} = fileKeyImpl;

/** Takes the runtime's binding of a bucket, the name of the team's store, a kind and, for the derived files alone, the
 *  package whose space of them it is, and returns that file store, or refuses a binding it cannot use. The derived
 *  files opened for no package, and any others opened for one, are a defect and throw. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
export const openFiles: {
  (binding: unknown, name: StoreName, kind: Exclude<FileKind, DerivedFiles>): Outcome<FileStore, BindingUnusable>;
  (binding: unknown, name: StoreName, kind: DerivedFiles, keeper: PackageName): Outcome<FileStore, BindingUnusable>;
} = openFilesImpl;

/** Takes a file store and returns which of the team's four it is, so that a package given the wrong one says so at
 *  startup and not at the first file. */
export const fileKindOf: (files: FileStore) => FileKind = fileKindOfImpl;

/** Takes a file store and returns the package whose space of derived files it is, or `null` for any other, so that a
 *  package given another's says so at startup, before it removes any. */
export const fileKeeperOf: (files: FileStore) => PackageName | null = fileKeeperOfImpl;

/** The file was stored. */
export type FileStored = "stored";
/** The file was already held; nothing was written. */
export type FileHeld = "held";

/** The bucket failed or could not be reached. Nothing is known of the file: it is neither held nor absent on this
 *  answer. */
export type FilesUnavailable = "files_unavailable";
/** No file is held under the digest. */
export type FileAbsent = "file_absent";
/** The bytes given are not those the digest is of; they are not held. */
export type DigestMismatch = "digest_mismatch";

/** Takes a file store, a digest and the bytes, and holds them under it, or refuses bytes that are not its own. */
// canon:ddhejm — Three storage roles: the record, blobs and bulk
export const putFile: (
  files: FileStore,
  digest: Sha256Hex,
  bytes: Uint8Array,
) => Promise<Outcome<FileStored | FileHeld, DigestMismatch | FilesUnavailable>> = putFileImpl;

/** A file being put in parts, as it stands after its last part: the digest it is put under, its parts so far with their
 *  sizes, the bytes so far, and what taking it up again needs. A plain JSON value: its owner keeps it between parts, in
 *  whichever run the next arrives, and gives it back through `parseFileUpload`, unchanged: the digest of the whole is
 *  taken up from it, so an upload altered between parts could put other bytes under the digest. Made only here. */
export type FileUpload = Branded<
  {
    readonly digest: Sha256Hex;
    readonly size: number;
    readonly parts: readonly { readonly size: number; readonly tag: string }[];
    readonly hash: Sha256Snapshot;
    readonly upload: string;
  },
  "FileUpload"
>;

/** A value given as an upload is seen not to be one the store made: its fields do not fit together. */
export type UploadMalformed = "upload_malformed";

/** Takes a value from outside, such as a stored upload, and returns it as an upload, or refuses it. */
export const parseFileUpload: (value: unknown) => Outcome<FileUpload, UploadMalformed> = parseFileUploadImpl;

/** Takes a file store and the digest of a whole file, and begins putting it in parts, or answers that it is held. An
 *  upload neither completed nor abandoned holds its parts until the platform drops them. */
export const beginFile: (
  files: FileStore,
  digest: Sha256Hex,
) => Promise<Outcome<FileUpload | FileHeld, FilesUnavailable>> = beginFileImpl;

/** The fewest bytes a part may hold, save a file's last: 5 MiB. */
export const FILE_PART_MIN = FILE_PART_MINImpl;

/** The part cannot follow those put. A file's parts are all of one size, at least `FILE_PART_MIN`, save its last, which
 *  is no larger and never empty; and are at most 10,000. */
export type PartMalformed = "part_malformed";
/** The bucket no longer holds the upload, or holds a part other than as recorded: the file is begun again. */
export type UploadLost = "upload_lost";

/** Takes a file store, an upload as it stood after its last part, and the next part's bytes, and puts the part,
 *  returning the upload as it now stands. Nothing is held under the digest yet. A part whose answer was lost is put
 *  again from the same upload. */
export const putFilePart: (
  files: FileStore,
  upload: FileUpload,
  bytes: Uint8Array,
) => Promise<Outcome<FileUpload, PartMalformed | UploadLost | FilesUnavailable>> = putFilePartImpl;

/** Takes a file store and an upload whose parts are all put, and holds the whole file under its digest, or, where the
 *  parts in order are not the digest's bytes, abandons the upload and refuses; while the bucket cannot be reached to
 *  abandon it, it answers only that. Completing one already completed answers
 *  that the file is held. An empty file has no part and is put whole. */
export const completeFile: (
  files: FileStore,
  upload: FileUpload,
) => Promise<Outcome<FileStored | FileHeld, DigestMismatch | UploadLost | FilesUnavailable>> = completeFileImpl;

/** Takes a file store and an upload, and drops the parts it holds. One already gone is accepted. */
export const abandonFile: (files: FileStore, upload: FileUpload) => Promise<Outcome<true, FilesUnavailable>> =
  abandonFileImpl;

/** Takes a file store and a digest, and returns whether a file is held under it, or `null` when the bucket cannot
 *  tell. */
export const hasFile: (files: FileStore, digest: Sha256Hex) => Promise<boolean | null> = hasFileImpl;

/** Takes a file store and a digest, and returns the size in bytes of the file held under it. */
export const fileSize: (
  files: FileStore,
  digest: Sha256Hex,
) => Promise<Outcome<number, FileAbsent | FilesUnavailable>> = fileSizeImpl;

/** The range does not begin at a byte the file holds, or is not an offset of zero or more and a length of one or more,
 *  both whole numbers. */
export type RangeMalformed = "range_malformed";

/** Takes a file store, a digest and a range, and returns those bytes with the whole file's size, reading no other byte.
 *  A range past the file's end is cut there. */
export const readFile: (
  files: FileStore,
  digest: Sha256Hex,
  range: { readonly offset: number; readonly length: number },
) => Promise<
  Outcome<{ readonly bytes: Uint8Array; readonly size: number }, FileAbsent | RangeMalformed | FilesUnavailable>
> = readFileImpl;

/** The store is of published files, which stay, but for a document destroyed as unlawful to hold, with what was made
 *  from it (`deletePublishedFile`), and those that nothing published ever named (`deleteUnnamedFile`). */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export type FilesStand = "files_stand";

/** Takes the captured, the imported or the derived files and a digest, and removes the file, returning whether one was
 *  held. It removes the bytes alone. Of a captured or an imported file the caller has expunged the rows that name it,
 *  which leaves the tombstone, and has seen that no other row names the same bytes; of a derived one, which is in the caller's own
 *  space, it has seen that no row of its own names it. It calls again until this accepts. The store keeps no list of
 *  uploads, and one still open keeps its parts and could hold the file again, so the caller first abandons every open
 *  upload of the digest (`abandonFile`). */
// canon:2fvj3r — Expunging
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const deleteFile: (
  files: FileStore,
  digest: Sha256Hex,
) => Promise<Outcome<boolean, FilesStand | FilesUnavailable>> = deleteFileImpl;

/** Takes the published files, a digest and the ground, and removes the file, returning whether one was held. It is for the
 *  one package that keeps published editions, and for one case alone: a document that is unlawful to hold, destroyed
 *  with any table or figure made from it, whose edition or docket entry stands without it. Any other ground, as one read
 *  back from a row may be, is refused, and the file stays. A file no edition or entry ever named is
 *  `deleteUnnamedFile`'s. The caller has the owner's signed act, has seen that no edition or docket entry carries the
 *  bytes still, but those the document was destroyed in, and abandons every open upload of the digest first, as for
 *  `deleteFile`. It calls again until this accepts. A store of any other files is a defect and throws. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const deletePublishedFile: (
  files: FileStore,
  digest: Sha256Hex,
  ground: UnlawfulToHold,
) => Promise<Outcome<boolean, GroundIncomplete | FilesUnavailable>> = deletePublishedFileImpl;

/** Takes the published files and a digest, and removes a file put there for an edition or a docket entry that was then
 *  refused, withdrawn, stopped or expunged before it was committed, or put there while a team's copy was put back that
 *  was then given up for another, returning whether one was held. It asks no ground, since nothing was published here.
 *  The caller, which alone knows the editions and the entries, has seen that none that was ever committed names the
 *  bytes, destroyed in it or not, and that no other act under way carries them, and abandons every open upload of the
 *  digest first, as for `deleteFile`. It calls again until this accepts. A store of any other files is a defect and
 *  throws. */
// canon:2fvj3r — Expunging
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export const deleteUnnamedFile: (files: FileStore, digest: Sha256Hex) => Promise<Outcome<boolean, FilesUnavailable>> =
  deleteUnnamedFileImpl;
