// `aspirations-orphans`: what hangs on an aspiration that went with its project. The store clears a project's own rows
// in the purge; what members said of a contact with its aspiration, a dead end met on it in another project, and what a
// goal is under are no project's rows, or another's, and go here. Each step stands alone, so it may be stopped at any
// instant, and what it left is found again from the rows themselves.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { keep, runIn, type State } from "./state.ts";
import { ACT, ASPIRATION, CHANGED, GOAL, WORDS } from "./tables.ts";
import { accept, must } from "./values.ts";

const BATCH = 50;
const DAY = 24 * 60 * 60 * 1000;
const LOOKED = "looked";

/** The acts on an aspiration that is held no more, the oldest first. */
const actsLeft = (state: State): readonly string[] =>
  state
    .rows(
      sql`SELECT c.act FROM ${ACT} c WHERE c.did IN ('judged', 'unjudged', 'dead_end') AND (NOT EXISTS (SELECT 1 FROM ${ASPIRATION} a WHERE a.aspiration = c.thing) OR (c.other IS NOT NULL AND NOT EXISTS (SELECT 1 FROM ${ASPIRATION} a WHERE a.aspiration = c.other))) ORDER BY c.n LIMIT ${BATCH}`,
    )
    .map((row) => String(row.act));
const goalsLeft = (state: State): readonly string[] =>
  state
    .rows(
      sql`SELECT g.goal FROM ${GOAL} g WHERE g.under IS NOT NULL AND NOT EXISTS (SELECT 1 FROM ${ASPIRATION} a WHERE a.aspiration = g.under) ORDER BY g.n LIMIT ${BATCH}`,
    )
    .map((row) => String(row.goal));

/** Whether anything here hangs on an aspiration of a project's, held or gone, and is not that project's own row. */
function isSubject(state: State): boolean {
  const [judged] = state.rows(
    sql`SELECT 1 FROM ${ACT} c LEFT JOIN ${ASPIRATION} a ON a.aspiration = c.thing LEFT JOIN ${ASPIRATION} b ON b.aspiration = c.other WHERE (c.did IN ('judged', 'unjudged') AND (a.aspiration IS NULL OR b.aspiration IS NULL OR a.project IS NOT NULL OR b.project IS NOT NULL)) OR (c.did = 'dead_end' AND (a.aspiration IS NULL OR (a.project IS NOT NULL AND a.project IS NOT c.project))) LIMIT 1`,
  );
  if (judged !== undefined) return true;
  const [under] = state.rows(
    sql`SELECT 1 FROM ${GOAL} g LEFT JOIN ${ASPIRATION} a ON a.aspiration = g.under WHERE g.under IS NOT NULL AND (a.aspiration IS NULL OR a.project IS NOT NULL) LIMIT 1`,
  );
  return under !== undefined;
}
/** When it looks next: a day after it last looked through everything, at once where it never did; `null` with nothing
 *  that could need it. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:aqe6nw — What a consumer costs a team
function looksNext(state: State, now: Instant): Instant | null {
  if (!isSubject(state)) return null;
  const last = state.kept(LOOKED);
  return last === null ? now : instantAt(Date.parse(last) + DAY, "millisecond");
}

export const orphansConsumer = (state: State): ConsumerSpec => ({
  name: "aspirations-orphans",
  // After the packages beneath, whose purges it follows.
  phase: must(parsePhase(6), "the phase"),
  wake: (now) => looksNext(state, now),
  due: (now) => looksNext(state, now),
  holdsItself: false,
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  async run() {
    const acts = actsLeft(state);
    const goals = goalsLeft(state);
    state.transact(null, (tx) => {
      for (const act of acts) {
        runIn(tx, sql`DELETE FROM ${WORDS} WHERE act = ${act}`);
        runIn(tx, sql`DELETE FROM ${CHANGED} WHERE act = ${act}`);
        runIn(tx, sql`DELETE FROM ${ACT} WHERE act = ${act}`);
      }
      for (const goal of goals) runIn(tx, sql`UPDATE ${GOAL} SET under = NULL WHERE goal = ${goal}`);
      return accept(true);
    });
    // canon:18rb1g — The marker that says a piece of work is complete is written last
    if (acts.length < BATCH && goals.length < BATCH)
      state.transact(null, (tx) => accept(keep(tx, LOOKED, state.instant())));
    return { endedRows: acts.length + goals.length > 0 };
  },
});
