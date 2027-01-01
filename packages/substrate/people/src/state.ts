// People's state, which its handle is: the store handle, the holds and handles it is given, the jurisdiction reader, the
// clock, who is an active member and since when, the key of removed links' fingerprints, the names `kernel/dimension` gave its kinds, and the slots the composition root fills at startup. It holds
// nothing read from storage, so nothing outlives a request.
import type { DimensionHold, RelationshipKindName } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { readBefore } from "@civicsmith/kernel-passages";
import {
  bundleHeld,
  heldAndVisible,
  originalsGone,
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
import type { Entities, JurisdictionReader } from "@civicsmith/substrate-entities";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { Time } from "@civicsmith/substrate-time";
import type { BindingReader, ClaimKind, PeopleStart, SourceReader, StatedReader } from "../contract.ts";
import type { LinkKey } from "./fingerprint.ts";
import { GONE } from "./tables.ts";

/** Whether what was read of a document (`null` for none) at an instant still stands. */
export type Standing = (document: string | null, at: Instant) => boolean;

/** What higher packages registered at startup. */
export type Slots = {
  bindings: BindingReader | null;
  sources: SourceReader | null;
  stated: StatedReader | null;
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
  readonly activeMember: PeopleStart["activeMember"];
  readonly memberSince: PeopleStart["memberSince"];
  readonly #clock: Clock;
  kinds: KindNames | null = null;
  /** Whether people has served a call: from then on no slot is filled. */
  served = false;
  readonly slots: Slots = { bindings: null, sources: null, stated: null };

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
    this.activeMember = given.activeMember;
    this.memberSince = given.memberSince;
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

  /** Tells, for one read or act, what of a document still stands: nothing from the moment the document was expunged, and
   *  nothing read up to when its file last gave way to another; of one that was only purged, what it said stays, seen by
   *  nobody. Every read that shows or counts what was read of a document asks this, whether or not its rows have gone
   *  yet, for each document once. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:2fvj3r — Expunging
  standing(): Standing {
    const asked = new Map<string, { readonly isGone: boolean; readonly since: Instant | null }>();
    return (document, at) => {
      if (document === null) return true;
      const held = asked.get(document) ?? { isGone: this.#isGone(document), since: this.#since(document) };
      asked.set(document, held);
      return !held.isGone && (held.since === null || !readBefore(this.record, document as Id<string>, at));
    };
  }

  /** Whether a document went with all that it said. One held no more, of which nothing says so, was purged: the record of
   *  a copy put back doesn't know that any was. */
  #isGone(document: string): boolean {
    const bundle = document as Id<string>;
    if (bundleHeld(this.record, bundle)) return false;
    if (wholeExpunging(this.record, bundle) !== null) return true;
    return this.rows(sql`SELECT 1 AS marked FROM ${GONE} WHERE document = ${document}`).length > 0;
  }

  /** When the file that a document has now took the place of another, or `null` where it is its first. */
  #since(document: string): Instant | null {
    return originalsGone(this.record, document as Id<string>).at(-1)?.at ?? null;
  }

  /** When something read now of documents is held as made: the present, or just after the present file of one took its
   *  place where the clock hasn't moved since, so that it is never taken for read in the one before. */
  readAt(...documents: readonly (string | null)[]): Instant {
    const since = documents.flatMap((document) => (document === null ? [] : (this.#since(document) ?? [])));
    return instantAt(Math.max(this.nowMs(), ...since.map((at) => Date.parse(at) + 1)), "millisecond");
  }

  /** The live version of a document, or `null` where the call may not see it. Compared, and never kept. */
  versionOf(ctx: CallContext, document: string): VersionKey | null {
    const read = readBundle(this.record, ctx, document as Id<string>);
    return read.ok ? read.value.version : null;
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
