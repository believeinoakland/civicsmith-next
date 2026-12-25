// Whose turn has come, in the one order of work; and what became of a turn.
import type { Id } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { ActKindHold, ActTurn, dueActs as DueActs, NotRunning, StandingAct, TurnOf } from "../contract.ts";
import { tellMissed } from "./missed.ts";
import { pauseNow } from "./pausing.ts";
import { plan } from "./planning.ts";
import { isOverdue, whyNot } from "./schedule.ts";
import { type Held, heldAct, readable, stands } from "./sight.ts";
import { type ActsState, asked, KindHold, runIn } from "./state.ts";
import { ACT } from "./tables.ts";
import { at, msOf } from "./values.ts";

// ---- which acts are due ----

/** The acts of a kind that have a turn to come, soonest first. */
function* withTurn(state: ActsState, kind: string): Generator<Row> {
  for (let [due, seq] = [-1, 0]; ; ) {
    const rows = state.rows(
      sql`SELECT * FROM ${ACT} WHERE kind = ${kind} AND due IS NOT NULL AND (due > ${due} OR (due = ${due} AND seq > ${seq})) ORDER BY due, seq LIMIT 100`,
    );
    yield* rows;
    const last = rows.at(-1);
    if (last === undefined || rows.length < 100) return;
    [due, seq] = [Number(last.due), Number(last.seq)];
  }
}

/** Orders due acts: what waited longer than its own interval, then what serves an open gap, then what serves an
 *  aspiration, then the rest; within each, what has waited longest. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function ordered(state: ActsState, due: readonly Held[], most: number): readonly Held[] {
  if (due.length <= most) return due;
  const rank = ({ row, act: { act, project, over } }: Held): number => {
    if (isOverdue(state, row)) return 0;
    const serves = asked(() => state.slots.order?.({ act, project, over }));
    return serves === "objective_gap" ? 1 : serves === "aspiration" ? 2 : 3;
  };
  return due
    .map((held) => ({ held, rank: rank(held) }))
    .sort((a, b) => a.rank - b.rank || Number(a.held.row.due) - Number(b.held.row.due))
    .slice(0, most)
    .map(({ held }) => held);
}

/** One that does not run is passed over: it wants no wake, and whatever sets it going has the alarm armed anew. */
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export function dueActs(hold: ActKindHold, most: number): ReturnType<typeof DueActs> {
  const { state, spec } = KindHold.of(hold);
  if (pauseNow(state) !== null) return { due: [], next: null };
  const now = state.now();
  const due: Held[] = [];
  let next: number | null = null;
  for (const row of withTurn(state, spec.kind)) {
    const isDue = Number(row.due) <= now;
    if (!isDue && due.length > 0) break;
    const held = readable(state, row);
    // What its kind says holds it is asked once its turn has come.
    if (held === null || whyNot(state, held, isDue).length > 0) continue;
    next = isDue ? now : Number(row.due);
    if (!isDue) break;
    due.push(held);
    if (most < 1) break;
  }
  return {
    due: most < 1 ? [] : ordered(state, due, most).map(({ act }) => act),
    next: next === null ? null : at(next),
  };
}

/** What keeps an act from another turn and does not end what it is fetching: the first four fetch asks for itself, and
 *  says which it was; the rest came with the document. */
const GOES_ON: readonly NotRunning[] = [
  "fetching_paused",
  "pause_unread",
  "member_gone",
  "browser_unread",
  "backlog_full",
  "done",
  "unwatchable",
  "meetings_unread",
];

// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export function actFetches(hold: ActKindHold, act: Id<string>): Actor | null {
  const { state, spec } = KindHold.of(hold);
  const held = asked(() => heldAct(state, act));
  if (held === null || held.spec !== spec) return null;
  return whyNot(state, held).every((one) => GOES_ON.includes(one)) ? held.act.behind.member : null;
}

// ---- what became of a turn ----

const isBehind = ({ act: { behind } }: Held, of: StandingAct["behind"]): boolean =>
  behind.member === of.member && behind.since === of.since;

/** Notes on an act's row what became of its turn. */
function noteOutcome(state: ActsState, tx: Transaction, held: Held, of: TurnOf, turn: ActTurn): void {
  const name = held.act.act;
  switch (turn.turn) {
    case "taken": {
      tellMissed(state, tx, held);
      const next = turn.next === null ? null : msOf(turn.next);
      // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
      const isRead = turn.by === held.act.behind.member;
      runIn(
        tx,
        sql`UPDATE ${ACT} SET turned_ms = ${state.now()}, hold_ms = ${next}, blocked = CASE WHEN ${isRead ? 1 : 0} = 1 THEN NULL ELSE blocked END WHERE act = ${name}`,
      );
      return;
    }
    case "put_off":
      runIn(tx, sql`UPDATE ${ACT} SET hold_ms = ${msOf(turn.next)} WHERE act = ${name}`);
      return;
    case "unsent":
      if (isBehind(held, of.behind)) runIn(tx, sql`UPDATE ${ACT} SET blocked = ${state.now()} WHERE act = ${name}`);
      return;
    case "anew":
      return;
  }
}

// canon:5x3e2t — Check a source now
export function noteTurn(hold: ActKindHold, tx: Transaction, of: TurnOf, turn: ActTurn): void {
  const { state, spec } = KindHold.of(hold);
  const held = heldAct(state, of.act);
  if (held === null || held.spec !== spec) return;
  const own = state.join(tx);
  const isSame = stands(held.row) && held.act.standing === of.standing;
  if (isSame) noteOutcome(state, own, held, of, turn);
  if (isSame || turn.turn === "anew") plan(state, own, of.act);
}
