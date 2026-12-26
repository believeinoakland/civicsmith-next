// Looks' state, which its handle is: the handles it is given, the clock, the randomness, and the slots the composition
// root fills at startup. It holds nothing read from storage, so nothing outlives a request.
import type { SearchLevel } from "@civicsmith/kernel-dimension";
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { ActReader, Provenance } from "@civicsmith/kernel-provenance";
import type { RecordHold } from "@civicsmith/kernel-record";
import {
  type Actor,
  append,
  type Clock,
  type PackageStore,
  type Randomness,
  type Row,
  read,
  run,
  type Statement,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type {
  ActAuthorityKind,
  EntityReader,
  FrontierChannel,
  FrontierSource,
  JoinedReader,
  KeptReader,
  KnownDemand,
  Looks,
  LooksStart,
  RepairReader,
} from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";

export class LooksState {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly provenance: Provenance;
  readonly joined: JoinedReader;
  readonly demandKnown: KnownDemand;
  readonly #clock: Clock;
  readonly #randomness: Randomness;
  readonly acts = new Map<ActAuthorityKind, ActReader>();
  readonly sources = new Map<`${SearchLevel} ${FrontierChannel}`, FrontierSource>();
  readonly repairs = new Map<SearchLevel, RepairReader>();
  entities: EntityReader | null = null;
  kept: KeptReader | null = null;

  constructor(given: LooksStart) {
    this.store = given.store;
    this.ops = given.ops;
    this.record = given.record;
    this.provenance = given.provenance;
    this.joined = given.joined;
    this.demandKnown = given.demandKnown;
    this.#clock = given.clock;
    this.#randomness = given.randomness;
  }

  static of(value: Looks): LooksState {
    const given: object = value;
    if (!(given instanceof LooksState)) throw new TypeError("looks: the handle was not made by startLooks");
    return given;
  }

  /** The present as milliseconds since the epoch. */
  nowMs(): number {
    return this.#clock.now();
  }

  /** The present, to the millisecond. */
  now(): Instant {
    return instantAt(this.#clock.now(), "millisecond");
  }

  /** A new mark, drawn at random, so that it tells nothing of the others. */
  draw(): string {
    const bytes = new Uint8Array(16);
    this.#randomness.fill(bytes);
    return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  /** A new look's id. */
  // canon:dcw5xt — An id carries no count and is never issued again
  drawLookId(): string {
    return `look-${this.draw()}`;
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.store, statement));
  }

  /** Runs the work as one transaction in the corpus, attributed to the actor. */
  act<T, C extends string = never>(actor: Actor, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> {
    return transact(this.store, { producedBy: PRODUCED_BY, actor }, work);
  }
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

/** Adds a new row to an append-only table; that its key is held already is a defect here. */
export function add(tx: Transaction, table: TableDeclaration, row: Row): void {
  const added = append(tx, table, row);
  if (!added.ok || added.value !== "appended")
    throw new TypeError(`looks: a row of ${table.name} was not added (${added.ok ? added.value : added.code})`);
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok) throw new TypeError(`looks: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
