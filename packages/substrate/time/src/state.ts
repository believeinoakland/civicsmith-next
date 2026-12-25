// Time's state, which its handle is: the store handle, the holds and handles it is given, the clock, the names
// `kernel/dimension` gave its kinds, and the slots higher packages fill at startup. It holds nothing read from
// storage, so nothing outlives a request.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { DimensionHold, RelationshipKindName } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { heldAndVisible, purgedBundle, type RecordHold, readBundle } from "@civicsmith/kernel-record";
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
import type { WorkHold } from "@civicsmith/kernel-work";
import type { Entities, JurisdictionReader } from "@civicsmith/substrate-entities";
import type { EventRelationKind, FollowReader, HypothesisTest, Role, TimelineSource } from "../contract.ts";

/** The names `kernel/dimension` gave time's kinds. */
export type KindNames = {
  readonly roles: Readonly<Record<Role, RelationshipKindName>>;
  readonly concerns: RelationshipKindName;
  readonly relations: Readonly<Record<EventRelationKind, RelationshipKindName>>;
};

/** What higher packages registered at startup. */
export type Slots = {
  readonly sources: Map<string, TimelineSource>;
  hypothesis: HypothesisTest | null;
  follows: FollowReader | null;
};

/** What a read that no call asks is given in place of a call's context: it applies no sight, and is told of whatever is
 *  held. A case of its own, so that no context is made up for it. */
export const NO_SIGHT = "no_sight";

/** Whose sight a read applies: that of the call whose context it is, or none. */
export type Asker = CallContext | typeof NO_SIGHT;

export class TimeState {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly entities: Entities;
  readonly #jurisdiction: JurisdictionReader;
  readonly #clock: Clock;
  kinds: KindNames | null = null;
  /** Whether time has served a call: from then on no slot is filled. */
  served = false;
  readonly slots: Slots = {
    sources: new Map(),
    hypothesis: null,
    follows: null,
  };

  constructor(given: {
    readonly store: PackageStore;
    readonly ops: PackageOps;
    readonly dimension: DimensionHold;
    readonly record: RecordHold;
    readonly scheduler: SchedulerHold;
    readonly work: WorkHold;
    readonly entities: Entities;
    readonly jurisdiction: JurisdictionReader;
    readonly clock: Clock;
  }) {
    this.store = given.store;
    this.ops = given.ops;
    this.dimension = given.dimension;
    this.record = given.record;
    this.scheduler = given.scheduler;
    this.work = given.work;
    this.entities = given.entities;
    this.#jurisdiction = given.jurisdiction;
    this.#clock = given.clock;
  }

  static of(value: unknown): TimeState {
    if (!(value instanceof TimeState)) throw new TypeError("time: the handle was not made by startTime");
    return value;
  }

  /** Marks that time has served a call, closing every slot. */
  serve(): TimeState {
    this.served = true;
    return this;
  }

  /** The names of time's kinds; asked before they were registered, it is a defect. */
  names(): KindNames {
    if (this.kinds === null) throw new TypeError("time: its kinds were not registered");
    return this.kinds;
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

  /** Whether the record holds the id (a document's bundle, or a row) and the call may see it; with no sight, whatever
   *  has not been purged, since nothing the record tells without a context says more of one that was held. */
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  sees(ctx: Asker, id: string): boolean {
    if (ctx === NO_SIGHT) return !purgedBundle(this.record, id as Id<string>);
    return heldAndVisible(this.record, ctx, id as Id<string>).ok;
  }

  /** Whether the id is a captured document the call may see: a bundle whose live version states a captured original,
   *  which an event, a finding and a member's own words never do. */
  // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
  captured(ctx: CallContext, id: string): boolean {
    const held = readBundle(this.record, ctx, id as Id<string>);
    return held.ok && held.value.capture !== null;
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

/** Rows read through the transaction when one is open, else through the handle. */
export function rowsIn(state: TimeState, tx: Transaction | null, statement: Statement): readonly Row[] {
  return tx === null ? state.rows(statement) : runIn(tx, statement);
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok) throw new TypeError(`time: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
