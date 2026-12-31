// Sweeps' state, which its handle is: what it was given at startup, and its hold on the acts that are sweeps. It holds
// nothing read from storage, so nothing outlives a request.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  joinTransaction,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import {
  type ActKindHold,
  armActs,
  fetchingPause,
  noteTurn,
  type PauseNow,
  type StandingAct,
} from "@civicsmith/slice-standing-acts";
import type { Sweeps, SweepsStart } from "../contract.ts";
import { ITSELF, PRODUCED_BY } from "./names.ts";
import { accept, must } from "./outcome.ts";
import { REACHED } from "./tables.ts";
import { at } from "./values.ts";

export class SweepsState {
  readonly given: SweepsStart;
  /** By which a sweep is written, once its kind is registered. */
  held: ActKindHold | null = null;

  constructor(start: SweepsStart) {
    this.given = start;
  }

  static of(value: Sweeps): SweepsState {
    const given: object = value;
    if (!(given instanceof SweepsState)) throw new TypeError("sweeps: the handle was not made by startSweeps");
    return given;
  }

  /** The hold on sweeps. */
  get hold(): ActKindHold {
    if (this.held === null) throw new TypeError("sweeps: its kind of act was not registered");
    return this.held;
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

  /** Runs work as one transaction, attributed to the member whose act it is or, for the system's own, to sweeps. */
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

  /** The open transaction of another package, through which sweeps writes its own tables. */
  join(open: Transaction): Transaction {
    return joinTransaction(open, this.given.store);
  }

  /** Has the alarm set for the work sweeps now owes. */
  async armOwn(): Promise<void> {
    await arm(this.given.scheduler);
  }

  /** Has the alarm set once acts were written: for what sweeps and standing acts now owe. */
  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  async arm(): Promise<void> {
    await armActs(this.given.acts);
  }

  /** How far a feed was read, or 0. */
  reached(name: string): number {
    return Number(this.row(sql`SELECT value FROM ${REACHED} WHERE name = ${name}`)?.value ?? 0);
  }
}

export function setReached(tx: Transaction, name: string, value: number): void {
  runIn(tx, sql`INSERT OR REPLACE INTO ${REACHED} (name, value) VALUES (${name}, ${value})`);
}

/** What the name begins with of a document expunged of which an AI had written why to watch it. */
export const EXPUNGED = "expunged:";
export const expungedMark = (document: string): string => `${EXPUNGED}${document}`;

/** The pause of unattended fetching that goes on, or `null`; or that it cannot be read. */
export function pauseNow(state: SweepsState): PauseNow {
  const paused = fetchingPause(state.given.acts);
  return paused.ok ? paused.value : paused.code;
}

/** Has a sweep's next turn worked out from what the transaction holds by now. */
export const plan = (state: SweepsState, tx: Transaction, act: StandingAct): void =>
  noteTurn(state.hold, tx, act, { turn: "anew" });

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok) throw new TypeError(`sweeps: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** What a reader another package gave answers, or `null` where it is missing or throws. */
export function asked<T>(ask: () => T | null | undefined): T | null {
  try {
    return ask() ?? null;
  } catch {
    return null;
  }
}
