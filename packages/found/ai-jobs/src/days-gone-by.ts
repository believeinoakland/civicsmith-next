// The days that a table's recipe goes by, and what comes out of the same recipe by every other column of days. A heading may
// mislead an AI, so that the wrong one of two days looks right in all else (item 1370). Nobody is asked anything, and nothing is
// kept: it is worked out from what came out and the table, as often as somebody wants to know.

import { inLine } from "@civicsmith/found-ai-exchange";
import type { DaysSaid, DaysShown, DaysToGoBy, TableRecipe, TableRow } from "../contract.ts";
import { asWritten } from "./as-written.ts";
import { outOf, type Ready, type Recipe, readyOf, sameOf, spanOf, type Worked } from "./carried-out.ts";
import { type Condition, limitTaken } from "./conditions.ts";
import { areAllRead, namesKept, namesToRead } from "./names-to-read.ts";
import { tableOf } from "./table.ts";

/** What came out, line by line: each by what is the same row, group or name, however it is written, with its figure. */
type Lines = readonly (readonly [key: string, figure: string])[];
function linesOf({ table }: Ready, { group, of }: Recipe, came: Worked["came"]): Lines {
  if (came === null) return [];
  const letter = { figure: null, rows: null, groups: group, names: of }[came.is];
  return came.lines.map(({ row, figure }) => [
    came.is === "figure" ? "" : letter === null ? row : sameOf(table.cellOf(row, letter)),
    // "$10" and "$10.00" are one amount.
    (figure ?? "").replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, ""),
  ]);
}
/** Whether two outcomes are the same figure, groups, names or rows, in the same order. */
const sameOutcome = (one: Lines, other: Lines): boolean => JSON.stringify(one) === JSON.stringify(other);

/** The recipe with one column for another, wherever it goes by it. */
function withColumn(recipe: Recipe, from: string, to: string): Recipe {
  const put = (letter: string): string => (letter === from ? to : letter);
  const placed = (some: readonly Condition[]): readonly Condition[] =>
    some.map((one) => ({ ...one, column: put(one.column) }));
  return {
    ...{ ...recipe, always: placed(recipe.always), any: recipe.any.map(placed) },
    ...{ group: put(recipe.group), of: put(recipe.of), sort: put(recipe.sort) },
  };
}
/** The places of a recipe that name a column. */
function saidOf(recipe: NonNullable<TableRecipe["recipe"]>, column: number): readonly DaysSaid[] {
  const placesIn = (some: readonly { readonly column: number }[]): readonly number[] =>
    some.flatMap((one, place) => (one.column === column ? [place] : []));
  return [
    ...placesIn(recipe.always).map((condition) => ({ part: "always", condition }) as const),
    ...recipe.any.flatMap((some, group) =>
      placesIn(some).map((condition) => ({ part: "any", group, condition }) as const),
    ),
    ...(["group", "of", "sort"] as const).flatMap((part) => (recipe[part] === column ? [{ part }] : [])),
  ];
}

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
export function daysToGoBy(
  { recipe, came, days, read }: Pick<TableRecipe, "recipe" | "came" | "days" | "read">,
  { headings, rows }: { readonly headings: readonly string[]; readonly rows: readonly TableRow[] },
): readonly DaysToGoBy[] {
  if (recipe === null || came === null || days.length === 0) return [];
  const table = tableOf(
    headings,
    rows.map(({ cells }) => cells),
  );
  const ready = readyOf(table);
  const { conditions, columns } = ready;
  const { writtenAt, cameOf } = asWritten(table, rows);
  const letterOf = (column: number): string => {
    const letter = columns[column]?.letter;
    if (letter === undefined) throw new Error("the recipe goes by a column that the table hasn't");
    return letter;
  };
  const letterOrNone = (column: number | null): string => (column === null ? "none" : letterOf(column));
  const own: Recipe = {
    always: recipe.always.map((one) => conditions.taken(one)),
    any: recipe.any.map((some) => some.map((one) => conditions.taken(one))),
    ...{ group: letterOrNone(recipe.group), take: recipe.take, of: letterOrNone(recipe.of) },
    limit: recipe.limit === null ? "none" : limitTaken(recipe.limit),
    sort: recipe.sort === "result" ? "result" : letterOrNone(recipe.sort),
    ...{ order: recipe.order ?? "none", most: recipe.most ?? "none" },
  };
  const names = namesKept(
    read.flatMap(({ column, looksFor, cells }) =>
      cells.map(({ cell, keeps }) => ({
        ...{ column: letterOf(column), looksFor: looksFor.byAi, name: inLine(cell), keeps },
      })),
    ),
  );
  /** What comes out of a recipe as it is shown, and its figures without any left out. */
  function outcome(one: Recipe) {
    const out = outOf(ready, one, areAllRead(namesToRead(ready, one), names) ? names : null);
    const whole =
      out.came === null || (one.take !== "sum" && one.take !== "count")
        ? null
        : outOf(ready, { ...one, limit: "none", sort: "none", order: "none", most: "none" }, names).came;
    return { ...out, shown: linesOf(ready, one, out.came), figures: whole && new Map(linesOf(ready, one, whole)) };
  }
  const shownOf = (column: number, span: DaysShown["span"], out: Worked["came"]): DaysShown => {
    const cells = (out?.lines ?? []).map(({ row }) => writtenAt(row, letterOf(column)));
    return { column, span, example: cells.find((cell) => inLine(cell) !== "") ?? span[0] };
  };
  const now = outcome(own);
  return days.map(({ column, span, cells }) => ({
    ...shownOf(column, span, now.came),
    stands: { rows: cells.map(({ row }) => row), said: saidOf(recipe, column) },
    others: columns.flatMap((facts, place) => {
      const otherSpan = place === column ? null : spanOf(facts);
      if (otherSpan === null) return [];
      const one = withColumn(own, letterOf(column), facts.letter);
      const other = outcome(one);
      const { figures } = other;
      const groups = [...now.shown, ...other.shown].map(([key]) => key);
      return [
        {
          ...shownOf(place, otherSpan, other.came),
          came: other.came === null ? null : cameOf(other.came, one),
          notCarried: other.notCarried,
          isSame: other.came === null ? null : sameOutcome(now.shown, other.shown),
          isOtherFigure: figures === null ? null : groups.some((key) => now.figures?.get(key) !== figures.get(key)),
        },
      ];
    }),
  }));
}
