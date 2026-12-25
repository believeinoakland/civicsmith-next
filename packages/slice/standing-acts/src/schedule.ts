// Whether an act runs, and every reason why not, worked out at each read from its owners' durable state; and its next
// turn, kept on its row by `planning.ts`, as it is told.
import type { Row } from "@civicsmith/kernel-store";
import type { NotRunning, Running, StandingAct, StandingActs } from "../contract.ts";
import { pauseNow } from "./pausing.ts";
import { actRow, type Held, readable, stands } from "./sight.ts";
import { ActsState, asked } from "./state.ts";
import { at, isSet } from "./values.ts";

export const hasEnded = (state: ActsState, row: Row): boolean =>
  row.ended_ms !== null && Number(row.ended_ms) <= state.now();

/** Whether an act has a turn of its own to come, whatever keeps it from it now: it stands, its last day has not passed,
 *  and it does not have already the one document it asked for once. */
export const looksItself = (state: ActsState, { row }: Held): boolean =>
  stands(row) && !hasEnded(state, row) && row.never !== "done";

// ---- whether it runs ----

/** Whether a project's standing keeps an act from running. An unfilled or unreadable slot never lets one run. */
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
function projectStops(state: ActsState, { act, spec }: Held): NotRunning | null {
  const { project } = act;
  if (project === null) return null;
  const waits = asked(() => spec.withProject(act));
  if (waits !== true) return waits === null ? "project_unread" : null;
  switch (asked(() => state.slots.standing?.(project))) {
    case "open":
      return null;
    case "closed":
      return "project_closed";
    case "deactivated":
      return "project_deactivated";
    default:
      return "project_unread";
  }
}

/** What its kind says holds an act besides, whose being unreadable holds it too. */
// canon:4r17eb — A sweep at or over its backlog ceiling is held, and an unreadable backlog counts as over it
function heldBy({ act, spec }: Held): NotRunning | null {
  try {
    return spec.holds(act);
  } catch {
    return "backlog_unread";
  }
}

/** Every reason an act does not run now; but what its kind says holds it, where `counting` is `false`, since that may
 *  be dear to tell. */
export function whyNot(state: ActsState, held: Held, counting = true): readonly NotRunning[] {
  const { row, act } = held;
  const why: NotRunning[] = [];
  const paused = pauseNow(state);
  if (paused !== null) why.push(paused === "pause_unread" ? paused : "fetching_paused");
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  if (act.behind.active !== true) why.push("member_gone");
  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  if (row.blocked !== null) why.push("browser_unread");
  if (!stands(row)) why.push(act.kind === "sweep" ? "not_in_force" : "stopped");
  if (hasEnded(state, row)) why.push("ended");
  if (row.never === "unwatchable") why.push("unwatchable");
  if (isSet(row.untold)) why.push("meetings_unread");
  if (row.never === "done") why.push("done");
  const project = projectStops(state, held);
  if (project !== null) why.push(project);
  const holds = counting && stands(row) ? heldBy(held) : null;
  if (holds !== null) why.push(holds);
  return why;
}

/** An act's next turn as it is told: none once its last day has passed. */
const dueOf = (state: ActsState, row: Row): number | null =>
  row.due === null || hasEnded(state, row) ? null : Number(row.due);

/** Whether an act's turn has waited longer than one whole interval of its own. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export function isOverdue(state: ActsState, row: Row): boolean {
  const due = dueOf(state, row);
  return due !== null && row.every_ms !== null && state.now() - due > Number(row.every_ms);
}

export function actRunning(acts: StandingActs, { act }: StandingAct): Running {
  const state = ActsState.of(acts);
  const row = actRow(state, act);
  const held = row === null ? null : readable(state, row);
  // One removed since it was answered runs no more.
  if (held === null) return { next: null, due: false, overdue: false, runs: false, why: ["stopped"] };
  const due = dueOf(state, held.row);
  const turn = {
    next: due === null ? null : at(due),
    due: due !== null && due <= state.now(),
    overdue: isOverdue(state, held.row),
  };
  const [first, ...more] = whyNot(state, held);
  return first === undefined ? { ...turn, runs: true } : { ...turn, runs: false, why: [first, ...more] };
}
