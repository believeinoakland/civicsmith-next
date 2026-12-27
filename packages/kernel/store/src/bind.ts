// Opening the store, and binding each package to it with its tables' migrations run.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type {
  BindingUnusable,
  BoundStore,
  Clock,
  EveryScopeDeclaration,
  EveryScopeStores,
  EveryScopeTaken,
  MigratingTable,
  MigrationFailed,
  PackageBound,
  PackageDeclaration,
  PackageName,
  PackageStore,
  PrefixTaken,
  ProjectScopes,
  Randomness,
  Scope,
  SourceUndeclared,
  Statement,
  Store,
  StoreName,
  TableDuplicated,
} from "../contract.ts";
import { asEngine, counted } from "./engine.ts";
import { canBeMadeAgain, isVirtual } from "./fulltext.ts";
import { countsUnwatched } from "./moves.ts";
import { accept, refuse } from "./outcome.ts";
import {
  APPEND_ONLY_MARK,
  columnsOf,
  Handle,
  MIGRATIONS,
  type PackageEntry,
  PERMIT,
  physicalName,
  prepare,
  restoredOf,
  rowNumberOf,
  SCOPES,
  StoreState,
  Unopened,
} from "./state.ts";
import { dropExposureViews, execute, MigratingToken, StatementState, write } from "./statements.ts";
import { TableDecl } from "./tables.ts";

export function openStore(
  binding: unknown,
  name: StoreName,
  clock: Clock,
  randomness: Randomness,
): Outcome<Store, BindingUnusable> {
  const engine = asEngine(binding);
  if (engine === null) return refuse("binding_unusable");
  return accept(new StoreState(counted(engine), name, clock, randomness) as unknown as Store);
}

export const writesSoFar = (store: Store): number => StoreState.of(store).engine.writes;

type BindRefusal = PackageBound | TableDuplicated | SourceUndeclared | MigrationFailed | PrefixTaken;
type BindDetail = { readonly heldBy?: PackageName };

/** Thrown inside a transaction to undo it when a migration fails. */
export class MigrationRefused extends Error {}

// Checks what binding a package asks against what is already bound: its name, its tables' names, what they are derived
// from and its id prefixes.
function admit(store: StoreState, entry: PackageEntry) {
  if (store.entry(entry.name) !== undefined) return refuse<BindRefusal, BindDetail>("package_bound");
  for (const table of entry.tables) TableDecl.of(table);
  const names = entry.tables.map((table) => table.name);
  if (new Set(names).size !== names.length) return refuse<BindRefusal, BindDetail>("table_duplicated");
  if (!everySourceStands(entry)) return refuse<BindRefusal, BindDetail>("source_undeclared");
  const own = new Map<string, unknown>();
  for (const kind of entry.idKinds) {
    const heldBy = store.prefixes.get(kind.prefix);
    if (heldBy !== undefined) return refuse<BindRefusal, BindDetail>("prefix_taken", { heldBy });
    const earlier = own.get(kind.prefix);
    if (earlier !== undefined && earlier !== kind)
      return refuse<BindRefusal, BindDetail>("prefix_taken", { heldBy: entry.name });
    own.set(kind.prefix, kind);
  }
  return null;
}

// Whether each table can be rebuilt from what it says it is derived from: another package, or tables of its own that
// themselves stand. Tables derived from each other never stand, since nothing would be left to rebuild them from.
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
function everySourceStands(entry: PackageEntry): boolean {
  const standing = new Set<string>();
  const stands = (source: string): boolean => (source.startsWith("@") ? source !== entry.name : standing.has(source));
  let before: number;
  do {
    before = standing.size;
    for (const table of entry.tables) if (table.derivedFrom.every(stands)) standing.add(table.name);
  } while (standing.size > before);
  return standing.size === entry.tables.length;
}

/** The steps of a table's migrations already run in a scope. */
export function stepsRun(store: StoreState, entry: PackageEntry, scope: Scope, table: string): number {
  const [row] = store.exec(
    `SELECT step FROM ${MIGRATIONS} WHERE package = ? AND scope = ? AND table_name = ?`,
    entry.name,
    scope,
    table,
  );
  return row === undefined ? 0 : Number(row.step);
}

// Keeps an append-only table as the store promises it: the `write_order` column, an index on it and on the key, and
// the guards that refuse every update, and every insert and delete made without the store's permit for that act on
// that table.
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:28aawv — The append-only surfaces
// canon:k297kf — Of two promotions at the same instant, the first written is the earlier
function guardAppendOnly(store: StoreState, physical: string, key: readonly string[], isLast: boolean): void {
  const columns = columnsOf(store, physical);
  if (columns.length === 0) return;
  if (!columns.includes("write_order")) {
    store.exec(`ALTER TABLE ${physical} ADD COLUMN write_order INTEGER`);
  }
  store.exec(`CREATE INDEX IF NOT EXISTS ${physical}__write_order ON ${physical} (write_order)`);
  if (isLast || key.every((column) => columns.includes(column)))
    store.exec(`CREATE INDEX IF NOT EXISTS ${physical}__key ON ${physical} (${key.join(", ")})`);
  for (const event of ["INSERT", "UPDATE", "DELETE"]) {
    const act = event.toLowerCase();
    const permitted = `SELECT 1 FROM ${PERMIT} WHERE target = '${physical}' AND act = '${act}'`;
    const when = event === "UPDATE" ? "" : ` WHEN NOT EXISTS (${permitted})`;
    store.exec(
      `CREATE TRIGGER IF NOT EXISTS ${physical}__append_only_${act} BEFORE ${event} ON ${physical}${when} BEGIN SELECT RAISE(ABORT, '${APPEND_ONLY_MARK}'); END`,
    );
  }
}

// What the object's schema holds, by name: each object's type, the table it belongs to and its statement.
type SchemaObject = { readonly type: string; readonly table: string; readonly statement: string };

// Reads the schema's objects from the row after the one given on.
function schemaOf(store: StoreState, after: number): ReadonlyMap<string, SchemaObject> {
  const rows = store.exec(
    "SELECT type, name, tbl_name, sql FROM sqlite_master WHERE rowid > ? AND name <> 'sqlite_sequence'",
    after,
  );
  return new Map(
    rows.map((row) => [
      String(row.name),
      { type: String(row.type), table: String(row.tbl_name), statement: String(row.sql) },
    ]),
  );
}

// The schema's row after which a statement can change what is not its table's. One that creates only adds rows, each
// numbered after the last, and one that adds a column to the table changes that table's row alone, so what stood before
// is not read again: a start makes hundreds of tables, and reading all of them for each costs more the more there are.
// Any other statement may change every object.
function changesAfter(store: StoreState, text: string, physical: string): number {
  const adds = new RegExp(`^\\s*(?:CREATE|ALTER\\s+TABLE\\s+${physical}\\s+ADD)\\s`, "i");
  if (!adds.test(text)) return 0;
  return Number(store.exec("SELECT max(rowid) AS last FROM sqlite_master")[0]?.last ?? 0);
}

// Whether migrations only make their table and give it columns. One that writes rows may give a row's values by the
// columns' places, so the table must have none but its declared columns while it runs.
const onlyShapes = (statements: readonly Statement[]): boolean =>
  statements.every((statement) => {
    const text = StatementState.of(statement).text.join(" ");
    return /^\s*(?:CREATE|ALTER)\s/i.test(text) && !/\bwrite_order\b/i.test(text);
  });

// The statement that makes an append-only table, given its `write_order` column at once. Added to a table that stands,
// a column makes the engine read its whole schema again, which grows with every table a start has made.
function withWriteOrder(text: string, physical: string): string {
  const opening = new RegExp(`^\\s*CREATE\\s+TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?${physical}\\s*\\(`, "i");
  return text.replace(opening, (found) => `${found}write_order INTEGER, `);
}

const sameObject = (was: SchemaObject | undefined, is: SchemaObject | undefined): boolean =>
  was?.type === is?.type && was?.table === is?.table && was?.statement === is?.statement;

/** What a migration's statement may not change in an append-only table: the columns it had. */
type AppendOnlyShape = { readonly before: readonly string[]; readonly after: readonly string[] };

// Whether a migration's statement changed only what belongs to the table it migrates: the table itself, its indexes
// and triggers, the views of the exposures it read, and a virtual table's own shadow tables. For an append-only table,
// a statement that drops it or one of its columns, or changes a trigger on it, is refused too.
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:mxqax7 — No package issues SQL directly; storage is reached only through the store's handle
function changedOnlyItsTable(
  store: StoreState,
  before: ReadonlyMap<string, SchemaObject>,
  after: ReadonlyMap<string, SchemaObject>,
  physical: string,
  views: readonly string[],
  appendOnly: AppendOnlyShape | null,
): boolean {
  const own = after.get(physical) ?? before.get(physical);
  const virtual = (): boolean =>
    own === undefined ? isVirtual(store, physical) : /^CREATE VIRTUAL TABLE/i.test(own.statement);
  const ours = (name: string): boolean => name === physical || (name.startsWith(`${physical}_`) && virtual());
  for (const name of new Set([...before.keys(), ...after.keys()])) {
    const was = before.get(name);
    const is = after.get(name);
    if (sameObject(was, is)) continue;
    const changed = is ?? was;
    if (changed === undefined) continue;
    if (changed.type === "view" && was === undefined && views.includes(name)) continue;
    if (changed.type === "table" ? !ours(name) : !ours(changed.table)) return false;
    if (appendOnly !== null && changed.type === "trigger") return false;
  }
  return appendOnly === null || appendOnly.before.every((column) => appendOnly.after.includes(column));
}

/** Runs a table's outstanding migrations in one scope up to a step, in order, each once, and records them. A table whose
 *  data is ahead of the steps declared, or a statement that is refused, fails or changes what is not its table's, throws
 *  `MigrationRefused`. A migration holds no permit: it changes a table's shape, and an append-only table's rows stay as
 *  written. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export function migrateTable(
  store: StoreState,
  entry: PackageEntry,
  scope: Scope,
  table: TableDecl,
  to = table.migrations.length,
): void {
  const physical = physicalName(scope, entry.name, table.name);
  const appendOnly = table.mode === "append-only";
  const done = stepsRun(store, entry, scope, table.name);
  if (done > table.migrations.length) throw new MigrationRefused();
  if (done > 0 && done < to) {
    dropExposureViews(store, physical);
    countsUnwatched(store, scope, physical);
  }
  const migrating = new MigratingToken(physical);
  try {
    const steps = table.migrations
      .slice(done, to)
      .map(({ step, statements }) => ({ step, statements: statements(migrating as unknown as MigratingTable) }));
    const ordered = appendOnly && onlyShapes(steps.flatMap(({ statements }) => statements));
    for (const { step, statements } of steps) {
      for (const statement of statements) {
        const asked = write(statement, { store, owner: entry, scope, migrating }, "migrate");
        if (typeof asked === "string") throw new MigrationRefused();
        const written = ordered ? { ...asked, text: withWriteOrder(asked.text, physical) } : asked;
        const unchanged = changesAfter(store, written.text, physical);
        const before = schemaOf(store, unchanged);
        const columns = appendOnly ? columnsOf(store, physical) : [];
        if (!execute(store, written).ok) throw new MigrationRefused();
        const shape = appendOnly ? { before: columns, after: columnsOf(store, physical) } : null;
        const views = written.exposures.map((use) => use.view);
        if (!changedOnlyItsTable(store, before, schemaOf(store, unchanged), physical, views, shape))
          throw new MigrationRefused();
      }
      store.exec(
        `INSERT INTO ${MIGRATIONS} (package, scope, table_name, step) VALUES (?, ?, ?, ?) ON CONFLICT (package, scope, table_name) DO UPDATE SET step = excluded.step`,
        entry.name,
        scope,
        table.name,
        step,
      );
    }
  } finally {
    migrating.isOpen = false;
  }
  // What a table must come to is judged after its last step: one before it may not have made all of its key yet, or may
  // hide a name a later step frees.
  const isLast = to === table.migrations.length;
  if (appendOnly) {
    if (isVirtual(store, physical)) throw new MigrationRefused();
    guardAppendOnly(store, physical, table.key, isLast);
  }
  if (isLast && rowNumberOf(columnsOf(store, physical)) === null) throw new MigrationRefused();
}

// Throws `MigrationRefused` unless every full-text index of the package in a scope is one the store can make again.
function judgeFullText(store: StoreState, entry: PackageEntry, scope: Scope): void {
  for (const declared of entry.tables) {
    const table = TableDecl.of(declared);
    if (!isVirtual(store, physicalName(scope, entry.name, table.name))) continue;
    if (!canBeMadeAgain(store, entry, scope, table)) throw new MigrationRefused();
  }
}

// Runs a package's outstanding migrations in one scope. Its full-text indexes are judged once every table has run, and
// at every binding, since an index may be declared before the table whose rows it indexes, and a change to that table
// alone can leave it unreadable. While a copy is being put back, a table that takes rows of an earlier step stays at
// that step, and what is judged of the whole waits for the restoration's close.
// canon:h6t7f0 — Every change to a package's tables ships with its migration
function migrate(store: StoreState, entry: PackageEntry, scope: Scope): void {
  const restoring = stepsRestored(store, entry, scope);
  for (const declared of entry.tables) {
    const table = TableDecl.of(declared);
    migrateTable(store, entry, scope, table, restoring?.get(table.name));
  }
  if (restoring === null) judgeFullText(store, entry, scope);
}

// The step each table of a package takes rows of while a copy is being put back in the scope, or `null` when none is.
function stepsRestored(store: StoreState, entry: PackageEntry, scope: Scope): ReadonlyMap<string, number> | null {
  const rows = store.exec(`SELECT owner, table_name, step FROM ${restoredOf(scope)}`);
  if (rows.length === 0) return null;
  return new Map(
    rows.filter((row) => row.owner === entry.name).map((row) => [String(row.table_name), Number(row.step)]),
  );
}

// Runs the package's migrations in each scope given, as one transaction: all of them are kept, or none are.
function migrateAll(store: StoreState, entry: PackageEntry, scopes: readonly Scope[]): boolean {
  prepare(store);
  try {
    store.engine.transactionSync(() => {
      for (const scope of scopes) migrate(store, entry, scope);
    });
    return true;
  } catch (error) {
    if (error instanceof MigrationRefused) return false;
    throw error;
  }
}

// Records a bound package and the id prefixes it declared.
function register(store: StoreState, entry: PackageEntry): void {
  store.bound.push(entry);
  for (const kind of entry.idKinds) store.prefixes.set(kind.prefix, entry.name);
}

const entryOf = (declaration: EveryScopeDeclaration, scope: Scope | "every"): PackageEntry => ({
  name: declaration.name,
  scope,
  tables: Object.freeze([...declaration.tables]),
  idKinds: Object.freeze([...declaration.idKinds]),
  dependsOn: new Set(declaration.dependsOn),
});

// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:h6t7f0 — Every change to a package's tables ships with its migration
export function bindPackage<S extends Scope>(
  store: Store,
  declaration: PackageDeclaration<S>,
): Outcome<BoundStore<S>, BindRefusal, BindDetail> {
  const state = StoreState.of(store);
  if (!SCOPES.includes(declaration.scope)) throw new TypeError("a package's scope is unknown");
  const entry = entryOf(declaration, declaration.scope);
  const refused = admit(state, entry);
  if (refused !== null) return refused;
  if (!migrateAll(state, entry, [declaration.scope])) return refuse("migration_failed");
  register(state, entry);
  const bound =
    declaration.scope === "project"
      ? (new Unopened(state, entry) as unknown as ProjectScopes)
      : (new Handle(state, entry, declaration.scope, null) as unknown as PackageStore);
  return accept(bound as BoundStore<S>);
}

// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:h6t7f0 — Every change to a package's tables ships with its migration
export function bindEveryScope(
  store: Store,
  declaration: EveryScopeDeclaration,
): Outcome<EveryScopeStores, EveryScopeTaken | BindRefusal, BindDetail> {
  const state = StoreState.of(store);
  const holder = state.bound.find((entry) => entry.scope === "every");
  if (holder !== undefined) return refuse("every_scope_taken", { heldBy: holder.name });
  const entry = entryOf(declaration, "every");
  const refused = admit(state, entry);
  if (refused !== null) return refused;
  if (!migrateAll(state, entry, SCOPES)) return refuse("migration_failed");
  register(state, entry);
  const on = (scope: Scope): PackageStore => new Handle(state, entry, scope, null) as unknown as PackageStore;
  return accept({
    head: on("head"),
    corpus: on("corpus"),
    meaning: on("meaning"),
    project: new Unopened(state, entry) as unknown as ProjectScopes,
    published: on("published"),
  });
}

// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
export function projectStore(scopes: ProjectScopes, project: Id<string>): PackageStore {
  const unopened = Unopened.of(scopes);
  if (typeof project !== "string" || project === "") throw new TypeError("a project's id is a non-empty string");
  return new Handle(unopened.store, unopened.owner, "project", project) as unknown as PackageStore;
}
