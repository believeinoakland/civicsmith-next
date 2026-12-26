// Entities' state, which its handle is: the store handle, the readers the composition root gives, the clock, the names
// `kernel/dimension` gave its kinds, and its two slots, the judge of what is cited and the reader of what is kept inside
// the team. It holds nothing read from storage, so nothing outlives a request.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Clock,
  type PackageStore,
  type Row,
  read,
  run,
  type Statement,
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
