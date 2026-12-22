// The package's state, which its hold is: what it was given at the start, and reading and writing its tables. It holds
// nothing read from storage, so nothing outlives a request.
import { type Id, type IdKind, type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  allocateId,
  append,
  type PackageStore,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  type TableDeclaration,
  transact,
} from "@civicsmith/kernel-store";
import type { AiAccountsRoot, AiAccountsStart } from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { accept, must } from "./outcome.ts";

/** Who a change is recorded under that no member made: a list taken, a provider's refusal, an account given. */
export const MACHINE: Actor = must(parseActor("machine:slice-ai-accounts"), "the machine's actor");

/** What a transaction's work writes through. */
export type Put = {
  (statement: Statement): void;
  readonly add: (table: TableDeclaration, row: Row) => void;
  /** Issues a new id of one of the package's kinds. */
  readonly issue: <P extends string>(kind: IdKind<P>) => Id<P>;
};

export class AiState {
  readonly given: AiAccountsStart;
  #shipped: string | null = null;

  constructor(given: AiAccountsStart) {
    this.given = given;
  }

  static of(value: AiAccountsRoot): AiState {
    const held: object = value;
    if (!(held instanceof AiState)) throw new TypeError("ai-accounts: the hold was not made by startAiAccounts");
    return held;
  }

  /** The digest of the list the release ships with and the keys it is judged by, worked out once for a start. */
  get shippedDigest(): string {
    const { shippedList, listKeys } = this.given;
    this.#shipped ??= sha256(JSON.stringify([shippedList.text, shippedList.signature, listKeys]));
    return this.#shipped;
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
    const done = transact(this.store, { producedBy: PRODUCED_BY, actor }, (tx) => {
      const put = (statement: Statement): void => {
        rowsOf(run(tx, statement));
      };
      const add = (table: TableDeclaration, row: Row): void => {
        must(append(tx, table, row), `a row of ${table.name}`);
      };
      const year = new Date(this.nowMs()).getUTCFullYear();
      const issue = <P extends string>(kind: IdKind<P>): Id<P> => must(allocateId(tx, kind, year, null), "a new id");
      return accept(work(Object.assign(put, { add, issue })));
    });
    return must(done, "a transaction");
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
