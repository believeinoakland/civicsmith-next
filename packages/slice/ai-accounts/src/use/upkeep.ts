// What the upkeep does of the use of accounts: it takes out what names a project that was purged. Room is held only until
// its instant, so a step cut short gives its room back with nothing written here.
import type { ProjectId } from "@civicsmith/kernel-authority";
import { sql } from "@civicsmith/kernel-store";
import { DAY_MS } from "../instants.ts";
import { keyOf } from "../owners.ts";
import { MACHINE } from "../running.ts";
import type { UseState } from "./state.ts";
import { EXPLORE_ASK, USE_HOLD } from "./tables.ts";

/** When it next has something to do, given when the upkeep last ran, or `null`: once a day while a project is named,
 *  since nothing tells this package that one was purged. */
export function nextForgetting(state: UseState, ran: number | null): number | null {
  const isNamed =
    state.row(
      sql`SELECT 1 AS held WHERE EXISTS (SELECT 1 FROM ${USE_HOLD} WHERE project IS NOT NULL)
        OR EXISTS (SELECT 1 FROM ${USE_HOLD} WHERE owner >= ${"project:"} AND owner < ${"project;"})
        OR EXISTS (SELECT 1 FROM ${EXPLORE_ASK} WHERE project IS NOT NULL)`,
    ) !== null;
  if (!isNamed) return null;
  return ran === null ? 0 : ran + DAY_MS;
}

/** Does away with what names a project that is no more. The calls its account paid for, or that were made in it, stay
 *  as each member's own use. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export function forgetPurged(state: UseState): void {
  for (const project of projectsNamed(state)) {
    if (state.given.projects(project) !== null) continue;
    state.write(MACHINE, (put) => {
      // Its question was put to whoever's account; without its project it would read as one administrators may see. A
      // project's own account is only ever asked of questions in that project.
      put(sql`DELETE FROM ${EXPLORE_ASK} WHERE project = ${project}`);
      put(sql`DELETE FROM ${USE_HOLD} WHERE owner = ${keyOf({ kind: "project", project })}`);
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
