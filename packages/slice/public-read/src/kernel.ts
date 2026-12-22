// This package's own state: what it was given at startup, and the one way its tables are read and written.
import { canonicalJson, type Instant, instantAt, type JsonValue, type TeamSlug } from "@civicsmith/kernel-grammar";
import {
  append,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { PublicRead, PublicReadStart } from "../contract.ts";
import { accept, must } from "./outcome.ts";
import type { Outside } from "./outside.ts";
import { KEPT, PRODUCED_BY, SYSTEM } from "./tables.ts";

export class Kernel {
  readonly #brand = true;
  readonly start: PublicReadStart;
  readonly outside: Outside;

  constructor(start: PublicReadStart, outside: Outside) {
    this.start = Object.freeze({ ...start });
    this.outside = outside;
    Object.freeze(this);
  }

  static of(value: PublicRead): Kernel {
    if (typeof value !== "object" || value === null || !(#brand in value)) throw new TypeError("not a public door");
    return value as unknown as Kernel;
  }

  now(): Instant {
    return instantAt(this.start.clock.now(), "millisecond");
  }

  rows(statement: Statement): readonly Row[] {
    return must(read(this.start.store, statement), "a read of its own tables");
  }

  one(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs the work as one commit. */
  write<T>(work: (tx: Transaction) => T): T {
    return must(
      transact(this.start.store, { producedBy: PRODUCED_BY, actor: SYSTEM }, (tx) => accept(work(tx))),
      "a commit of its own",
    );
  }

  /** The team recorded, asked of the package that records it: never for a reader, who is answered from the copy. */
  team(): TeamSlug | null {
    return this.start.team();
  }
}

export const add = (tx: Transaction, table: TableDeclaration, row: Row): void => {
  must(append(tx, table, row), `a row of ${table.name}`);
};

export const rowsIn = (tx: Transaction, statement: Statement): readonly Row[] =>
  must(run(tx, statement), "a statement on its own tables");

// ---- what the consumers keep ----

export function kept<T extends JsonValue>(kernel: Kernel, name: string): T | null {
  const row = kernel.one(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
  return row === null ? null : (JSON.parse(text(row, "value")) as T);
}

export const keep = (tx: Transaction, name: string, value: JsonValue): void => {
  rowsIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${canonicalJson(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
};

// ---- reading a row's columns ----

export const text = (row: Row, column: string): string => {
  const value = row[column];
  if (typeof value !== "string") throw new Error(`public-read: a row's ${column} is not text`);
  return value;
};
export const textOrNull = (row: Row, column: string): string | null =>
  row[column] === null ? null : text(row, column);

export const whole = (row: Row, column: string): number => {
  const value = Number(row[column]);
  if (row[column] === null || !Number.isSafeInteger(value))
    throw new Error(`public-read: a row's ${column} is not a whole number`);
  return value;
};
