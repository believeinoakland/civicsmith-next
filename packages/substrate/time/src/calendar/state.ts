// Calendar's state, which its handle is: the store handle, the holds and handles it is given, the clock, the name
// `kernel/dimension` gave its kind, and the slots higher packages fill at startup. It holds nothing read from
// storage, so nothing outlives a request.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import { type Branded, type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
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
import type { Entities, JurisdictionReader } from "@civicsmith/substrate-entities";
import type { Traverse } from "@civicsmith/substrate-traverse";
import type { InForceResolver, LiveDeadlineSource, Time } from "../../contract.ts";

/** Calendar's handle. */
export type Calendar = Branded<object, "Calendar">;

/** What higher packages registered at startup. */
export type Slots = {
  inForce: InForceResolver | null;
  lines: readonly RelationshipKindName[] | null;
  readonly deadlines: Map<string, LiveDeadlineSource>;
};

export class CalendarState {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly entities: Entities;
  readonly time: Time;
  readonly traverse: Traverse;
  readonly #jurisdiction: JurisdictionReader;
  readonly #clock: Clock;
  readonly #alongside: () => void;
  placed: RelationshipKindName | null = null;
  /** Whether calendar has served a call: from then on no slot is filled. */
  served = false;
  readonly slots: Slots = { inForce: null, lines: null, deadlines: new Map() };

  /** `alongside` is run whenever calendar serves a call: time's slots close with calendar's, as one contract
   *  promises of both. */
  constructor(
    given: {
      readonly store: PackageStore;
      readonly ops: PackageOps;
      readonly record: RecordHold;
      readonly scheduler: SchedulerHold;
      readonly entities: Entities;
      readonly time: Time;
      readonly traverse: Traverse;
      readonly jurisdiction: JurisdictionReader;
      readonly clock: Clock;
    },
    alongside: () => void,
  ) {
    this.store = given.store;
    this.ops = given.ops;
    this.record = given.record;
    this.scheduler = given.scheduler;
    this.entities = given.entities;
    this.time = given.time;
    this.traverse = given.traverse;
    this.#jurisdiction = given.jurisdiction;
    this.#clock = given.clock;
    this.#alongside = alongside;
  }

  static of(value: unknown): CalendarState {
    if (!(value instanceof CalendarState)) throw new TypeError("calendar: the handle was not made as time started");
    return value;
  }

  /** Marks that calendar has served a call, closing every slot. */
  serve(): CalendarState {
    this.served = true;
    this.#alongside();
    return this;
  }

  /** The name of calendar's kind; asked before it was registered, it is a defect. */
  kind(): RelationshipKindName {
    if (this.placed === null) throw new TypeError("calendar: its kind was not registered");
    return this.placed;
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
  if (!outcome.ok)
    throw new TypeError(`calendar: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
