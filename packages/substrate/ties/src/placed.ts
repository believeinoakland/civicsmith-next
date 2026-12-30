// Which placement stands at a target in a theme, for a call. A hunch that the assistant proposed in a run over a project
// is that project's alone, so several may stand at one target: a call is told of one at most, and every read and act of
// ties asks here which.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import { text } from "./state.ts";

/** Whether a call sees a project in full. */
export const seesProject = ({ sight }: CallContext, project: string): boolean =>
  sight.projects === "all" || (sight.projects as readonly string[]).includes(project);

/** Whether the call may be told of a placement: a membership is the team's, and a hunch is its run's project's until a
 *  member takes it up. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const isToldOf = (ctx: CallContext, { standing, project }: Row): boolean =>
  standing === "member" || project === null || seesProject(ctx, text(project));

/** Of placements that have not ended, in the order made and of any targets, those that stand for the call, in that
 *  order: at each target the membership, or where there is none the first hunch it may be told of. */
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export function standingFor(ctx: CallContext, rows: readonly Row[]): readonly Row[] {
  const at = new Map<string, Row>();
  for (const row of rows) {
    const target = `${text(row.theme)}:${text(row.target_key)}`;
    const first = at.get(target);
    if (isToldOf(ctx, row) && (first === undefined || (first.standing !== "member" && row.standing === "member")))
      at.set(target, row);
  }
  return rows.filter((row) => at.get(`${text(row.theme)}:${text(row.target_key)}`) === row);
}
