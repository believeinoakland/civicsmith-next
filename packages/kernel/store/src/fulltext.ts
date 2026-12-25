// Full-text tables: which of a package's tables are full-text indexes, and making one again so that no removed word
// stays in it.
//
// The engine removes a row from an index by marking it removed: the row's words stay in the index's own tables until
// the segments that hold them are merged. Its `optimize` merges them, but does nothing to an index of one segment, and
// its `secure-delete` setting takes a word out of the segment and leaves it in the segment's directory
// (`<table>_idx`). Its `rebuild` drops the index and makes it from the rows held, which leaves neither, whatever the
// package did to the index before.
import type { Scope } from "../contract.ts";
import { columnsOf, type PackageEntry, physicalName, type StoreState } from "./state.ts";
import type { TableDecl } from "./tables.ts";

const definitionOf = (store: StoreState, physical: string): string => {
  const [row] = store.exec("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ?", physical);
  return row === undefined ? "" : String(row.sql);
};

/** Whether the table of that name is a virtual one. */
export const isVirtual = (store: StoreState, physical: string): boolean =>
  /^CREATE VIRTUAL TABLE/i.test(definitionOf(store, physical));

/** The names of a package's virtual tables in a scope: its full-text indexes, since binding lets it keep no other
 *  kind. */
export const fullTextOf = (store: StoreState, entry: PackageEntry, scope: Scope): readonly string[] =>
  entry.tables
    .map((table) => physicalName(scope, entry.name, table.name))
    .filter((physical) => isVirtual(store, physical));

/** Whether a full-text table holds its own text, and not an index over another table's rows: the engine then keeps the
 *  text beside the index, in a table it names and defines itself. */
export const holdsOwnRows = (store: StoreState, physical: string): boolean =>
  definitionOf(store, `${physical}_content`).startsWith(`CREATE TABLE '${physical}_content'(id INTEGER PRIMARY KEY`);

/** Makes a full-text table's index again from the rows held, so no word but theirs is in the index's own tables. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function makeAgain(store: StoreState, physical: string): void {
  store.exec(`INSERT INTO ${physical} (${physical}) VALUES ('rebuild')`);
}

/** What tells whether an index over another table's rows was written in since: the two records it keeps of all it holds,
 *  its totals and its list of segments with a count of all ever written. A change of what it holds of any word, or of
 *  how many rows it is over, changes them; it keeps nothing else. The engine writes them as the innermost transaction
 *  open ends, so this is read after that one. */
export function markOf(store: StoreState, physical: string): string {
  const rows = store.exec(`SELECT hex(block) AS block FROM ${physical}_data WHERE id IN (1, 10) ORDER BY id`);
  return rows.map((row) => String(row.block)).join(" ");
}

// How many bytes cost as much to write or index as one more row does.
const ROW_BYTES = 200;

/** What a row of so many bytes weighs as work: one, and one more for every `ROW_BYTES`. */
export const weightOf = (bytes: number): number => 1 + Math.floor(bytes / ROW_BYTES);

/** Goes on making an index over another table's rows again, from the row after the one given, by its number, or from the
 *  start (`null`), where the index is emptied first; the end is what the engine's `rebuild` comes to. It takes rows
 *  until they come to the work given, by what each weighs (`weightOf`), and one row at the least. Returns the last row
 *  taken, the work done and whether the index is whole. */
export function makeOn(
  store: StoreState,
  physical: string,
  after: string | null,
  work: number,
): { readonly after: string | null; readonly did: number; readonly isWhole: boolean } {
  if (after === null) store.exec(`INSERT INTO ${physical} (${physical}) VALUES ('delete-all')`);
  // The index gives the rows it is over, whatever it holds of them. A row's number is read and bound as text, since one
  // past the safe integers would come back as another.
  const columns = columnsOf(store, physical).map((column) => `"${column.replaceAll('"', '""')}"`);
  const bytes = columns.map((column) => `coalesce(length(CAST(${column} AS BLOB)), 0)`).join(" + ");
  const later = after === null ? [] : ["rowid > CAST(? AS INTEGER)"];
  const from = after === null ? [] : [after];
  const where = (conditions: readonly string[]) =>
    conditions.length === 0 ? "" : ` WHERE ${conditions.join(" AND ")}`;
  let last = after;
  let did = 0;
  let isWhole = true;
  for (const row of store.engine.sql.exec(
    `SELECT CAST(rowid AS TEXT) AS number, ${bytes} AS bytes FROM ${physical}${where(later)} ORDER BY rowid`,
    ...from,
  )) {
    if (did >= work) {
      isWhole = false;
      break;
    }
    last = String(row.number);
    did += weightOf(Number(row.bytes));
  }
  if (last !== null && last !== after)
    store.exec(
      `INSERT INTO ${physical} (rowid, ${columns.join(", ")}) SELECT rowid, ${columns.join(", ")} FROM ${physical}${where([...later, "rowid <= CAST(? AS INTEGER)"])} ORDER BY rowid`,
      ...from,
      last,
    );
  return { after: last, did, isWhole };
}

/** Whether a virtual table is one the store can clear of a removed word: a full-text index the engine can make again,
 *  from its own text or from rows of tables of its own package that it says it is derived from, whose removals the
 *  store sees. It is judged by its definition and never by making it again: the engine cannot undo a transaction that
 *  both made a full-text index and wrote to it, so a binding refused after trying would fail the storage object. */
export function canBeMadeAgain(store: StoreState, entry: PackageEntry, scope: Scope, table: TableDecl): boolean {
  const physical = physicalName(scope, entry.name, table.name);
  const definition = definitionOf(store, physical);
  // An index declared contentless may still keep the text of its unindexed columns, and is not made again from that.
  if (!/\bUSING\s+fts5\b/i.test(definition) || /contentless/i.test(definition)) return false;
  if (holdsOwnRows(store, physical)) return true;
  // Every table the store keeps is named with two underscores together, which no declared name holds; an index that
  // keeps no text and names no table is contentless.
  const named = (definition.match(/\w*__\w*/g) ?? []).filter((name) => name !== physical);
  const sources = table.derivedFrom.map((source) => physicalName(scope, entry.name, source));
  return named.length > 0 && named.every((name) => sources.includes(name)) && readsItsSource(store, physical);
}

// Whether the engine can read the rows an index is over, as making it again does: it fails where their table lacks one
// of the index's columns, whether or not the table holds a row.
function readsItsSource(store: StoreState, physical: string): boolean {
  try {
    store.exec(`SELECT 1 FROM ${physical} LIMIT 1`);
    return true;
  } catch {
    return false;
  }
}
