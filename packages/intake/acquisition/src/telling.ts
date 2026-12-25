// What is kept of a reading that ended or stopped, for whoever is told of it.
import type { Id } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { runIn, type State } from "./state.ts";
import { TOLD } from "./tables.ts";
import { type Work, workOn } from "./work.ts";

/** A first reading that went on for longer is told when it ends. */
const LONG = 10 * 60_000;

/** Notes that a piece of work ended, where somebody is to be told: always whoever asked for it; and whoever brought the
 *  document in, where its first reading took long or stopped short. */
// canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
export function tellEnded(state: State, tx: Transaction, work: Work, isShort: boolean): void {
  const { asked, began, document, what } = work;
  // Whoever asked for those pages is not known in the copy.
  if (what === "left") return;
  const isLong = asked === null && began !== null && state.given.clock.now() - Date.parse(began) > LONG;
  if (asked === null && !isLong && !isShort) return;
  runIn(
    tx,
    sql`INSERT INTO ${TOLD} (document, what, member, at, took_long, short) VALUES (${document}, ${what}, ${asked?.by ?? null}, ${state.now()}, ${isLong ? 1 : 0}, ${isShort ? 1 : 0})`,
  );
}
/** Notes that what a member asked for ends here with less than it was asked for. */
export function tellStopped(state: State, tx: Transaction, document: Id<string>): void {
  const work = workOn(state, document);
  if (work !== null && work.asked !== null) tellEnded(state, tx, work, true);
}
