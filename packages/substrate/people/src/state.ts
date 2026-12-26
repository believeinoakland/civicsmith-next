// People's state, which its handle is: the store handle, the holds and handles it is given, the jurisdiction reader, the
// clock, the key of removed links' fingerprints, the names `kernel/dimension` gave its kinds, and the slots the composition root fills at startup. It holds
// nothing read from storage, so nothing outlives a request.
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
import type { Entities, JurisdictionReader } from "@civicsmith/substrate-entities";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { Time } from "@civicsmith/substrate-time";
import type { BindingReader, ClaimKind, PeopleStart, SourceReader } from "../contract.ts";
import type { LinkKey } from "./fingerprint.ts";

/** What higher packages registered at startup. */
export type Slots = {
  bindings: BindingReader | null;
  sources: SourceReader | null;
};

/** The names `kernel/dimension` gave people's kinds, one per identity claim's kind. */
export type KindNames = ReadonlyMap<ClaimKind, RelationshipKindName>;

export class PeopleState {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly entities: Entities;
  readonly time: Time;
  readonly organisations: Organisations;
  readonly jurisdiction: JurisdictionReader;
  /** The key that the fingerprints of removed links are made under: in no log, refusal, answer or part. */
  readonly linkKey: LinkKey;
  readonly #clock: Clock;
  kinds: KindNames | null = null;
  /** Whether people has served a call: from then on no slot is filled. */
  served = false;
  readonly slots: Slots = { bindings: null, sources: null };

  constructor(given: PeopleStart, linkKey: LinkKey) {
    this.store = given.store;
    this.ops = given.ops;
    this.dimension = given.dimension;
    this.record = given.record;
    this.entities = given.entities;
    this.time = given.time;
    this.organisations = given.organisations;
    this.jurisdiction = given.jurisdiction;
    this.linkKey = linkKey;
    this.#clock = given.clock;
  }

  static of(value: unknown): PeopleState {
    if (!(value instanceof PeopleState)) throw new TypeError("people: the handle was not made by startPeople");
    return value;
  }

  /** Marks that people has served a call, closing every slot. */
  serve(): PeopleState {
    this.served = true;
    return this;
  }

  /** The kinds' names; asked before they were registered, it is a defect. */
  kindNames(): KindNames {
    if (this.kinds === null) throw new TypeError("people: the kinds were not registered");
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

  /** The present as milliseconds since the epoch. */
  nowMs(): number {
    return this.#clock.now();
  }

  /** The present, to the millisecond. */
  now(): Instant {
    return instantAt(this.#clock.now(), "millisecond");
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
  if (!outcome.ok) throw new TypeError(`people: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
