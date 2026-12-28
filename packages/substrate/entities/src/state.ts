// Entities' state, which its handle is: the store handle, the readers the composition root gives, the clock, the names
// `kernel/dimension` gave its kinds, and its two slots, the judge of what is cited and the reader of what is kept inside
// the team, and its hold on the record. It holds nothing read from storage, so nothing outlives a request.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readBefore } from "@civicsmith/kernel-passages";
import {
  bundleHeld,
  originalsGone,
  type RecordHold,
  readBundle,
  type VersionKey,
  wholeExpunging,
} from "@civicsmith/kernel-record";
import {
  type Clock,
  type PackageStore,
  type Randomness,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type {
  DocumentId,
  DocumentSight,
  DocumentUse,
  JurisdictionReader,
  KeptReader,
  PassageJudge,
  RelationKind,
  Unchecked,
  UncheckedBound,
} from "../contract.ts";
import { GONE } from "./tables.ts";

/** Whether what was read of a document at an instant (`null` for before any was kept) still stands. A member's word,
 *  which names no document, does. */
export type Standing = (document: string | null, at: Instant | null) => boolean;

/** The names `kernel/dimension` gave entities' kinds. */
export type KindNames = {
  readonly declared: Readonly<Record<RelationKind, RelationshipKindName>>;
  readonly resolvesTo: RelationshipKindName;
};

export class EntitiesState {
  readonly store: PackageStore;
  readonly #jurisdiction: JurisdictionReader;
  readonly #documents: DocumentSight;
  readonly #clock: Clock;
  kinds: KindNames | null = null;
  judge: { readonly passage: PassageJudge; readonly inUse: DocumentUse } | null = null;
  kept: KeptReader | null = null;
  /** Entities' hold on the record, set once it follows what is expunged; without it, nothing is known to have gone. */
  record: RecordHold | null = null;

  /** What a secret is drawn from, once entities follows what is expunged. */
  randomness: Randomness | null = null;

  constructor(store: PackageStore, jurisdiction: JurisdictionReader, documents: DocumentSight, clock: Clock) {
    this.store = store;
    this.#jurisdiction = jurisdiction;
    this.#documents = documents;
    this.#clock = clock;
  }

  static of(value: unknown): EntitiesState {
    if (!(value instanceof EntitiesState)) throw new TypeError("entities: the handle was not made by startEntities");
    return value;
  }

  /** The jurisdiction the active profiles read as, read afresh at each call. */
  jurisdiction(): Jurisdiction {
    return this.#jurisdiction();
  }

  /** Whether the record holds the document and the call may see it. */
  sees(ctx: CallContext, document: DocumentId): boolean {
    return this.#documents(ctx, document);
  }

  /** Tells, for one read or act, what of a document still stands: nothing from the moment the document was expunged, and
   *  nothing read up to when its file last gave way to another; of one that was only purged, what it said stays. Every
   *  read that shows or counts what was read of a document asks this, whether or not its rows have gone yet, for each
   *  document once. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:2fvj3r — Expunging
  standing(): Standing {
    const { record } = this;
    if (record === null) return () => true;
    const asked = new Map<string, { readonly isGone: boolean; readonly since: Instant | null }>();
    return (document, at) => {
      if (document === null) return true;
      const held = asked.get(document) ?? { isGone: this.#isGone(record, document), since: this.since(document) };
      asked.set(document, held);
      if (held.isGone) return false;
      return held.since === null || (at !== null && !readBefore(record, document as Id<string>, at));
    };
  }

  /** Whether a document went with all that it said. One held no more, of which nothing says so, was purged: the record of
   *  a copy put back doesn't know that any was. */
  #isGone(record: RecordHold, document: string): boolean {
    const bundle = document as Id<string>;
    if (bundleHeld(record, bundle)) return false;
    if (wholeExpunging(record, bundle) !== null) return true;
    return this.rows(sql`SELECT 1 AS marked FROM ${GONE} WHERE document = ${document}`).length > 0;
  }

  /** When the file that a document has now took the place of another, or `null` where it is its first. */
  since(document: string): Instant | null {
    return this.record === null ? null : (originalsGone(this.record, document as Id<string>).at(-1)?.at ?? null);
  }

  /** When something read now of a document (`null` for none) is held as made: the present, or just after its present
   *  file took its place where the clock hasn't moved since, so that it is never taken for read in the one before. */
  readAt(document: string | null): Instant {
    const since = document === null ? null : this.since(document);
    return since === null ? this.now() : instantAt(Math.max(this.nowMs(), Date.parse(since) + 1), "millisecond");
  }

  /** The live version of a document, or `null` where the call may not see it. Compared, and never kept. */
  versionOf(ctx: CallContext, document: string): VersionKey | null {
    const read = this.record === null ? null : readBundle(this.record, ctx, document as Id<string>);
    return read?.ok ? read.value.version : null;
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
  if (!outcome.ok)
    throw new TypeError(`entities: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** The mark a fact shows where the record could not check, when it was cited, that its passage lies in its document. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export const uncheckedOf = (row: { readonly unchecked?: unknown }): Unchecked =>
  row.unchecked === null || row.unchecked === undefined
    ? {}
    : { unchecked: JSON.parse(String(row.unchecked)) as UncheckedBound };

/** The bound a passage went unchecked at as a row holds it: its canonical JSON, or `null`. */
export const heldBound = (bound: UncheckedBound | null | undefined): string | null =>
  bound === null || bound === undefined ? null : canonicalJson(bound);

export const text = (value: unknown): string => String(value);
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);
