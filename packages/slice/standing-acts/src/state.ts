// The state of this package, which its handle is: what it was given at startup, the kinds of act registered and the
// slots other packages fill; and the hold on one kind. It holds nothing read from storage, so nothing outlives a
// request.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import { positionRead, positionShown } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  append,
  joinTransaction,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type {
  ActKind,
  ActKindHold,
  ActKindSpec,
  ProjectStandingReader,
  SlotFilled,
  StandingActs,
  StandingActsStart,
  StandingWordsItem,
  WordsSource,
  WorkOrder,
} from "../contract.ts";
import { ITSELF, PRODUCED_BY } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { REACHED } from "./tables.ts";
import { at, written } from "./values.ts";

export interface Slots {
  standing: ProjectStandingReader | null;
  order: WorkOrder | null;
  proposal: WordsSource<Extract<StandingWordsItem, { readonly proposal: string }>> | null;
  declined: WordsSource<Extract<StandingWordsItem, { readonly declined: string }>> | null;
}

export class ActsState {
  readonly given: StandingActsStart;
  readonly kinds = new Map<ActKind, ActKindSpec>();
  readonly slots: Slots = { standing: null, order: null, proposal: null, declined: null };

  constructor(start: StandingActsStart) {
    this.given = start;
  }

  static of(value: StandingActs): ActsState {
    const given: object = value;
    if (!(given instanceof ActsState))
      throw new TypeError("standing acts: the handle was not made by startStandingActs");
    return given;
  }

  /** The kinds a package supplies, as a statement takes a list. */
  supplied(among: readonly ActKind[] = [...this.kinds.keys()]): string {
    return written(among.filter((kind) => this.kinds.has(kind)));
  }

  /** The present as milliseconds since the epoch. */
  now(): number {
    return this.given.clock.now();
  }

  /** The present, to the millisecond. */
  instant(): Instant {
    return at(this.now());
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.given.store, statement));
  }

  /** The one row a read statement answers, or `null`. */
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs work as one transaction, attributed to the member whose act it is or, for the system's own, to this
   *  package. */
  commit<T, C extends string>(actor: Actor | null, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: actor ?? ITSELF }, work);
  }

  /** Runs work that refuses nothing as one transaction. */
  write<T>(actor: Actor | null, work: (tx: Transaction) => T): T {
    return must(
      this.commit(actor, (tx) => accept(work(tx))),
      "a transaction",
    );
  }

  /** The open transaction of another package, through which this one writes its own tables. */
  join(open: Transaction): Transaction {
    return joinTransaction(open, this.given.store);
  }

  /** Has the alarm set for the work this package and those of every kind now owe. One that fails keeps none of the
   *  others from it. */
  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  async arm(): Promise<void> {
    const failed: unknown[] = [];
    for (const one of [() => arm(this.given.scheduler), ...[...this.kinds.values()].map((kind) => () => kind.arm())])
      try {
        await one();
      } catch (error) {
        failed.push(error);
      }
    if (failed.length > 0) throw failed[0];
  }

  /** When something was last done, or the last position given in a feed, or 0. */
  reached(name: string): number {
    return Number(this.row(sql`SELECT value FROM ${REACHED} WHERE name = ${name}`)?.value ?? 0);
  }

  /** A row's place in a list whose rows some reader may not see, as that reader is given it: it tells neither the
   *  order nor how many lie between two. */
  // canon:m3nb22 — A count is a disclosure
  shown(order: number): string {
    return String(positionShown(this.given.record, order) ?? order);
  }

  /** The order a place given back names, or `null` for one no read made. */
  orderOf(place: string): number | null {
    if (!/^\d{1,16}$/.test(place)) return null;
    return positionRead(this.given.record, Number(place));
  }
}

/** What a hold on one kind is: the state, and what the kind supplies. */
export class KindHold {
  readonly state: ActsState;
  readonly spec: ActKindSpec;

  constructor(state: ActsState, spec: ActKindSpec) {
    this.state = state;
    this.spec = spec;
  }

  static of(value: ActKindHold): KindHold {
    const given: object = value;
    if (!(given instanceof KindHold))
      throw new TypeError("standing acts: the hold on a kind was not made by registerActKind");
    return given;
  }
}

export function setReached(tx: Transaction, name: string, value: number): void {
  runIn(tx, sql`INSERT OR REPLACE INTO ${REACHED} (name, value) VALUES (${name}, ${value})`);
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

/** Adds a new row to an append-only table; that its key is held already is a defect here. */
export function add(tx: Transaction, table: TableDeclaration, row: Row): void {
  const added = append(tx, table, row);
  if (!added.ok || added.value !== "appended")
    throw new TypeError(`standing acts: a row of ${table.name} was not added (${added.ok ? added.value : added.code})`);
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`standing acts: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Fills a slot, or refuses where it is filled. */
export function fill<K extends keyof Slots>(
  { slots }: ActsState,
  slot: K,
  value: NonNullable<Slots[K]>,
): Outcome<true, SlotFilled> {
  if (slots[slot] !== null) return refuse("slot_filled");
  slots[slot] = value;
  return accept(true);
}

/** What a reader another package gave answers, or `null` where it is missing or throws. */
export function asked<T>(ask: () => T | null | undefined): T | null {
  try {
    return ask() ?? null;
  } catch {
    return null;
  }
}
