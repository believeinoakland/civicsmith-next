// A recipe carried out again: taken back out of a result, where it has the program's names and the places of columns, and carried
// out on any table that has those columns. Nobody is asked anything.

import type { CameOut, NotCarried, ProposedRecipe, TableRow } from "../contract.ts";
import { asWritten } from "./as-written.ts";
import { outOf, type Ready, type Recipe, readyOf } from "./carried-out.ts";
import { limitTaken, type NameKept } from "./conditions.ts";
import { areAllRead, namesToRead } from "./names-to-read.ts";
import { tableOf } from "./table.ts";

/** The letter of a column by its place. */
export function letterOf({ columns }: Ready, column: number): string {
  const letter = columns[column]?.letter;
  if (letter === undefined) throw new Error("the recipe goes by a column that the table hasn't");
  return letter;
}
/** The recipe of a result, as it is carried out. */
export function recipeTaken(ready: Ready, recipe: ProposedRecipe): Recipe {
  const { conditions } = ready;
  const letterOrNone = (column: number | null): string => (column === null ? "none" : letterOf(ready, column));
  return {
    always: recipe.always.map((one) => conditions.taken(one)),
    any: recipe.any.map((some) => some.map((one) => conditions.taken(one))),
    ...{ group: letterOrNone(recipe.group), take: recipe.take, of: letterOrNone(recipe.of) },
    limit: recipe.limit === null ? "none" : limitTaken(recipe.limit),
    sort: recipe.sort === "result" ? "result" : letterOrNone(recipe.sort),
    ...{ order: recipe.order ?? "none", most: recipe.most ?? "none" },
  };
}
/** What comes out of a recipe by what was said of names: nothing while one that hangs on it has no answer. */
export const outBy = (ready: Ready, recipe: Recipe, names: NameKept) =>
  outOf(ready, recipe, areAllRead(namesToRead(ready, recipe), names) ? names : null);

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export function carriedOut(
  { headings, rows }: { readonly headings: readonly string[]; readonly rows: readonly TableRow[] },
  recipe: ProposedRecipe,
  keeps: (column: number, looksFor: string, cell: string) => boolean | null,
): { readonly came: CameOut | null; readonly notCarried: NotCarried | null } {
  const table = tableOf(
    headings,
    rows.map(({ cells }) => cells),
  );
  const ready = readyOf(table);
  const own = recipeTaken(ready, recipe);
  const placeOf = (column: string): number => table.columns.findIndex(({ letter }) => letter === column);
  const { came, notCarried } = outBy(ready, own, (column, looksFor, name) => keeps(placeOf(column), looksFor, name));
  return { came: came === null ? null : asWritten(table, rows).cameOf(came, own), notCarried };
}
