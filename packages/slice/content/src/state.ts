// Content's state, which its handle is: what it was given at startup, what it registered with the record, and the slots
// other packages fill. It holds nothing read from storage, so nothing outlives a request.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  append,
  joinTransaction,
  type PackageName,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { CitedReader, ContentStart, Contents, ObservationForgetter, RowPlaces } from "../contract.ts";
import { ITSELF, PRODUCED_BY } from "./names.ts";
import { must, refuse } from "./outcome.ts";
import { REACHED } from "./tables.ts";
import { at } from "./values.ts";

export interface Slots {
  cited: CitedReader | null;
  rows: RowPlaces | null;
}

export class ContentState {
  readonly given: ContentStart;
  readonly slots: Slots = { cited: null, rows: null };
  /** What each package that keeps the ids of observations does as one is expunged. */
  readonly forgetters = new Map<PackageName, ObservationForgetter>();

  constructor(start: ContentStart) {
    this.given = start;
  }

  static of(value: Contents): ContentState {
    const given: object = value;
    if (!(given instanceof ContentState)) throw new TypeError("content: the handle was not made by startContent");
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

  /** Runs work as one transaction, attributed to the member whose act it is or, where nobody may be told whose it was,
   *  to content itself. */
  commit<T, C extends string>(actor: Actor | null, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: actor ?? ITSELF }, work);
  }

  /** Runs work that refuses nothing as one transaction. */
  write<T>(actor: Actor | null, work: (tx: Transaction) => T): T {
    return must(
      this.commit(actor, (tx) => ({ ok: true as const, value: work(tx) })),
      "a transaction",
    );
  }

  /** The open transaction of another package, through which content writes its own tables. */
  join(open: Transaction): Transaction {
    return joinTransaction(open, this.given.store);
  }
}

/** The feeds: of pieces gone stale, and of what became of observations. */
export type Feed = "stale" | "observations";

/** The last position a feed gave, or 0. */
export const reachedIn = (tx: Transaction, feed: Feed): number =>
  Number(runIn(tx, sql`SELECT value FROM ${REACHED} WHERE name = ${feed}`)[0]?.value ?? 0);

export function setReached(tx: Transaction, name: Feed, value: number): void {
  runIn(tx, sql`INSERT OR REPLACE INTO ${REACHED} (name, value) VALUES (${name}, ${value})`);
}

/** The next position of a feed: the present, or one past the last given, so that none tells how many there were. */
// canon:m3nb22 — A count is a disclosure
export function nextPosition(state: ContentState, tx: Transaction, feed: Feed): number {
  const position = Math.max(reachedIn(tx, feed) + 1, state.now());
  setReached(tx, feed, position);
  return position;
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

/** Adds a new row to an append-only table; that its key is held already is a defect here. */
export function add(tx: Transaction, table: TableDeclaration, row: Row): void {
  const added = append(tx, table, row);
  if (!added.ok || added.value !== "appended")
    throw new TypeError(`content: a row of ${table.name} was not added (${added.ok ? added.value : added.code})`);
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`content: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Fills a slot, or refuses where it is filled. */
export function fill<K extends keyof Slots, C extends string>(
  contents: Contents,
  slot: K,
  value: NonNullable<Slots[K]>,
  taken: C,
): Outcome<true, C> {
  const { slots } = ContentState.of(contents);
  if (slots[slot] !== null) return refuse(taken) as Outcome<true, C>;
  slots[slot] = value;
  return { ok: true, value: true };
}
