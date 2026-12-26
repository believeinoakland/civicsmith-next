// Pages of this package's own acts. A position is as opaque as `kernel/record` makes it, and tells nothing of what was
// left out.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { positionRead, positionShown } from "@civicsmith/kernel-record";
import { type PositionMalformed, PROJECTS_PAGE_MAX, type ProjectsPage } from "@civicsmith/slice-project-stances";
import type { Eyes } from "./eyes.ts";
import type { State } from "./state.ts";
import { accept, limitOf, refuse } from "./values.ts";

export type Asked = { readonly after: string | null; readonly limit: number };

/** The place a position names, below which the page begins, or that it is none. */
function placeOf(state: State, project: Id<string>, after: string | null): Outcome<number, PositionMalformed> {
  if (after === null) return accept(Number.POSITIVE_INFINITY);
  const place = /^\d{1,16}$/.test(after) ? positionRead(state.record(project), Number(after)) : null;
  return place === null ? refuse("position_malformed") : accept(place);
}

/** A page of acts, newest first: each as `shown` gives it, `null` for one that is left out, whose reason the eyes keep.
 *  It is filled past what is left out, so that its length tells nothing of that. */
export function pageOf<A extends { readonly n: number }, T>(
  eyes: Eyes,
  acts: readonly A[],
  asked: Asked,
  shown: (act: A) => T | null,
): Outcome<ProjectsPage<T>, PositionMalformed> {
  const { state, project } = eyes;
  const before = placeOf(state, project, asked.after);
  if (!before.ok) return before;
  const limit = limitOf(asked.limit, PROJECTS_PAGE_MAX);
  const items: { readonly n: number; readonly item: T }[] = [];
  for (const act of acts.filter(({ n }) => n < before.value).sort((a, b) => b.n - a.n)) {
    const item = shown(act);
    if (item !== null) items.push({ n: act.n, item });
    if (items.length > limit) break;
  }
  const page = items.slice(0, limit);
  const last = page.at(-1);
  const next = items.length > limit && last !== undefined ? positionShown(state.record(project), last.n) : null;
  return accept({ items: page.map(({ item }) => item), next: next === null ? null : String(next), ...eyes.left });
}
