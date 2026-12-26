// Money's state, which its handle is: the store handle, the holds and handles it is given, the readers the composition
// root gives, the clock, the name `kernel/dimension` gave the flow kind, and the slots higher packages fill at startup.
// It holds nothing read from storage, so nothing outlives a request.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { DimensionHold, RelationshipKindName } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { heldAndVisible, type RecordHold } from "@civicsmith/kernel-record";
import {
  type Clock,
  type PackageStore,
  type Row,
  read,
  run,
  type Statement,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { WorkHold } from "@civicsmith/kernel-work";
import type { Entities } from "@civicsmith/substrate-entities";
import type { Time } from "@civicsmith/substrate-time";
import type { Traverse } from "@civicsmith/substrate-traverse";
import type {
  AdoptedBinding,
  BindingResolver,
  HypothesisTest,
  KeptReader,
  LineReader,
  MoneyStart,
  TeamFiscalYearReader,
} from "../contract.ts";

/** What higher packages registered at startup. */
export type Slots = {
  lines: LineReader | null;
  bindings: BindingResolver | null;
  hypothesis: HypothesisTest | null;
  kept: KeptReader | null;
};

export class MoneyState {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly work: WorkHold;
  readonly entities: Entities;
  readonly time: Time;
  readonly traverse: Traverse;
  readonly #jurisdiction: () => Jurisdiction;
  readonly fiscalYear: TeamFiscalYearReader;
  readonly #clock: Clock;
  flow: RelationshipKindName | null = null;
  /** Whether money has served a call: from then on no slot is filled. */
  served = false;
  readonly slots: Slots = { lines: null, bindings: null, hypothesis: null, kept: null };
  /** What is kept from each call, asked once for each: the answer holds for that call alone. */
  readonly #kept = new WeakMap<CallContext, ReturnType<KeptReader>>();
  /** What the resolver of bindings said of each table to a call that isn't given all, asked once for each. */
  readonly #tables = new WeakMap<CallContext, Map<string, AdoptedBinding | null>>();

  constructor(given: MoneyStart) {
    this.store = given.store;
    this.ops = given.ops;
    this.dimension = given.dimension;
    this.record = given.record;
    this.work = given.work;
    this.entities = given.entities;
    this.time = given.time;
    this.traverse = given.traverse;
    this.#jurisdiction = given.jurisdiction;
    this.fiscalYear = given.fiscalYear;
    this.#clock = given.clock;
  }

  static of(value: unknown): MoneyState {
    if (!(value instanceof MoneyState)) throw new TypeError("money: the handle was not made by startMoney");
    return value;
  }

  /** Marks that money has served a call, closing every slot. */
  serve(): MoneyState {
    this.served = true;
    return this;
  }

  /** Tells what of a document is kept from a call that isn't given all, as the slot says; everything while it is empty. */
  keptFrom(ctx: CallContext, document: string): ReturnType<ReturnType<KeptReader>> {
    const kept = this.#kept.get(ctx) ?? this.slots.kept?.(ctx) ?? (() => () => true);
    this.#kept.set(ctx, kept);
    return kept(document);
  }

  /** What the resolver says of a table to a call that isn't given all, by which its words are kept or not: read once for
   *  each call, since thousands of facts may be of one table. Whether the call may see it is never asked here. */
  tableOnce(ctx: CallContext, key: string, read: () => AdoptedBinding | null): AdoptedBinding | null {
    const known = this.#tables.get(ctx) ?? new Map<string, AdoptedBinding | null>();
    this.#tables.set(ctx, known);
    const bound = known.has(key) ? (known.get(key) ?? null) : read();
    known.set(key, bound);
    return bound;
  }

  /** The name of the flow kind; asked before it was registered, it is a defect. */
  flowKind(): RelationshipKindName {
    if (this.flow === null) throw new TypeError("money: the flow kind was not registered");
    return this.flow;
  }

  /** The jurisdiction the active profiles read as, read afresh at each call. */
  jurisdiction(): Jurisdiction {
    return this.#jurisdiction();
  }

  /** The zone the jurisdiction holds, or `null` where it holds none. */
  zone(): string | null {
    const zone = this.jurisdiction().view.time_zone;
    if (typeof zone !== "object" || zone === null || Array.isArray(zone)) return null;
    const value = (zone as { readonly [key: string]: unknown }).value;
    return typeof value === "string" ? value : null;
  }

  /** Whether the record holds the id (a document's bundle, or a row) and the call may see it. */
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
  if (!outcome.ok) throw new TypeError(`money: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
