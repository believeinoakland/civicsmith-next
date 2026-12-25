// What standing acts hang on the alarm: the stops still to be written to their bundles, why turns pass with none taken,
// and each act's next turn worked out anew once a day. It fetches nothing, so it goes on while fetching is paused.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, type Phase, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type { StandingActsConsumer } from "../contract.ts";
import { recordStop } from "./bundles.ts";
import { must } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { plan, whyNot } from "./schedule.ts";
import { type Held, readable } from "./sight.ts";
import { type ActsState, runIn, setReached } from "./state.ts";
import { ACT } from "./tables.ts";
import { noteIdle } from "./turns.ts";
import { at, DAY, numberOrNull } from "./values.ts";

const PHASE: Phase = must(parsePhase(4), "the phase of the consumer");
/** When every act that stands was last gone over. */
const GONE_OVER = "gone_over";

const oweRecord = sql`SELECT * FROM ${ACT} WHERE recorded = 0 ORDER BY seq LIMIT 200`;

/** The acts whose turn came and was not taken, for a reason not noted yet, and when the next turn of any comes. Why one
 *  does not run is told by nothing, and may have ended by the time it runs again, so it is noted as the turn passes,
 *  once. While fetching is paused nothing is: the pause itself is kept. */
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
function unexplained(state: ActsState): { readonly acts: readonly Held[]; readonly next: number | null } {
  const paused = pauseNow(state);
  if (paused !== null && paused !== "pause_unread") return { acts: [], next: null };
  const [now, kinds] = [state.now(), state.supplied()];
  const acts = state
    .rows(
      sql`SELECT * FROM ${ACT} WHERE due <= ${now} AND idle IS NULL AND kind IN (SELECT value FROM json_each(${kinds})) ORDER BY due`,
    )
    .flatMap((row) => readable(state, row) ?? [])
    .filter((held) => whyNot(state, held).length > 0);
  const after = state.row(
    sql`SELECT MIN(due) AS next FROM ${ACT} WHERE due > ${now} AND idle IS NULL AND kind IN (SELECT value FROM json_each(${kinds}))`,
  );
  return { acts, next: numberOrNull(after?.next) };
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
      const why = row.due !== null && Number(row.due) <= state.now() ? whyNot(state, held) : [];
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
  for (const held of acts) state.write(null, (tx) => noteIdle(tx, held, whyNot(state, held)));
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
