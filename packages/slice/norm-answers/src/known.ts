// What a call is told of an act and a norm once two events were found to be one. What was done before the norm of one of
// them is done for both from then on, and the outcome counts all of it; but a call that didn't know that event, by any
// paper, when it was done is told nothing of it: the norm reads as withheld to it (`isWithheld`), and what was laid, left
// out, asked and said there is left out.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { eventOf, knownBy } from "@civicsmith/substrate-time";
import { onceHeld } from "./once.ts";
import { type Pair, pairNamed, spellingsOf } from "./spelling.ts";
import type { Rows } from "./standing.ts";
import type { State } from "./state.ts";
import { ACT } from "./tables.ts";

/** Whether another event was joined into the one that an id names; of one that nothing holds now, as if it were. */
export const isJoined = (state: State, event: string): boolean =>
  onceHeld(state, `joined ${event}`, () => {
    const read = eventOf(state.given.time, state.given.whole(), event);
    return !read.ok || read.value.aliases.some((one) => one.startsWith("EVT-"));
  });
/** Whether the call knew the event of a spelling by the id that it has there, before any joining or by an instant. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function knewPair(state: State, ctx: CallContext, pair: string, at: string): boolean {
  const held = pairNamed(state, pair);
  if (ctx === state.given.whole() || held === null || !isJoined(state, held.event)) return true;
  return knownBy(state.given.time, ctx, held.event, at as Instant).length > 0;
}
/** The same of what a member's act did. */
export function knewAct(state: State, ctx: CallContext, act: string): boolean {
  const row = state.row(sql`SELECT pair, at FROM ${ACT} WHERE act = ${act}`);
  return row === null || knewPair(state, ctx, String(row.pair), String(row.at));
}
/** Whether the call is told of every act under some spellings, or of those done before an instant. */
export const knowsAll = (state: State, ctx: CallContext, pairs: readonly string[], before = "9999"): boolean =>
  ctx === state.given.whole() ||
  pairs.every((pair) => {
    const held = pairNamed(state, pair);
    if (held === null || !isJoined(state, held.event)) return true;
    return state
      .rows(sql`SELECT DISTINCT at FROM ${ACT} WHERE pair = ${pair} AND at < ${before}`)
      .every(({ at }) => knewPair(state, ctx, pair, String(at)));
  });
export const knowsOf = (state: State, ctx: CallContext, pair: Pair): boolean =>
  knowsAll(state, ctx, spellingsOf(state, pair));

/** What is held of an act and a norm, less what the call is told nothing of, by which nothing else is told to have moved.
 *  Of a removal it isn't kept for which of the events it was, so where anything is left out none is told. */
export function rowsKnown(state: State, ctx: CallContext, pair: Pair, rows: Rows): Rows {
  if (knowsOf(state, ctx, pair)) return rows;
  const isKnown = ({ act }: { readonly act: string }): boolean => knewAct(state, ctx, act);
  const laid = rows.laid.filter(isKnown);
  const known = new Set(laid.map((one) => one.laid));
  return {
    laid: laid.map((one) => ({ ...one, gaveWay: one.gaveWay !== null && known.has(one.gaveWay) ? one.gaveWay : null })),
    leftOut: rows.leftOut.filter(isKnown),
    removed: [],
    sums: rows.sums.filter(isKnown),
    handed: rows.handed
      .filter(isKnown)
      .map((one) => ({ ...one, over: one.over !== null && knewAct(state, ctx, one.over) ? one.over : null })),
  };
}
