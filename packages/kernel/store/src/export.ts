// The one reader of every declared table, for the package that exports the record.
import type { Outcome } from "@civicsmith/kernel-grammar";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import type {
  ExportClass,
  ExportedPurge,
  ExportedRows,
  ExportedTable,
  ExportedTombstone,
  ExportedTombstones,
  ExportedWrites,
  Exporter,
  ExporterNamed,
  IdFloor,
  LimitMalformed,
  PackageName,
  PositionMalformed,
  Row,
  RowsWithheld,
  Scope,
  Store,
  TableUnknown,
} from "../contract.ts";
import { bytesOf, bytesOfHex, type EngineValue, hexOf, rowOf } from "./engine.ts";
import { readTombstones } from "./expunge.ts";
import { movesCounted, writesCounted, writesIn } from "./moves.ts";
import { accept, refuse } from "./outcome.ts";
import {
  COUNTERS,
  columnsOf,
  IDS,
  type PackageEntry,
  physicalName,
  prepare,
  purgesOf,
  rowNumberOf,
  SCOPES,
  StoreState,
  tableExists,
} from "./state.ts";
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

// Whether what is of a table goes to a reader of an export, by the table's class alone: what leaves locked is had from
// the table's owner, and from no reader.
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
const travels = (exportClass: ExportClass): exportClass is ExportedRows["exportClass"] =>
  exportClass !== "never" && exportClass !== "leaves_locked";

function inScope(state: StoreState, scope: Scope): readonly PackageEntry[] {
  if (!SCOPES.includes(scope)) throw new TypeError("a scope is unknown");
  return state.bound.filter((entry) => entry.scope === scope || entry.scope === "every");
}

// The columns that order a table's rows, as the table spells them: its primary key, else the columns of its declared key
// it has. A table not made yet has only its declared key.
function keyOf(state: StoreState, physical: string, table: TableDecl): readonly string[] {
  const columns = state.exec(`PRAGMA table_info(${physical})`);
  if (columns.length === 0) return table.key;
  const primary = columns
    .filter((column) => Number(column.pk) > 0)
    .sort((a, b) => Number(a.pk) - Number(b.pk))
    .map((column) => String(column.name));
  if (primary.length > 0) return primary;
  const names = columns.map((column) => String(column.name));
  return table.key.flatMap((key) => names.find((name) => name.toLowerCase() === key) ?? []);
}

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function exportTables(exporter: Exporter, scope: Scope): readonly ExportedTable[] {
  return tablesIn(ExporterState.of(exporter), scope);
}

/** Every table a scope keeps, as an export states it. */
export const tablesIn = (state: StoreState, scope: Scope): readonly ExportedTable[] =>
  inScope(state, scope).flatMap((entry) =>
    entry.tables.map((declared) => {
      const table = TableDecl.of(declared);
      return {
        owner: entry.name,
        table: table.name,
        exportClass: table.exportClass,
        step: table.migrations.length,
        key: keyOf(state, physicalName(scope, entry.name, table.name), table),
        derivedFrom: table.derivedFrom,
      };
    }),
  );

// The most rows and bytes of values one page holds, so that a page stays well within one request's time and memory.
const PAGE_ROWS = 1000;
const PAGE_BYTES = 256 * 1024;

// A column's name as a statement writes it, whatever word it is.
const quoted = (column: string): string => `"${column.replaceAll('"', '""')}"`;

// Whether the engine numbers the table's rows. A table made `WITHOUT ROWID` has no number, and its primary key is
// never null and tells every row apart.
function isNumbered(state: StoreState, physical: string, rowNumber: string): boolean {
  try {
    state.exec(`SELECT ${rowNumber} FROM ${physical} LIMIT 0`);
    return true;
  } catch {
    return false;
  }
}

// A value of an ordering column as the engine holds it: its type, and its text, which for a string and a blob is their
// bytes in hexadecimal. A value read as a row's would not do: the engine gives an integer past the safe integers as the
// nearest number, and a position made of that would come before its own row.
type Held = readonly [type: string, text: string];

// How each type's text is told from any other, and how the engine makes the value again from it. The plus takes away
// the type `CAST` gives, by which the engine would convert the column's values before comparing them.
const HELD: { readonly [type: string]: { readonly form: RegExp; readonly made: string } } = {
  null: { form: /^$/, made: "NULL" },
  integer: { form: /^-?\d{1,19}$/, made: "+CAST(? AS INTEGER)" },
  real: { form: /^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/, made: "+CAST(? AS REAL)" },
  text: { form: /^(?:[0-9a-f]{2})*$/, made: "+CAST(? AS TEXT)" },
  blob: { form: /^(?:[0-9a-f]{2})*$/, made: "?" },
};

const inBytes = (type: string): boolean => type === "text" || type === "blob";

// The names an ordering column's type and value are read under, beside the row's own columns; no declared column holds
// two underscores together.
const typeAs = (i: number): string => `store__type_${i}`;
const valueAs = (i: number): string => `store__value_${i}`;

// What a statement reads to tell the held value of the ordering column at an index. `quote` writes a real with every
// digit it needs, and an infinite one as a number past every other.
const readHeld = (column: string, i: number): string =>
  `typeof(${column}) AS ${typeAs(i)}, CASE typeof(${column}) WHEN 'real' THEN quote(${column}) WHEN 'integer' THEN CAST(${column} AS TEXT) ELSE CAST(${column} AS BLOB) END AS ${valueAs(i)}`;

function heldOf(row: Row, i: number): Held {
  const value = row[valueAs(i)] ?? "";
  return [String(row[typeAs(i)]), value instanceof Uint8Array ? hexOf(value) : String(value)];
}

// A position is the held values of the ordering columns in the last row read, bound to the table it was read from.
const positionText = (physical: string, after: readonly Held[]): string => canonicalJson({ table: physical, after });

function positionOf(text: string, physical: string, columns: number): readonly Held[] | null {
  try {
    const read = JSON.parse(text) as { readonly after?: unknown };
    if (!Array.isArray(read.after) || read.after.length !== columns) return null;
    const after = (read.after as readonly unknown[]).map((given): Held => {
      const [type, value] = given as Held;
      if (typeof value !== "string" || !Object.hasOwn(HELD, type) || HELD[type]?.form.test(value) !== true)
        throw new TypeError("not a held value");
      return [type, value];
    });
    return positionText(physical, after) === text ? after : null;
  } catch {
    return null;
  }
}

// The condition that a row comes after the values given, column by column: the engine orders null before every value,
// and a comparison with null is never true, so null is told apart rather than compared.
function afterCondition(
  columns: readonly string[],
  values: readonly Held[],
): { readonly text: string; readonly bindings: readonly EngineValue[] } {
  const bindings: EngineValue[] = [];
  const bound = ([type, text]: Held): string => {
    if (type !== "null") bindings.push(inBytes(type) ? bytesOfHex(text) : text);
    return HELD[type]?.made ?? "NULL";
  };
  // A bound on the first column lets the engine seek in the key's index rather than read from the start.
  const [first] = values;
  const seek = first === undefined || first[0] === "null" ? "" : `${columns[0]} >= ${bound(first)} AND `;
  const later = values.map((value, i) => {
    const same = values.slice(0, i).map((earlier, j) => `${columns[j]} IS ${bound(earlier)}`);
    const after = value[0] === "null" ? `${columns[i]} IS NOT NULL` : `${columns[i]} > ${bound(value)}`;
    return [...same, after].join(" AND ");
  });
  return { text: `${seek}(${later.join(" OR ")})`, bindings };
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
  const { exportClass } = declared;
  if (!travels(exportClass) || declared.derivedFrom.length > 0) return refuse("rows_withheld");
  if (!Number.isSafeInteger(limit) || limit <= 0) return refuse("limit_malformed");
  const physical = physicalName(scope, owner, declared.name);
  if (!tableExists(state, physical)) {
    return after === null
      ? accept({ exportClass, rows: [], next: null, moves: 0, writes: null })
      : refuse("position_malformed");
  }
  const key = keyOf(state, physical, declared).map(quoted);
  const rowNumber = rowNumberOf(columnsOf(state, physical));
  const columns = rowNumber !== null && isNumbered(state, physical, rowNumber) ? [...key, rowNumber] : key;
  const from = after === null ? null : positionOf(after, physical, columns.length);
  if (after !== null && from === null) return refuse("position_malformed");
  const moves = movesCounted(state, scope, physical, key);
  const writes = writesCounted(state, scope, physical);
  const condition = from === null ? null : afterCondition(columns, from);
  const most = Math.min(limit, PAGE_ROWS);
  const cursor = state.engine.sql.exec(
    `SELECT *, ${columns.map(readHeld).join(", ")} FROM ${physical}${condition === null ? "" : ` WHERE ${condition.text}`} ORDER BY ${columns.join(", ")} LIMIT ?`,
    ...(condition?.bindings ?? []),
    most + 1,
  );
  const rows: Row[] = [];
  let bytes = 0;
  let last: readonly Held[] = [];
  for (const raw of cursor) {
    const read = rowOf(raw);
    const row = Object.fromEntries(Object.entries(read).filter(([column]) => !column.startsWith("store__")));
    bytes += Object.values(row).reduce((sum: number, value) => sum + bytesOf(value), 0);
    if (rows.length === most || (rows.length > 0 && bytes > PAGE_BYTES)) {
      return accept({ exportClass, rows, next: positionText(physical, last), moves, writes });
    }
    rows.push(row);
    last = columns.map((_, i) => heldOf(read, i));
  }
  return accept({ exportClass, rows, next: null, moves, writes });
}

export function exportWrites(exporter: Exporter, scope: Scope): readonly ExportedWrites[] {
  const state = ExporterState.of(exporter);
  const bound = inScope(state, scope);
  const counted = writesIn(state, scope);
  return bound.flatMap((entry) =>
    entry.tables.flatMap(({ name, exportClass }) => {
      const writes = counted.get(physicalName(scope, entry.name, name));
      return writes === undefined || !travels(exportClass) ? [] : [{ owner: entry.name, table: name, writes }];
    }),
  );
}

// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
// canon:xvmk0h — A source's records are exempt from purge and never leak
export function exportTombstones(
  exporter: Exporter,
  scope: Scope,
  after: number,
  limit: number,
): Outcome<ExportedTombstones, LimitMalformed> {
  const state = ExporterState.of(exporter);
  const bound = inScope(state, scope);
  if (!Number.isSafeInteger(limit) || limit <= 0) return refuse("limit_malformed");
  prepare(state);
  const page = readTombstones(state, scope, "every", after, limit);
  const travelling = page.tombstones.flatMap((tombstone, i): ExportedTombstone[] => {
    const table = bound
      .find((entry) => entry.name === tombstone.owner)
      ?.tables.find((declared) => declared.name === tombstone.table);
    if (table === undefined || !travels(table.exportClass)) return [];
    const { hold: _, ...told } = tombstone;
    return [{ ...told, exportClass: table.exportClass, project: page.projects[i] ?? null }];
  });
  const withheld = page.tombstones.length - travelling.length;
  return accept({ tombstones: travelling, withheld, next: page.more ? page.next : null });
}

// The hundreds an id floor stands at: it tells how many of them were issued, and nothing nearer.
const FLOOR_STEP = 100;

// A number recorded from another instance counts as one issued here does; one longer than this is of no counter.
const NUMBER_DIGITS = 15;

// The floors of kinds and years nothing was issued of are answered beside the rest, so that a kind whose rows never
// leave is not told of by its floor.
// canon:bj5zn3 — An id is unique within one instance and never reissued
// canon:xvmk0h — A source's records are exempt from purge and never leak
export function exportIdFloors(exporter: Exporter): readonly IdFloor[] {
  const state = ExporterState.of(exporter);
  prepare(state);
  const years = state
    .exec(
      `SELECT DISTINCT CAST(substr(stem, instr(stem, '-') + 1, 4) AS INTEGER) AS year FROM (SELECT stem FROM ${IDS} UNION ALL SELECT stem FROM ${COUNTERS}) ORDER BY year`,
    )
    .map((row) => Number(row.year));
  const prefixes = new Set(
    state.bound.flatMap((entry) =>
      entry.idKinds.filter((kind) => kind.form === "sequential").map((kind) => kind.prefix),
    ),
  );
  return [...prefixes].sort().flatMap((prefix) =>
    years.map((year) => {
      const stem = `${prefix}-${year}`;
      const [row] = state.exec(
        `SELECT max(coalesce((SELECT next - 1 FROM ${COUNTERS} WHERE stem = ?), 0), coalesce((SELECT max(CAST(substr(stem, ?) AS INTEGER)) FROM ${IDS} WHERE stem >= ? AND stem < ? AND length(stem) <= ?), 0)) AS last`,
        stem,
        stem.length + 2,
        `${stem}-`,
        `${stem}.`,
        stem.length + 1 + NUMBER_DIGITS,
      );
      const hundreds = Math.max(1, Math.ceil(Number(row?.last) / FLOOR_STEP));
      return { prefix, year, from: hundreds * FLOOR_STEP + 1 };
    }),
  );
}

// canon:0c6kn6 — Purge
// canon:xvmk0h — A source's records are exempt from purge and never leak
export function exportPurges(
  exporter: Exporter,
  scope: Scope,
  after: number,
  limit: number,
): Outcome<{ readonly purges: readonly ExportedPurge[]; readonly next: number }, LimitMalformed> {
  const state = ExporterState.of(exporter);
  const bound = inScope(state, scope);
  if (!Number.isSafeInteger(limit) || limit <= 0) return refuse("limit_malformed");
  prepare(state);
  const from = Number.isSafeInteger(after) && after > 0 ? after : 0;
  const most = Math.min(limit, PAGE_ROWS);
  const isNamed = ({ owner, table }: ExportedPurge["tables"][number]): boolean => {
    const declared = bound.find((entry) => entry.name === owner)?.tables.find((one) => one.name === table);
    return declared !== undefined && travels(declared.exportClass);
  };
  const purges: ExportedPurge[] = [];
  let next = from;
  for (const row of state.engine.sql.exec(
    `SELECT position, form, at, cleared FROM ${purgesOf(scope)} WHERE position > ? ORDER BY position`,
    from,
  )) {
    const form = String(row.form) as ExportedPurge["form"];
    const tables = (JSON.parse(String(row.cleared)) as ExportedPurge["tables"]).filter(isNamed);
    // A purge of one bundle that names no table would tell that a table withheld held rows of it.
    if (form === "bundle" && tables.length === 0) continue;
    purges.push({ form, at: String(row.at) as ExportedPurge["at"], tables });
    next = Number(row.position);
    if (purges.length === most) break;
  }
  return accept({ purges, next });
}
