// What standing acts hang on the alarm: the stops still to be written to their bundles, why turns pass with none taken,
// and each act's next turn worked out anew once a day. It fetches nothing, so it goes on while fetching is paused.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, type Phase, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type { NotRunning, StandingActsConsumer } from "../contract.ts";
import { recordStop } from "./bundles.ts";
import { noteIdle, passesNext } from "./missed.ts";
import { must } from "./outcome.ts";
import { plan } from "./planning.ts";
import { hasEnded, whyNot } from "./schedule.ts";
import { type Held, readable } from "./sight.ts";
import { type ActsState, runIn, setReached } from "./state.ts";
import { ACT } from "./tables.ts";
import { at, DAY, numberOrNull } from "./values.ts";

const PHASE: Phase = must(parsePhase(4), "the phase of the consumer");
/** When every act that stands was last gone over. */
const GONE_OVER = "gone_over";

const oweRecord = sql`SELECT * FROM ${ACT} WHERE recorded = 0 ORDER BY seq LIMIT 200`;

/** The acts a turn of which passes now with none taken, each with why, and when the next of any passes. Nothing tells
 *  why one does not run, and that may have ended by the time it runs again, so it is asked as each turn passes, while
 *  fetching is paused too. One that runs is let be: its turn is about to be taken. */
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
function unexplained(state: ActsState): { readonly acts: readonly Passing[]; readonly next: number | null } {
  const [now, kinds] = [state.now(), state.supplied()];
  const acts = state
    .rows(
      sql`SELECT * FROM ${ACT} WHERE ask_ms <= ${now} AND kind IN (SELECT value FROM json_each(${kinds})) ORDER BY ask_ms, seq`,
    )
    .flatMap((row) => (hasEnded(state, row) ? [] : (readable(state, row) ?? [])))
    .map((held) => ({ held, why: whyNot(state, held) }))
    .filter(({ why }) => why.length > 0);
  const after = state.row(
    sql`SELECT MIN(ask_ms) AS next FROM ${ACT} WHERE ask_ms > ${now} AND kind IN (SELECT value FROM json_each(${kinds}))`,
  );
  return { acts, next: numberOrNull(after?.next) };
}
type Passing = { readonly held: Held; readonly why: readonly NotRunning[] };

/** Notes why a turn passes, and when that is to be asked again. */
function notePassing(state: ActsState, { held, why }: Passing): void {
  state.write(null, (tx) => {
    noteIdle(tx, held, why);
    runIn(tx, sql`UPDATE ${ACT} SET ask_ms = ${passesNext(state, held.row)} WHERE act = ${held.act.act}`);
  });
}

const goneOverNext = (state: ActsState): number | null => {
  const some = state.row(sql`SELECT 1 AS some FROM ${ACT} WHERE state IN ('standing', 'in_force') LIMIT 1`);
  return some === null ? null : state.reached(GONE_OVER) + DAY;
};

// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function upkeepNext(state: ActsState): Instant | null {
  const now = state.now();
  if (state.row(oweRecord) !== null) return at(now);
  const { acts, next } = unexplained(state);
  if (acts.length > 0) return at(now);
  const times = [next, goneOverNext(state)].filter((one) => one !== null);
  return times.length === 0 ? null : at(Math.min(...times));
}

/** Goes over every act that stands: notes why a turn that came was not taken, and works out the next anew, since what
 *  its kind answers of its pace may have changed with nothing telling of it. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
function goOver(state: ActsState): void {
  for (let from = 0; ; ) {
    const rows = state.rows(
      sql`SELECT * FROM ${ACT} WHERE state IN ('standing', 'in_force') AND kind IN (SELECT value FROM json_each(${state.supplied()})) AND seq > ${from} ORDER BY seq LIMIT 100`,
    );
    for (const row of rows) {
      const held = readable(state, row);
      if (held === null) continue;
      const { act } = held.act;
      const passes = row.due !== null && Number(row.due) <= state.now() && !hasEnded(state, row);
      const why = passes ? whyNot(state, held) : [];
      state.write(null, (tx) => {
        noteIdle(tx, held, why);
        // A browser is read by any act of its member's, which nothing tells of here.
        if (row.blocked !== null && Number(row.blocked) <= state.now() - DAY)
          runIn(tx, sql`UPDATE ${ACT} SET blocked = NULL WHERE act = ${act}`);
        plan(state, tx, act);
      });
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < 100) break;
    from = Number(last.seq);
  }
  state.write(null, (tx) => setReached(tx, GONE_OVER, state.now()));
}

function keepUp(state: ActsState, ctx: CallContext): boolean {
  const owed = state.rows(oweRecord);
  for (const row of owed) state.write(null, (tx) => recordStop(state, tx, ctx, row));
  const { acts } = unexplained(state);
  for (const one of acts) notePassing(state, one);
  const over = goneOverNext(state);
  if (over !== null && over <= state.now()) goOver(state);
  return owed.length + acts.length > 0;
}

// canon:m7q03v — What hangs on the alarm
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const upkeepOf = (state: ActsState): ConsumerSpec => ({
  name: "standing-acts-upkeep" satisfies StandingActsConsumer,
  phase: PHASE,
  holdsItself: false,
  wake: () => upkeepNext(state),
  due: () => upkeepNext(state),
  run: async (ctx) => ({ endedRows: keepUp(state, ctx) }),
});
