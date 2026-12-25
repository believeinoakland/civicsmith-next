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
import { MigrationRefused, migrateTable, stepsRun } from "./bind.ts";
import { bytesOfAll, engineValue, isSqlValue, VALUE_LIMIT } from "./engine.ts";
import { tablesIn } from "./export.ts";
import { writeTombstone } from "./expunge.ts";
import { canBeMadeAgain, holdsOwnRows, isVirtual, makeOn, markOf, weightOf } from "./fulltext.ts";
import { countFrom, recordCarried } from "./ids.ts";
import { accept, refuse } from "./outcome.ts";
import {
  CLOSING,
  IDS,
  MIGRATIONS,
  physicalName,
  prepare,
  purgesOf,
  restoredOf,
  SCOPES,
  StoreState,
  tombstonesOf,
  withPermit,
} from "./state.ts";
import { dropExposureViews } from "./statements.ts";
import { mustAttribute, recordCommit } from "./transactions.ts";
import {
  holdsRow,
  isDisturbed,
  isHeld,
  isOpen,
  type Kept,
  keptTables,
  notePut,
  rewatch,
  sameTable,
  type Taking,
  TOMBSTONES,
  unwatch,
  unwatchAll,
  watchAll,
} from "./watch.ts";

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

// ---- how far it has come ----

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

const progressIn = (state: StoreState, scope: Scope): readonly Record<string, unknown>[] =>
  state.exec(`SELECT owner, table_name, pages, held, weight FROM ${restoredOf(scope)} ORDER BY rowid`);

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

// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
export function isNewCopy(restorer: Restorer, tables: Taking): boolean {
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
  if (state.open !== null) state.open.restoresNothing = false;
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
    watchAll(state, tables);
    for (const { prefix, year, from } of floors) countFrom(state, prefix, year, from);
  });
  return accept(true);
}

// ---- pages ----

// Whether closing the restoration has begun, after which its tables may be past the shape its pages are in.
const isClosing = (state: StoreState): boolean => state.exec(`SELECT 1 FROM ${CLOSING} LIMIT 1`).length > 0;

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
  // Writes the page, and returns what its rows weigh.
  work: () => number,
): Outcome<Appended | AlreadyHeld, RestorationClosed | TableUnknown | PageOutOfOrder> {
  const state = restorer.store;
  mustAttribute(attribution);
  if (!SCOPES.includes(scope)) throw new TypeError("a scope is unknown");
  if (state.open !== null) throw new Error("a transaction is already open on this storage object");
  const at = progressIn(state, scope).find((row) => row.owner === part.owner && row.table_name === part.table);
  if (at === undefined) return refuse(isOpen(state) ? "table_unknown" : "restoration_closed");
  if (!Number.isSafeInteger(page) || page < 0 || page > Number(at.pages)) return refuse("page_out_of_order");
  if (page < Number(at.pages)) return accept("already_held");
  if (isClosing(state)) return refuse("restoration_closed");
  state.engine.transactionSync(() => {
    const weight = work();
    state.exec(
      `UPDATE ${restoredOf(scope)} SET pages = pages + 1, held = held + ?, weight = weight + ? WHERE owner = ? AND table_name = ?`,
      held,
      weight,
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

// Puts one row in its table, and returns what it weighs.
function insertRow(state: StoreState, physical: string, { own, made }: Columns, row: Row): number {
  const given = Object.keys(row).filter((column) => !made.has(column));
  const values = own.map((column) => row[column]);
  const fits = given.length === own.length && own.every((column) => Object.hasOwn(row, column));
  if (!fits || !values.every(isWritable)) throw new RowRefused();
  const bytes = bytesOfAll(values);
  if (bytes > VALUE_LIMIT) throw new RowRefused();
  try {
    state.exec(
      `INSERT INTO ${physical} (${own.map((column) => `"${column.replaceAll('"', '""')}"`).join(", ")}) VALUES (${own.map(() => "?").join(", ")})`,
      ...values.map(engineValue),
    );
  } catch {
    throw new RowRefused();
  }
  return weightOf(bytes);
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
      if (rows.length === 0) return 0;
      const columns = columnsFor(state, kept);
      let weight = 0;
      withPermit(state, kept.physical, "insert", () => {
        for (const row of rows) weight += insertRow(state, kept.physical, columns, row);
      });
      notePut(state, kept, rows.length);
      for (const row of rows)
        recordIds(
          state,
          columns.ids.map((column) => row[column]),
        );
      return weight;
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
    return tombstones.length;
  });
  if (put.ok || put.code !== "table_unknown") return put as Outcome<Appended, RestorationClosed | PageOutOfOrder>;
  throw new Error("an open restoration keeps no place for a scope's tombstones");
}

// ---- closing ----
//
// The states a restoration goes through as it is closed. Each line is its own transactions, so what fails undoes itself
// alone; the platform keeps all of one call together, so a call broken off is lost whole, and a restart begins again at
// the state the last call that returned left.
//
// | State            | How it is told                                    | What moves it on                              |
// | ---------------- | ------------------------------------------------- | --------------------------------------------- |
// | open             | tables have a row of how far they came, `CLOSING` | a call that finds nothing else wrote          |
// |                  | has none                                          |                                               |
// | brought forward, | `CLOSING` has its row of no table, and a table    | each step, run and recorded, until none is    |
// | in part          | has a step left to run                            | left                                          |
// | indexed, in part | every step is run, and an index has no row in     | a stretch of its rows; an index another hand  |
// |                  | `CLOSING` that says whole and bears its mark      | wrote in, or a step run since, begins it anew |
// | closed           | no table has a row of how far it came             | nothing                                       |
//
// Through all of them but the last every call first finds whether anything else wrote, and what it finds is noted, so
// every later call refuses too. A step that fails leaves the state as it was before it, and is what the next call tries.

// As much as one call does, in rows' weight: at most so many rows, and 4 MB of what they hold. One stretch of storage
// work holds every other request, and may take some 30 seconds.
// canon:9pdsr5 — A storage object lands about 1 MB of rows in tens of milliseconds, and every write holds its other requests until it ends
const CLOSING_WORK = 20_000;

// What is left of a call's work.
class Stretch {
  readonly #whole: number;
  #left: number;

  constructor(work: number) {
    this.#whole = work;
    this.#left = work;
  }

  get left(): number {
    return Math.max(this.#left, 0);
  }

  spend(work: number): void {
    this.#left -= work;
  }

  /** Whether work that can't be divided still goes in this call: where it fits, or where it is the call's first. */
  fits(work: number): boolean {
    return work <= this.#left || this.#left === this.#whole;
  }
}

// Runs the outstanding steps of every table, in the order declared, as binding would: each step over rows put back in a
// transaction of its own, and those of a table that took none in one. Returns whether none is left.
// canon:h6t7f0 — Every change to a package's tables ships with its migration
function bringForward(state: StoreState, tables: Taking, stretch: Stretch): boolean {
  for (const kept of keptTables(state)) {
    const { entry, scope, table } = kept;
    const last = table.migrations.length;
    const put = progressIn(state, scope).find((row) => row.owner === entry.name && row.table_name === table.name);
    const weight = Number(put?.weight ?? 0);
    for (let done = stepsRun(state, entry, scope, table.name); done !== last; ) {
      const work = Math.max(weight, 1);
      if (!stretch.fits(work)) return false;
      const to = weight === 0 ? last : done + 1;
      state.engine.transactionSync(() => runSteps(state, kept, to, tables));
      stretch.spend(work);
      done = to;
    }
  }
  return true;
}

function runSteps(state: StoreState, kept: Kept, to: number, tables: Taking): void {
  const { entry, scope, table, physical } = kept;
  unwatch(state, physical);
  state.engine.transactionSync(() => migrateTable(state, entry, scope, table, to));
  rewatch(state, kept, tables);
  state.exec(`DELETE FROM ${CLOSING} WHERE physical <> ''`);
}

// Makes every full-text index of another table's rows again, so many rows in a transaction; one that holds its own text
// was indexed as its rows were put back. Returns whether all are whole.
function makeIndexes(state: StoreState, stretch: Stretch): boolean {
  const indexes = keptTables(state).filter(({ physical }) => isVirtual(state, physical));
  for (const { entry, scope, table } of indexes)
    if (!canBeMadeAgain(state, entry, scope, table)) throw new MigrationRefused();
  for (const { physical } of indexes) {
    if (holdsOwnRows(state, physical)) continue;
    const [kept] = state.exec(`SELECT after, whole, mark FROM ${CLOSING} WHERE physical = ?`, physical);
    const at = kept !== undefined && kept.mark === markOf(state, physical) ? kept : null;
    if (at?.whole === 1) continue;
    if (stretch.left === 0) return false;
    const after = typeof at?.after === "string" ? at.after : null;
    const { did, isWhole } = state.engine.transactionSync(() => {
      const made = state.engine.transactionSync(() => makeOn(state, physical, after, stretch.left));
      state.exec(
        `INSERT OR REPLACE INTO ${CLOSING} (physical, after, whole, mark) VALUES (?, ?, ?, ?)`,
        physical,
        made.after,
        made.isWhole ? 1 : 0,
        markOf(state, physical),
      );
      return made;
    });
    stretch.spend(did);
    if (!isWhole) return false;
  }
  return true;
}

// canon:h6t7f0 — Every change to a package's tables ships with its migration
export function closeRestoration(
  given: Restorer,
  work: number = CLOSING_WORK,
): Outcome<boolean, RestorationClosed | CopyDisturbed | MigrationFailed> {
  const { store: state } = RestorerState.of(given);
  if (!Number.isSafeInteger(work) || work < 1) throw new TypeError("the work of a call is a whole number from 1");
  const so = restoredSoFar(given);
  if (so === null) return refuse("restoration_closed");
  if (isDisturbed(state, so.tables)) return refuse("copy_disturbed");
  state.exec(`INSERT OR IGNORE INTO ${CLOSING} (physical, whole) VALUES ('', 0)`);
  const stretch = new Stretch(work);
  try {
    if (!bringForward(state, so.tables, stretch) || !makeIndexes(state, stretch)) return accept(false);
  } catch (error) {
    if (error instanceof MigrationRefused) return refuse("migration_failed");
    throw error;
  }
  state.engine.transactionSync(() => {
    unwatchAll(state);
    for (const scope of SCOPES) state.exec(`DELETE FROM ${restoredOf(scope)}`);
    state.exec(`DELETE FROM ${CLOSING}`);
  });
  return accept(true);
}
