// This package's state, which its handle is: the store handle, the holds and handles it is given, the readers the
// composition root gives, the clock, and the one slot, which `kernel/authority`'s reader fills at startup. It holds
// nothing read from storage, so nothing outlives a request.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import {
  type Clock,
  type PackageStore,
  type Row,
  read,
  run,
  type Statement,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { Entities } from "@civicsmith/substrate-entities";
import type { ContributeReader, Money, PositionReader, TeamFiscalYearReader } from "@civicsmith/substrate-money";
import type { Time } from "@civicsmith/substrate-time";
import type { Traverse } from "@civicsmith/substrate-traverse";
import type { MoneySumsStart } from "../contract.ts";

export class SumsState {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly money: Money;
  readonly entities: Entities;
  readonly time: Time;
  readonly traverse: Traverse;
  readonly fiscalYear: TeamFiscalYearReader;
  readonly contribute: ContributeReader;
  /** The scheduler's own context, asked for only once everything has started. */
  readonly whole: () => CallContext;
  readonly #jurisdiction: () => Jurisdiction;
  readonly #clock: Clock;
  /** Whether a call was served: from then on the slot is not filled. */
  served = false;
  position: PositionReader | null = null;

  constructor(given: MoneySumsStart) {
    this.store = given.store;
    this.ops = given.ops;
    this.record = given.record;
    this.money = given.money;
    this.entities = given.entities;
    this.time = given.time;
    this.traverse = given.traverse;
    this.fiscalYear = given.fiscalYear;
    this.contribute = given.contribute;
    this.whole = given.whole;
    this.#jurisdiction = given.jurisdiction;
    this.#clock = given.clock;
  }

  static of(value: unknown): SumsState {
    if (!(value instanceof SumsState)) throw new TypeError("money-sums: the handle was not made by startMoneySums");
    return value;
  }

  /** Marks that a call was served, closing the slot. */
  serve(): SumsState {
    this.served = true;
    return this;
  }

  /** The jurisdiction the active profiles read as, read afresh at each call. */
  jurisdiction(): Jurisdiction {
    return this.#jurisdiction();
  }

  /** The present, to the millisecond. */
  now(): Instant {
    return instantAt(this.#clock.now(), "millisecond");
  }

  /** The present as milliseconds since the epoch. */
  nowMs(): number {
    return this.#clock.now();
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.store, statement));
  }
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`money-sums: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
