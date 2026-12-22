// Organisations' state, which its handle is: the store handle, the holds and handles it is given, the readers the
// composition root gives, the clock, the names `kernel/dimension` gave its kinds, and the slots higher packages fill at
// startup. It holds nothing read from storage, so nothing outlives a request.
import type { DimensionHold, RelationshipKindName } from "@civicsmith/kernel-dimension";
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
import type { WorkHold } from "@civicsmith/kernel-work";
import type { Entities, JurisdictionReader } from "@civicsmith/substrate-entities";
import type { ContributeReader, Money, PositionReader } from "@civicsmith/substrate-money";
import type { Time } from "@civicsmith/substrate-time";
import type {
  BindingReader,
  Capacity,
  ClaimKind,
  CoverReader,
  HypothesisTest,
  LineKind,
  OrganisationsStart,
  ProjectConcernsReader,
  RosterSource,
  SourceReader,
} from "../contract.ts";

/** What higher packages registered at startup. */
export type Slots = {
  bindings: BindingReader | null;
  rosters: Map<string, RosterSource>;
  hypothesis: HypothesisTest | null;
  sources: SourceReader | null;
  projects: ProjectConcernsReader | null;
  position: PositionReader | null;
};

/** The names `kernel/dimension` gave organisations' kinds. */
export type KindNames = {
  readonly lines: ReadonlyMap<Exclude<LineKind, "holds">, RelationshipKindName>;
  readonly holds: ReadonlyMap<Capacity, RelationshipKindName>;
  readonly identity: ReadonlyMap<ClaimKind, RelationshipKindName>;
};

export class OrgState {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly entities: Entities;
  readonly time: Time;
  readonly money: Money;
  readonly jurisdiction: JurisdictionReader;
  readonly contribute: ContributeReader;
  readonly cover: CoverReader;
  readonly #clock: Clock;
  kinds: KindNames | null = null;
  /** Whether organisations has served a call: from then on no slot is filled. */
  served = false;
  readonly slots: Slots = {
    bindings: null,
    rosters: new Map(),
    hypothesis: null,
    sources: null,
    projects: null,
    position: null,
  };

  constructor(given: OrganisationsStart) {
    this.store = given.store;
    this.ops = given.ops;
    this.dimension = given.dimension;
    this.record = given.record;
    this.scheduler = given.scheduler;
    this.work = given.work;
    this.entities = given.entities;
    this.time = given.time;
    this.money = given.money;
    this.jurisdiction = given.jurisdiction;
    this.contribute = given.contribute;
    this.cover = given.cover;
    this.#clock = given.clock;
  }

  static of(value: unknown): OrgState {
    if (!(value instanceof OrgState))
      throw new TypeError("organisations: the handle was not made by startOrganisations");
    return value;
  }

  /** Marks that organisations has served a call, closing every slot. */
  serve(): OrgState {
    this.served = true;
    return this;
  }

  /** The kinds' names; asked before they were registered, it is a defect. */
  kindNames(): KindNames {
    if (this.kinds === null) throw new TypeError("organisations: the kinds were not registered");
    return this.kinds;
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
    throw new TypeError(`organisations: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
