// Restore's state, which its handle is: what it was given, and the readings and rebuilds registered. It holds nothing
// read from storage, so nothing outlives a request.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import { instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Attribution,
  type OwnerReadings,
  type OwnerRebuild,
  type PackageName,
  type RestorableTable,
  type Row,
  read,
  restorableTables,
  run,
  type Statement,
  type TableReading,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { ReadingsRegistered, SlotClosed } from "@civicsmith/slice-export";
import type { RebuildRegistered, RestoreFault, RestoreStart, Restoring } from "../contract.ts";
import { accept, must, refuse } from "./outcome.ts";
import { stepOf } from "./run.ts";
import { PACKAGE_NAME } from "./tables.ts";

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** Whom and what a call's writes are attributed to. */
export const attributed = (ctx: CallContext): Attribution => ({ producedBy: PRODUCED_BY, actor: ctx.caller });

/** Runs a statement and answers its rows; in a transaction or outside one. */
export type Query = (statement: Statement) => readonly Row[];

export class RestoreState {
  readonly start: RestoreStart;
  readonly readings = new Map<PackageName, OwnerReadings>();
  readonly rebuilds = new Map<PackageName, OwnerRebuild>();
  isClosed = false;

  constructor(start: RestoreStart) {
    this.start = start;
  }

  static of(value: Restoring): RestoreState {
    if (!(value instanceof RestoreState)) throw new TypeError("restore: the handle was not made by startRestore");
    return value;
  }

  now(): Instant {
    return instantAt(this.start.clock.now(), "millisecond");
  }

  /** Reads outside a transaction. */
  readonly query: Query = (statement) => must(read(this.start.store, statement), "a read");

  /** Runs the work as one transaction, attributed to the caller. */
  write<T, C extends string>(ctx: CallContext, work: (tx: Transaction, query: Query) => Outcome<T, C>): Outcome<T, C> {
    return transact(this.start.store, attributed(ctx), (tx) =>
      work(tx, (statement) => must(run(tx, statement), "a statement")),
    );
  }

  reading(owner: string, table: string): TableReading | null {
    const readings = this.readings.get(owner as PackageName);
    return readings !== undefined && Object.hasOwn(readings.tables, table) ? (readings.tables[table] ?? null) : null;
  }

  /** Whether a table whose rows never leave is given some of them again by its owner. */
  readonly inPart = ({ owner, table }: Pick<RestorableTable, "owner" | "table">): boolean =>
    this.rebuilds.get(owner)?.inPart?.includes(table) === true;

  /** Every table this Civicsmith declares, in every scope. */
  tables(): readonly RestorableTable[] {
    return restorableTables(this.start.restorer);
  }
}

export function registerRestoredReadings(
  restoring: Restoring,
  readings: OwnerReadings,
): Outcome<true, ReadingsRegistered | SlotClosed> {
  const state = RestoreState.of(restoring);
  if (state.isClosed) return refuse("slot_closed");
  if (state.readings.has(readings.owner)) return refuse("readings_registered");
  state.readings.set(readings.owner, readings);
  return accept(true);
}

export function registerOwnerRebuild(
  restoring: Restoring,
  rebuild: OwnerRebuild,
): Outcome<true, RebuildRegistered | SlotClosed> {
  const state = RestoreState.of(restoring);
  if (state.isClosed) return refuse("slot_closed");
  if (state.rebuilds.has(rebuild.owner)) return refuse("rebuild_registered");
  state.rebuilds.set(rebuild.owner, rebuild);
  return accept(true);
}

type Fault = { readonly owner: PackageName; readonly table: string; readonly fault: RestoreFault };

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function unreadyIn(state: RestoreState): readonly Fault[] {
  const faults = new Map<string, Fault>();
  const add = (owner: PackageName, table: string, fault: RestoreFault): void => {
    // A package kept in every scope declares each table once.
    faults.set(`${owner} ${table}`, { owner, table, fault });
  };
  const rebuilt = new Set<string>();
  const kept = new Set<string>();
  for (const { owner, table, exportClass, derivedFrom, madeByStore } of state.tables()) {
    if (derivedFrom.length > 0) {
      rebuilt.add(`${owner} ${table}`);
      if (!madeByStore && state.rebuilds.get(owner)?.tables.includes(table) !== true)
        add(owner, table, "rebuild_unstated");
    } else if (exportClass === "never") kept.add(`${owner} ${table}`);
    // What leaves locked is read by its owner alone, and has no reading (`OwnerReadings`).
    else if (exportClass !== "leaves_locked" && state.reading(owner, table) === null)
      add(owner, table, "reading_unstated");
  }
  for (const { owner, tables, inPart = [] } of state.rebuilds.values()) {
    for (const table of tables) if (!rebuilt.has(`${owner} ${table}`)) add(owner, table, "rebuild_undeclared");
    for (const table of inPart) if (!kept.has(`${owner} ${table}`)) add(owner, table, "rebuild_undeclared");
  }
  return [...faults.values()];
}

export const restoreUnready = (restoring: Restoring): readonly Fault[] => unreadyIn(RestoreState.of(restoring));

export function restorationUnderway(restoring: Restoring): boolean {
  const step = stepOf(RestoreState.of(restoring).query);
  return step === "written" || step === "rebuilt";
}
