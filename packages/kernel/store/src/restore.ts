// Putting a copy back: the one writer of every declared table, for the package that puts a team's export into a new
// copy. What it has put back is kept beside each scope's tables in the commit that wrote it, so a page is written once
// however often it is given, and a restart goes on where the last commit stopped.
import { type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type {
  AlreadyHeld,
  Appended,
  Attribution,
  CopyDisturbed,
  CopyNotEmpty,
  ExportedTombstone,
  IdFloor,
  MigrationFailed,
  PackageName,
  PageOutOfOrder,
  RestorableTable,
  RestorationClosed,
  RestoredSoFar,
  RestoredTable,
  Restorer,
  RestorerNamed,
  Row,
  RowMalformed,
  Scope,
  SqlValue,
  Store,
  TableDerived,
  TableNewer,
  TableUnknown,
} from "../contract.ts";
import { judgeFullText, MigrationRefused, migrateTable, stepsRun } from "./bind.ts";
import { engineValue, isSqlValue, withinValueLimit } from "./engine.ts";
import { tablesIn } from "./export.ts";
import { writeTombstone } from "./expunge.ts";
import { fullTextOf, holdsOwnRows, isVirtual, makeAgain } from "./fulltext.ts";
import { countFrom, recordCarried } from "./ids.ts";
import { accept, refuse } from "./outcome.ts";
import {
  IDS,
  MIGRATIONS,
  type PackageEntry,
  PERMIT,
  physicalName,
  prepare,
  purgesOf,
  restoredOf,
  SCOPES,
  StoreState,
  tableExists,
  tombstonesOf,
  withPermit,
} from "./state.ts";
import { dropExposureViews } from "./statements.ts";
import { TableDecl } from "./tables.ts";
import { mustAttribute, recordCommit } from "./transactions.ts";

class RestorerState {
  readonly #brand = true;
  readonly store: StoreState;
  readonly consumer: PackageName;

  constructor(store: StoreState, consumer: PackageName) {
    this.store = store;
    this.consumer = consumer;
    Object.freeze(this);
  }

  static of(value: Restorer): RestorerState {
    if (typeof value !== "object" || value === null || !(#brand in value)) throw new TypeError("not a restorer");
    const restorer = value as unknown as RestorerState;
    prepare(restorer.store);
    return restorer;
  }
}

export function nameRestorer(
  store: Store,
  consumer: PackageName,
): Outcome<Restorer, RestorerNamed, { readonly heldBy?: PackageName }> {
  const state = StoreState.of(store);
  if (state.restorer !== null) return refuse("restorer_named", { heldBy: state.restorer });
  state.restorer = consumer;
  return accept(new RestorerState(state, consumer) as unknown as Restorer);
}

// ---- which tables ----

type Kept = {
  readonly entry: PackageEntry;
  readonly scope: Scope;
  readonly table: TableDecl;
  readonly physical: string;
};

/** Every table every scope keeps, in the order declared. */
const keptTables = (state: StoreState): readonly Kept[] =>
  state.bound.flatMap((entry) =>
    (entry.scope === "every" ? SCOPES : [entry.scope]).flatMap((scope) =>
      entry.tables.map((declared) => {
        const table = TableDecl.of(declared);
        return { entry, scope, table, physical: physicalName(scope, entry.name, table.name) };
      }),
    ),
  );

const sameTable = (kept: Kept, at: Omit<RestoredTable, "step">): boolean =>
  kept.scope === at.scope && kept.entry.name === at.owner && kept.table.name === at.table;

const holdsRow = (state: StoreState, physical: string): boolean =>
  tableExists(state, physical) && state.exec(`SELECT 1 AS held FROM ${physical} LIMIT 1`).length > 0;

const countIn = (state: StoreState, physical: string): number =>
  tableExists(state, physical) ? Number(state.exec(`SELECT count(*) AS n FROM ${physical}`)[0]?.n) : 0;

/** Whether a table is a full-text index of another table's rows, which the store makes again. */
const isIndex = (state: StoreState, physical: string): boolean =>
  isVirtual(state, physical) && !holdsOwnRows(state, physical);

export function restorableTables(restorer: Restorer): readonly RestorableTable[] {
  const { store: state } = RestorerState.of(restorer);
  return SCOPES.flatMap((scope) =>
    tablesIn(state, scope).map((table) => ({
      ...table,
      scope,
      madeByStore: isIndex(state, physicalName(scope, table.owner, table.table)),
    })),
  );
}

// ---- how far it has come ----

// A scope's tombstones are kept beside its tables under no owner and no name, which no declared table has; their row
// stands in every scope for as long as the restoration is open.
const TOMBSTONES = { owner: "", table: "" } as const;

const progressIn = (state: StoreState, scope: Scope): readonly Record<string, unknown>[] =>
  state.exec(`SELECT owner, table_name, pages, held FROM ${restoredOf(scope)} ORDER BY rowid`);

const isOpen = (state: StoreState): boolean => progressIn(state, "head").length > 0;

export function restoredSoFar(restorer: Restorer): RestoredSoFar | null {
  const { store: state } = RestorerState.of(restorer);
  if (!isOpen(state)) return null;
  const all = SCOPES.flatMap((scope) => progressIn(state, scope).map((row) => ({ scope, row })));
  return {
    tables: all
      .filter(({ row }) => row.owner !== TOMBSTONES.owner)
      .map(({ scope, row }) => ({
        scope,
        owner: String(row.owner) as PackageName,
        table: String(row.table_name),
        pages: Number(row.pages),
        rows: Number(row.held),
      })),
    tombstones: all
      .filter(({ row }) => row.owner === TOMBSTONES.owner)
      .map(({ scope, row }) => ({ scope, pages: Number(row.pages), held: Number(row.held) })),
  };
}

// ---- opening ----

/** Whether a table's rows are held to what is put back: every table that travels, if only in a complete copy, and one
 *  that takes rows. The rows of one that leaves locked come later, by its owner, beside what is there. */
const isHeld = (kept: Kept, tables: readonly Omit<RestoredTable, "step">[]): boolean =>
  (kept.table.exportClass !== "never" && kept.table.exportClass !== "leaves_locked") ||
  tables.some((one) => sameTable(kept, one));

// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
export function isNewCopy(restorer: Restorer, tables: readonly Omit<RestoredTable, "step">[]): boolean {
  const { store: state } = RestorerState.of(restorer);
  return (
    !isOpen(state) &&
    !holdsRow(state, IDS) &&
    SCOPES.every((scope) => !holdsRow(state, tombstonesOf(scope)) && !holdsRow(state, purgesOf(scope))) &&
    keptTables(state).every((kept) => !isHeld(kept, tables) || !holdsRow(state, kept.physical))
  );
}

// Makes an empty table again as a step of its migrations left it.
// canon:h6t7f0 — Every change to a package's tables ships with its migration
function makeAt(state: StoreState, { entry, scope, table, physical }: Kept, step: number): void {
  if (stepsRun(state, entry, scope, table.name) === step) return;
  dropExposureViews(state, physical);
  state.exec(`DROP TABLE IF EXISTS ${physical}`);
  state.exec(
    `DELETE FROM ${MIGRATIONS} WHERE package = ? AND scope = ? AND table_name = ?`,
    entry.name,
    scope,
    table.name,
  );
  migrateTable(state, entry, scope, table, step);
}

// ---- what else writes ----

const EVENTS = ["insert", "update", "delete"] as const;
const watcherOf = (physical: string, event: string): string => `${physical}__restoring_${event}`;

// Has the engine note in the scope's tombstones' row that a table was written in by another hand than the restorer's,
// which writes with the store's permit to insert. A keyed append holds that permit too, and is found by the number of
// rows, which nothing brings down again unnoted. The engine watches no virtual table.
function watch(state: StoreState, tables: readonly RestoredTable[]): void {
  for (const kept of keptTables(state)) {
    const { scope, physical } = kept;
    if (!isHeld(kept, tables) || !tableExists(state, physical) || isVirtual(state, physical)) continue;
    const permitted = `SELECT 1 FROM ${PERMIT} WHERE target = '${physical}' AND act = 'insert'`;
    for (const event of EVENTS)
      state.exec(
        `CREATE TRIGGER ${watcherOf(physical, event)} AFTER ${event} ON ${physical}${event === "insert" ? ` WHEN NOT EXISTS (${permitted})` : ""} BEGIN UPDATE ${restoredOf(scope)} SET disturbed = 1 WHERE owner = '${TOMBSTONES.owner}'; END`,
      );
  }
}

function unwatch(state: StoreState): void {
  for (const { physical } of keptTables(state))
    for (const event of EVENTS) state.exec(`DROP TRIGGER IF EXISTS ${watcherOf(physical, event)}`);
}

const isNoted = (state: StoreState): boolean =>
  SCOPES.some((scope) => state.exec(`SELECT 1 FROM ${restoredOf(scope)} WHERE disturbed = 1 LIMIT 1`).length > 0);

// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
// canon:bj5zn3 — An id is unique within one instance and never reissued
export function openRestoration(
  restorer: Restorer,
  tables: readonly RestoredTable[],
  floors: readonly IdFloor[],
): Outcome<true, CopyNotEmpty | TableUnknown | TableNewer | TableDerived, { readonly table?: RestoredTable }> {
  const { store: state } = RestorerState.of(restorer);
  if (!isNewCopy(restorer, tables)) return refuse("copy_not_empty");
  const kept = keptTables(state);
  const planned: { readonly at: Kept; readonly step: number }[] = [];
  for (const table of tables) {
    const at = kept.find((one) => sameTable(one, table));
    if (at === undefined) return refuse("table_unknown", { table });
    if (at.table.derivedFrom.length > 0) return refuse("table_derived", { table });
    if (!Number.isSafeInteger(table.step) || table.step < 0) throw new TypeError("a step is a whole number from 0");
    if (table.step > at.table.migrations.length) return refuse("table_newer", { table });
    planned.push({ at, step: table.step });
  }
  for (const { from } of floors)
    if (!Number.isSafeInteger(from) || from < 1) throw new TypeError("a floor is a whole number from 1");
  state.engine.transactionSync(() => {
    for (const { at, step } of planned) {
      makeAt(state, at, step);
      state.exec(
        `INSERT INTO ${restoredOf(at.scope)} (owner, table_name, step, pages, held) VALUES (?, ?, ?, 0, 0)`,
        at.entry.name,
        at.table.name,
        step,
      );
    }
    for (const scope of SCOPES)
      state.exec(
        `INSERT INTO ${restoredOf(scope)} (owner, table_name, step, pages, held) VALUES (?, ?, 0, 0, 0)`,
        TOMBSTONES.owner,
        TOMBSTONES.table,
      );
    watch(state, tables);
    for (const { prefix, year, from } of floors) countFrom(state, prefix, year, from);
  });
  return accept(true);
}

// ---- pages ----

// Thrown inside a page's transaction to undo it when one of its rows cannot be written.
class RowRefused extends Error {}

/** Writes one page in the commit that keeps its number, or answers that it was written, or refuses it. */
function putPage(
  restorer: RestorerState,
  attribution: Attribution,
  scope: Scope,
  part: { readonly owner: string; readonly table: string },
  page: number,
  held: number,
  work: () => void,
): Outcome<Appended | AlreadyHeld, RestorationClosed | TableUnknown | PageOutOfOrder> {
  const state = restorer.store;
  mustAttribute(attribution);
  if (!SCOPES.includes(scope)) throw new TypeError("a scope is unknown");
  if (state.open !== null) throw new Error("a transaction is already open on this storage object");
  const at = progressIn(state, scope).find((row) => row.owner === part.owner && row.table_name === part.table);
  if (at === undefined) return refuse(isOpen(state) ? "table_unknown" : "restoration_closed");
  if (!Number.isSafeInteger(page) || page < 0 || page > Number(at.pages)) return refuse("page_out_of_order");
  if (page < Number(at.pages)) return accept("already_held");
  state.engine.transactionSync(() => {
    work();
    state.exec(
      `UPDATE ${restoredOf(scope)} SET pages = pages + 1, held = held + ? WHERE owner = ? AND table_name = ?`,
      held,
      part.owner,
      part.table,
    );
    if (held > 0) recordCommit(state, attribution, restorer.consumer, scope, null);
  });
  return accept("appended");
}

// Records the ids among the values given, each of a kind a bound package declares.
// canon:bj5zn3 — An id is unique within one instance and never reissued
function recordIds(state: StoreState, values: readonly unknown[]): void {
  for (const value of values) {
    if (typeof value !== "string") continue;
    const prefix = value.slice(0, value.indexOf("-"));
    const owner = state.prefixes.get(prefix);
    const kind = owner === undefined ? undefined : state.entry(owner)?.idKinds.find((one) => one.prefix === prefix);
    if (kind !== undefined && parseId(kind, value).ok) recordCarried(state, value);
  }
}

// What a table's rows are written by: the columns a row must name, those the engine makes itself, and those that may
// hold the id of what the row is of.
type Columns = { readonly own: readonly string[]; readonly made: ReadonlySet<string>; readonly ids: readonly string[] };

function columnsFor(state: StoreState, { table, physical }: Kept): Columns {
  // A column's `hidden` is 0 for one a statement writes, and 2 or 3 for one the engine generates.
  const columns = state.exec(`PRAGMA table_xinfo(${physical})`);
  const named = (rows: readonly Record<string, unknown>[]) => rows.map((row) => String(row.name));
  const own = columns.filter((column) => Number(column.hidden) === 0);
  const identify = new Set<string>([...table.key, ...(table.bundleColumn === null ? [] : [table.bundleColumn])]);
  return {
    own: named(own),
    made: new Set(named(columns.filter((column) => Number(column.hidden) > 1))),
    ids: named(own.filter((column) => Number(column.pk) > 0 || identify.has(String(column.name).toLowerCase()))),
  };
}

// The engine keeps an infinity, and an export carries one, so only what it cannot bind is refused.
const isWritable = (value: unknown): value is SqlValue =>
  isSqlValue(value) && !Number.isNaN(value) && (typeof value !== "bigint" || Number.isSafeInteger(Number(value)));

function insertRow(state: StoreState, physical: string, { own, made }: Columns, row: Row): void {
  const given = Object.keys(row).filter((column) => !made.has(column));
  const values = own.map((column) => row[column]);
  const fits = given.length === own.length && own.every((column) => Object.hasOwn(row, column));
  if (!fits || !values.every(isWritable) || !withinValueLimit(values)) throw new RowRefused();
  try {
    state.exec(
      `INSERT INTO ${physical} (${own.map((column) => `"${column.replaceAll('"', '""')}"`).join(", ")}) VALUES (${own.map(() => "?").join(", ")})`,
      ...values.map(engineValue),
    );
  } catch {
    throw new RowRefused();
  }
}

// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export function restoreRows(
  given: Restorer,
  attribution: Attribution,
  at: Omit<RestoredTable, "step">,
  page: number,
  rows: readonly Row[],
): Outcome<Appended | AlreadyHeld, RestorationClosed | TableUnknown | PageOutOfOrder | RowMalformed> {
  const restorer = RestorerState.of(given);
  const state = restorer.store;
  const kept = keptTables(state).find((one) => sameTable(one, at));
  if (kept === undefined) return refuse(isOpen(state) ? "table_unknown" : "restoration_closed");
  try {
    return putPage(restorer, attribution, at.scope, at, page, rows.length, () => {
      if (rows.length === 0) return;
      const columns = columnsFor(state, kept);
      withPermit(state, kept.physical, "insert", () => {
        for (const row of rows) insertRow(state, kept.physical, columns, row);
      });
      for (const row of rows)
        recordIds(
          state,
          columns.ids.map((column) => row[column]),
        );
    });
  } catch (error) {
    if (error instanceof RowRefused) return refuse("row_malformed");
    throw error;
  }
}

// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export function restoreTombstones(
  given: Restorer,
  attribution: Attribution,
  scope: Scope,
  page: number,
  tombstones: readonly ExportedTombstone[],
): Outcome<Appended | AlreadyHeld, RestorationClosed | PageOutOfOrder> {
  const restorer = RestorerState.of(given);
  const state = restorer.store;
  const put = putPage(restorer, attribution, scope, TOMBSTONES, page, tombstones.length, () => {
    for (const { exportClass: _, project, ...tombstone } of tombstones) {
      writeTombstone(state, scope, project, { ...tombstone, hold: { over: { form: "whole" }, stands: null } });
      recordIds(state, Object.values(tombstone.key));
    }
  });
  if (put.ok || put.code !== "table_unknown") return put as Outcome<Appended, RestorationClosed | PageOutOfOrder>;
  throw new Error("an open restoration keeps no place for a scope's tombstones");
}

// ---- closing ----

// Whether no other hand was noted, and every table that travels, and every scope's tombstones, holds as many rows as
// were put back, and none where none were.
function isAsPutBack(state: StoreState, so: RestoredSoFar): boolean {
  const put = (kept: Kept): number => so.tables.find((one) => sameTable(kept, one))?.rows ?? 0;
  return (
    !isNoted(state) &&
    so.tombstones.every(({ scope, held }) => countIn(state, tombstonesOf(scope)) === held) &&
    keptTables(state).every((kept) => {
      if (!isHeld(kept, so.tables)) return true;
      // An index over another table's rows counts those as its own.
      if (isIndex(state, kept.physical)) return true;
      return countIn(state, kept.physical) === put(kept);
    })
  );
}

// canon:h6t7f0 — Every change to a package's tables ships with its migration
export function closeRestoration(given: Restorer): Outcome<true, RestorationClosed | CopyDisturbed | MigrationFailed> {
  const { store: state } = RestorerState.of(given);
  const so = restoredSoFar(given);
  if (so === null) return refuse("restoration_closed");
  if (!isAsPutBack(state, so)) return refuse("copy_disturbed");
  try {
    state.engine.transactionSync(() => {
      unwatch(state);
      for (const { entry, scope, table } of keptTables(state)) migrateTable(state, entry, scope, table);
      const scopesOf = (entry: PackageEntry): readonly Scope[] => (entry.scope === "every" ? SCOPES : [entry.scope]);
      for (const entry of state.bound) for (const scope of scopesOf(entry)) judgeFullText(state, entry, scope);
      // Making an index again comes last: the engine cannot undo a transaction that wrote to one it made.
      for (const entry of state.bound)
        for (const scope of scopesOf(entry))
          for (const index of fullTextOf(state, entry, scope)) makeAgain(state, index);
      for (const scope of SCOPES) state.exec(`DELETE FROM ${restoredOf(scope)}`);
    });
  } catch (error) {
    if (error instanceof MigrationRefused) return refuse("migration_failed");
    throw error;
  }
  return accept(true);
}
