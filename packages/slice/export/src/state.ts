// Export's state, which its handle is: what it was given, the readings registered, and whether registration is closed.
// It holds nothing read from storage, so nothing outlives a request.
import { lockedOwners } from "@civicsmith/intake-source-parts";
import {
  canonicalJson,
  compareInstants,
  type Instant,
  instantAt,
  type Outcome,
  sha256,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  exportTables,
  type OwnerReadings,
  type PackageName,
  parseActor,
  parsePackageName,
  type Row,
  read,
  run,
  type Scope,
  type Statement,
  type TableReading,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type {
  Exporting,
  ExportStart,
  LeftOut,
  LeftOutCode,
  LeftOutRegistered,
  OwnerLeavesOut,
  ReadingFault,
  ReadingsRegistered,
  SlotClosed,
  TableStated,
} from "../contract.ts";
import { statedAs } from "./carried.ts";
import { accept, must, refuse } from "./outcome.ts";
import { readingOf } from "./said.ts";
import { SCOPES } from "./shapes.ts";
import { PACKAGE_NAME } from "./tables.ts";

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** What clears the working tables of ended exports at startup, which no caller asks for. */
const MACHINE = must(parseActor("machine:slice-export"), "the machine's actor");

/** Runs a statement and answers its rows; in a transaction or outside one. */
export type Query = (statement: Statement) => readonly Row[];

/** The package each code is of, which has registered what it leaves out wherever it has tables. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
const LEFT_OUT_BY: ReadonlyMap<LeftOutCode, PackageName> = new Map([
  ["private_leads", must(parsePackageName("@civicsmith/slice-looks"), "the package of leads")],
]);

export class ExportState {
  readonly start: ExportStart;
  readonly readings = new Map<PackageName, OwnerReadings>();
  readonly leavesOut: OwnerLeavesOut[] = [];
  readonly before: (() => void)[] = [];
  isClosed = false;

  constructor(start: ExportStart) {
    this.start = start;
  }

  static of(value: Exporting): ExportState {
    if (!(value instanceof ExportState)) throw new TypeError("export: the handle was not made by startExport");
    return value;
  }

  now(): Instant {
    return instantAt(this.start.clock.now(), "millisecond");
  }

  /** Reads outside a transaction. */
  readonly query: Query = (statement) => rowsOf(read(this.start.store, statement));

  /** Runs the work as one transaction, attributed to the caller, or to the machine for none. */
  write<T, C extends string>(ctx: CallContext | null, work: (tx: Transaction, query: Query) => Outcome<T, C>) {
    return transact(this.start.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? MACHINE }, (tx) =>
      work(tx, (statement) => rowsOf(run(tx, statement))),
    );
  }

  reading(owner: PackageName, table: string): TableReading | null {
    return readingOf(this.readings.get(owner), table);
  }

  /** What every export leaves out of what members wrote, as its manifest states it. */
  leftOut(): readonly LeftOut[] {
    return this.leavesOut.map(({ owner, what }) => ({ owner, what }));
  }

  /** Every table a scope declares, as an export states it. */
  stated(scope: Scope): readonly TableStated[] {
    return exportTables(this.start.exporter, scope).map((table) => statedAs(scope, table));
  }

  /** Every table every scope declares, in the order best taken: what rows name is mostly read after them. */
  // canon:4e3p4d — In corpus export each scope exports its part, and the verifier checks hashes across the whole
  allStated(): readonly TableStated[] {
    const rank = (table: TableStated): number => {
      const says = table.carried === "rows" ? (this.reading(table.owner, table.table)?.says ?? []) : [];
      if (says.includes("texts") || says.includes("wholes")) return 2;
      return says.includes("history") ? 1 : 0;
    };
    const all = SCOPES.flatMap((scope) => this.stated(scope)).map((table) => ({ table, rank: rank(table) }));
    return all.sort((a, b) => a.rank - b.rank).map(({ table }) => table);
  }
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok) throw new TypeError(`export: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

export function registerOwnerReadings(
  exporting: Exporting,
  readings: OwnerReadings,
): Outcome<true, ReadingsRegistered | SlotClosed> {
  const state = ExportState.of(exporting);
  if (state.isClosed) return refuse("slot_closed");
  if (state.readings.has(readings.owner)) return refuse("readings_registered");
  state.readings.set(readings.owner, readings);
  return accept(true);
}

// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export function registerLeftOut(
  exporting: Exporting,
  leavesOut: OwnerLeavesOut,
): Outcome<true, LeftOutRegistered | SlotClosed> {
  const state = ExportState.of(exporting);
  if (state.isClosed) return refuse("slot_closed");
  if (state.leavesOut.some(({ owner, what }) => owner === leavesOut.owner && what === leavesOut.what))
    return refuse("left_out_registered");
  state.leavesOut.push(leavesOut);
  return accept(true);
}

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function registerBeforeExport(exporting: Exporting, work: () => void): Outcome<true, SlotClosed> {
  const state = ExportState.of(exporting);
  if (state.isClosed) return refuse("slot_closed");
  state.before.push(work);
  return accept(true);
}

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function unreadyIn(
  state: ExportState,
): readonly { readonly owner: PackageName; readonly table: string; readonly fault: ReadingFault }[] {
  const travelling = new Map<PackageName, Set<string>>();
  const faults: { owner: PackageName; table: string; fault: ReadingFault }[] = [];
  for (const { carried, owner, table } of SCOPES.flatMap((scope) => state.stated(scope))) {
    const known = travelling.get(owner) ?? new Set<string>();
    travelling.set(owner, known);
    // A package kept in every scope declares each table once.
    if (carried !== "rows" || known.has(table)) continue;
    known.add(table);
    if (state.reading(owner, table) === null) faults.push({ owner, table, fault: "unstated" });
  }
  for (const { owner, tables } of state.readings.values())
    for (const table of Object.keys(tables))
      if (travelling.get(owner)?.has(table) !== true) faults.push({ owner, table, fault: "undeclared" });
  for (const { owner, table } of state.leavesOut)
    if (travelling.get(owner)?.has(table) !== true && !faults.some((one) => one.owner === owner && one.table === table))
      faults.push({ owner, table, fault: "undeclared" });
  for (const [what, owner] of LEFT_OUT_BY)
    if (!state.leavesOut.some((one) => one.owner === owner && one.what === what))
      for (const table of travelling.get(owner) ?? []) faults.push({ owner, table, fault: "left_out_unregistered" });
  return faults;
}

/** Every table whose rows leave only locked and whose owner doesn't lock them. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export function unlockedIn(state: ExportState): readonly { readonly owner: PackageName; readonly table: string }[] {
  const locked = new Set(lockedOwners(state.start.sourceParts));
  // A package kept in every scope declares each table once.
  const unready = new Map<string, { readonly owner: PackageName; readonly table: string }>();
  for (const { class: marks, owner, table } of SCOPES.flatMap((scope) => state.stated(scope)))
    if (marks === "leaves_locked" && !locked.has(owner)) unready.set(`${owner} ${table}`, { owner, table });
  return [...unready.values()];
}

export const sourcesUnready = (exporting: Exporting) => unlockedIn(ExportState.of(exporting));

export const readingsUnready = (exporting: Exporting) => unreadyIn(ExportState.of(exporting));

/** Whether the first instant is at or after the second. */
export const reached = (now: Instant, end: Instant): boolean => compareInstants(now, end) >= 0;

const DAY = 24 * 60 * 60 * 1000;
/** The instant so many days after one. */
export const daysAfter = (from: Instant, days: number): Instant =>
  instantAt(Date.parse(from) + days * DAY, "millisecond");

// ---- positions ----

// A position is what is read after, with a digest binding it to the list it was answered for: what the digest covers
// is no secret, so it tells a position of another list or one mistyped, and is no fence.
const markOf = (list: readonly string[], after: string): string => sha256(canonicalJson([...list, after])).slice(0, 16);

/** Writes a position of a list, named by what it is of. */
export const positionText = (list: readonly string[], after: string): string => `${markOf(list, after)}.${after}`;

/** What a position of that list is read after, or `null` where it is none. */
export function positionOf(list: readonly string[], position: string): string | null {
  const after = position.slice(17);
  return positionText(list, after) === position ? after : null;
}
