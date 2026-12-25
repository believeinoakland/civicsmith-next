// The upkeep, once a day while there is something for it: it sends the counts a team shares, and takes out what names a
// project that was purged. Room is held only until its instant, so a step cut short gives its room back with nothing
// written here.
import type { ProjectId } from "@civicsmith/kernel-authority";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { isSending, sendCounts } from "./counts.ts";
import { DAY_MS, instantOf } from "./instants.ts";
import { mark, setMark } from "./marks.ts";
import { must } from "./outcome.ts";
import { keyOf } from "./owners.ts";
import { MACHINE } from "./running.ts";
import type { UseState } from "./state.ts";
import { EXPLORE_ASK, USE_HOLD } from "./tables.ts";

const PHASE = must(parsePhase(0), "the upkeep's phase");

export function upkeepConsumer(state: UseState): ConsumerSpec {
  const when = (now: Instant): Instant | null => {
    if (!isSending(state) && !isProjectNamed(state)) return null;
    const ran = mark(state, "upkeep_ran");
    return ran === null ? now : instantOf(Math.max(Number(ran) + DAY_MS, Date.parse(now)));
  };
  return {
    name: "ai-use-upkeep",
    phase: PHASE,
    wake: when,
    due: when,
    run: async () => {
      // Marked before anything is done, so one that fails or is cut short waits its turn and never keeps the alarm firing.
      setMark(state, "upkeep_ran", String(state.nowMs()));
      forgetPurged(state);
      await sendCounts(state);
      return { endedRows: false };
    },
    holdsItself: false,
  };
}

/** Whether a project is named here: nothing tells this package that one was purged, so it looks while one is. */
const isProjectNamed = (state: UseState): boolean =>
  state.row(
    sql`SELECT 1 AS held WHERE EXISTS (SELECT 1 FROM ${USE_HOLD} WHERE project IS NOT NULL)
      OR EXISTS (SELECT 1 FROM ${USE_HOLD} WHERE owner >= ${"project:"} AND owner < ${"project;"})
      OR EXISTS (SELECT 1 FROM ${EXPLORE_ASK} WHERE project IS NOT NULL)`,
  ) !== null;

/** Does away with what names a project that is no more. The calls its account paid for, or that were made in it, stay
 *  as each member's own use; and the steps stay without its name, since what they took still counts to their plan's free
 *  amount, and a call reported late to its member. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
function forgetPurged(state: UseState): void {
  for (const project of projectsNamed(state)) {
    if (state.given.projects(project) !== null) continue;
    state.write(MACHINE, (put) => {
      // Its question was put to whoever's account; without its project it would read as one administrators may see. A
      // project's own account is only ever asked of questions in that project.
      put(sql`DELETE FROM ${EXPLORE_ASK} WHERE project = ${project}`);
      put(sql`UPDATE ${USE_HOLD} SET owner = NULL WHERE owner = ${keyOf({ kind: "project", project })}`);
      put(sql`UPDATE ${USE_HOLD} SET project = NULL WHERE project = ${project}`);
    });
  }
}

/** Every project named: as an owner whose account paid, or as where work was done or a question stood, whoever's
 *  paid. */
const projectsNamed = (state: UseState): readonly ProjectId[] =>
  state
    .rows(
      sql`SELECT project FROM ${USE_HOLD} WHERE project IS NOT NULL
        UNION SELECT substr(owner, 9) FROM ${USE_HOLD} WHERE owner >= ${"project:"} AND owner < ${"project;"}
        UNION SELECT project FROM ${EXPLORE_ASK} WHERE project IS NOT NULL`,
    )
    .map((row) => row.project as ProjectId);
