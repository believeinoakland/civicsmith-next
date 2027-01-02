// Reads, transactions confined to one scope, the writes made through them, and keyed appends.
import { instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type {
  AlreadyHeld,
  Appended,
  Attribution,
  ColumnUnexposed,
  KeyHeld,
  NotAppendOnly,
  PackageName,
  PackageStore,
  Row,
  RowMalformed,
  Scope,
  Statement,
  StatementRefused,
  TableDeclaration,
  TableUnreachable,
  Transaction,
} from "../contract.ts";
import { engineValue, isStorable, withinValueLimit } from "./engine.ts";
import { makeAgain } from "./fulltext.ts";
import { Going, noteStood, runGuarded, settleGoing } from "./locks.ts";
import { isActor } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { columnsOf, commitsOf, Handle, RootTransaction, type StoreState, Tx, withPermit } from "./state.ts";
import { execute, type RunDetail, type RunRefusal, write } from "./statements.ts";
import { TableDecl } from "./tables.ts";

// Thrown inside a read to undo a statement that wrote.
class ReadWrote extends Error {}

// A read is a statement whose first word reads (`SELECT`, `VALUES` or `WITH`); one that writes all the same, as
// `WITH … DELETE` may, is refused and what it wrote undone. The store, not the engine, refuses it, so the refusal
// carries no engine's code.
export function read(
  store: PackageStore,
  statement: Statement,
): Outcome<readonly Row[], TableUnreachable | ColumnUnexposed | StatementRefused, RunDetail> {
  const handle = Handle.of(store);
  const written = write(
    statement,
    { store: handle.store, owner: handle.owner, scope: handle.scope, migrating: null },
    "read",
  );
  if (typeof written === "string") return refuse(written);
  try {
    const ran = handle.store.engine.transactionSync(() => {
      const outcome = execute(handle.store, written);
      if (outcome.ok && outcome.value.rowsWritten > 0) throw new ReadWrote();
      return outcome;
    });
    if (ran.ok) return accept(ran.value.rows);
    return ran.code === "column_unexposed" ? refuse("column_unexposed") : refuse("statement_refused", detailOf(ran));
  } catch (error) {
    if (error instanceof ReadWrote) return refuse("statement_refused");
    throw error;
  }
}

const detailOf = (refused: RunDetail): RunDetail =>
  refused.engineCode === undefined ? {} : { engineCode: refused.engineCode };

// Thrown inside a transaction to undo the work when it returns a refusal.
class WorkRefused extends Error {}

/** Throws where writes are attributed to no version of a component, or to no named actor: that is a defect. */
// canon:m86wyg — A write names the version of the component that produced it
export function mustAttribute({ producedBy, actor }: Attribution): void {
  if (typeof producedBy.version !== "string" || producedBy.version.trim() === "" || !isActor(actor)) {
    throw new TypeError("a transaction is attributed to a component's version and a named actor");
  }
}

// Every write in the transaction is attributed: once it commits having written, one row in the scope's commits names
// the component and version that produced it and the actor whose act it was. One that wrote ids alone wrote in the head,
// so its row is there, and its own scope has nothing of it.
// canon:fxd85v — Another package's handle may join a transaction open in the same scope
// canon:m86wyg — A write names the version of the component that produced it
export function transact<T, C extends string>(
  store: PackageStore,
  attribution: Attribution,
  work: (tx: Transaction) => Outcome<T, C>,
): Outcome<T, C> {
  const handle = Handle.of(store);
  const state = handle.store;
  mustAttribute(attribution);
  if (state.open !== null) throw new Error("a transaction is already open on this storage object");
  const root = new RootTransaction(state, attribution, handle, state.asked === null ? null : new Going(state.asked));
  state.open = root;
  let outcome: Outcome<T, C> | undefined;
  try {
    const done = state.engine.transactionSync(() => {
      outcome = work(new Tx(root, handle) as unknown as Transaction);
      if (!outcome.ok) throw new WorkRefused();
      settleGoing(root);
      for (const index of root.remake) makeAgain(state, index);
      const owner = handle.owner.name;
      if (root.wrote) recordCommit(state, attribution, owner, handle.scope, handle.project);
      else if (root.minted) recordCommit(state, attribution, owner, "head", null);
      return outcome;
    });
    if (root.going !== null) noteStood(state, root.going);
    return done;
  } catch (error) {
    if (error instanceof WorkRefused && outcome !== undefined) return outcome;
    throw error;
  } finally {
    root.isOpen = false;
    state.open = null;
  }
}

/** Keeps in a scope that a commit wrote there: which package's, and whom and what it is attributed to. */
// canon:m86wyg — A write names the version of the component that produced it
export function recordCommit(
  state: StoreState,
  { producedBy, actor }: Attribution,
  owner: PackageName,
  scope: Scope,
  project: string | null,
): void {
  state.exec(
    `INSERT INTO ${commitsOf(scope)} (project, owner, component, version, actor, at) VALUES (?, ?, ?, ?, ?, ?)`,
    project,
    owner,
    producedBy.component,
    producedBy.version,
    actor,
    instantAt(state.clock.now(), "millisecond"),
  );
}

// canon:fxd85v — Another package's handle may join a transaction open in the same scope
// canon:p832q6 — No transaction spans two scopes
export function joinTransaction(open: Transaction, store: PackageStore): Transaction {
  const tx = Tx.of(open);
  const handle = Handle.of(store);
  const same =
    handle.store === tx.root.store && handle.scope === tx.handle.scope && handle.project === tx.handle.project;
  if (!same) throw new Error("only a handle in the same scope, and on the same project, joins a transaction");
  return new Tx(tx.root, handle) as unknown as Transaction;
}

export function run(
  tx: Transaction,
  statement: Statement,
): Outcome<readonly Row[], TableUnreachable | RunRefusal, RunDetail> {
  const { root, handle } = Tx.of(tx);
  const written = write(
    statement,
    { store: handle.store, owner: handle.owner, scope: handle.scope, migrating: null },
    "write",
  );
  if (typeof written === "string") return refuse(written);
  const ran = runGuarded(root, written.text, () => execute(handle.store, written));
  if (!ran.ok) return ran;
  if (ran.value.rowsWritten > 0) root.wrote = true;
  return accept(ran.value.rows);
}

/** The columns a row of a table may name: every column of the table, save the store's `write_order`. */
const rowColumns = (state: StoreState, physical: string): readonly string[] =>
  columnsOf(state, physical).filter((column) => column !== "write_order");

/** Whether a row names only columns of the table, every one holding a value the engine stores exactly, within the
 *  platform's limit on a value and a row. */
export function rowFits(row: Row, columns: readonly string[]): boolean {
  return (
    Object.keys(row).every((column) => columns.includes(column) && isStorable(row[column])) &&
    withinValueLimit(Object.values(row))
  );
}

// The condition that a row of the table holds each of the values given, compared as SQLite compares them, so a value
// is matched under the column's own affinity.
const matching = (columns: readonly string[]): string => columns.map((column) => `${column} IS ?`).join(" AND ");

// A held row is the same row when every column the given row names holds its value, and every other column holds what
// an insert of the given row would have put there: its default, or null.
function identicalHeld(state: StoreState, physical: string, row: Row): boolean {
  const given = Object.keys(row);
  const others = state
    .exec(`PRAGMA table_info(${physical})`)
    .filter((column) => column.name !== "write_order" && !given.includes(String(column.name)))
    .map(
      (column) => `${String(column.name)} IS ${column.dflt_value === null ? "NULL" : `(${String(column.dflt_value)})`}`,
    );
  const where = [matching(given), ...others].filter((condition) => condition !== "").join(" AND ");
  const held = state.exec(
    `SELECT count(*) AS held FROM ${physical} WHERE ${where}`,
    ...given.map((column) => engineValue(row[column] ?? null)),
  );
  return Number(held[0]?.held) > 0;
}

// canon:cwtj5p — The write path refuses a history key the bundle already holds
// canon:k297kf — Of two promotions at the same instant, the first written is the earlier
export function append(
  tx: Transaction,
  table: TableDeclaration,
  row: Row,
): Outcome<Appended | AlreadyHeld, NotAppendOnly | KeyHeld | RowMalformed> {
  const { root, handle } = Tx.of(tx);
  const declared = TableDecl.of(table);
  if (!handle.owner.tables.includes(table) || declared.mode !== "append-only") return refuse("not_append_only");
  const state = handle.store;
  const physical = handle.physical(table);
  const columns = rowColumns(state, physical);
  const given = Object.keys(row);
  if (!rowFits(row, columns) || !declared.key.every((column) => given.includes(column))) return refuse("row_malformed");
  const keyHeld = state.exec(
    `SELECT count(*) AS held FROM ${physical} WHERE ${matching(declared.key)}`,
    ...declared.key.map((column) => engineValue(row[column] ?? null)),
  );
  if (Number(keyHeld[0]?.held) > 0) {
    return identicalHeld(state, physical, row) ? accept("already_held") : refuse("key_held");
  }
  withPermit(state, physical, "insert", () =>
    state.exec(
      `INSERT INTO ${physical} (${[...given, "write_order"].join(", ")}) VALUES (${given.map(() => "?").join(", ")}${given.length > 0 ? ", " : ""}(SELECT coalesce(max(write_order), 0) + 1 FROM ${physical}))`,
      ...given.map((column) => engineValue(row[column] ?? null)),
    ),
  );
  root.wrote = true;
  return accept("appended");
}
