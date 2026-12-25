// What is kept of a reading that ended or stopped, for whoever is told of it.
import { textsHeld } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { runIn, type State } from "./state.ts";
import { TOLD } from "./tables.ts";
import type { Work } from "./work.ts";

/** A first reading that went on for longer is told when it ends. */
const LONG = 10 * 60_000;

/** How a document's text stands as a reading of it ends, by the code that says so, `null` where nothing of it is held
 *  that is told; and whether pictures that nobody read are among what is missing. */
function stoodOf(state: State, ctx: CallContext, document: Id<string>): readonly [C.ReadingItemCode | null, boolean] {
  const [held] = textsHeld(state.given.text, ctx, [document]);
  if (typeof held !== "object" || held === null || held.stands === "landing") return [null, false];
  if (held.stands === "refused") return ["not_read", false];
  const { complete, onlyPictures, picturesUnread } = held;
  if (complete === "whole") return ["read_whole", picturesUnread];
  if (complete === "none") return ["holds_no_text", picturesUnread];
  return [onlyPictures ? "pictures_unread" : "read_in_part", picturesUnread];
}

/** Notes that a piece of work ended, where somebody is to be told: always whoever asked for it; and whoever brought the
 *  document in, where its first reading took long or stopped short. */
// canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
export function tellEnded(state: State, tx: Transaction, ctx: CallContext, work: Work, isShort: boolean): void {
  const { asked, began, document, what } = work;
  // Whoever asked for those pages is not known in the copy.
  if (what === "left") return;
  const isLong = asked === null && began !== null && state.given.clock.now() - Date.parse(began) > LONG;
  if (asked === null && !isLong && !isShort) return;
  const [stood, pictures] = stoodOf(state, ctx, document);
  runIn(
    tx,
    sql`INSERT INTO ${TOLD} (document, what, member, at, took_long, short, stood, pictures) VALUES (${document}, ${what}, ${asked?.by ?? null}, ${state.now()}, ${isLong ? 1 : 0}, ${isShort ? 1 : 0}, ${stood}, ${pictures ? 1 : 0})`,
  );
}
/** Notes that what a member asked for ends here with less than it was asked for. */
export function tellStopped(state: State, tx: Transaction, ctx: CallContext, work: Work): void {
  if (work.asked !== null) tellEnded(state, tx, ctx, work, true);
}
/** The last ending that a member was told of for a document, 0 for none. */
export function lastTold(state: State, ctx: CallContext, document: Id<string>): number {
  const [row] = state.rows(
    sql`SELECT max(n) AS n FROM ${TOLD} WHERE document = ${document} AND member = ${ctx.caller}`,
  );
  return Number(row?.n ?? 0);
}
