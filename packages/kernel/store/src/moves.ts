// How often a row of an exported table was removed or given another key, so that whoever reads the table in pages can
// tell that one may have been passed over or read twice. The engine counts, by triggers made when a table's first page
// is first read: a team that never exports pays nothing for it.
import type { Scope } from "../contract.ts";
import { isVirtual } from "./fulltext.ts";
import { movesOf, prepare, type StoreState } from "./state.ts";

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

/** Lets go of a table a migration is about to change, counting the migration as a move, since it may move any row. */
export function movesUnwatched(state: StoreState, scope: Scope, physical: string): void {
  for (const event of EVENTS) state.exec(`DROP TRIGGER IF EXISTS ${counterOf(physical, event)}`);
  state.exec(`UPDATE ${movesOf(scope)} SET moves = moves + 1 WHERE watched = ?`, physical);
}
