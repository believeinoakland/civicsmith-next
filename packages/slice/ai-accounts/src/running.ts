// Reading and writing a package's tables, over the store, the clock and the randomness it was given. It holds nothing
// read from storage, so nothing outlives a request.
import { type Id, type IdKind, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  allocateId,
  append,
  type Clock,
  joinTransaction,
  type PackageStore,
  parseActor,
  type Randomness,
  type Row,
  read,
  run,
  type Statement,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { PRODUCED_BY } from "./names.ts";
import { accept, must } from "./outcome.ts";

/** Who a change is recorded under that no member made: a loan a list ended, a provider's refusal, an account given. */
export const MACHINE: Actor = must(parseActor("machine:slice-ai-accounts"), "the machine's actor");

/** What a transaction's work writes through. */
export type Put = {
  (statement: Statement): void;
  readonly add: (table: TableDeclaration, row: Row) => void;
  /** The transaction itself, for whoever joins it. */
  readonly tx: Transaction;
  /** Issues a new id of one of the package's kinds. */
  readonly issue: <P extends string>(kind: IdKind<P>) => Id<P>;
};

/** What reading and writing take. */
export type RunBy = { readonly store: PackageStore; readonly clock: Clock; readonly randomness: Randomness };

export class Running {
  readonly #by: RunBy;

  constructor(by: RunBy) {
    this.#by = by;
  }

  nowMs(): number {
    return this.#by.clock.now();
  }

  now(): Instant {
    return instantAt(this.nowMs(), "millisecond");
  }

  /** A text drawn at random, for what is named only within this package, so that it tells nothing of how many there
   *  are. */
  // canon:dcw5xt — An id carries no count and is never issued again
  draw(prefix: string): string {
    const bytes = new Uint8Array(16);
    this.#by.randomness.fill(bytes);
    return `${prefix}-${[...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
  }

  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.#by.store, statement));
  }

  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs the work as one transaction under the actor, whole or not at all; the work judges nothing, so what it writes
   *  was judged by its caller with nothing awaited between. */
  write<T>(actor: Actor, work: (put: Put) => T): T {
    const done = transact(this.#by.store, { producedBy: PRODUCED_BY, actor }, (tx) => accept(work(this.#through(tx))));
    return must(done, "a transaction");
  }

  /** Runs the work within another's open transaction, so that it lands with that or not at all. */
  join<T>(open: Transaction, work: (put: Put) => T): T {
    return work(this.#through(joinTransaction(open, this.#by.store)));
  }

  #through(tx: Transaction): Put {
    const put = (statement: Statement): void => {
      rowsOf(run(tx, statement));
    };
    const add = (table: TableDeclaration, row: Row): void => {
      must(append(tx, table, row), `a row of ${table.name}`);
    };
    const year = new Date(this.nowMs()).getUTCFullYear();
    const issue = <P extends string>(kind: IdKind<P>): Id<P> => must(allocateId(tx, kind, year, null), "a new id");
    return Object.assign(put, { add, issue, tx });
  }
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`ai-accounts: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** A value from a row's JSON. */
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const jsonOrNull = <T>(value: unknown): T | null =>
  value === null || value === undefined ? null : json<T>(value);
export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
