// How often a row of an exported table was removed or given another key, so that whoever reads the table in pages can
// tell that one may have been passed over or read twice; and whether anything was written in it since it was read, so
// that they can tell whether several tables still stand as they were read. The engine counts, by triggers made when a
// table's first page is first read: a team that never exports pays nothing for it. They stay
// once an export has ended, so from then on each row written in such a table looks its counts up.
import type { Scope } from "../contract.ts";
import { isVirtual } from "./fulltext.ts";
import { movesOf, prepare, type StoreState, writesOf } from "./state.ts";

const EVENTS = ["update", "delete"] as const;
const counterOf = (physical: string, event: string): string => `${physical}__moves_${event}`;

/** Has the engine count from now on, where it does not yet, and returns the count: `null` for a virtual table, whose
 *  rows the engine lets no trigger watch. The key is the columns the rows are read in the order of, quoted. */
export function movesCounted(state: StoreState, scope: Scope, physical: string, key: readonly string[]): number | null {
  if (isVirtual(state, physical)) return null;
  prepare(state);
  state.exec(`INSERT INTO ${movesOf(scope)} (watched, moves) VALUES (?, 0) ON CONFLICT DO NOTHING`, physical);
  const changed = key.map((column) => `OLD.${column} IS NOT NEW.${column}`).join(" OR ");
  for (const event of EVENTS) {
    if (event === "update" && key.length === 0) continue;
    const when =
      event === "update" ? `UPDATE OF ${key.join(", ")} ON ${physical} WHEN ${changed}` : `DELETE ON ${physical}`;
    state.exec(
      `CREATE TRIGGER IF NOT EXISTS ${counterOf(physical, event)} AFTER ${when} BEGIN UPDATE ${movesOf(scope)} SET moves = moves + 1 WHERE watched = '${physical}'; END`,
    );
  }
  return Number(state.exec(`SELECT moves FROM ${movesOf(scope)} WHERE watched = ?`, physical)[0]?.moves);
}

/** Lets go of a table a migration is about to change, counting the migration as a move and a write, since it may move and
 *  change any row. */
export function countsUnwatched(state: StoreState, scope: Scope, physical: string): void {
  for (const event of EVENTS) state.exec(`DROP TRIGGER IF EXISTS ${counterOf(physical, event)}`);
  for (const event of WRITES) state.exec(`DROP TRIGGER IF EXISTS ${writerOf(physical, event)}`);
  state.exec(`UPDATE ${movesOf(scope)} SET moves = moves + 1 WHERE watched = ?`, physical);
  state.exec(`UPDATE ${writesOf(scope)} SET writes = writes + 1, is_read = 0 WHERE watched = ?`, physical);
}

const WRITES = ["insert", "update", "delete"] as const;
const writerOf = (physical: string, event: string): string => `${physical}__writes_${event}`;

/** Has the engine count what is written in a table from now on, where it does not yet, and returns the count, which is
 *  then read: `null` for a virtual table. The count grows only where it was read since it last grew, so that a table
 *  written in all day costs one row written for each reading of it; and a look-up for every row added, changed or
 *  removed in it, for as long as the triggers stand. */
export function writesCounted(state: StoreState, scope: Scope, physical: string): number | null {
  if (isVirtual(state, physical)) return null;
  prepare(state);
  const writes = writesOf(scope);
  for (const event of WRITES)
    state.exec(
      `CREATE TRIGGER IF NOT EXISTS ${writerOf(physical, event)} AFTER ${event} ON ${physical} BEGIN UPDATE ${writes} SET writes = writes + 1, is_read = 0 WHERE watched = '${physical}' AND is_read = 1; END`,
    );
  state.exec(
    `INSERT INTO ${writes} (watched, writes, is_read) VALUES (?, 0, 1) ON CONFLICT DO UPDATE SET is_read = 1 WHERE is_read = 0`,
    physical,
  );
  return Number(state.exec(`SELECT writes FROM ${writes} WHERE watched = ?`, physical)[0]?.writes);
}

/** The counts of a scope's tables as they stand, by each table's name in the engine, none marked as read. */
export function writesIn(state: StoreState, scope: Scope): ReadonlyMap<string, number> {
  prepare(state);
  const rows = state.exec(`SELECT watched, writes FROM ${writesOf(scope)}`);
  return new Map(rows.map((row) => [String(row.watched), Number(row.writes)]));
}
