// How many of the documents a sweep brought in still wait for a member.
import { stillWaiting } from "@civicsmith/intake-capture";
import { sql } from "@civicsmith/kernel-store";
import { asked, type OperationsState } from "./state.ts";
import { SWEPT } from "./tables.ts";
import { idOf, inBatches } from "./values.ts";

/** The count, or `null` where any of it cannot be read. */
// canon:4r17eb — A sweep at or over its backlog ceiling is held, and an unreadable backlog counts as over it
export function backlogOf(state: OperationsState, sweep: string): number | null {
  const documents = state
    .rows(
      sql`SELECT document FROM ${SWEPT} WHERE sweep = ${sweep} AND filed = 1 AND document IS NOT NULL ORDER BY seq DESC`,
    )
    .map(({ document }) => idOf(document));
  let waiting = 0;
  for (const some of inBatches(documents)) {
    const count = asked(() => stillWaiting(state.given.capturing, some));
    if (count === null) return null;
    waiting += count;
  }
  return waiting;
}
