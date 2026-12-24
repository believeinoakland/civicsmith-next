// Registers' state, which its handle is: what it was given at startup and the slots other packages fill. It holds
// nothing read from storage, so nothing outlives a request.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import { positionRead, positionShown } from "@civicsmith/kernel-record";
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
import type { SlotFilled } from "@civicsmith/slice-standing-acts";
import type { InterestTurns, ProjectFactsReader, Registers, RegistersStart } from "../contract.ts";
import { ITSELF, PRODUCED_BY } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { REACHED } from "./tables.ts";
import { at } from "./values.ts";

export interface Slots {
  facts: ProjectFactsReader | null;
  turns: InterestTurns | null;
}

export class RegistersState {
  readonly given: RegistersStart;
  readonly slots: Slots = { facts: null, turns: null };

  constructor(start: RegistersStart) {
    this.given = start;
  }

  static of(value: Registers): RegistersState {
    const given: object = value;
    if (!(given instanceof RegistersState)) throw new TypeError("registers: the handle was not made by startRegisters");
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

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.given.store, statement));
  }

  /** The one row a read statement answers, or `null`. */
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs work as one transaction, attributed to the member whose act it is or, for the system's own, to registers. */
  commit<T, C extends string>(actor: Actor | null, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: actor ?? ITSELF }, work);
  }

  /** Runs work that refuses nothing as one transaction. */
  write<T>(actor: Actor | null, work: (tx: Transaction) => T): T {
    return must(
      this.commit(actor, (tx) => accept(work(tx))),
      "a transaction",
    );
  }

  /** The open transaction of another package, through which registers writes its own tables. */
  join(open: Transaction): Transaction {
    return joinTransaction(open, this.given.store);
  }

  /** An id of something kept here that is no bundle: drawn at random, so that it tells of no other. */
  // canon:dcw5xt — An id carries no count and is never issued again
  newId(prefix: string): string {
    const drawn = new Uint8Array(16);
    this.given.randomness.fill(drawn);
    return `${prefix}-${[...drawn].map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
  }

  /** The next number of a table that numbers its rows. */
  static next(
    tx: Transaction,
    table: TableDeclaration,
    column: "seq" | "reading" | "seg" | "entry" | "position" | "came",
  ): number {
    const named = {
      seq: sql`SELECT MAX(seq) AS last FROM ${table}`,
      reading: sql`SELECT MAX(reading) AS last FROM ${table}`,
      seg: sql`SELECT MAX(seg) AS last FROM ${table}`,
      entry: sql`SELECT MAX(entry) AS last FROM ${table}`,
      position: sql`SELECT MAX(position) AS last FROM ${table}`,
      came: sql`SELECT MAX(came) AS last FROM ${table}`,
    };
    const held = Number(runIn(tx, named[column])[0]?.last ?? 0);
    const given = Number(
      runIn(tx, sql`SELECT value FROM ${REACHED} WHERE name = ${`${table.name}.${column}`}`)[0]?.value ?? 0,
    );
    const next = Math.max(held, given) + 1;
    setReached(tx, `${table.name}.${column}`, next);
    return next;
  }

  /** Has the alarm set for the work registers now owes. */
  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  async arm(): Promise<void> {
    await arm(this.given.scheduler);
  }

  /** How far a feed was read, or the last position given in one, or 0. */
  reached(name: string): number {
    return Number(this.row(sql`SELECT value FROM ${REACHED} WHERE name = ${name}`)?.value ?? 0);
  }

  /** A row's place in a list whose rows some reader may not see, as that reader is given it: it tells neither the
   *  order nor how many lie between two. */
  // canon:m3nb22 — A count is a disclosure
  shown(order: number): string {
    return String(positionShown(this.given.record, order) ?? order);
  }

  /** The order a place given back names, or `null` for one no read made. */
  orderOf(place: string): number | null {
    if (!/^\d{1,16}$/.test(place)) return null;
    return positionRead(this.given.record, Number(place));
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
    throw new TypeError(`registers: a row of ${table.name} was not added (${added.ok ? added.value : added.code})`);
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`registers: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Fills a slot, or refuses where it is filled. */
export function fill<K extends keyof Slots>(
  registers: Registers,
  slot: K,
  value: NonNullable<Slots[K]>,
): Outcome<true, SlotFilled> {
  const { slots } = RegistersState.of(registers);
  if (slots[slot] !== null) return refuse("slot_filled");
  slots[slot] = value;
  return accept(true);
}

/** What a reader another package gave answers, or `null` where it is missing or throws. */
export function asked<T>(ask: () => T | null | undefined): T | null {
  try {
    return ask() ?? null;
  } catch {
    return null;
  }
}
