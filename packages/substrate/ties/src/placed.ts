// Which placement stands at a target in a theme, for a call. A hunch that the assistant proposed in a run over a project
// is that project's alone, so several may stand at one target: a call is told of one at most, and every read and act of
// ties asks here which.
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import { proposalsTold, type SetAside, type Uptake } from "@civicsmith/kernel-work";
import { THEME_FREE_WORDS } from "./declare.ts";
import { type TiesState, text, textOrNull } from "./state.ts";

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

/** How a hunch had been set aside before it was taken up, as its row keeps it: by whom, when and why. */
export type Aside = { readonly by: string; readonly at: Instant; readonly reason: string | null };

/** What tells each placement's row of one answer to a call that may be told of it: a machine's note, and why its hunch
 *  was set aside, only where the call may see all that the run which proposed it had read by then. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function wordsTold(state: TiesState, ctx: CallContext): (row: Row) => Row {
  const told = proposalsTold(state.work, ctx, THEME_FREE_WORDS);
  return (row) => {
    if (row.proposal === null) return row;
    const made = {
      by: text(row.proposed_by),
      machine: Number(row.machine) === 1,
      at: text(row.proposed_at) as Instant,
    };
    const taken = row.uptake === null ? null : (JSON.parse(text(row.uptake)) as Uptake<JsonValue>);
    const isRejected = row.standing === "hunch" && row.ended === "rejected";
    const aside = isRejected
      ? { by: row.ended_by, at: row.ended_at, reason: textOrNull(row.ended_reason) }
      : row.aside === null
        ? null
        : (JSON.parse(text(row.aside)) as Aside);
    const held = { proposal: { note: textOrNull(row.proposal_note) }, aside: aside as SetAside | null };
    const one = told(made, held, taken);
    if (one === held || one === null) return row;
    return {
      ...row,
      proposal_note: one.proposal.note,
      ...(isRejected ? { ended_reason: one.aside?.reason ?? null } : one.aside && { aside: JSON.stringify(one.aside) }),
    };
  };
}
