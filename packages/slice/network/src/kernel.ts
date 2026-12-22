// Network's own state: what it was given at startup, the one way its tables are read and written, the single facts it
// keeps, and what it waits for.
import {
  canonicalJson,
  compareInstants,
  type Instant,
  instantAt,
  type JsonValue,
  type Outcome,
} from "@civicsmith/kernel-grammar";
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
import { type SealWeek, weekOf, weekSpan } from "@civicsmith/slice-seal-format";
import type { Network, NetworkStart, Unsealed, Untimestamped } from "../contract.ts";
import { accept, must } from "./outcome.ts";
import type { Stamper } from "./stamp.ts";
import { MARKS, PRODUCED_BY, SYSTEM, WAITS, WEEKS } from "./tables.ts";

/** `closed`: the last week nothing is added to any more, sealed or with nothing to seal. `gathering`: the week being
 *  sealed, from when its lines are first gathered. `focus_asked` and a week: when the focus of a team-wide record of
 *  that week was first asked and not said. `left_out`: the newest week closed without a record whose focus was never
 *  said. */
export type Mark = "closed" | "gathering" | "left_out" | `focus_asked ${SealWeek}`;

/** The three pieces of work, each of which may wait by itself. */
export type Work = "seal" | "timestamp" | "opening";
export type Wait = {
  readonly week: SealWeek | null;
  readonly why: string | null;
  readonly until: Instant;
  readonly tries: number;
};

const MINUTE = 60_000;
export const DAY = 24 * 60 * MINUTE;

/** How long a piece of work is put off after that many failures in a row: a minute, doubling, and never over a day. */
const delayAfter = (tries: number): number => Math.min(MINUTE * 2 ** Math.min(tries - 1, 20), DAY);

export const earliest = (...all: readonly (Instant | null)[]): Instant | null =>
  all.reduce((first, one) => (one === null || (first !== null && compareInstants(first, one) <= 0) ? first : one));

export class Kernel {
  readonly #brand = true;
  readonly start: NetworkStart;
  readonly stamper: Stamper;

  constructor(start: NetworkStart, stamper: Stamper) {
    this.start = Object.freeze({ ...start });
    this.stamper = stamper;
    Object.freeze(this);
  }

  static of(value: Network): Kernel {
    if (typeof value !== "object" || value === null || !(#brand in value)) throw new TypeError("not network's handle");
    return value as unknown as Kernel;
  }

  now(): Instant {
    return instantAt(this.start.clock.now(), "millisecond");
  }

  later(milliseconds: number): Instant {
    return instantAt(this.start.clock.now() + milliseconds, "millisecond");
  }

  rows(statement: Statement): readonly Row[] {
    return must(read(this.start.store, statement), "a read of its own tables");
  }

  one(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs the work as one commit. */
  write(work: (tx: Transaction) => void): void {
    must(
      transact(this.start.store, { producedBy: PRODUCED_BY, actor: SYSTEM }, (tx): Outcome<true, never> => {
        work(tx);
        return accept(true);
      }),
      "a commit of its own",
    );
  }

  mark(name: Mark): string | null {
    const row = this.one(sql`SELECT value FROM ${MARKS} WHERE mark = ${name}`);
    return row === null ? null : text(row, "value");
  }

  /** The last week nothing is added to any more, or `null`. A copy made from an export may hold only the seals. */
  closed(): SealWeek | null {
    const row = this.one(
      sql`SELECT max(week) AS week FROM (SELECT value AS week FROM ${MARKS} WHERE mark = 'closed' UNION ALL SELECT max(week) FROM ${WEEKS})`,
    );
    return row === null ? null : (textOrNull(row, "week") as SealWeek | null);
  }

  wait(work: Work): Wait | null {
    const row = this.one(sql`SELECT * FROM ${WAITS} WHERE work = ${work}`);
    return row === null
      ? null
      : {
          week: textOrNull(row, "week") as SealWeek | null,
          why: textOrNull(row, "why"),
          until: text(row, "until") as Instant,
          tries: whole(row, "tries"),
        };
  }

  /** Whether the work waits for an instant still to come. */
  waits(work: Work): boolean {
    const wait = this.wait(work);
    return wait !== null && compareInstants(wait.until, this.now()) > 0;
  }

  /** Puts the work off, longer at each failure in a row, or until an instant still to come where one is given. */
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  putOff(
    work: Work,
    week: SealWeek | null,
    why: Unsealed | Untimestamped | null,
    until: Instant | null = null,
    most: Instant | null = null,
  ): void {
    const before = this.wait(work);
    const tries = (before?.tries ?? 0) + 1;
    const given = until !== null && compareInstants(until, this.now()) > 0 ? until : null;
    const next = given ?? earliest(this.later(delayAfter(tries)), most);
    this.write((tx) =>
      change(
        tx,
        sql`INSERT OR REPLACE INTO ${WAITS} (work, week, why, until, tries) VALUES (${work}, ${week}, ${why}, ${next}, ${tries})`,
      ),
    );
  }

  /** Ends what the work waited for, once nothing is in its way. */
  proceed(work: Work): void {
    if (this.wait(work) !== null) this.write((tx) => change(tx, sql`DELETE FROM ${WAITS} WHERE work = ${work}`));
  }
}

export const setMark = (tx: Transaction, name: Mark, value: string): void =>
  change(tx, sql`INSERT OR REPLACE INTO ${MARKS} (mark, value) VALUES (${name}, ${value})`);

/** Adds a row, or accepts one already held alike. */
export const add = (tx: Transaction, table: TableDeclaration, row: Row): void => {
  must(append(tx, table, row), `a row of ${table.name}`);
};

export const change = (tx: Transaction, statement: Statement): void => {
  must(run(tx, statement), "a change of its own tables");
};

// A value bound to a statement is bounded by the platform, so a long list goes in several.
const BOUND_AT_ONCE = 5_000;

/** Lists as JSON a statement reads with `json_each`, since a statement binds few values. */
export function* inJson(all: readonly JsonValue[]): Generator<string> {
  for (let from = 0; from < all.length; from += BOUND_AT_ONCE)
    yield canonicalJson(all.slice(from, from + BOUND_AT_ONCE));
}

// ---- weeks, whose names sort as they follow one another ----

export const weekBefore = (week: SealWeek): SealWeek =>
  weekOf(instantAt(Date.parse(weekSpan(week).from) - 1, "millisecond"));

/** The last week that has ended. */
export const lastEnded = (kernel: Kernel): SealWeek => weekBefore(weekOf(kernel.now()));

// ---- reading a row's columns ----

export const text = (row: Row, column: string): string => {
  const value = row[column];
  if (typeof value !== "string") throw new Error(`network: a row's ${column} is not text`);
  return value;
};
export const textOrNull = (row: Row, column: string): string | null =>
  row[column] === null ? null : text(row, column);

export const whole = (row: Row, column: string): number => {
  const value = Number(row[column]);
  if (row[column] === null || !Number.isSafeInteger(value))
    throw new Error(`network: a row's ${column} is not a whole number`);
  return value;
};

export const bytes = (row: Row, column: string): Uint8Array => {
  const value = row[column];
  if (!(value instanceof Uint8Array)) throw new Error(`network: a row's ${column} is not bytes`);
  return value;
};
