// What goes for good once a hold is released: the versions of drafts and the texts of cases void or ended that were kept
// for it. Whether another hold covers any of it is asked anew by the package that keeps it (`publicationHeld`).
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { draftHoldReleased } from "@civicsmith/slice-case-drafts";
import { preparationHoldReleased } from "@civicsmith/slice-case-preparation";
import { runIn, type State } from "./state.ts";
import { CLEARING } from "./tables.ts";
import { accept } from "./values.ts";

/** Has what was kept for one released hold go, and only then takes it off the list, so that a stop between repeats it. */
// canon:rmtktn — The consequences of a change are written before the record of the change
export function clear(state: State, hold: string): void {
  const { given } = state;
  const [row] = state.rows(sql`SELECT project FROM ${CLEARING} WHERE hold = ${hold}`);
  if (row === undefined) return;
  const project = String(row.project) as Id<string>;
  draftHoldReleased(given.caseDrafts, project);
  preparationHoldReleased(given.preparing, project);
  state.transact(null, (tx) => {
    runIn(tx, sql`DELETE FROM ${CLEARING} WHERE hold = ${hold}`);
    return accept(true);
  });
}
/** The holds released whose clearing a stop cut off, so many at most. */
export const toClear = (state: State, most: number): readonly string[] =>
  state.rows(sql`SELECT hold FROM ${CLEARING} ORDER BY rowid LIMIT ${most}`).map(({ hold }) => String(hold));
