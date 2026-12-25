// Tables as their owners declare them, and the exposures owners offer. Each is a frozen value made only here; the
// store tells one made here from a look-alike by its private brand, so no caller can forge a table it was not given.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type {
  AppendOnlyTable,
  ColumnName,
  ExportClass,
  Exposure,
  ExposureMalformed,
  KeyMissing,
  Migration,
  MigrationsOutOfOrder,
  MutableTable,
  NameMalformed,
  PackageName,
  PurgeClears,
  PurgeExempt,
  Scope,
  TableDeclaration,
  TableName,
} from "../contract.ts";
import { parsePackageName } from "./names.ts";
import { accept, refuse } from "./outcome.ts";

/** A table's, a column's or a key column's name: lower-case words of `[a-z0-9]` joined by single underscores. A name
 *  never holds two underscores together, which is what lets the store join names with them unambiguously. */
export const NAME = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

const EXPORT_CLASSES: ReadonlySet<unknown> = new Set<ExportClass>([
  "exported",
  "administrators_only",
  "complete_copy_only",
  "leaves_locked",
  "never",
]);

/** A table declaration as the store holds it. */
export class TableDecl {
  readonly #brand = true;
  readonly name: TableName;
  readonly mode: MutableTable | AppendOnlyTable;
  readonly key: readonly ColumnName[];
  readonly purge: PurgeClears | PurgeExempt;
  readonly exportClass: ExportClass;
  readonly derivedFrom: readonly (TableName | PackageName)[];
  readonly bundleColumn: ColumnName | null;
  readonly migrations: readonly Migration[];

  constructor(fields: Omit<TableDecl, never>) {
    this.name = fields.name;
    this.mode = fields.mode;
    this.key = fields.key;
    this.purge = fields.purge;
    this.exportClass = fields.exportClass;
    this.derivedFrom = fields.derivedFrom;
    this.bundleColumn = fields.bundleColumn;
    this.migrations = fields.migrations;
    Object.freeze(this);
  }

  /** Whether a value is a declaration `declareTable` made. */
  static is(value: unknown): value is TableDecl {
    return typeof value === "object" && value !== null && #brand in value;
  }

  /** Returns the value as a declaration `declareTable` made; any other is a defect and throws. */
  static of(value: unknown): TableDecl {
    if (!TableDecl.is(value)) throw new TypeError("not a table declaration made by declareTable");
    return value;
  }
}

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function declareTable(table: {
  readonly name: string;
  readonly mode: MutableTable | AppendOnlyTable;
  readonly key: readonly string[];
  readonly purge: PurgeClears | PurgeExempt;
  readonly exportClass: ExportClass;
  readonly derivedFrom?: readonly string[];
  readonly bundleColumn: string | null;
  readonly migrations: readonly Migration[];
}): Outcome<TableDeclaration, NameMalformed | KeyMissing | MigrationsOutOfOrder> {
  if (table.mode !== "mutable" && table.mode !== "append-only") throw new TypeError("a table's mode is unknown");
  if (table.purge !== "clear" && table.purge !== "exempt") throw new TypeError("a table's purge is unknown");
  if (!EXPORT_CLASSES.has(table.exportClass)) throw new TypeError("a table states no export class");
  const derivedFrom = [...(table.derivedFrom ?? [])];
  const names = [table.name, ...table.key, ...(table.bundleColumn === null ? [] : [table.bundleColumn])];
  if (!names.every((name) => typeof name === "string" && NAME.test(name))) return refuse("name_malformed");
  if (!derivedFrom.every((source) => NAME.test(source) || parsePackageName(source).ok)) return refuse("name_malformed");
  // canon:cwtj5p — The write path refuses a history key the bundle already holds
  if (table.mode === "append-only" && table.key.length === 0) return refuse("key_missing");
  if (!table.migrations.every((migration, i) => migration.step === i + 1)) return refuse("migrations_out_of_order");
  const declared = new TableDecl({
    name: table.name as TableName,
    mode: table.mode,
    key: Object.freeze([...table.key] as ColumnName[]),
    purge: table.purge,
    exportClass: table.exportClass,
    derivedFrom: Object.freeze(derivedFrom as (TableName | PackageName)[]),
    bundleColumn: table.bundleColumn as ColumnName | null,
    migrations: Object.freeze([...table.migrations]),
  });
  return accept(declared as unknown as TableDeclaration);
}

/** An exposure as the store holds it. */
export class ExposureState {
  readonly #brand = true;
  readonly owner: PackageName;
  readonly scope: Scope;
  readonly table: TableDeclaration;
  readonly columns: readonly string[];
  readonly reason: string;

  constructor(owner: PackageName, scope: Scope, table: TableDeclaration, columns: readonly string[], reason: string) {
    this.owner = owner;
    this.scope = scope;
    this.table = table;
    this.columns = Object.freeze([...new Set(columns)]);
    this.reason = reason;
    Object.freeze(this);
  }

  /** Whether a value is an exposure `declareExposure` made. */
  static is(value: unknown): value is ExposureState {
    return typeof value === "object" && value !== null && #brand in value;
  }
}

// canon:f7yeyk — An exposure is declared in the owner's contract, and its columns are then interface
// canon:5q5z28 — A package's tables are private by default; exposing one widens its interface and must be justified
export function declareExposure<C extends string>(
  owner: PackageName,
  scope: Scope,
  table: TableDeclaration,
  columns: readonly C[],
  reason: string,
): Outcome<Exposure<C>, ExposureMalformed> {
  TableDecl.of(table);
  const named = columns.length > 0 && columns.every((column) => typeof column === "string" && NAME.test(column));
  if (!named || typeof reason !== "string" || reason.trim() === "") return refuse("exposure_malformed");
  return accept(new ExposureState(owner, scope, table, columns, reason) as unknown as Exposure<C>);
}
