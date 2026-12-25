// The upkeep: once a day, what no member's act does. It finds what is owed from the rows alone, does each piece whole in
// a transaction of its own, and notes that the day's work is done only once all of it is; stopped anywhere, the next
// firing finds the rest.
import { filesArrived } from "@civicsmith/intake-capture";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { endPassed } from "./acts.ts";
import { type KeptFollow, keep, keptRows, type State, today } from "./state.ts";
import { FOLLOWED } from "./tables.ts";
import { accept, must } from "./values.ts";

const DONE = "upkeep";
const DAY = 24 * 60 * 60 * 1000;
const BATCH = 100;
const NAME: import("../contract.ts").FollowUpkeepConsumer = "following-upkeep";

/** Whether there may be anything to keep up: something followed, or a document that a policy may rest on. Nothing wakes
 *  this package for a policy newly declared, so a team that holds a document is looked at daily. */
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:aqe6nw — What a consumer costs a team
const isWanted = (state: State): boolean =>
  state.rows(sql`SELECT 1 FROM ${FOLLOWED} LIMIT 1`).length > 0 ||
  filesArrived(state.given.capturing, null, 1).files.length > 0;

/** The instant from which the next day's upkeep is due. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
const nextUpkeep = (state: State, now: Instant): Instant | null => {
  if (!isWanted(state)) return null;
  const done = state.kept(DONE);
  return done === null ? now : instantAt(Date.parse(done) + DAY, "millisecond");
};

/** Records as ended each follow whose last day has passed, a batch at a time, and answers whether it was all. */
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
function endFollows(state: State): { readonly ended: number; readonly isAll: boolean } {
  const passed = keptRows(
    state,
    sql`SELECT * FROM ${FOLLOWED} WHERE kind = 'follow' AND state = 'standing' AND until_day < ${today(state)} ORDER BY id LIMIT ${BATCH}`,
  ) as readonly KeptFollow[];
  for (const kept of passed)
    state.transact(null, (tx) => {
      endPassed(state, tx, kept);
      return accept(true);
    });
  return { ended: passed.length, isAll: passed.length < BATCH };
}

// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const upkeepConsumer = (state: State): ConsumerSpec => ({
  name: NAME,
  // After the readings, whose turns a move of the day before has settled already.
  phase: must(parsePhase(7), "the phase"),
  wake: (now) => nextUpkeep(state, now),
  due: (now) => nextUpkeep(state, now),
  holdsItself: false,
  async run(_ctx, began) {
    const { ended, isAll } = endFollows(state);
    if (isAll) state.transact(null, (tx) => accept(keep(tx, DONE, began)));
    return { endedRows: ended > 0 };
  },
});
