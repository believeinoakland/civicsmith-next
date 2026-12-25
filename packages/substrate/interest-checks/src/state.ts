// The checks' state, which their handle is: the store handle, the holds and handles they are given, the contribute
// reader, the clock, and the slot the composition root fills at startup. It holds nothing read from storage, so nothing
// outlives a request.
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { heldAndVisible, type RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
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
import type { ContributeReader, Money, PositionReader } from "@civicsmith/substrate-money";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { Time } from "@civicsmith/substrate-time";
import type { InterestChecksStart } from "../contract.ts";

export class ChecksState {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly entities: Entities;
  readonly time: Time;
  readonly money: Money;
  readonly organisations: Organisations;
  readonly contribute: ContributeReader;
  readonly #clock: Clock;
  /** Whether the checks have served a call: from then on the slot is not filled. */
  served = false;
  position: PositionReader | null = null;

  constructor(given: InterestChecksStart) {
    this.store = given.store;
    this.ops = given.ops;
    this.record = given.record;
    this.scheduler = given.scheduler;
    this.entities = given.entities;
    this.time = given.time;
    this.money = given.money;
    this.organisations = given.organisations;
    this.contribute = given.contribute;
    this.#clock = given.clock;
  }

  static of(value: unknown): ChecksState {
    if (!(value instanceof ChecksState))
      throw new TypeError("interest-checks: the handle was not made by startInterestChecks");
    return value;
  }

  /** Marks that the checks have served a call, closing the slot. */
  serve(): ChecksState {
    this.served = true;
    return this;
  }

  /** Whether the record holds the document and the call may see it. */
  sees(ctx: CallContext, id: string): boolean {
    return heldAndVisible(this.record, ctx, id as Id<string>).ok;
  }

  /** The present, to the millisecond. */
  now(): Instant {
    return instantAt(this.#clock.now(), "millisecond");
  }

  /** The present as milliseconds since the epoch. */
  nowMs(): number {
    return this.#clock.now();
  }

  /** The present's year in UTC, which a new id carries. */
  year(): number {
    return new Date(this.#clock.now()).getUTCFullYear();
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
    throw new TypeError(`interest-checks: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
