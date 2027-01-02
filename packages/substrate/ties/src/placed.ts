// Which placement stands at a target in a theme, for a call, and what of it is told. A hunch that the assistant proposed is
// there for those alone who see its run's project and all that the run had read, so several may stand at one target: a
// call is told of one at most, and every read and act of ties asks here which.
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import { proposalsTold, type SetAside, type Uptake } from "@civicsmith/kernel-work";
import { THEME_FREE_WORDS } from "./declare.ts";
import { type TiesState, text, textOrNull } from "./state.ts";

/** Whether a call sees a project in full. */
export const seesProject = ({ sight }: CallContext, project: string): boolean =>
  sight.projects === "all" || (sight.projects as readonly string[]).includes(project);

/** How a hunch had been set aside before it was taken up, as its row keeps it: by whom, when and why. */
export type Aside = { readonly by: string; readonly at: Instant; readonly reason: string | null };

/** That a member took a hunch up by placing its target themselves: its note stays the machine's. */
const PLACED: Uptake<JsonValue> = { uptake: "own_words", content: null };

/** What tells a placement's row to a call: `null` where there is none to it; a hunch's `as` it was before a member took
 *  it up, where that is asked. */
export type Tells = (row: Row, as?: "hunch") => Row | null;
/** What tells the placements of one answer to a call. A membership is the team's. A hunch is its run's project's until a
 *  member takes it up, and, of a machine's, there for those alone who may see all that the run which proposed it had read
 *  by then; to whom alone a machine's note, and why its hunch was set aside, are told whatever became of it. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function telling(state: TiesState, ctx: CallContext): Tells {
  const told = proposalsTold(state.work, ctx, THEME_FREE_WORDS);
  return (row, as) => {
    const isMember = row.standing === "member";
    if ((as === "hunch" || !isMember) && row.project !== null && !seesProject(ctx, text(row.project))) return null;
    if (row.proposal === null) return row;
    const made = {
      by: text(row.proposed_by),
      machine: Number(row.machine) === 1,
      at: text(row.proposed_at) as Instant,
    };
    const taken = row.uptake === null ? null : (JSON.parse(text(row.uptake)) as Uptake<JsonValue>);
    const isRejected = !isMember && row.ended === "rejected";
    const aside = isRejected
      ? { by: row.ended_by, at: row.ended_at, reason: textOrNull(row.ended_reason) }
      : row.aside === null
        ? null
        : (JSON.parse(text(row.aside)) as Aside);
    const held = { proposal: { note: textOrNull(row.proposal_note) }, aside: aside as SetAside | null };
    const one = told(made, held, taken ?? (isMember ? PLACED : null));
    if (one === held) return row;
    if (one === null) return null;
    return {
      ...row,
      proposal_note: one.proposal.note,
      ...(isRejected ? { ended_reason: one.aside?.reason ?? null } : one.aside && { aside: JSON.stringify(one.aside) }),
    };
  };
}

/** Of placements that have not ended, in the order made and of any targets, those that stand for the call, in that
 *  order: at each target the membership, or where there is none the first hunch it may be told of. */
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export function standingFor(tells: Tells, rows: readonly Row[]): readonly Row[] {
  const at = new Map<string, Row>();
  for (const row of rows) {
    const target = `${text(row.theme)}:${text(row.target_key)}`;
    const first = at.get(target);
    if ((first === undefined || (first.standing !== "member" && row.standing === "member")) && tells(row) !== null)
      at.set(target, row);
  }
  return rows.filter((row) => at.get(`${text(row.theme)}:${text(row.target_key)}`) === row);
}
