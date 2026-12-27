// Operations' state, which its handle is: what it was given at startup, its hold on each kind of act, and the slots other
// packages fill. It holds nothing read from storage, so nothing outlives a request.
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
import {
  type ActKind,
  type ActKindHold,
  armActs,
  fetchingPause,
  noteTurn,
  type PauseNow,
  type SlotFilled,
  type StandingAct,
} from "@civicsmith/slice-standing-acts";
import type {
  AlsoWatchedReader,
  MeetingClock,
  Operating,
  OperationsStart,
  RestingReader,
  WatchReliers,
} from "../contract.ts";
import { ITSELF, PRODUCED_BY } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { REACHED } from "./tables.ts";
import { at } from "./values.ts";

export interface Slots {
  objective: RestingReader | null;
  finding: RestingReader | null;
  also: AlsoWatchedReader | null;
  meetings: MeetingClock | null;
  reliers: WatchReliers | null;
}

export class OperationsState {
  readonly given: OperationsStart;
  /** By which acts of each kind are written, once it is registered. */
  readonly holds = new Map<ActKind, ActKindHold>();
  readonly slots: Slots = {
    objective: null,
    finding: null,
    also: null,
    meetings: null,
    reliers: null,
  };

  constructor(start: OperationsStart) {
    this.given = start;
  }

  static of(value: Operating): OperationsState {
    const given: object = value;
    if (!(given instanceof OperationsState))
      throw new TypeError("operations: the handle was not made by startOperations");
    return given;
  }

  /** The hold on acts of one kind. */
  hold(kind: ActKind): ActKindHold {
    const hold = this.holds.get(kind);
    if (hold === undefined) throw new TypeError(`operations: the kind ${kind} was not registered`);
    return hold;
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

  /** Runs work as one transaction, attributed to the member whose act it is or, for the system's own, to operations. */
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

  /** The open transaction of another package, through which operations writes its own tables. */
  join(open: Transaction): Transaction {
    return joinTransaction(open, this.given.store);
  }

  /** Has the alarm set for the work operations now owes. */
  async armOwn(): Promise<void> {
    await arm(this.given.scheduler);
  }

  /** Has the alarm set once acts were written: for what operations and standing acts now owe. */
  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  async arm(): Promise<void> {
    await armActs(this.given.acts);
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

/** The pause of unattended fetching that goes on, or `null`; or that it cannot be read. */
export function pauseNow(state: OperationsState): PauseNow {
  const paused = fetchingPause(state.given.acts);
  return paused.ok ? paused.value : paused.code;
}

/** Has an act's next turn worked out from what the transaction holds by now. */
// canon:j323sj — Frequency is scheduled per address, once in each project that watches it and once for the team, never per captured version
export const plan = (state: OperationsState, tx: Transaction, act: StandingAct): void =>
  noteTurn(state.hold(act.kind), tx, act, { turn: "anew" });

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

/** Adds a new row to an append-only table; that its key is held already is a defect here. */
export function add(tx: Transaction, table: TableDeclaration, row: Row): void {
  const added = append(tx, table, row);
  if (!added.ok || added.value !== "appended")
    throw new TypeError(`operations: a row of ${table.name} was not added (${added.ok ? added.value : added.code})`);
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`operations: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Fills a slot, or refuses where it is filled. */
export function fill<K extends keyof Slots>(
  operating: Operating,
  slot: K,
  value: NonNullable<Slots[K]>,
): Outcome<true, SlotFilled> {
  const { slots } = OperationsState.of(operating);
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
