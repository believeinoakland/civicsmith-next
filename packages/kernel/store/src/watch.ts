// While a copy is being put back, what tells that another hand than the restorer's wrote in it: in a table held to what
// is put back, or among a scope's tombstones.
//
// Nothing is counted at the end. The engine keeps, beside how many rows were put back, how many were added by any hand,
// and notes in the row of the scope's tombstones a change or a removal, or a row added where none is put back; so what
// anybody wrote is found at once, at any time and whatever the size of the copy.
//
// The engine watches no virtual table, nor the tables it keeps beneath one, and not every change to a full-text table
// shows in its index: a column it leaves unindexed, or a text without a word, does not. But a package writes only
// through the store, so the store itself notes a write that may reach one.
import type { PackageName, RestoredTable, Scope } from "../contract.ts";
import { holdsOwnRows, isVirtual } from "./fulltext.ts";
import {
  type PackageEntry,
  physicalName,
  restoredOf,
  SCOPES,
  type StoreState,
  tableExists,
  tombstonesOf,
} from "./state.ts";
import { TableDecl } from "./tables.ts";

// ---- which tables ----

/** A declared table in one scope it is kept in. */
export type Kept = {
  readonly entry: PackageEntry;
  readonly scope: Scope;
  readonly table: TableDecl;
  readonly physical: string;
};

/** The tables that take rows. */
export type Taking = readonly Omit<RestoredTable, "step">[];

/** Every table every scope keeps, in the order declared. */
export const keptTables = (state: StoreState): readonly Kept[] =>
  state.bound.flatMap((entry) =>
    (entry.scope === "every" ? SCOPES : [entry.scope]).flatMap((scope) =>
      entry.tables.map((declared) => {
        const table = TableDecl.of(declared);
        return { entry, scope, table, physical: physicalName(scope, entry.name, table.name) };
      }),
    ),
  );

export const sameTable = (kept: Kept, at: Omit<RestoredTable, "step">): boolean =>
  kept.scope === at.scope && kept.entry.name === at.owner && kept.table.name === at.table;

const takes = (tables: Taking, kept: Kept): boolean => tables.some((one) => sameTable(kept, one));

/** Whether a table's rows are held to what is put back: every table that travels, and one that takes rows. The rows
 *  of one that leaves locked come later, by its owner, beside what is there. */
export const isHeld = (kept: Kept, tables: Taking): boolean =>
  (kept.table.exportClass !== "never" && kept.table.exportClass !== "leaves_locked") || takes(tables, kept);

export const holdsRow = (state: StoreState, physical: string): boolean =>
  tableExists(state, physical) && state.exec(`SELECT 1 AS held FROM ${physical} LIMIT 1`).length > 0;

/** A scope's tombstones are kept beside its tables under no owner and no name, which no declared table has; their row
 *  stands in every scope for as long as the restoration is open. */
export const TOMBSTONES = { owner: "", table: "" } as const;

/** Whether a restoration is open. */
export const isOpen = (state: StoreState): boolean =>
  state.exec(`SELECT 1 FROM ${restoredOf("head")} LIMIT 1`).length > 0;

const takingIn = (state: StoreState): Taking =>
  SCOPES.flatMap((scope) =>
    state
      .exec(`SELECT owner, table_name FROM ${restoredOf(scope)} WHERE owner <> ?`, TOMBSTONES.owner)
      .map((row) => ({ scope, owner: String(row.owner) as PackageName, table: String(row.table_name) })),
  );

// ---- what the engine watches ----

const EVENTS = ["insert", "update", "delete"] as const;
const watcherOf = (table: string, event: string): string => `${table}__restoring_${event}`;

// The object's tables, and the watchers on them, read at once, since the schema's rows have no index. A watcher is told
// by its whole name: a table's own name may hold a part of it.
type Standing = {
  readonly tables: ReadonlySet<string>;
  readonly virtual: ReadonlySet<string>;
  readonly watchers: ReadonlySet<string>;
};
function standingIn(state: StoreState): Standing {
  const rows = state.exec(
    "SELECT type, name, tbl_name, sql LIKE 'CREATE VIRTUAL TABLE%' AS virtual FROM sqlite_master WHERE type IN ('table', 'trigger')",
  );
  const named = (is: (row: Record<string, unknown>) => boolean) =>
    new Set(rows.filter(is).map((row) => String(row.name)));
  return {
    tables: named((row) => row.type === "table"),
    virtual: named((row) => row.type === "table" && Number(row.virtual) === 1),
    watchers: named(
      (row) => row.type === "trigger" && EVENTS.some((event) => row.name === watcherOf(String(row.tbl_name), event)),
    ),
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
      `CREATE TRIGGER IF NOT EXISTS ${watcherOf(physical, event)} AFTER ${event} ON ${physical} BEGIN ${told}; END`,
    );
  }
}

/** Has the engine watch every table held to what is put back, and every scope's tombstones. */
export function watchAll(state: StoreState, tables: Taking): void {
  for (const scope of SCOPES)
    state.exec(
      `CREATE TRIGGER IF NOT EXISTS ${watcherOf(tombstonesOf(scope), "insert")} AFTER INSERT ON ${tombstonesOf(scope)} BEGIN ${countAdded(scope, TOMBSTONES)}; END`,
    );
  const standing = standingIn(state);
  for (const kept of keptTables(state))
    if (isHeld(kept, tables) && standing.tables.has(kept.physical) && !standing.virtual.has(kept.physical))
      watch(state, kept, takes(tables, kept));
}

/** Lets go of a table a migration's step is about to change. */
export function unwatch(state: StoreState, physical: string): void {
  for (const event of EVENTS) state.exec(`DROP TRIGGER IF EXISTS ${watcherOf(physical, event)}`);
}

/** Watches a table again once a step has run, unless the step dropped it, and forgets what the step wrote itself, by a
 *  trigger of the table's too, which is no other hand's. What another hand wrote before was found before the step. */
export function rewatch(state: StoreState, kept: Kept, tables: Taking): void {
  const { tables: standing, virtual } = standingIn(state);
  if (isHeld(kept, tables) && standing.has(kept.physical) && !virtual.has(kept.physical))
    watch(state, kept, takes(tables, kept));
  state.exec(`UPDATE ${restoredOf(kept.scope)} SET disturbed = 0, added = held`);
}

/** Lets go of every table. */
export function unwatchAll(state: StoreState): void {
  for (const watcher of standingIn(state).watchers) state.exec(`DROP TRIGGER ${watcher}`);
}

/** Whether another hand than the restorer's wrote in a table held to what is put back, or among a scope's tombstones. A
 *  table that came to be since the restoration opened, or was made again, as by a release put in its place meanwhile,
 *  has no watcher: it must hold no row, and is watched from now on. */
export function isDisturbed(state: StoreState, tables: Taking): boolean {
  const isNoted = SCOPES.some(
    (scope) => state.exec(`SELECT 1 FROM ${restoredOf(scope)} WHERE disturbed = 1 OR added <> held LIMIT 1`).length > 0,
  );
  if (isNoted) return true;
  const { tables: standing, virtual, watchers } = standingIn(state);
  for (const kept of keptTables(state)) {
    const { physical, scope } = kept;
    if (!isHeld(kept, tables) || !standing.has(physical) || virtual.has(physical)) continue;
    if (EVENTS.every((event) => watchers.has(watcherOf(physical, event)))) continue;
    if (holdsRow(state, physical)) {
      state.exec(noteDisturbed(scope));
      return true;
    }
    watch(state, kept, takes(tables, kept));
  }
  return false;
}

// ---- what the store notes ----

// The tables a text names: every name the store makes, and no other, holds two underscores together.
const namedIn = (text: string): readonly string[] => text.match(/\w+__\w+/g) ?? [];

// Every table a write in which may reach the one given, itself among them: by a trigger, which reaches what its text
// names, and by a foreign key, which reaches the table that has it.
function reaching(state: StoreState, physical: string): ReadonlySet<string> {
  const found = new Set([physical]);
  // A set gives what is added to it while it is gone through.
  for (const name of found) {
    const ways = state.exec(
      "SELECT type, tbl_name, sql FROM sqlite_master WHERE (type = 'trigger' AND instr(sql, ?) > 0) OR (type = 'table' AND name = ? AND instr(upper(sql), 'REFERENCES') > 0)",
      name,
      name,
    );
    for (const { type, tbl_name, sql } of ways) {
      const named = namedIn(String(sql));
      if (type === "table") for (const other of named) found.add(other);
      else if (named.includes(name)) found.add(String(tbl_name));
    }
  }
  return found;
}

/** Notes, where a restoration is open, a write that may reach a full-text table that holds its own text and is held to
 *  what is put back; `text` names the tables written in. */
export function noteWrite(state: StoreState, text: string): void {
  // Read once in a transaction and not at each of its writes, since a team pays for every row read.
  if (state.open?.restoresNothing) return;
  if (!isOpen(state)) {
    if (state.open !== null) state.open.restoresNothing = true;
    return;
  }
  const virtual = state
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND sql LIKE 'CREATE VIRTUAL TABLE%'")
    .map((row) => String(row.name))
    .filter((name) => holdsOwnRows(state, name));
  if (virtual.length === 0) return;
  const named = namedIn(text);
  const tables = takingIn(state);
  for (const kept of keptTables(state)) {
    if (!virtual.includes(kept.physical) || !isHeld(kept, tables)) continue;
    const from = reaching(state, kept.physical);
    if (named.some((name) => from.has(name))) state.exec(noteDisturbed(kept.scope));
  }
}

// What the triggers that a row added to a table sets off do, as they are written: what stands after `BEGIN`.
const setOffByAdding = (state: StoreState, physical: string): string =>
  state
    .exec("SELECT sql FROM sqlite_master WHERE type = 'trigger' AND tbl_name = ?", physical)
    .map((row) => String(row.sql))
    .filter((sql) => /\bINSERT\b/i.test(sql.split(/\bON\b/i, 1).join("")))
    .map((sql) => sql.replace(/^[^]*?\bBEGIN\b/i, ""))
    .join("\n");

/** Notes so many rows the restorer put in a table: counted where the engine cannot, in a full-text one; and what the
 *  table's own triggers may have written in another. */
export function notePut(state: StoreState, { entry, scope, table, physical }: Kept, rows: number): void {
  if (isVirtual(state, physical))
    state.exec(
      `UPDATE ${restoredOf(scope)} SET added = added + ? WHERE owner = ? AND table_name = ?`,
      rows,
      entry.name,
      table.name,
    );
  noteWrite(state, setOffByAdding(state, physical));
}
