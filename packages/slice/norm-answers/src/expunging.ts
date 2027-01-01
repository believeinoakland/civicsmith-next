// Removing for good the words that a member wrote: on why something was left out, what a sum of money is, or who
// handed a paper over. That it was left out, answered for or said, by whom, when and by which of the three reasons stays. `slice/determinations` alone asks it, within its own expunging.
import { expunge, joinTransaction, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { toldOf } from "./counts.ts";
import { knewAct } from "./known.ts";
import { namedOrHeld } from "./named.ts";
import { tell } from "./noted.ts";
import { documentsOfOut } from "./reading.ts";
import { type Pair, pairNamed, pairNow } from "./spelling.ts";
import { rowsOf } from "./standing.ts";
import { State } from "./state.ts";
import { ACT, WORDS } from "./tables.ts";

/** What an act that wrote words wrote them on, `null` for any other. */
function wroteOn(state: State, act: string): Pair | null {
  const row = state.row(
    sql`SELECT pair FROM ${ACT} WHERE act = ${act} AND did IN ('leave_out', 'say_of_sums', 'say_handed')`,
  );
  const held = row === null ? null : pairNamed(state, String(row.pair));
  return held === null ? null : pairNow(state, held);
}
const isKept = (state: State, act: string): boolean =>
  state.row(sql`SELECT 1 AS one FROM ${WORDS} WHERE act = ${act}`) !== null;

export const answersWrote: typeof C.answersWrote = (handle, ctx, act) => {
  const state = State.of(handle);
  const on = wroteOn(state, act);
  if (on === null) return null;
  const read = namedOrHeld(state, ctx, on);
  const rows = rowsOf(state, on);
  if (!read.ok || !knewAct(state, ctx, on.event, act)) return null;
  // To a call that may not be told of what was left out, or of the document whose sums these are or that was handed over, nothing was written.
  const out = rows.leftOut.filter((one) => one.act === act).flatMap((one) => documentsOfOut(state, rows, one));
  const documents = [
    ...out,
    ...[...rows.sums, ...rows.handed].filter((one) => one.act === act).map(({ document }) => document),
  ];
  if (toldOf(state, read.value.eyes, documents).size < new Set(documents).size) return null;
  const { project, event, office, norm, portion } = on;
  return { of: { project, event, office, norm, portion }, stands: isKept(state, act) };
};
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const removeAnswers: typeof C.removeAnswers = (handle, tx, ctx, acts, { ground, hold }) => {
  const state = State.of(handle);
  const own = joinTransaction(tx, state.given.store);
  for (const act of new Set(acts)) {
    const on = wroteOn(state, act);
    if (on === null || !isKept(state, act)) continue;
    const done = expunge(own, WORDS, { act, project: on.project }, ground, ctx.caller, hold);
    if (!done.ok) {
      const { code } = done;
      if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown") return code;
      throw new TypeError(`norm-answers: an expunging was refused (${code})`);
    }
    tell(state, own, on, { did: "answered", had: null, part: null, by: ctx.caller }, state.instant());
  }
  return null;
};
