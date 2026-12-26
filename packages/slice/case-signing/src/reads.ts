// The read of a project's signings.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { isSession, positionIn } from "./door.ts";
import { shown, signingsOf } from "./signings.ts";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const CASE_SIGNING_PAGE_MAX: typeof C.CASE_SIGNING_PAGE_MAX = 200;
/** The most items a read gives: a larger limit is read as the most, and one that is no positive whole number as 1. */
export const mostOf = (limit: number): number =>
  Number.isInteger(limit) && limit > 0 ? Math.min(limit, CASE_SIGNING_PAGE_MAX) : 1;

/** A position is the place of the last signing told, among its project's own. */
export async function signingsRun(
  state: State,
  ctx: CallContext,
  { project, after, limit }: { readonly project: string; readonly after: string | null; readonly limit: number },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (positionIn(state, ctx, project) === null) return refuse("project_unknown");
  const all = signingsOf(state, project as Id<string>);
  if (after !== null && !all.some(({ place }) => String(place) === after)) return refuse("position_malformed");
  const older = all.filter(({ place }) => after === null || place < Number(after)).reverse();
  const told = older.slice(0, mostOf(limit));
  return accept({
    items: told.map((signing) => shown(state, ctx, signing)),
    next: told.length < older.length ? String(told.at(-1)?.place) : null,
  });
}
