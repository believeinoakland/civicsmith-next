// When an act's next turn is: worked out anew by whatever moves it, from the pace its kind answers; kept on its row.
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { ActPace } from "../contract.ts";
import { keepMissed } from "./missed.ts";
import { hasEnded } from "./schedule.ts";
import { type Held, heldAct, stands } from "./sight.ts";
import { type ActsState, runIn } from "./state.ts";
import { ACT } from "./tables.ts";
import { HOUR, msOf, numberOrNull } from "./values.ts";

type Turn = { readonly due: number | null; readonly every: number | null; readonly untold: 0 | 1 };
const NONE: Turn = { due: null, every: null, untold: 0 };

/** An act's next turn and its interval, by its kind's pace. The first since it was set going is due at once. */
function turnOf(row: Row, pace: ActPace): Turn {
  if (!stands(row) || pace.turns === "never") return NONE;
  if (pace.turns === "untold") return { ...NONE, untold: 1 };
  const turned = numberOrNull(row.turned_ms);
  const every = pace.hours === null ? null : pace.hours * HOUR;
  const paced = pace.turns === "at" ? msOf(pace.next) : Number(turned) + pace.hours * HOUR;
  // A put-off, or our own pacing, may have ended by the time it is noted: the turn is then due at once.
  const due = numberOrNull(row.hold_ms) ?? (turned === null ? Number(row.set_ms) : paced);
  // canon:068rfb — A watched address may be given an end date, after which it is never due
  return { due: pace.ends !== null && due >= msOf(pace.ends) ? null : due, every, untold: 0 };
}

/** Works out an act's next turn from what the transaction holds by now, and keeps it, answering the act. Where it comes
 *  to another, or its pace does, the turns that passed until now are kept first, and counted anew from here. */
// canon:j323sj — Frequency is scheduled per address, once in each project that watches it and once for the team, never per captured version
export function plan(state: ActsState, tx: Transaction, act: string): Held {
  const held = heldAct(state, act);
  if (held === null) throw new TypeError("standing acts: the row of an act is gone");
  const pace = held.spec.pace(held.act);
  const { due, every, untold } = turnOf(held.row, pace);
  const never = pace.turns === "never" ? pace.why : null;
  const ends = pace.ends === null ? null : msOf(pace.ends);
  const [wasDue, wasEvery, wasEnds] = [held.row.due, held.row.every_ms, held.row.ended_ms].map(numberOrNull);
  if (due !== wasDue || every !== wasEvery || (ends !== wasEnds && hasEnded(state, held.row))) {
    keepMissed(state, tx, held);
    runIn(tx, sql`UPDATE ${ACT} SET counted_ms = ${state.now()}, ask_ms = ${due} WHERE act = ${act}`);
  } else if (ends !== wasEnds) runIn(tx, sql`UPDATE ${ACT} SET ask_ms = ${due} WHERE act = ${act}`);
  const [row] = runIn(
    tx,
    sql`UPDATE ${ACT} SET due = ${due}, every_ms = ${every}, untold = ${untold}, never = ${never}, ended_ms = ${ends} WHERE act = ${act} RETURNING *`,
  );
  return { ...held, row: row as Row };
}
