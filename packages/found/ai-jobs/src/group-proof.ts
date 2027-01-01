// What the program proves of a grouping from the cells alone: that it puts next to no rows together, or all of them into one. It
// says nothing of whether the question asks for that.

import { type Ready, type Recipe, sameOf } from "./carried-out.ts";
import type { NameKept } from "./conditions.ts";

/** `few_together`: nearly every filled cell of the column differs, in all rows that count. `one_group`: all rows that the conditions
 *  keep, so many, have the same cell there. */
export type GroupProof = { readonly is: "few_together" } | { readonly is: "one_group"; readonly rows: number };

/** Of so many cells all have to differ for that, and of `MANY` nine in ten. */
const FEW = 4;
const MANY = 20;

/** Proves it of any grouping of one table. `names`: what was said of the names that a "read" looks at. Without them, how many groups
 *  such a condition leaves can't be told. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export function groupProofs(ready: Ready) {
  /** The columns of which nearly every cell differs. */
  const unlike = new Set(
    ready.columns.flatMap(({ letter, filled }) => {
      const many = new Map<string, number>();
      for (const cell of filled) many.set(sameOf(cell), (many.get(sameOf(cell)) ?? 0) + 1);
      const once = [...many.values()].filter((one) => one === 1).length;
      const isSo = filled.length >= MANY ? 10 * once >= 9 * filled.length : once === filled.length;
      return filled.length >= FEW && isSo ? [letter] : [];
    }),
  );
  return (
    group: string,
    conditions: Pick<Recipe, "always" | "any"> | null,
    names: NameKept | null = null,
  ): GroupProof | null => {
    if (unlike.has(group)) return { is: "few_together" };
    if (conditions === null) return null;
    const { always, any } = conditions;
    if (names === null && [...always, ...any.flat()].some(({ test }) => test === "read")) return null;
    const keeper = ready.conditions.keeper(always, any, names ?? undefined);
    const kept = ready.rows.filter((row) => keeper(row).keeps === true);
    const cells = new Set(kept.map(({ id }) => sameOf(ready.table.cellOf(id, group))));
    return kept.length > 1 && cells.size === 1 ? { is: "one_group", rows: kept.length } : null;
  };
}
