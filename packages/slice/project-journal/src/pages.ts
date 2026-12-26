// The pages of the lists. A position is the record's own for this package (`positionShown`), which tells neither the
// order of what it stands for nor how many were passed over.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { positionRead, positionShown } from "@civicsmith/kernel-record";
import { PROJECTS_PAGE_MAX } from "@civicsmith/slice-project-stances";
import type { State } from "./state.ts";
import { accept, limitOf, refuse } from "./values.ts";

/** One entry of a list, which the call may see: its order, a whole number from 0 that no other entry has, and what is
 *  answered of it, made for those of the page alone. */
export type Entry<T> = { readonly order: number; readonly make: () => T };

/** One page of entries given in the order they are read, that order rising or falling through all of them. */
export function pageOf<T>(
  state: State,
  project: Id<string>,
  runs: "rising" | "falling",
  entries: readonly Entry<T>[],
  { after, limit }: { readonly after: string | null; readonly limit: number },
): Outcome<{ readonly items: readonly T[]; readonly next: string | null }, "position_malformed"> {
  const record = state.record(project);
  let rest = entries;
  if (after !== null) {
    const from = /^[0-9]{1,16}$/u.test(after) ? positionRead(record, Number(after)) : null;
    if (from === null) return refuse("position_malformed");
    rest = entries.filter(({ order }) => (runs === "rising" ? order > from : order < from));
  }
  const page = rest.slice(0, limitOf(limit, PROJECTS_PAGE_MAX));
  const last = page.at(-1);
  const next = last === undefined || page.length === rest.length ? null : positionShown(record, last.order);
  return accept({ items: page.map(({ make }) => make()), next: next === null ? null : String(next) });
}
/** An order made of an act's place and which of that act's things it is, so that of one act the first comes first where
 *  the later acts do. */
export const orderOf = (n: number, at = 0): number => {
  if (at >= WITHIN) throw new TypeError("project-journal: an act has more things than an order tells apart");
  return n * WITHIN + (WITHIN - 1 - at);
};
/** More than any act has things, one that brings a whole selection from another project among them. */
const WITHIN = 10_000;
