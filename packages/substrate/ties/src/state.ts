// Ties' state, which its handle is: what the composition root gave it, the names `kernel/dimension` and
// `kernel/record` gave its kinds, and its five slots. It holds nothing read from storage, so nothing outlives a
// request.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, instantAt, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { readBefore } from "@civicsmith/kernel-passages";
import {
  bundleHeld,
  type EdgeKind,
  heldAndVisible,
  originalsGone,
  type RecordHold,
  readBundle,
  type VersionKey,
  wholeExpunging,
} from "@civicsmith/kernel-record";
import {
  type Attribution,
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
import { type DocumentId, type Entities, entityOf, type JurisdictionReader } from "@civicsmith/substrate-entities";
import type { Traverse } from "@civicsmith/substrate-traverse";
import type {
  ConnectionKind,
  HypothesisTest,
  KeptReader,
  OriginReader,
  TextMarkReader,
  TextReader,
  TiesStart,
} from "../contract.ts";
import { PRODUCED_BY, THEME_ID } from "./declare.ts";
import { isObject } from "./shapes.ts";
import { GONE, THEME } from "./tables.ts";

/** Whether what was read of a document at an instant still stands. */
export type Standing = (document: string, at: Instant) => boolean;

/** Whether the call is a member acting in their own session. */
// canon:xrdpye — A member's standing question that runs without a member's act only reads
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

export class TiesState {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly work: WorkHold;
  readonly entities: Entities;
  readonly traverse: Traverse;
  readonly origin: OriginReader;
  readonly #jurisdiction: JurisdictionReader;
  readonly #clock: Clock;
  kinds: Readonly<Record<ConnectionKind, RelationshipKindName>> | null = null;
  linksTo: EdgeKind | null = null;
  readonly overlapKinds: RelationshipKindName[] = [];
  hypothesis: HypothesisTest | null = null;
  texts: TextReader | null = null;
  textMark: TextMarkReader | null = null;
  kept: KeptReader | null = null;
  readonly #kept = new WeakMap<CallContext, ReturnType<KeptReader>>();
  /** Set at the first call ties serves, which closes its slots. */
  served = false;

  constructor(start: TiesStart) {
    this.store = start.store;
    this.ops = start.ops;
    this.record = start.record;
    this.work = start.work;
    this.entities = start.entities;
    this.traverse = start.traverse;
    this.origin = start.origin;
    this.#jurisdiction = start.jurisdiction;
    this.#clock = start.clock;
  }

  static of(value: unknown): TiesState {
    if (!(value instanceof TiesState)) throw new TypeError("ties: the handle was not made by startTies");
    return value;
  }

  /** Tells what is kept from a call that isn't given all, made once for each, since the answer holds for that call alone;
   *  everything while the slot is empty, for nothing says then which texts are kept. */
  keptFrom(ctx: CallContext): ReturnType<KeptReader> {
    const kept = this.#kept.get(ctx) ?? this.kept?.(ctx) ?? (() => () => true);
    this.#kept.set(ctx, kept);
    return kept;
  }

  /** The names `kernel/dimension` gave ties' kinds. */
  names(): Readonly<Record<ConnectionKind, RelationshipKindName>> {
    if (this.kinds === null) throw new TypeError("ties: its kinds were not registered");
    return this.kinds;
  }

  /** The jurisdiction the active profiles read as, read afresh at each call. */
  jurisdiction(): Jurisdiction {
    return this.#jurisdiction();
  }

  /** The zone the jurisdiction's days are read in; UTC where it holds none. */
  zone(): string {
    const zone = this.jurisdiction().view.time_zone;
    return isObject(zone) && typeof zone.value === "string" ? zone.value : "UTC";
  }

  /** The present as milliseconds since the epoch. */
  nowMs(): number {
    return this.#clock.now();
  }

  /** The present, to the millisecond. */
  now(): Instant {
    return instantAt(this.#clock.now(), "millisecond");
  }

  /** The present's calendar day in UTC, the as-of date of a derivation made now. */
  today(): string {
    return new Date(this.#clock.now()).toISOString().slice(0, 10);
  }

  /** The present's year in UTC, which a new theme's id carries. */
  year(): number {
    return new Date(this.#clock.now()).getUTCFullYear();
  }

  /** Whom a write made for the call is attributed to. */
  attribution(ctx: CallContext): Attribution {
    return { producedBy: PRODUCED_BY, actor: ctx.caller };
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.store, statement));
  }

  /** Whether the call may see the id as an end: a bundle or a row the record holds and the call's sight may see, or
   *  an entity of the registry; never a theme, which the record resolves as a row only so that an edge naming one is
   *  refused, and which is no end of a connection between things. A call's answers are memoized in the map it
   *  passes. */
  // canon:qqtdmh — A theme is not an entity; the entity kinds stay named things
  // canon:2swc10 — A theme is never the basis of a claim, and the attempt is refused by name
  sees(ctx: CallContext, id: string, memo?: Map<string, boolean>): boolean {
    const known = memo?.get(id);
    if (known !== undefined) return known;
    const seen =
      !parseId(THEME_ID, id).ok &&
      (heldAndVisible(this.record, ctx, id as Id<string>).ok || entityOf(this.entities, ctx, id).ok);
    memo?.set(id, seen);
    return seen;
  }

  /** Whether the call may see the document. */
  seesDocument(ctx: CallContext, document: DocumentId, memo?: Map<string, boolean>): boolean {
    return this.sees(ctx, document, memo);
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
  readAt(...documents: readonly string[]): Instant {
    const since = documents.map((document) => this.#since(document)).flatMap((at) => (at === null ? [] : [at]));
    return instantAt(Math.max(this.nowMs(), ...since.map((at) => Date.parse(at) + 1)), "millisecond");
  }

  /** The live version of a document, or `null` where the call may not see it. Compared, and never kept. */
  versionOf(ctx: CallContext, document: string): VersionKey | null {
    const read = readBundle(this.record, ctx, document as Id<string>);
    return read.ok ? read.value.version : null;
  }

  /** Whether a theme of that id is held. */
  holdsTheme(id: string): boolean {
    if (!parseId(THEME_ID, id).ok) return false;
    return this.rows(sql`SELECT 1 AS held FROM ${THEME} WHERE id = ${id}`).length > 0;
  }
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok) throw new TypeError(`ties: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

export const text = (value: unknown): string => String(value);
/** When a placement's target was read as it stands there: as it was placed, or proposed where nobody has placed it. */
export const placedAt = (row: Row): Instant => text(row.placed_at ?? row.proposed_at) as Instant;
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);
export const jsonOrNull = <T>(value: unknown): T | null =>
  value === null || value === undefined ? null : (JSON.parse(String(value)) as T);
