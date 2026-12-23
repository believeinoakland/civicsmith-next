// The state the handle is: what this package was given at startup, and the reader that fills its slot. It holds
// nothing read from storage, so nothing outlives a request.
import type { Outcome } from "@civicsmith/kernel-grammar";
import { admitPackageCaller, type CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  joinTransaction,
  type Row,
  read,
  run,
  type Statement,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { Standing, StandingReader, StandingStart } from "../contract.ts";
import { dayIn, startOf } from "./days.ts";
import { ITSELF, PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";

export class StandingState {
  readonly given: StandingStart;
  reader: StandingReader | null = null;

  constructor(start: StandingStart) {
    this.given = start;
  }

  static of(value: Standing): StandingState {
    const given: object = value;
    if (!(given instanceof StandingState)) throw new TypeError("standing: the handle was not made by startStanding");
    return given;
  }

  /** The present as milliseconds since the epoch. */
  now(): number {
    return this.given.clock.now();
  }

  /** The zone a day is read in: the team's jurisdiction's, and UTC where it states none. */
  zone(): string {
    const zone = this.given.jurisdiction().view.time_zone as { readonly value?: unknown } | null | undefined;
    return typeof zone?.value === "string" ? zone.value : "UTC";
  }

  today(): string {
    return dayIn(this.zone(), this.now());
  }

  /** When a day begins for the team, or `null` for one past what a date can write. */
  startOf(day: string): number | null {
    return startOf(day, this.zone());
  }

  /** The context of a member who is away, made for one look or one reading; `null` where they are not active. */
  // canon:xrdpye — A member's standing question that runs without a member's act only reads
  // canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
  async away(member: Actor): Promise<CallContext | null> {
    const admitted = await admitPackageCaller(this.given.ops, this.given.away(member));
    if (admitted.ok) return admitted.value;
    if (!this.given.activeMember(member)) return null;
    throw new Error(`standing: no context was made for a member away (${admitted.code})`);
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.given.store, statement));
  }

  /** The one row a read statement answers, or `null`. */
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs work that refuses nothing as one transaction. */
  write<T>(work: (tx: Transaction) => T): T {
    return must(
      transact(this.given.store, { producedBy: PRODUCED_BY, actor: ITSELF }, (tx) => ({
        ok: true as const,
        value: work(tx),
      })),
      "a transaction",
    );
  }

  /** The open transaction of another package, through which this one writes its own tables. */
  join(open: Transaction): Transaction {
    return joinTransaction(open, this.given.store);
  }

  /** Has the alarm set for the work now owed. */
  async arm(): Promise<void> {
    await arm(this.given.scheduler);
  }
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`standing: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
