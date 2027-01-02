// Money's state, which its handle is: the store handle, the holds and handles it is given, the readers the composition
// root gives, the clock, the name `kernel/dimension` gave the flow kind, and the slots higher packages fill at startup.
// It holds nothing read from storage, so nothing outlives a request.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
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
import type { WorkHold } from "@civicsmith/kernel-work";
import type { Entities } from "@civicsmith/substrate-entities";
import type { Time } from "@civicsmith/substrate-time";
import type { Traverse } from "@civicsmith/substrate-traverse";
import type {
  AdoptedBinding,
  BindingResolver,
  FigureReader,
  HypothesisTest,
  KeptReader,
  LineReader,
  MoneyStart,
  PositionReader,
  TeamFiscalYearReader,
} from "../contract.ts";
import { GONE } from "./tables.ts";

/** Whether what was read of a document at an instant still stands. */
export type Standing = (document: string, at: Instant) => boolean;

/** What higher packages registered at startup. */
export type Slots = {
  lines: LineReader | null;
  bindings: BindingResolver | null;
  hypothesis: HypothesisTest | null;
  kept: KeptReader | null;
  figures: FigureReader | null;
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
  readonly #fence: MoneyStart["fence"];
  readonly #position: PositionReader;
  readonly #clock: Clock;
  flow: RelationshipKindName | null = null;
  /** Whether money has served a call: from then on no slot is filled. */
  served = false;
  readonly slots: Slots = { lines: null, bindings: null, hypothesis: null, kept: null, figures: null };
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
    this.#fence = given.fence;
    this.#position = given.position;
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

  /** Tells, for one read or act, whether what names this focus may be told to the call: what names none, or a project that
   *  the fence holds open. Each project is asked once. */
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:7gkfw3 — A trail is a record of the team that may name a project as its focus
  opensTo(ctx: CallContext): (focus: unknown) => boolean {
    const asked = new Map<unknown, boolean>();
    return (focus) => {
      if (focus === null) return true;
      const isOpen = asked.get(focus) ?? this.#fence(ctx, String(focus) as Id<string>) === "open";
      asked.set(focus, isOpen);
      return isOpen;
    };
  }

  /** Whether the caller may name this focus, or act in what names it: none, or a project that they have joined, whatever
   *  their sight of it. */
  // canon:9vkpjy — Every act on a project checks the actor's own position
  takesPart(ctx: CallContext, focus: unknown): boolean {
    if (focus === null) return true;
    const position = this.#position(ctx, String(focus) as Id<string>);
    return position === "joined" || position === "owner";
  }

  /** Whether the record holds the id (a document's bundle, or a row) and the call may see it. */
  sees(ctx: CallContext, id: string): boolean {
    return heldAndVisible(this.record, ctx, id as Id<string>).ok;
  }

  /** Tells, for one read or act, what of a document still stands: nothing from the moment the document was expunged, and
   *  nothing read up to when its file last gave way to another; of one that was only purged, what it said stays. Every
   *  read that shows or counts what was read of a document asks this, whether or not its rows have gone yet, for each
   *  document once. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:2fvj3r — Expunging
  standing(): Standing {
    const asked = new Map<string, { readonly isGone: boolean; readonly since: Instant | null }>();
    return (document, at) => {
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
