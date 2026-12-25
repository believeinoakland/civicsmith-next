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
import { engineValue, isSqlValue, withinValueLimit } from "./engine.ts";
import { tablesIn } from "./export.ts";
import { writeTombstone } from "./expunge.ts";
import { canBeMadeAgain, holdsOwnRows, isVirtual, makeOn, markOf } from "./fulltext.ts";
import { countFrom, recordCarried } from "./ids.ts";
import { accept, refuse } from "./outcome.ts";
import {
  CLOSING,
  IDS,
  MIGRATIONS,
  type PackageEntry,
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

/** Whether a table's rows are held to what is put back: every table that travels, and one that takes rows. The rows
 *  of one that leaves locked come later, by its owner, beside what is there. */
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

// Nothing is counted at the end: the engine keeps, beside how many rows were put back, how many were added by any hand,
// and notes in the row of the scope's tombstones a change or a removal, or a row added where none is put back. So what
// anybody wrote is found at once, at any time and whatever the size of the copy. The engine watches no virtual table: a
// full-text one that takes rows is told by its index's own mark, and one that takes none by holding none.

const EVENTS = ["insert", "update", "delete"] as const;
const WATCHER = "__restoring_";

// What the scope's tables and the watchers on them are, read at once, since the schema's rows have no index.
type Standing = {
  readonly tables: ReadonlySet<string>;
  readonly virtual: ReadonlySet<string>;
  readonly watchers: ReadonlySet<string>;
};
function standingIn(state: StoreState): Standing {
  const rows = state.exec(
    "SELECT type, name, sql LIKE 'CREATE VIRTUAL TABLE%' AS virtual FROM sqlite_master WHERE type = 'table' OR (type = 'trigger' AND instr(name, ?) > 0)",
    WATCHER,
  );
  const named = (is: (row: Record<string, unknown>) => boolean) =>
    new Set(rows.filter(is).map((row) => String(row.name)));
  return {
    tables: named((row) => row.type === "table"),
    virtual: named((row) => row.type === "table" && Number(row.virtual) === 1),
    watchers: named((row) => row.type === "trigger"),
  };
}

const countAdded = (scope: Scope, { owner, table }: { readonly owner: string; readonly table: string }): string =>
  `UPDATE ${restoredOf(scope)} SET added = added + 1 WHERE owner = '${owner}' AND table_name = '${table}'`;

const noteDisturbed = (scope: Scope): string =>
  `UPDATE ${restoredOf(scope)} SET disturbed = 1 WHERE owner = '${TOMBSTONES.owner}'`;

// Has the engine watch a table that is held to what is put back.
function watch(state: StoreState, { entry, scope, table, physical }: Kept, takesRows: boolean): void {
  for (const event of EVENTS) {
    const told =
      event === "insert" && takesRows
        ? countAdded(scope, { owner: entry.name, table: table.name })
        : noteDisturbed(scope);
    state.exec(
      `CREATE TRIGGER IF NOT EXISTS ${physical}${WATCHER}${event} AFTER ${event} ON ${physical} BEGIN ${told}; END`,
    );
  }
}

function watchTombstones(state: StoreState): void {
  for (const scope of SCOPES)
    state.exec(
      `CREATE TRIGGER IF NOT EXISTS ${tombstonesOf(scope)}${WATCHER}insert AFTER INSERT ON ${tombstonesOf(scope)} BEGIN ${countAdded(scope, TOMBSTONES)}; END`,
    );
}

function unwatch(state: StoreState, physical: string): void {
  for (const event of EVENTS) state.exec(`DROP TRIGGER IF EXISTS ${physical}${WATCHER}${event}`);
}

const markKept = (state: StoreState, { entry, scope, table }: Kept): unknown =>
  state.exec(`SELECT mark FROM ${restoredOf(scope)} WHERE owner = ? AND table_name = ?`, entry.name, table.name)[0]
    ?.mark;

function keepMark(state: StoreState, { entry, scope, table, physical }: Kept): void {
  state.exec(
    `UPDATE ${restoredOf(scope)} SET mark = ? WHERE owner = ? AND table_name = ?`,
    markOf(state, physical),
    entry.name,
    table.name,
  );
}

type Taking = readonly Omit<RestoredTable, "step">[];
const takes = (tables: Taking, kept: Kept): boolean => tables.some((one) => sameTable(kept, one));

// Whether another hand than the restorer's wrote in a table held to what is put back, or among a scope's tombstones. A
// table that came to be since the restoration opened, or was made again, as by a release put in its place meanwhile, has
// no watcher: it must hold no row, and is watched from now on.
function isDisturbed(state: StoreState, tables: Taking): boolean {
  if (
    SCOPES.some(
      (scope) =>
        state.exec(`SELECT 1 FROM ${restoredOf(scope)} WHERE disturbed = 1 OR added <> held LIMIT 1`).length > 0,
    )
  )
    return true;
  const standing = standingIn(state);
  for (const kept of keptTables(state)) {
    const { physical } = kept;
    if (!isHeld(kept, tables) || !standing.tables.has(physical)) continue;
    if (standing.virtual.has(physical)) {
      // An index over another table's rows gives those as its own.
      if (isIndex(state, physical)) continue;
      if (takes(tables, kept) ? markOf(state, physical) !== markKept(state, kept) : holdsRow(state, physical))
        return true;
    } else if (!EVENTS.every((event) => standing.watchers.has(`${physical}${WATCHER}${event}`))) {
      if (holdsRow(state, physical)) return true;
      watch(state, kept, takes(tables, kept));
    }
  }
  return false;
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
    watchTombstones(state);
    const { tables: standing, virtual } = standingIn(state);
    for (const one of kept) {
      if (!isHeld(one, tables) || !standing.has(one.physical)) continue;
      if (!virtual.has(one.physical)) watch(state, one, takes(tables, one));
      else if (takes(tables, one)) keepMark(state, one);
    }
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
  if (isClosing(state)) return refuse("restoration_closed");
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

// Puts rows in a full-text table, which has no watcher: whether it is as the last page left it is judged first, before
// its mark is taken again.
function putInFullText(state: StoreState, kept: Kept, count: number, insert: () => void): void {
  if (markOf(state, kept.physical) !== markKept(state, kept)) state.exec(noteDisturbed(kept.scope));
  state.engine.transactionSync(insert);
  keepMark(state, kept);
  state.exec(
    `UPDATE ${restoredOf(kept.scope)} SET added = added + ? WHERE owner = ? AND table_name = ?`,
    count,
    kept.entry.name,
    kept.table.name,
  );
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
      const insert = (): void =>
        withPermit(state, kept.physical, "insert", () => {
          for (const row of rows) insertRow(state, kept.physical, columns, row);
        });
      if (isVirtual(state, kept.physical)) putInFullText(state, kept, rows.length, insert);
      else insert();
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
//
// The states a restoration goes through as it is closed. Each line is its own commits, so a call broken off, or a
// restart, begins again at the state the last one left.
//
// | State            | How it is told                                    | What moves it on                              |
// | ---------------- | ------------------------------------------------- | --------------------------------------------- |
// | open             | a scope's tables have their rows, `CLOSING` none  | a call that finds nothing else wrote          |
// | brought forward  | a table's steps run are fewer than its migrations | each step, run and recorded                   |
// | indexed          | an index has no row in `CLOSING` that says whole  | a stretch of its rows; an index another hand  |
// |                  | and bears its mark                                | wrote in, or a step run since, begins it anew |
// | closed           | no table has a row of how far it came             | nothing                                       |
//
// Through all of them but the last every call first finds whether anything else wrote, and refuses for good if so; a
// step that fails leaves the state as it was before that step, and is what the next call tries.

// As much as one call does, in rows: the steps of so many rows, or an index of them, or 4 MB of its text. One stretch
// of storage work holds every other request, and may take some 30 seconds.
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
// commit of its own, and those of a table that took none in one. Returns whether none is left.
// canon:h6t7f0 — Every change to a package's tables ships with its migration
function bringForward(state: StoreState, so: RestoredSoFar, stretch: Stretch): boolean {
  for (const kept of keptTables(state)) {
    const { entry, scope, table } = kept;
    const last = table.migrations.length;
    const rows = so.tables.find((one) => sameTable(kept, one))?.rows ?? 0;
    for (let done = stepsRun(state, entry, scope, table.name); done !== last; ) {
      const work = Math.max(rows, 1);
      if (!stretch.fits(work)) return false;
      const to = rows === 0 ? last : done + 1;
      state.engine.transactionSync(() => runSteps(state, kept, to, so.tables));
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
  const { virtual } = standingIn(state);
  if (isHeld(kept, tables) && !virtual.has(physical)) watch(state, kept, takes(tables, kept));
  // What the steps wrote themselves, by a trigger of the table's too, is no other hand's.
  state.exec(`UPDATE ${restoredOf(scope)} SET disturbed = 0, added = held`);
  for (const one of keptTables(state))
    if (one.scope === scope && virtual.has(one.physical) && takes(tables, one)) keepMark(state, one);
  state.exec(`DELETE FROM ${CLOSING} WHERE physical <> ''`);
}

// Makes every full-text index of another table's rows again, so many rows in a commit; one that holds its own text was
// indexed as its rows were put back. Returns whether all are whole.
function makeIndexes(state: StoreState, stretch: Stretch): boolean {
  const { virtual } = standingIn(state);
  const indexes = keptTables(state).filter((kept) => virtual.has(kept.physical));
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
    if (!bringForward(state, so, stretch) || !makeIndexes(state, stretch)) return accept(false);
  } catch (error) {
    if (error instanceof MigrationRefused) return refuse("migration_failed");
    throw error;
  }
  state.engine.transactionSync(() => {
    for (const watcher of standingIn(state).watchers) state.exec(`DROP TRIGGER ${watcher}`);
    for (const scope of SCOPES) state.exec(`DELETE FROM ${restoredOf(scope)}`);
    state.exec(`DELETE FROM ${CLOSING}`);
  });
  return accept(true);
}
