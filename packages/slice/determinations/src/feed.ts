// What is told onward: the feed of what happened to determinations, and that of the expungings a hold didn't stop.
// Both are written in the transaction that writes what they tell of.

import type { CallContext } from "@civicsmith/kernel-ops";
import { type ExpungeGround, type HoldAnswer, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { keep, runIn, type State } from "./state.ts";
import { CHANGED, UNDER_HOLD } from "./tables.ts";

const LAST = "last position";
/** The next position of either feed. It is made of the clock, so that it is past every one given before in a copy put
 *  back too, in which neither feed nor the last position is; and it never stands still where the clock does. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
function nextPosition(state: State, tx: Transaction): number {
  const next = Math.max(Number(state.kept(LAST) ?? 0) + 1, state.given.clock.now() * 1000);
  keep(tx, LAST, next);
  return next;
}
/** Tells of a determination, by the values of `EFFECTS`. */
export function tell(
  state: State,
  tx: Transaction,
  one: { readonly determination: string; readonly project: string },
  did: C.DeterminationsChanged["did"],
): void {
  runIn(
    tx,
    sql`INSERT INTO ${CHANGED} (position, determination, project, did, at) VALUES (${nextPosition(state, tx)}, ${one.determination}, ${one.project}, ${did}, ${state.instant()})`,
  );
}
/** Tells that an expunging went on while a hold stood over `over`, or could not be asked; of one that no hold covered,
 *  nothing. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function tellUnderHold(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  one: { readonly project: string; readonly over: string; readonly ground: ExpungeGround; readonly hold: HoldAnswer },
): void {
  if (one.hold.stands === false) return;
  const hold = one.hold.stands === null ? "unknown" : "in_place";
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (position, project, over, ground, by_actor, at, hold) VALUES (${nextPosition(state, tx)}, ${one.project}, ${one.over}, ${one.ground.ground}, ${ctx.caller}, ${state.instant()}, ${hold})`,
  );
}
