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

/** Something worked out for a page: where it stands among the rest, by a text that sorts and that nothing else on the
 *  page has; and every id it was read from. */
export type Placed<T> = { readonly place: string; readonly item: T; readonly names: readonly Id<string>[] };
/** A page of what is worked out at each reading, in order of place. The position is the place of the last one given, so
 *  that a page goes on though what stood there is gone, and tells of nothing that isn't on the page it came with. */
export function inPlaces<T>(
  eyes: Eyes,
  all: readonly Placed<T>[],
  asked: Asked,
  form: RegExp,
): Outcome<ProjectsPage<T>, PositionMalformed> {
  const { after } = asked;
  if (after !== null && !form.test(after)) return refuse("position_malformed");
  const told = all.filter(({ names }) => eyes.tells(names)).sort((a, b) => (a.place < b.place ? -1 : 1));
  const left = told.filter(({ place }) => after === null || place > after);
  const page = left.slice(0, limitOf(asked.limit, PROJECTS_PAGE_MAX));
  const next = left.length > page.length ? (page.at(-1)?.place ?? null) : null;
  return accept({ items: page.map(({ item }) => item), next, ...eyes.left });
}
