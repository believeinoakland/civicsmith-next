// How this package's tables are declared, read and written. A table's columns are stated once, and from that come its
// first migration, the type of a row, and the writes. A statement of any other form is written by hand, with `sql`.
import type { Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  declareTable,
  type MigratingTable,
  type Row,
  run,
  type SqlValue,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import { must } from "./values.ts";

/** One column: how it is declared, and how its value is read and written. */
type Column<T> = {
  readonly says: string;
  read(value: SqlValue): T;
  write(value: T): SqlValue;
};
type Columns = Readonly<Record<string, Column<unknown>>>;
/** A row as the package holds it, by its columns' names. */
export type RowOf<S extends Columns> = { readonly [K in keyof S]: S[K] extends Column<infer T> ? T : never };
type Nullable<S extends Columns> = { [K in keyof S]: null extends RowOf<S>[K] ? K : never }[keyof S];
/** A row to write: a column that may hold nothing is left out for `null`. */
export type NewRow<S extends Columns> = Omit<RowOf<S>, Nullable<S>> & Partial<Pick<RowOf<S>, Nullable<S>>>;
/** A table with what is known of its rows. It is the store's own declaration, so a statement names it as it is. */
export type Table<S extends Columns> = TableDeclaration & { readonly [columns]?: S };
declare const columns: unique symbol;
/** A table whose rows are written in one place alone: the writes below refuse it by its type, so that what goes around
 *  that place doesn't compile. That place takes it as the plain `Table` it is. */
export type Guarded = { readonly guarded: true };
/** Any table but a guarded one. */
type Open<S extends Columns> = Table<S> & { readonly guarded?: never };

// ---- columns ----

const column = <T>(says: string): Column<T> => ({
  says: `${says} NOT NULL`,
  read: (value) => value as T,
  write: (value) => value as SqlValue,
});
/** Text, or a closed list of words, or an id: `T` says which. */
export const words = <T extends string = string>(): Column<T> => column<T>("TEXT");
export const digests = (): Column<Sha256Hex> => column("TEXT");
export const instants = (): Column<Instant> => column("TEXT");
export const whole = <T extends number = number>(): Column<T> => ({
  ...column<T>("INTEGER"),
  read: (value) => Number(value) as T,
});
export const flags = (): Column<boolean> => ({
  says: "INTEGER NOT NULL",
  read: (value) => Number(value) === 1,
  write: Number,
});
/** A value kept as JSON. */
export const json = <T>(): Column<T> => ({
  says: "TEXT NOT NULL",
  read: (value) => JSON.parse(String(value)) as T,
  write: (value) => JSON.stringify(value),
});
/** The column may hold nothing, read and written as `null`. */
export const orNone = <T>(one: Column<T>): Column<T | null> => ({
  says: one.says.replace(" NOT NULL", ""),
  read: (value) => (value === null || value === undefined ? null : one.read(value)),
  write: (value) => (value === null ? null : one.write(value)),
});
/** A row's own number: the table's order. */
export const numbered = <T extends number = number>(): Column<T> => ({ ...whole<T>(), says: "INTEGER PRIMARY KEY" });
export const primary = <T>(one: Column<T>): Column<T> => ({ ...one, says: `${one.says} PRIMARY KEY` });
export const unique = <T>(one: Column<T>): Column<T> => ({ ...one, says: `${one.says} UNIQUE` });

// ---- statements ----

type Part = Parameters<typeof sql>[1] | MigratingTable;
/** A statement made of pieces of this package's own text, never of a value: values are its parts, and are bound. */
const composed = (text: readonly string[], parts: readonly Part[]): Statement =>
  sql(Object.assign([...text], { raw: text }) as unknown as TemplateStringsArray, ...parts);
/** `sql`, where a part that is a list stands for `(…)` of its values: `WHERE document IN ${documents}`. Give at most
 *  what `inBatches` gives, and never an empty list. */
export function sqlOf(text: TemplateStringsArray, ...parts: readonly (Part | readonly SqlValue[])[]): Statement {
  const said: string[] = [text[0] ?? ""];
  const bound: Part[] = [];
  const say = (words: string) => said.push((said.pop() ?? "") + words);
  parts.forEach((part, at) => {
    if (Array.isArray(part)) {
      say("(");
      (part as readonly SqlValue[]).forEach((value, index) => {
        if (index > 0) say(", ");
        bound.push(value);
        said.push("");
      });
      say(")");
    } else {
      bound.push(part as Part);
      said.push("");
    }
    say(text[at + 1] ?? "");
  });
  return composed(said, bound);
}

/** Runs a statement in a transaction. One the store refuses is a defect here. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");

const shapes = new WeakMap<TableDeclaration, Columns>();
const shapeOf = <S extends Columns>(table: Table<S>): Columns => {
  const shape = shapes.get(table);
  if (shape === undefined) throw new TypeError("capture: the table is none of this package's");
  return shape;
};
const written = (shape: Columns, name: string, value: unknown): SqlValue => {
  const one = shape[name];
  if (one === undefined) throw new TypeError(`capture: no column is called ${name}`);
  return one.write(value ?? null);
};

/** Reads a row the store answered, one that holds each of the table's columns, as with `SELECT *` or `SELECT a.*`. */
export const rowOf = <S extends Columns>(table: Table<S>, row: Row): RowOf<S> =>
  Object.fromEntries(
    Object.entries(shapeOf(table)).map(([name, one]) => [name, one.read(row[name] ?? null)]),
  ) as unknown as RowOf<S>;

/** Writes a new row. One that is held already under its key is a defect, unless `instead` says that this replaces it. */
export function insert<S extends Columns>(
  tx: Transaction,
  table: Open<S>,
  row: NoInfer<NewRow<S>>,
  instead: "replace" | null = null,
): void {
  const shape = shapeOf(table);
  const names = Object.keys(row);
  const text = [
    instead === null ? "INSERT INTO " : "INSERT OR REPLACE INTO ",
    ` (${names.join(", ")}) VALUES (`,
    ...names.slice(1).map(() => ", "),
    ")",
  ];
  runIn(tx, composed(text, [table, ...Object.entries(row).map(([name, value]) => written(shape, name, value))]));
}

/** Changes the rows that hold exactly what `where` states, which is never nothing. */
export function update<S extends Columns>(
  tx: Transaction,
  table: Open<S>,
  where: NoInfer<Partial<RowOf<S>>>,
  to: NoInfer<Partial<RowOf<S>>>,
): void {
  const changes = Object.entries(to);
  if (changes.length === 0) return;
  statementOn(tx, table, "UPDATE ", " SET ", changes, where);
}
/** Removes the rows that hold exactly what `where` states, which is never nothing. */
export const remove = <S extends Columns>(tx: Transaction, table: Open<S>, where: NoInfer<Partial<RowOf<S>>>): void =>
  statementOn(tx, table, "DELETE FROM ", "", [], where);

function statementOn<S extends Columns>(
  tx: Transaction,
  table: Table<S>,
  verb: string,
  between: string,
  changes: readonly (readonly [string, unknown])[],
  where: Partial<RowOf<S>>,
): void {
  const shape = shapeOf(table);
  const wanted = Object.entries(where);
  if (wanted.length === 0) throw new TypeError("capture: a change names the rows it is of");
  const text = [verb];
  let next = between;
  changes.forEach(([name], at) => {
    text.push(`${next}${at > 0 ? ", " : ""}${name} = `);
    next = "";
  });
  wanted.forEach(([name], at) => {
    text.push(`${next}${at > 0 ? " AND " : " WHERE "}${name} IS `);
    next = "";
  });
  text.push("");
  const values = [...changes, ...wanted].map(([name, value]) => written(shape, name, value));
  runIn(tx, composed(text, [table, ...values]));
}

// ---- tables ----

type Declared = Parameters<typeof declareTable>[0];
/** Declares a table by its columns. `also` is what follows them (a key of several), and `by` its indexes, each the
 *  columns it is over, the first naming it. A merged table's columns are its first step for good: one added later is a
 *  second step, written here beside it. */
export function table<S extends Columns>(
  name: string,
  shape: S,
  more: Pick<Declared, "exportClass"> &
    Partial<Pick<Declared, "derivedFrom" | "purge">> & {
      /** What a tombstone names rows by, where they are ever expunged: never words, an address or a digest. */
      readonly key?: readonly (keyof S & string)[];
      readonly bundle?: keyof S & string;
      readonly also?: string;
      readonly by?: readonly (readonly (keyof S & string)[])[];
    },
): Table<S> {
  const { key = [], bundle = null, also, by = [], ...rest } = more;
  const said = Object.entries(shape).map(([column, one]) => `${column} ${one.says}`);
  const statements = (made: MigratingTable): readonly Statement[] => [
    composed(["CREATE TABLE ", ` (${[...said, ...(also === undefined ? [] : [also])].join(", ")})`], [made]),
    ...by.map((over) =>
      composed(["CREATE INDEX ", `_by_${over.join("_")} ON `, ` (${over.join(", ")})`], [made, made]),
    ),
  ];
  const declared: Outcome<TableDeclaration, string> = declareTable({
    name,
    mode: "mutable",
    key,
    purge: "clear",
    bundleColumn: bundle,
    migrations: [{ step: 1, statements }],
    ...rest,
  });
  const made: Table<S> = must(declared, `the table ${name}`);
  shapes.set(made, shape as Columns);
  return made;
}
