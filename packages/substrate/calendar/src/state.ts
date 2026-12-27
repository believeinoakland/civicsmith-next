// Calendar's state, which its handle is: the store handle, the holds and handles it is given, the clock, the name
// `kernel/dimension` gave its kind, and the slots higher packages fill at startup. It holds nothing read from
// storage, so nothing outlives a request.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { DimensionHold, RelationshipKindName } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { passageStands } from "@civicsmith/kernel-passages";
import { heldAndVisible, originalsOf, type RecordHold, readBundle, type VersionKey } from "@civicsmith/kernel-record";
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
import type { CitedPassage, Entities, JurisdictionReader } from "@civicsmith/substrate-entities";
import type { Time } from "@civicsmith/substrate-time";
import type { Traverse } from "@civicsmith/substrate-traverse";
import type { CalendarStart, InForceResolver, LiveDeadlineSource, OfficeReader } from "../contract.ts";

/** What higher packages registered at startup. */
export type Slots = {
  inForce: InForceResolver | null;
  lines: readonly RelationshipKindName[] | null;
  offices: OfficeReader | null;
  readonly deadlines: Map<string, LiveDeadlineSource>;
};

export class CalendarState {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly entities: Entities;
  readonly time: Time;
  readonly traverse: Traverse;
  readonly #jurisdiction: JurisdictionReader;
  readonly #clock: Clock;
  placed: RelationshipKindName | null = null;
  /** Whether calendar has served a call: from then on no slot is filled. */
  served = false;
  readonly slots: Slots = { inForce: null, lines: null, offices: null, deadlines: new Map() };

  constructor(given: CalendarStart) {
    this.store = given.store;
    this.ops = given.ops;
    this.dimension = given.dimension;
    this.record = given.record;
    this.scheduler = given.scheduler;
    this.entities = given.entities;
    this.time = given.time;
    this.traverse = given.traverse;
    this.#jurisdiction = given.jurisdiction;
    this.#clock = given.clock;
  }

  static of(value: unknown): CalendarState {
    if (!(value instanceof CalendarState)) throw new TypeError("calendar: the handle was not made by startCalendar");
    return value;
  }

  /** Marks that calendar has served a call, closing every slot. */
  serve(): CalendarState {
    this.served = true;
    return this;
  }

  /** The name of calendar's kind; asked before it was registered, it is a defect. */
  kind(): RelationshipKindName {
    if (this.placed === null) throw new TypeError("calendar: its kind was not registered");
    return this.placed;
  }

  /** The jurisdiction as the active profiles give it, read afresh at each call: what governs on this copy, members'
   *  corrections among it, is `jurisdictionGoverned`'s. */
  jurisdiction(): Jurisdiction {
    return this.#jurisdiction();
  }

  /** Whether the record holds the id (a document's bundle, or a row) and the call may see it. */
  sees(ctx: CallContext, id: string): boolean {
    return heldAndVisible(this.record, ctx, id as Id<string>).ok;
  }

  /** Whether a passage kept at that instant was read in the file its document has now, whoever may see it. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  stands(passage: CitedPassage, at: Instant): boolean {
    return passageStands(this.record, passage as Parameters<typeof passageStands>[1], at);
  }

  /** The live version of a document, or `null` where the call may not see it. Compared, and never kept. */
  versionOf(ctx: CallContext, document: Id<string>): VersionKey | null {
    const found = readBundle(this.record, ctx, document);
    return found.ok ? found.value.version : null;
  }

  /** The present, to the millisecond. */
  now(): Instant {
    return instantAt(this.#clock.now(), "millisecond");
  }

  /** When something read now of documents is held as made: the present, or just after the present file of one took its
   *  place where the clock hasn't moved since, so that it is never taken for read in the one before. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  readAt(...documents: readonly string[]): Instant {
    const since = documents.flatMap((one) => originalsOf(this.record, one as Id<string>).gone.at(-1)?.at ?? []);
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

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`calendar: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
