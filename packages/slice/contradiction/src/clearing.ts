// How rows go for good, a tombstone in the place of each, and what is kept for the package that keeps the holds.
import {
  type Actor,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import { accept, type Judged, refuse } from "./outcome.ts";
import { type ContradictionState, nextPosition, runIn } from "./state.ts";
import { UNDER_HOLD } from "./tables.ts";

export type Clearing = {
  readonly tx: Transaction;
  readonly by: Actor;
  readonly ground: ExpungeGround;
  readonly hold: HoldAnswer;
};
/** Removes the rows of a key, a tombstone in their place; what is not there is gone already. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function clear(
  { tx, by, ground, hold }: Clearing,
  table: TableDeclaration,
  key: Row,
): Judged<true, HoldInPlace | HoldUnknown | GroundIncomplete> {
  const left = expunge(tx, table, key, ground, by, hold);
  if (left.ok || left.code === "nothing_to_expunge") return accept(true);
  const { code } = left;
  if (code === "hold_in_place" || code === "hold_unknown" || code === "ground_incomplete") return refuse(code);
  throw new TypeError(`contradiction: an expunging was refused (${code})`);
}

/** Keeps, for the package that keeps the holds, that something went while one stood or could not be asked, and what
 *  that was asked of. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function keepHold(
  state: ContradictionState,
  tx: Transaction,
  { by, ground, hold }: Clearing,
  candidate: string,
): void {
  if (hold.stands === false) return;
  const over = hold.over.form === "bundle" ? hold.over.bundle : null;
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (position, candidate, over, ground, by_actor, at, hold) VALUES (${nextPosition(state, tx, "under_hold")}, ${candidate}, ${over}, ${ground.ground}, ${by}, ${state.instant()}, ${hold.stands === null ? "unknown" : "in_place"})`,
  );
}
