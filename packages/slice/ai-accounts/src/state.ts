// The package's state, which its hold is: what it was given at the start, and reading and writing its tables. It holds
// nothing read from storage, so nothing outlives a request.

import type { KeepAwayReader } from "@civicsmith/kernel-authority";
import { type Id, type IdKind, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  allocateId,
  append,
  joinTransaction,
  type PackageStore,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { type CatalogHeld, catalogHeld, keepAwayReader } from "@civicsmith/slice-ai-catalog";
import type { AiAccountsRoot, AiAccountsStart } from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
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

export class AiState {
  readonly given: AiAccountsStart;
  readonly catalog: CatalogHeld;
  /** What is kept from AI now, or `null` where it cannot be read. */
  readonly keptNow: KeepAwayReader;

  constructor(given: AiAccountsStart) {
    this.given = given;
    this.catalog = catalogHeld(given.catalog);
    this.keptNow = keepAwayReader(given.catalog);
  }

  static of(value: AiAccountsRoot): AiState {
    const held: object = value;
    if (!(held instanceof AiState)) throw new TypeError("ai-accounts: the hold was not made by startAiAccounts");
    return held;
  }

  nowMs(): number {
    return this.given.clock.now();
  }

  now(): Instant {
    return instantAt(this.nowMs(), "millisecond");
  }

  /** A text drawn at random, for what is named only within this package, so that it tells nothing of how many there
   *  are. */
  // canon:dcw5xt — An id carries no count and is never issued again
  draw(prefix: string): string {
    const bytes = new Uint8Array(16);
    this.given.randomness.fill(bytes);
    return `${prefix}-${[...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
  }

  get store(): PackageStore {
    return this.given.store;
  }

  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.store, statement));
  }

  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs the work as one transaction under the actor, whole or not at all; the work judges nothing, so what it writes
   *  was judged by its caller with nothing awaited between. */
  write<T>(actor: Actor, work: (put: Put) => T): T {
    const done = transact(this.store, { producedBy: PRODUCED_BY, actor }, (tx) => accept(work(this.#through(tx))));
    return must(done, "a transaction");
  }

  /** Runs the work within another package's open transaction, so that it lands with that or not at all. */
  join<T>(open: Transaction, work: (put: Put) => T): T {
    return work(this.#through(joinTransaction(open, this.store)));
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
