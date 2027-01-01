// What the program proves of a grouping from the cells alone: that it puts next to no rows together, or all of them into one. It
// says nothing of whether the question asks for that.

import type { TableRecipe } from "../contract.ts";
import { type Ready, type Recipe, sameOf } from "./carried-out.ts";

/** `few_together`: nearly every filled cell of the column differs, in all rows that count. `one_group`: all rows that the conditions
 *  keep, so many, have the same cell there. */
export type GroupProof = { readonly is: "few_together" } | { readonly is: "one_group"; readonly rows: number };

/** Of so many cells all have to differ for that, and of `MANY` nine in ten. */
const FEW = 4;
const MANY = 20;

/** The columns of which nearly every cell differs. */
export const unlikeIn = ({ columns }: Ready): ReadonlySet<string> =>
  new Set(
    columns.flatMap(({ letter, filled }) => {
      const many = new Map<string, number>();
      for (const cell of filled) many.set(sameOf(cell), (many.get(sameOf(cell)) ?? 0) + 1);
      const once = [...many.values()].filter((one) => one === 1).length;
      const isSo = filled.length >= MANY ? 10 * once >= 9 * filled.length : once === filled.length;
      return filled.length >= FEW && isSo ? [letter] : [];
    }),
  );
/** How many rows are kept, and how many groups they make. */
function groupsOf({ rows, table }: Ready, group: string, isKept: (row: Ready["rows"][number]) => boolean) {
  const kept = rows.filter(isKept);
  return { rows: kept.length, groups: new Set(kept.map(({ id }) => sameOf(table.cellOf(id, group)))).size };
}

/** Proves it of any grouping of one table, before any name is read: how many groups a "read" leaves can't be told then. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export const groupProofs =
  (ready: Ready, unlike: ReadonlySet<string>) =>
  (group: string, conditions: Pick<Recipe, "always" | "any"> | null): GroupProof | null => {
    if (unlike.has(group)) return { is: "few_together" };
    if (conditions === null) return null;
    const { always, any } = conditions;
    if ([...always, ...any.flat()].some(({ test }) => test === "read")) return null;
    const keeper = ready.conditions.keeper(always, any);
    const { rows, groups } = groupsOf(ready, group, (row) => keeper(row).keeps === true);
    return rows > 1 && groups === 1 ? { is: "one_group", rows } : null;
  };

/** The same of a recipe that was carried out, by the rows that it kept (`TableRecipe.grouping`). */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export function groupingOf(
  ready: Ready,
  unlike: ReadonlySet<string>,
  group: string,
  keeps: ReadonlyMap<string, boolean | null>,
): TableRecipe["grouping"] {
  if (group === "none") return null;
  const made = groupsOf(ready, group, ({ id }) => keeps.get(id) === true);
  return made.rows > 1 && (made.groups === 1 || unlike.has(group)) ? made : null;
}
