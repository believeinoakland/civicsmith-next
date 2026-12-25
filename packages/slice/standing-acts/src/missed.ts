// The turns of an act that passed with none taken: how many and why, kept on its row while its turns go on being worked
// out anew, and told in its history once.
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { NotRunning } from "../contract.ts";
import { note } from "./history.ts";
import { wasPaused } from "./pausing.ts";
import { hasEnded, whyNot } from "./schedule.ts";
import type { Held } from "./sight.ts";
import { type ActsState, runIn } from "./state.ts";
import { ACT } from "./tables.ts";
import { at, json, jsonOrNull, numberOrNull, written } from "./values.ts";

/** Turns passed, from when until when. */
type Missed = { readonly from: number; readonly until: number; readonly turns: number };
type Idle = { readonly why: readonly NotRunning[] };

/** From when an act's turns are counted at the pace it has now: from the one that is due, or from when that was worked
 *  out, where it came to lie before. */
const countedFrom = (row: Row): number => Math.max(Number(row.due), Number(row.counted_ms ?? row.due));

/** The turns that passed at the pace an act has now. After its last day it has none. */
// canon:068rfb — A watched address may be given an end date, after which it is never due
function passed(state: ActsState, row: Row): Missed | null {
  const every = numberOrNull(row.every_ms);
  if (row.due === null || every === null) return null;
  const from = countedFrom(row);
  const until = Math.min(state.now(), numberOrNull(row.ended_ms) ?? Number.POSITIVE_INFINITY);
  const turns = Math.floor((until - from) / every);
  return turns < 1 ? null : { from, until, turns };
}

/** Every turn that passed since the last was taken, those before the pace changed or the turn was put off among them,
 *  with the reasons noted of them; `null` for none. */
function gathered(state: ActsState, held: Held): { readonly missed: Missed; readonly why: Idle["why"] } | null {
  const [before, now] = [jsonOrNull<Missed>(held.row.missed), passed(state, held.row)];
  const missed =
    before === null || now === null
      ? (now ?? before)
      : { from: before.from, until: now.until, turns: before.turns + now.turns };
  if (missed === null) return null;
  // What holds by now kept only those that pass at the present pace, and after the last day none does.
  const holds = now === null || hasEnded(state, held.row) ? [] : whyNot(state, held, false);
  return { missed, why: [...new Set([...idleOf(held.row), ...holds])] };
}

const idleOf = (row: Row): readonly NotRunning[] => (row.idle === null ? [] : json<Idle>(row.idle).why);

/** Notes why an act whose turn has come does not run, for its history once it does. */
// canon:sygewt — Every look is recorded, including one that found nothing
export function noteIdle(tx: Transaction, { row, act }: Held, why: readonly NotRunning[]): void {
  const held = idleOf(row);
  const all = [...new Set([...held, ...why])];
  if (all.length > held.length)
    runIn(tx, sql`UPDATE ${ACT} SET idle = ${written({ why: all })} WHERE act = ${act.act}`);
}

/** When the next turn of an act that does not run passes, its pace staying as it is; `null` where that can't be told or
 *  none is left. */
export function passesNext(state: ActsState, row: Row): number | null {
  const every = numberOrNull(row.every_ms);
  if (row.due === null || every === null) return null;
  const from = countedFrom(row);
  const next = from + (Math.floor((state.now() - from) / every) + 1) * every;
  return row.ended_ms !== null && next >= Number(row.ended_ms) ? null : next;
}

/** Keeps the turns that passed until now, as an act's next is about to be worked out as another. Where none did, what
 *  was noted of the one due explains nothing any more. */
// canon:sygewt — Every look is recorded, including one that found nothing
export function keepMissed(state: ActsState, tx: Transaction, held: Held): void {
  const kept = gathered(state, held);
  const [missed, idle] = kept === null ? [null, null] : [written(kept.missed), written({ why: kept.why })];
  runIn(tx, sql`UPDATE ${ACT} SET missed = ${missed}, idle = ${idle} WHERE act = ${held.act.act}`);
}

/** Writes in an act's history the turns that passed since its last was taken, with every reason that held, and has its
 *  turns counted anew: as one is taken, and as the act is stopped or set going. */
// canon:sygewt — Every look is recorded, including one that found nothing
export function tellMissed(state: ActsState, tx: Transaction, held: Held): void {
  const { act } = held.act;
  const kept = gathered(state, held);
  runIn(tx, sql`UPDATE ${ACT} SET due = NULL, missed = NULL, idle = NULL WHERE act = ${act}`);
  if (kept === null) return;
  const [from, until] = [at(kept.missed.from), at(kept.missed.until)];
  const why = new Set(kept.why);
  if (wasPaused(state, from, until)) why.add("fetching_paused");
  const [first, ...more] = why;
  if (first === undefined) return;
  note(state, tx, act, null, { did: "not_run", from, until, turns: kept.missed.turns, why: [first, ...more] });
}
