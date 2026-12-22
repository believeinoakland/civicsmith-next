// The one reader of every declared table, for the package that exports the record.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import type {
  ExportedRows,
  ExportedTable,
  ExportedTombstone,
  Exporter,
  ExporterNamed,
  LimitMalformed,
  PackageName,
  PositionMalformed,
  Row,
  RowsWithheld,
  Scope,
  SqlValue,
  Store,
  TableUnknown,
} from "../contract.ts";
import { bytesOf, type EngineValue, engineValue, rowOf } from "./engine.ts";
import { keyValueJson, keyValueOf, readTombstones } from "./expunge.ts";
import { accept, refuse } from "./outcome.ts";
import { type PackageEntry, physicalName, prepare, SCOPES, StoreState, tableExists } from "./state.ts";
import { TableDecl } from "./tables.ts";

class ExporterState {
  readonly #brand = true;
  readonly store: StoreState;

  constructor(store: StoreState) {
    this.store = store;
    Object.freeze(this);
  }

  static of(value: Exporter): StoreState {
    if (typeof value !== "object" || value === null || !(#brand in value)) throw new TypeError("not an exporter");
    return (value as unknown as ExporterState).store;
  }
}

export function nameExporter(
  store: Store,
  consumer: PackageName,
): Outcome<Exporter, ExporterNamed, { readonly heldBy?: PackageName }> {
  const state = StoreState.of(store);
  if (state.exporter !== null) return refuse("exporter_named", { heldBy: state.exporter });
  state.exporter = consumer;
  return accept(new ExporterState(state) as unknown as Exporter);
}

function inScope(state: StoreState, scope: Scope): readonly PackageEntry[] {
  if (!SCOPES.includes(scope)) throw new TypeError("a scope is unknown");
  return state.bound.filter((entry) => entry.scope === scope || entry.scope === "every");
}

// The columns that order a table's rows: its primary key, else its declared key.
function keyOf(state: StoreState, physical: string, table: TableDecl): readonly string[] {
  const primary = state
    .exec(`PRAGMA table_info(${physical})`)
    .filter((column) => Number(column.pk) > 0)
    .sort((a, b) => Number(a.pk) - Number(b.pk))
    .map((column) => String(column.name));
  return primary.length > 0 ? primary : table.key;
}

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function exportTables(exporter: Exporter, scope: Scope): readonly ExportedTable[] {
  const state = ExporterState.of(exporter);
  return inScope(state, scope).flatMap((entry) =>
    entry.tables.map((declared) => {
      const table = TableDecl.of(declared);
      return {
        owner: entry.name,
        table: table.name,
        exportClass: table.exportClass,
        key: keyOf(state, physicalName(scope, entry.name, table.name), table),
        derivedFrom: table.derivedFrom,
      };
    }),
  );
}

// The most rows and bytes of values one page holds. The old export set both from the measured cost of a page.
const PAGE_ROWS = 1000;
const PAGE_BYTES = 256 * 1024;

// The name the engine's own row number is read under; no declared column holds two underscores together.
const ROW_NUMBER = "store__row";

// Whether the engine numbers the table's rows. A table made `WITHOUT ROWID` has no number, and its primary key is
// never null and tells every row apart.
function isNumbered(state: StoreState, physical: string): boolean {
  try {
    state.exec(`SELECT rowid FROM ${physical} LIMIT 0`);
    return true;
  } catch {
    return false;
  }
}

// A position is the values of the ordering columns in the last row read, bound to the table it was read from.
const positionText = (physical: string, values: readonly SqlValue[]): string =>
  canonicalJson({ table: physical, after: values.map(keyValueJson) });

function positionOf(text: string, physical: string, columns: number): readonly SqlValue[] | null {
  try {
    const read = JSON.parse(text) as { readonly table?: unknown; readonly after?: unknown };
    if (read.table !== physical || !Array.isArray(read.after) || read.after.length !== columns) return null;
    const values = (read.after as JsonValue[]).map(keyValueOf);
    return positionText(physical, values) === text ? values : null;
  } catch {
    return null;
  }
}

// The condition that a row comes after the values given, column by column: the engine orders null before every value,
// and a comparison with null is never true, so null is told apart rather than compared.
function afterCondition(
  columns: readonly string[],
  values: readonly SqlValue[],
): { readonly text: string; readonly bindings: readonly EngineValue[] } {
  const bindings: EngineValue[] = [];
  const later = columns.map((column, i) => {
    const same = columns.slice(0, i).map((earlier, j) => {
      bindings.push(engineValue(values[j] ?? null));
      return `${earlier} IS ?`;
    });
    const value = values[i] ?? null;
    if (value !== null) bindings.push(engineValue(value));
    return [...same, value === null ? `${column} IS NOT NULL` : `${column} > ?`].join(" AND ");
  });
  // A bound on the first column lets the engine seek in the key's index rather than read from the start.
  const first = values[0] ?? null;
  if (first === null) return { text: `(${later.join(" OR ")})`, bindings };
  return { text: `${columns[0]} >= ? AND (${later.join(" OR ")})`, bindings: [engineValue(first), ...bindings] };
}

// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
export function exportRows(
  exporter: Exporter,
  scope: Scope,
  owner: PackageName,
  table: string,
  after: string | null,
  limit: number,
): Outcome<ExportedRows, TableUnknown | RowsWithheld | PositionMalformed | LimitMalformed> {
  const state = ExporterState.of(exporter);
  const found = inScope(state, scope)
    .find((entry) => entry.name === owner)
    ?.tables.find((declared) => declared.name === table);
  if (found === undefined) return refuse("table_unknown");
  const declared = TableDecl.of(found);
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  if (declared.exportClass === "never" || declared.derivedFrom.length > 0) return refuse("rows_withheld");
  if (!Number.isSafeInteger(limit) || limit <= 0) return refuse("limit_malformed");
  const { exportClass } = declared;
  const physical = physicalName(scope, owner, declared.name);
  if (!tableExists(state, physical)) {
    return after === null ? accept({ exportClass, rows: [], next: null }) : refuse("position_malformed");
  }
  const numbered = isNumbered(state, physical);
  const columns = [...keyOf(state, physical, declared), ...(numbered ? ["rowid"] : [])];
  const from = after === null ? null : positionOf(after, physical, columns.length);
  if (after !== null && from === null) return refuse("position_malformed");
  const condition = from === null ? null : afterCondition(columns, from);
  const most = Math.min(limit, PAGE_ROWS);
  const cursor = state.engine.sql.exec(
    `SELECT *${numbered ? `, rowid AS ${ROW_NUMBER}` : ""} FROM ${physical}${condition === null ? "" : ` WHERE ${condition.text}`} ORDER BY ${columns.join(", ")} LIMIT ?`,
    ...(condition?.bindings ?? []),
    most + 1,
  );
  const rows: Row[] = [];
  let bytes = 0;
  let last: readonly SqlValue[] = [];
  for (const raw of cursor) {
    const { [ROW_NUMBER]: number = null, ...row } = rowOf(raw);
    bytes += Object.values(row).reduce((sum: number, value) => sum + bytesOf(value), 0);
    if (rows.length === most || (rows.length > 0 && bytes > PAGE_BYTES)) {
      return accept({ exportClass, rows, next: positionText(physical, last) });
    }
    rows.push(row);
    last = columns.map((column) => (column === "rowid" ? number : (row[column] ?? null)));
  }
  return accept({ exportClass, rows, next: null });
}

// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
// canon:xvmk0h — A source's records are exempt from purge and never leak
export function exportTombstones(
  exporter: Exporter,
  scope: Scope,
  after: number,
  limit: number,
): { readonly tombstones: readonly ExportedTombstone[]; readonly withheld: number; readonly next: number } {
  const state = ExporterState.of(exporter);
  const bound = inScope(state, scope);
  prepare(state);
  const page = readTombstones(state, scope, "every", after, limit);
  const travelling = page.tombstones.flatMap((tombstone): ExportedTombstone[] => {
    const table = bound
      .find((entry) => entry.name === tombstone.owner)
      ?.tables.find((declared) => declared.name === tombstone.table);
    if (table === undefined || table.exportClass === "never") return [];
    return [{ ...tombstone, exportClass: table.exportClass }];
  });
  return { tombstones: travelling, withheld: page.tombstones.length - travelling.length, next: page.next };
}
