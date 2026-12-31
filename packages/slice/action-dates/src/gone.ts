// Who may know that the words of a proposal are held no more, and that somebody removed them: whoever would be told them,
// and whoever did it. To any other it would tell that something was hidden.
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type MadeBy, proposalsTold, type SetAside } from "@civicsmith/kernel-work";
import { ACTION_FREE_WORDS } from "./declare.ts";
import { isToldOf } from "./eyes.ts";
import type { State } from "./state.ts";
import { DEED } from "./tables.ts";
import { jsonOf, textOf } from "./values.ts";

/** What says who is to be told that a proposal's words went, by its row while they stand: the project of the machine's run,
 *  whether a machine made it, and who wrote why it was set aside, `null` where nobody did. */
export const audienceOf = (row: Row) => ({
  project: textOf(row.project),
  machine: Number(row.machine) === 1,
  asideBy: textOf(row.why) === null ? null : jsonOf<Pick<SetAside, "by">>(row.aside).by,
});
export type Audience = ReturnType<typeof audienceOf>;
const ANY_WORDS = { proposal: { why: "any" } };
/** What tells, by its row, whether a call may be told whatever words a proposal holds, or held: all of a member's, and a
 *  machine's by all that its run had read. It goes by no word itself, so that it is answered alike of one with none. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function readingAll(state: State, ctx: CallContext): (row: Row) => boolean {
  const told = proposalsTold(state.given.work, ctx, ACTION_FREE_WORDS);
  return (row) => {
    const made = { by: String(row.by_actor), machine: Number(row.machine) === 1, at: row.at as MadeBy["at"] };
    return isToldOf(ctx, row) && told(made, ANY_WORDS) === ANY_WORDS;
  };
}
/** Whether the call named a proposal and removed what it was told of it, by its row. */
export const removedBy = (state: State, ctx: CallContext, row: Row): boolean =>
  state.rows(
    sql`SELECT 1 FROM ${DEED} WHERE action = ${String(row.action)} AND proposal = ${String(row.proposal)} AND by_actor = ${ctx.caller} LIMIT 1`,
  ).length > 0;
/** Whether anybody named a proposal of a machine's and removed what they were told of it, by its row. */
export const isRemoved = (state: State, row: Row): boolean =>
  state.rows(
    sql`SELECT 1 FROM ${DEED} WHERE action = ${String(row.action)} AND proposal = ${String(row.proposal)} LIMIT 1`,
  ).length > 0;
/** What tells, by its row, whether a call may know that the words of a proposal are held no more: as it would be told them,
 *  or named it and removed them. For any other they are as words that it isn't told, as they are for whoever removed them
 *  along with something else that they named, which told them of none. */
export function wentTo(state: State, ctx: CallContext): (row: Row) => boolean {
  const readsAll = readingAll(state, ctx);
  return (row) => isToldOf(ctx, row) && (readsAll(row) || removedBy(state, ctx, row));
}
/** What tells how a call is told of a line of the history, by its row and that of the proposal it names: `whole`; `act`,
 *  without why it was done; or `null`, not at all. That a machine's words were removed is told whole to whoever would be
 *  told them, and to whoever did it; and without the reason, which may quote them, to whoever had written why the proposal
 *  was set aside, since that went too. To any other it would tell that something was hidden. */
// canon:m3nb22 — A count is a disclosure
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export function removalTo(state: State, ctx: CallContext): (line: Row) => "whole" | "act" | null {
  const readsAll = readingAll(state, ctx);
  return (line) => {
    if (line.by_actor === ctx.caller) return "whole";
    if (!isToldOf(ctx, line)) return null;
    if (line.proposal === null) return "whole";
    const { made_by, made_at, machine, project } = line;
    // Of a proposal whose own row is gone nobody can say any more what its run had read.
    if (made_by !== null && readsAll({ by_actor: made_by, at: made_at, machine, project } as Row)) return "whole";
    return line.aside_by === ctx.caller ? "act" : null;
  };
}
