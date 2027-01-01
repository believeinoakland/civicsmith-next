// What a call is told of an act and a norm once two events were found to be one. What was done before the norm of one of
// them is done for both from then on, and the outcome counts all of it; but a call that didn't know that event, by any
// paper, when it was done is told nothing of it: the norm reads as withheld to it (`isWithheld`), and what was laid, left
// out, asked and said there is left out. So is one that had no paper left of that event as the two were joined: that they
// were would tell it that somebody sees a paper of it still.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { expungedAt } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { eventDocuments, eventIdsSeen, eventOf, eventWithdrawn, knownBy } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { onceHeld } from "./once.ts";
import { type Pair, pairNamed, spellingsOf } from "./spelling.ts";
import type { Rows } from "./standing.ts";
import { idOf, State } from "./state.ts";
import { ACT } from "./tables.ts";

/** Whether another event was joined into the one that an id names; of one that nothing holds now, as if it were. */
export const isJoined = (state: State, event: string): boolean =>
  onceHeld(state, `joined ${event}`, () => {
    const read = eventOf(state.given.time, state.given.whole(), event);
    return !read.ok || read.value.aliases.some((one) => one.startsWith("EVT-"));
  });
/** By which papers the call knew an event by this id, as `knownBy` of time tells it, less each that it had lost as the event
 *  was joined to what it reads by the id now: another that it never knew may have been joined to it before. One is lost by
 *  its removal or the withdrawal of what it attested, the first of its documents to go taking it along. Where the record
 *  doesn't tell when it went, as of one purged, or that it isn't there, it counts as there still. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function papersLeft(state: State, sight: CallContext, event: string, at: Instant | null) {
  const { time, record } = state.given;
  const id = idOf(event);
  const knew = knownBy(time, sight, id, at);
  const its = eventIdsSeen(time, sight, id).find((one) => one.id === event);
  const read = eventDocuments(time, sight, event);
  if (knew.length === 0 || its === undefined || !read.ok) return knew;
  const isSeen = (papers: readonly Id<string>[]): boolean => papers.every((one) => read.value.includes(one));
  const met = its.by.flatMap(({ since, documents }) =>
    since !== null && isSeen(documents) ? [Date.parse(since)] : [],
  );
  const joined = Object.values(its.joined).map((one) => Date.parse(one));
  const since = Math.max(...joined.filter((one) => one <= Math.min(...met)));
  const withdrawn = eventWithdrawn(time, sight, event, true);
  return knew.filter((papers) => {
    if (isSeen(papers)) return true;
    const taken = withdrawn.filter(({ documents }) => papers.every((one) => documents.includes(one)));
    const went = [...papers.flatMap((one) => expungedAt(record, one) ?? []), ...taken.map((one) => one.at)];
    return went.every((one) => Date.parse(one) > since);
  });
}
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const eventLost: typeof C.eventLost = (handle, sight, event) => {
  const state = State.of(handle);
  return (
    knownBy(state.given.time, sight, idOf(event), null).length > 0 && papersLeft(state, sight, event, null).length === 0
  );
};
/** Whether the call knew the event of a spelling by the id that it has there, before any joining or by an instant, by a
 *  paper that it hadn't lost by the joining: what is done once the two are one is told to whoever sees the one. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function knewPair(state: State, ctx: CallContext, pair: string, at: string): boolean {
  const held = pairNamed(state, pair);
  if (ctx === state.given.whole() || held === null || !isJoined(state, held.event)) return true;
  return papersLeft(state, ctx, held.event, at as Instant).length > 0;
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
