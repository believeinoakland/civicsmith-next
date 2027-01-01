// Time's state, which its handle is: the store handle, the holds and handles it is given, the clock, the names
// `kernel/dimension` gave its kinds, and the slots higher packages fill at startup. It holds nothing read from
// storage, so nothing outlives a request.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { DimensionHold, RelationshipKindName } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { readBefore } from "@civicsmith/kernel-passages";
import {
  bundleHeld,
  expungedAt,
  heldAndVisible,
  originalsGone,
  type RecordHold,
  readBundle,
  type VersionKey,
} from "@civicsmith/kernel-record";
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
import type { DayReader, EventRelationKind, FollowReader, HypothesisTest, Role, TimelineSource } from "../contract.ts";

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
  days: DayReader | null;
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
  /** Whether attestations withdrawn as recorded by mistake count here as though they never were (`asBefore`). */
  readonly countsWithdrawn: boolean;
  /** Attestations that count for nothing here, withdrawn or not. */
  readonly leftOut: ReadonlySet<string>;
  kinds: KindNames | null = null;
  /** Whether time has served a call: from then on no slot is filled. */
  served = false;
  readonly slots: Slots = {
    sources: new Map(),
    hypothesis: null,
    follows: null,
    days: null,
  };

  constructor(
    given: {
      readonly store: PackageStore;
      readonly ops: PackageOps;
      readonly dimension: DimensionHold;
      readonly record: RecordHold;
      readonly scheduler: SchedulerHold;
      readonly work: WorkHold;
      readonly entities: Entities;
      readonly jurisdiction: JurisdictionReader;
      readonly clock: Clock;
    },
    countsWithdrawn = false,
    leftOut: ReadonlySet<string> = new Set(),
  ) {
    this.store = given.store;
    this.ops = given.ops;
    this.dimension = given.dimension;
    this.record = given.record;
    this.scheduler = given.scheduler;
    this.work = given.work;
    this.entities = given.entities;
    this.#jurisdiction = given.jurisdiction;
    this.#clock = given.clock;
    this.countsWithdrawn = countsWithdrawn;
    this.leftOut = leftOut;
  }

  /** Time as it would read had nothing been withdrawn as recorded by mistake, each call under its own sight still. Only
   *  for telling what was withdrawn and to whom, and never for what counts. The attestations given count for nothing. */
  asBefore(but: ReadonlySet<string> = new Set()): TimeState {
    return new TimeState({ ...this, jurisdiction: this.#jurisdiction, clock: this.#clock }, true, but);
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
   *  document the record holds live. */
  sees(ctx: Asker, id: string): boolean {
    if (ctx === NO_SIGHT) return bundleHeld(this.record, id as Id<string>);
    return heldAndVisible(this.record, ctx, id as Id<string>).ok;
  }

  /** Whether the id is a captured document the call may see: a bundle whose live version states a captured original,
   *  which an event, a finding and a member's own words never do. */
  // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
  captured(ctx: CallContext, id: string): boolean {
    const held = readBundle(this.record, ctx, id as Id<string>);
    return held.ok && held.value.capture !== null;
  }

  /** Whether something made of a document at that instant was read in a file of it that has given way since, the document
   *  staying; from that commit on it counts for nobody, though a hold keeps its row. It applies no sight. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  wentBefore(document: string, at: unknown): boolean {
    if (typeof at !== "string") throw new TypeError("time: a row was read without when it was made");
    return readBefore(this.record, document as Id<string>, at as Instant);
  }

  /** Of rows that each name the document they were read in and when they were made, those that count (`wentBefore`). A
   *  document of which nothing here went is asked about once, whatever is held of it. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  standing(rows: readonly Row[]): readonly Row[] {
    const first = new Map<string, string>();
    for (const row of rows) {
      const [document, at] = [String(row.document), String(row.made_at)];
      const held = first.get(document);
      if (held === undefined || Date.parse(at) < Date.parse(held)) first.set(document, at);
    }
    const touched = new Set([...first].filter(([document, at]) => this.wentBefore(document, at)).map(([one]) => one));
    if (touched.size === 0) return rows;
    return rows.filter(
      (row) => !touched.has(String(row.document)) || !this.wentBefore(String(row.document), row.made_at),
    );
  }

  /** When what was made of a document at that instant went, with the document itself or with the file that it was read in;
   *  `null` where neither did, or where the record tells of no instant. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  goneAt(document: string, at: string): Instant | null {
    const file = originalsGone(this.record, document as Id<string>).find((one) => Date.parse(at) <= Date.parse(one.at));
    return file?.at ?? expungedAt(this.record, document as Id<string>);
  }

  /** As who it is asked whether a call saw once what is gone or withdrawn. */
  askerOnce(ctx: CallContext): CallContext {
    return ctx;
  }

  /** From when the document's present file stands, where another gave way to it; else `null`. */
  fileSince(document: string): Instant | null {
    return originalsGone(this.record, document as Id<string>).at(-1)?.at ?? null;
  }

  /** The version of the document that the call sees now, or `null` where it sees none. */
  versionOf(ctx: CallContext, document: string): VersionKey | null {
    const held = readBundle(this.record, ctx, document as Id<string>);
    return held.ok ? held.value.version : null;
  }

  /** The present, to the millisecond. */
  now(): Instant {
    return instantAt(this.#clock.now(), "millisecond");
  }

  /** When something read now of documents is held as made: the present, or just after the present file of one took
   *  its place where the clock hasn't moved since, so that it is never taken for read in the one before. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  readAt(...documents: readonly (string | null)[]): Instant {
    const since = documents.flatMap((one) => (one === null ? [] : (this.fileSince(one) ?? [])));
    return instantAt(Math.max(this.#clock.now(), ...since.map((at) => Date.parse(at) + 1)), "millisecond");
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

/** Whether the call may fully see the project: it participates in it, or sees every project. */
export const seesProject = ({ sight: { projects } }: CallContext, project: string): boolean =>
  projects === "all" || (projects as readonly string[]).includes(project);
