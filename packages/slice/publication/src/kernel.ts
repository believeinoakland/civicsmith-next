// The published record's own state: what it was given at startup, and the one way its tables are read and written.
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
import type { EditionRef } from "@civicsmith/slice-public-docket";
import type { Publication, PublicationStart } from "../contract.ts";
import { must } from "./outcome.ts";
import type { ruleFiles } from "./rule-files.ts";
import { PRODUCED_BY } from "./tables.ts";

/** The most one part of a case file holds, but for a file larger than that, which has a part to itself. */
export type CasePart = { readonly bytes: number; readonly files: number };

/** What a test may start it with otherwise: smaller parts, and files that another release shipped. */
export type AsStarted = { readonly part: CasePart; readonly ruleFiles: typeof ruleFiles };

export class Kernel {
  readonly #brand = true;
  readonly start: PublicationStart;
  readonly part: CasePart;
  /** How many removals of each file ended since this record started, for the acts it made ready, which end with it. */
  readonly removed: Map<string, number> = new Map();

  /** The lists and profiles shipped now, by which a case's rules are judged. */
  readonly ruleFiles: typeof ruleFiles;

  constructor(start: PublicationStart, { part, ruleFiles: files }: AsStarted) {
    this.part = part;
    this.ruleFiles = files;
    this.start = Object.freeze({ ...start });
    Object.freeze(this);
  }

  static of(value: Publication): Kernel {
    if (typeof value !== "object" || value === null || !(#brand in value))
      throw new TypeError("not a published record");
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

  /** Runs the work as one commit. It is attributed to the actor given: for what was signed, the signing key, since the
   *  record of each commit is published too and names no member. */
  write<T, C extends string>(actor: Actor, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> {
    return transact(this.start.store, { producedBy: PRODUCED_BY, actor }, work);
  }

  /** A transaction the docket opened, as one over this package's own tables. */
  joined(tx: Transaction): Transaction {
    return joinTransaction(tx, this.start.store);
  }

  /** Whether the member owns the project now. A project that cannot be read has no owner. */
  // canon:ben2x2 — A case is committed only under an owner's signature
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
export function* inJson(given: Iterable<JsonValue>): Generator<string> {
  const all = [...given];
  for (let from = 0; from < all.length; from += BOUND_AT_ONCE)
    yield canonicalJson(all.slice(from, from + BOUND_AT_ONCE));
}

// ---- reading a row's columns ----

export const text = (row: Row, column: string): string => {
  const value = row[column];
  if (typeof value !== "string") throw new Error(`publication: a row's ${column} is not text`);
  return value;
};
export const textOrNull = (row: Row, column: string): string | null =>
  row[column] === null ? null : text(row, column);

export const whole = (row: Row, column: string): number => {
  const value = Number(row[column]);
  if (row[column] === null || !Number.isSafeInteger(value))
    throw new Error(`publication: a row's ${column} is not a whole number`);
  return value;
};
export const wholeOrNull = (row: Row, column: string): number | null =>
  row[column] === null ? null : whole(row, column);

/** The edition a row is of. */
export const editionRef = (row: Row): EditionRef => ({
  case: text(row, "case_id") as Id<"CASE">,
  edition: whole(row, "edition"),
});
