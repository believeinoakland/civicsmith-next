// A page of a list in one project, and its positions, which tell nothing of what a page passed over.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { positionRead, positionShown } from "@civicsmith/kernel-record";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { accept, limitOf, refuse } from "./values.ts";

export const PROJECTS_PAGE_MAX: typeof C.PROJECTS_PAGE_MAX = 200;
export type PageAsked = { readonly after: string | null; readonly limit: number };

export const placeShown = (state: State, project: Id<string>, n: number): string =>
  String(positionShown(state.record(project), n));
/** The place in a project's order that a position stands for; `null` for the start. */
export function placeRead(
  state: State,
  project: Id<string>,
  position: string | null,
): Outcome<number | null, C.PositionMalformed> {
  if (position === null) return accept(null);
  const n = /^\d{1,16}$/.test(position) ? positionRead(state.record(project), Number(position)) : null;
  return n === null ? refuse("position_malformed") : accept(n);
}

/** The items after a position, of a list in the order of its items' `n`, rising or falling. The order is asked of the
 *  position and never where its item stood, which may have moved or gone since. A list that can't refuse a position it
 *  never gave begins at the start. */
export function pageAfter<T extends { readonly n: number }>(
  state: State,
  project: Id<string>,
  all: readonly T[],
  order: "rising" | "falling",
  { after, limit }: PageAsked,
): { readonly items: readonly T[]; readonly next: string | null } {
  const read = placeRead(state, project, after);
  const place = read.ok ? read.value : null;
  const left = place === null ? all : all.filter(({ n }) => (order === "rising" ? n > place : n < place));
  const items = left.slice(0, limitOf(limit, PROJECTS_PAGE_MAX));
  const last = items.at(-1);
  return { items, next: last !== undefined && items.length < left.length ? placeShown(state, project, last.n) : null };
}
