// Renditions' state, which its handle is: what it was given at startup, and the slot for a translator. It holds nothing
// read from storage, so nothing outlives a request.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  append,
  joinTransaction,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { Renditions, RenditionsStart, Translator } from "../contract.ts";
import { ITSELF, PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { REACHED } from "./tables.ts";
import { at } from "./values.ts";

export class RenditionsState {
  readonly given: RenditionsStart;
  translator: Translator | null = null;

  constructor(start: RenditionsStart) {
    this.given = start;
  }

  static of(value: Renditions): RenditionsState {
    const given: object = value;
    if (!(given instanceof RenditionsState))
      throw new TypeError("renditions: the handle was not made by startRenditions");
    return given;
  }

  /** The present as milliseconds since the epoch. */
  now(): number {
    return this.given.clock.now();
  }

  /** The present, to the millisecond. */
  instant(): Instant {
    return at(this.now());
  }

  /** An id no one can guess, under a word that says what it is of. */
  // canon:dcw5xt — An id carries no count and is never issued again
  drawn(word: string): string {
    const filled = new Uint8Array(16);
    this.given.randomness.fill(filled);
    return `${word}-${[...filled].map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.given.store, statement));
  }

  /** The one row a read statement answers, or `null`. */
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs work that refuses nothing as one transaction, attributed to the member whose act it is or, where nobody's, to
   *  renditions itself. */
  write<T>(actor: Actor | null, work: (tx: Transaction) => T): T {
    return must(
      transact(this.given.store, { producedBy: PRODUCED_BY, actor: actor ?? ITSELF }, (tx) => ({
        ok: true as const,
        value: work(tx),
      })),
      "a transaction",
    );
  }

  /** The open transaction of another package, through which renditions writes its own tables. */
  join(open: Transaction): Transaction {
    return joinTransaction(open, this.given.store);
  }

  /** Has the alarm set for the work the consumer now owes. */
  async arm(): Promise<void> {
    await arm(this.given.scheduler);
  }

  /** How far something has come, or 0. */
  reached(name: string): number {
    return Number(this.row(sql`SELECT value FROM ${REACHED} WHERE name = ${name}`)?.value ?? 0);
  }
}

export function setReached(tx: Transaction, name: string, value: number): void {
  runIn(tx, sql`INSERT OR REPLACE INTO ${REACHED} (name, value) VALUES (${name}, ${value})`);
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

/** Adds a new row to an append-only table; that its key is held already is a defect here. */
export function add(tx: Transaction, table: TableDeclaration, row: Row): void {
  const added = append(tx, table, row);
  if (!added.ok || added.value !== "appended")
    throw new TypeError(`renditions: a row of ${table.name} was not added (${added.ok ? added.value : added.code})`);
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`renditions: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
