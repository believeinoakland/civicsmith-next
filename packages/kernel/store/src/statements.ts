// Statements in SQLite's dialect whose tables are named only by declarations and exposures. A statement is held as its
// template and its parts, and is written out only against the handle that runs it, so the same statement names the
// right table in whichever scope runs it, and a table the handle cannot reach is refused before the engine sees it.
//
// A table is written as a bare identifier, so text written directly after it names an index or a trigger of that
// table's own (`${table}_by_state`) and stays distinct in every scope the table is kept in.

import type { Outcome, Refused } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import type {
  ColumnUnexposed,
  Exposure,
  ExposureReadOnly,
  MigratingTable,
  Row,
  Scope,
  SqlValue,
  Statement,
  StatementRefused,
  TableAppendOnly,
  TableDeclaration,
  TableUnreachable,
} from "../contract.ts";
import {
  type EngineValue,
  engineCodeOf,
  engineValue,
  isSqlValue,
  messageOf,
  rowsOf,
  withinValueLimit,
} from "./engine.ts";
import { accept, refuse } from "./outcome.ts";
import { APPEND_ONLY_MARK, columnsOf, type PackageEntry, physicalName, type StoreState, tableExists } from "./state.ts";
import { ExposureState, TableDecl } from "./tables.ts";
import { judgeText, type StatementUse } from "./text.ts";
import { noteWrite } from "./watch.ts";

type Part = TableDecl | ExposureState | MigratingToken | SqlValue;

/** A statement as the store holds it. */
export class StatementState {
  readonly #brand = true;
  readonly text: readonly string[];
  readonly parts: readonly Part[];

  constructor(text: readonly string[], parts: readonly Part[]) {
    this.text = text;
    this.parts = parts;
    Object.freeze(this);
  }

  static of(value: Statement): StatementState {
    if (typeof value !== "object" || value === null || !(#brand in value)) throw new TypeError("not a statement");
    return value as unknown as StatementState;
  }
}

/** The table a migration changes, valid only while that migration runs. */
export class MigratingToken {
  readonly #brand = true;
  isOpen = true;
  readonly physical: string;

  constructor(physical: string) {
    this.physical = physical;
  }

  static is(value: unknown): value is MigratingToken {
    return typeof value === "object" && value !== null && #brand in value;
  }
}

// canon:mxqax7 — No package issues SQL directly; storage is reached only through the store's handle
export function sql(
  text: TemplateStringsArray,
  ...parts: readonly (TableDeclaration | Exposure<string> | MigratingTable | SqlValue)[]
): Statement {
  const held = parts.map((part): Part => {
    if (TableDecl.is(part) || ExposureState.is(part) || MigratingToken.is(part) || isSqlValue(part)) return part;
    throw new TypeError("a statement interpolates a table, an exposure, a migrating table or a value");
  });
  return new StatementState(Object.freeze([...text]), Object.freeze(held)) as unknown as Statement;
}

/** Who runs a statement: the package, the scope its handle reaches, and the table a migration is changing, if any. */
export type Runner = {
  readonly store: StoreState;
  readonly owner: PackageEntry;
  readonly scope: Scope;
  readonly migrating: MigratingToken | null;
};

/** An exposed table a statement reads: the table, the columns its exposure promises, and the view they are read
 *  through, which holds those columns alone. */
type ExposureUse = { readonly physical: string; readonly columns: readonly string[]; readonly view: string };

/** A statement written out for the engine. */
export type Written = {
  readonly text: string;
  readonly bindings: readonly SqlValue[];
  readonly exposures: readonly ExposureUse[];
};

// The view an exposure is read through, named after the table and the columns it holds.
function exposureView(physical: string, columns: readonly string[]): string {
  return `${physical}__x_${sha256([...columns].sort().join(",")).slice(0, 16)}`;
}

// The table an exposure names for this runner, or `null` when the runner cannot reach it: an exposure of the runner's
// own package is its own table; another package's is reached only from a package that depends on it, in its scope.
// canon:egtn5n — A table is exposed only within its scope
// canon:rzqj80 — Every use of another package names an item of its contract
function reachExposure(
  runner: Runner,
  exposure: ExposureState,
): { readonly physical: string; readonly use: ExposureUse | null } | null {
  if (exposure.scope !== runner.scope) return null;
  const owner = runner.store.entry(exposure.owner);
  if (owner === undefined || (owner.scope !== exposure.scope && owner.scope !== "every")) return null;
  if (!owner.tables.includes(exposure.table)) return null;
  const physical = physicalName(exposure.scope, exposure.owner, exposure.table.name);
  if (owner === runner.owner) return { physical, use: null };
  if (!runner.owner.dependsOn.has(exposure.owner)) return null;
  return { physical, use: { physical, columns: exposure.columns, view: exposureView(physical, exposure.columns) } };
}

// The most texts a store keeps as judged: the program's own are some thousands, and only a text made as it is run could
// bring more.
const MOST_JUDGED = 10_000;

// Judges a text for a use once: what it is judged to be turns on it alone, and a call runs the same few hundred
// statements thousands of times over. The pieces are joined as `judgeText` reads them, so one key is one text.
function judgedOnce(store: StoreState, pieces: readonly string[], use: StatementUse): ReturnType<typeof judgeText> {
  const text = `${use} ${pieces.join(" ? ")}`;
  const known = store.judged.get(text);
  if (known !== undefined) return known;
  const judged = judgeText(pieces, use);
  if (store.judged.size >= MOST_JUDGED) store.judged.clear();
  store.judged.set(text, judged);
  return judged;
}

/** Writes a statement out for a runner and a use, or refuses one that names a table the runner cannot reach, by its
 *  parts or by its text (`table_unreachable`), or that is not one statement of a kind the use allows, or binds a value
 *  past the platform's limit (`statement_refused`). */
// canon:mxqax7 — No package issues SQL directly; storage is reached only through the store's handle
export function write(
  statement: Statement,
  runner: Runner,
  use: StatementUse,
): Written | TableUnreachable | StatementRefused {
  const held = StatementState.of(statement);
  const judged = judgedOnce(runner.store, held.text, use);
  if (judged !== null) return judged;
  let text = held.text[0] ?? "";
  const bindings: SqlValue[] = [];
  const exposures: ExposureUse[] = [];
  for (const [i, part] of held.parts.entries()) {
    let written: string;
    if (TableDecl.is(part)) {
      if (!runner.owner.tables.includes(part as unknown as TableDeclaration)) return "table_unreachable";
      written = physicalName(runner.scope, runner.owner.name, part.name);
    } else if (ExposureState.is(part)) {
      const reached = reachExposure(runner, part);
      if (reached === null) return "table_unreachable";
      if (reached.use !== null) exposures.push(reached.use);
      written = reached.use === null ? reached.physical : reached.use.view;
    } else if (MigratingToken.is(part)) {
      if (part !== runner.migrating || !part.isOpen) return "table_unreachable";
      written = part.physical;
    } else {
      bindings.push(part);
      written = "?";
    }
    text += written + (held.text[i + 1] ?? "");
  }
  if (!withinValueLimit(bindings)) return "statement_refused";
  return { text, bindings, exposures };
}

/** The codes running a written statement can refuse with, and the detail a refusal carries. */
export type RunRefusal = ColumnUnexposed | ExposureReadOnly | TableAppendOnly | StatementRefused;
export type RunDetail = { readonly engineCode?: string };

/** Takes an error the engine threw running a written statement, and returns the refusal it stands for. */
export function refusalOf(store: StoreState, written: Written, error: unknown): Refused<RunRefusal, RunDetail> {
  const message = messageOf(error);
  if (message.startsWith(APPEND_ONLY_MARK)) return refuse("table_append_only");
  const view = /cannot modify (\S+) because it is a view/.exec(message)?.[1];
  if (view !== undefined && written.exposures.some((use) => use.view === view)) return refuse("exposure_read_only");
  const column = /no such column: (?:\S+\.)?([a-z0-9_]+)/.exec(message)?.[1];
  if (column !== undefined) {
    const unexposed = written.exposures.some(
      (use) => !use.columns.includes(column) && columnsOf(store, use.physical).includes(column),
    );
    if (unexposed) return refuse("column_unexposed");
  }
  const engineCode = engineCodeOf(error);
  return refuse("statement_refused", engineCode === undefined ? {} : { engineCode });
}

/** What running a written statement gives: its rows and how many rows it wrote. */
export type Ran = { readonly rows: readonly Row[]; readonly rowsWritten: number };

/** Runs a written statement: makes the view of each exposure it reads where the table is there to view, binds its
 *  values and returns what it read and wrote, or the refusal the engine's error stands for. */
export function execute(store: StoreState, written: Written): Outcome<Ran, RunRefusal, RunDetail> {
  try {
    for (const use of written.exposures) {
      if (tableExists(store, use.physical)) {
        store.exec(`CREATE VIEW IF NOT EXISTS ${use.view} AS SELECT ${use.columns.join(", ")} FROM ${use.physical}`);
      }
    }
    const bindings: EngineValue[] = written.bindings.map(engineValue);
    const cursor = store.engine.sql.exec(written.text, ...bindings);
    const rows = rowsOf(cursor.toArray());
    const { rowsWritten } = cursor;
    // A statement of the schema puts no row in a table that stands, and a start runs hundreds.
    if (rowsWritten > 0 && !/^\s*(?:CREATE|ALTER|DROP)\s/i.test(written.text)) noteWrite(store, written.text);
    return accept<Ran>({ rows, rowsWritten });
  } catch (error) {
    return refusalOf(store, written, error);
  }
}

/** Drops every view an exposure of the table is read through, so a migration may change the table's shape; each is
 *  made again the next time a statement reads it. */
export function dropExposureViews(store: StoreState, physical: string): void {
  const prefix = `${physical}__x_`;
  const views = store.exec(
    "SELECT name FROM sqlite_master WHERE type = 'view' AND substr(name, 1, ?) = ?",
    prefix.length,
    prefix,
  );
  for (const view of views) store.exec(`DROP VIEW IF EXISTS ${String(view.name)}`);
}
