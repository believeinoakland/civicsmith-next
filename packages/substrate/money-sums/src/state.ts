// This package's state, which its handle is: the store handle, the holds and handles it is given, the readers the
// composition root gives, the clock, and the one slot, which `kernel/authority`'s reader fills at startup. It holds
// nothing read from storage, so nothing outlives a request.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { passageStands } from "@civicsmith/kernel-passages";
import {
  bundleHeld,
  originalsOf,
  purgedBundle,
  type RecordHold,
  readBundle,
  type VersionKey,
  wholeExpunging,
} from "@civicsmith/kernel-record";
import {
  type Clock,
  type PackageStore,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { Entities } from "@civicsmith/substrate-entities";
import type { ContributeReader, Money, PositionReader, TeamFiscalYearReader } from "@civicsmith/substrate-money";
import type { Time } from "@civicsmith/substrate-time";
import type { Traverse } from "@civicsmith/substrate-traverse";
import type { MoneySumsStart } from "../contract.ts";
import { EXPUNGED } from "./tables.ts";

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

  /** The present, for what is made of the documents as they stand now: later than the last time a file of one gave way,
   *  since what is made up to that instant counts as read in it (`readBefore`). */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  nowOf(documents: readonly string[]): Instant {
    const now = this.#clock.now();
    const gone = documents.flatMap((document) =>
      originalsOf(this.record, document as Id<string>).gone.map(({ at }) => Date.parse(at) + 1),
    );
    return instantAt(Math.max(now, ...gone), "millisecond");
  }

  /** The present as milliseconds since the epoch. */
  nowMs(): number {
    return this.#clock.now();
  }

  /** Whether what was read of the passage at that instant still stands, whoever may see it: not once it was taken out,
   *  nor from the commit in which its document was deleted, or in which the file it was read in gave way. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:2fvj3r — Expunging
  stands(passage: { readonly document: string; readonly extent?: unknown }, at: Instant): boolean {
    return (
      passageStands(this.record, passage as Parameters<typeof passageStands>[1], at) &&
      !this.isGone(passage.document as Id<string>)
    );
  }

  /** Whether the document was deleted, purged since or not. Of one that was only purged it is not so. */
  isGone(document: Id<string>): boolean {
    if (bundleHeld(this.record, document)) return false;
    return (
      !purgedBundle(this.record, document) ||
      wholeExpunging(this.record, document) !== null ||
      this.rows(sql`SELECT document FROM ${EXPUNGED.gone} WHERE document = ${document}`).length > 0
    );
  }

  /** The live version of a document, or `null` where the call may not see it. Compared, and never kept. */
  versionOf(ctx: CallContext, document: Id<string>): VersionKey | null {
    const found = readBundle(this.record, ctx, document);
    return found.ok ? found.value.version : null;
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
