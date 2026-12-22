// Full-text tables: which of a package's tables are full-text indexes, and making one again so that no removed word
// stays in it.
//
// The engine removes a row from an index by marking it removed: the row's words stay in the index's own tables until
// the segments that hold them are merged. Its `optimize` merges them, but does nothing to an index of one segment, and
// its `secure-delete` setting takes a word out of the segment and leaves it in the segment's directory
// (`<table>_idx`). Its `rebuild` drops the index and makes it from the rows held, which leaves neither, whatever the
// package did to the index before.
import type { Scope } from "../contract.ts";
import { type PackageEntry, physicalName, type StoreState } from "./state.ts";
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
