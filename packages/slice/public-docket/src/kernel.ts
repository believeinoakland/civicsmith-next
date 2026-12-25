// The docket's own state: what it was given at startup, the slot the published editions fill, and the one way its tables
// are read and written.
import {
  canonicalJson,
  type Id,
  type Instant,
  instantAt,
  type JsonValue,
  type Outcome,
} from "@civicsmith/kernel-grammar";
import {
  type Actor,
  append,
  joinTransaction,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { CaseHeld, EditionsAsked, PublicDocket, PublicDocketStart } from "../contract.ts";
import { must } from "./outcome.ts";
import { PRODUCED_BY } from "./tables.ts";

export class Kernel {
  readonly #brand = true;
  #editions: EditionsAsked | null = null;
  readonly start: PublicDocketStart;

  constructor(start: PublicDocketStart) {
    this.start = Object.freeze({ ...start });
  }

  static of(value: PublicDocket): Kernel {
    if (typeof value !== "object" || value === null || !(#brand in value)) throw new TypeError("not a public docket");
    return value as unknown as Kernel;
  }

  /** Fills the slot, and returns whether it was free. */
  answerBy(editions: EditionsAsked): boolean {
    if (this.#editions !== null) return false;
    this.#editions = Object.freeze({ ...editions });
    return true;
  }

  /** What answers for the published editions. An answer made up before there is one would show what a court withheld. */
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  get editions(): EditionsAsked {
    if (this.#editions === null) throw new Error("public-docket: nothing answers for the published editions yet");
    return this.#editions;
  }

  /** A case with something published. A row that names a case names one. */
  held(of: Id<"CASE">): CaseHeld {
    const held = this.editions.caseHeld(of);
    if (held === null) throw new Error("public-docket: a case it names has nothing published");
    return held;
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

  /** Runs the work as one commit. It is attributed to the actor given: for what was signed, the signing key, since the
   *  record of each commit is published too and names no member. */
  write<T, C extends string>(actor: Actor, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> {
    return transact(this.start.store, { producedBy: PRODUCED_BY, actor }, work);
  }

  /** A transaction the published editions opened, as one over the docket's own tables. */
  joined(tx: Transaction): Transaction {
    return joinTransaction(tx, this.start.store);
  }

  /** Whether the member owns the project now. A project that cannot be read has no owner. */
  // canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
  owns(member: Actor, project: Id<string>): boolean {
    return this.start.projects(project)?.owners.includes(member) ?? false;
  }
}

/** A signing key as the actor of what it signed. */
export const keyAsActor = (key: string): Actor => must(parseActor(key), "a signing key as an actor");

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
export function* inJson(all: Iterable<JsonValue>): Generator<string> {
  const every = [...all];
  for (let from = 0; from < every.length; from += BOUND_AT_ONCE)
    yield canonicalJson(every.slice(from, from + BOUND_AT_ONCE));
}

// ---- reading a row's columns ----

export const text = (row: Row, column: string): string => {
  const value = row[column];
  if (typeof value !== "string") throw new Error(`public-docket: a row's ${column} is not text`);
  return value;
};
export const textOrNull = (row: Row, column: string): string | null =>
  row[column] === null ? null : text(row, column);

export const whole = (row: Row, column: string): number => {
  const value = Number(row[column]);
  if (row[column] === null || !Number.isSafeInteger(value))
    throw new Error(`public-docket: a row's ${column} is not a whole number`);
  return value;
};
export const wholeOrNull = (row: Row, column: string): number | null =>
  row[column] === null ? null : whole(row, column);
