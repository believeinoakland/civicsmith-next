// Reading and writing a package's tables, over the store, the clock and the randomness it was given. It holds nothing
// read from storage, so nothing outlives a request.
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  type Clock,
  type PackageStore,
  parseActor,
  type Randomness,
  type Row,
  read,
  run,
  type Statement,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { PRODUCED_BY } from "./names.ts";
import { accept, must } from "./outcome.ts";

/** Who a change is recorded under that no member made: what a provider's refusal did to an account, or the upkeep. */
export const MACHINE: Actor = must(parseActor("machine:slice-ai-use"), "the machine's actor");

/** What a transaction's work writes through. */
export type Put = {
  (statement: Statement): void;
  /** The transaction itself, for what `slice/ai-accounts` or `slice/ai-catalog` writes in it. */
  readonly tx: Transaction;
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

  #through(tx: Transaction): Put {
    const put = (statement: Statement): void => {
      rowsOf(run(tx, statement));
    };
    return Object.assign(put, { tx });
  }
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok) throw new TypeError(`ai-use: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** A value from a row's JSON. */
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const jsonOrNull = <T>(value: unknown): T | null =>
  value === null || value === undefined ? null : json<T>(value);
export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
