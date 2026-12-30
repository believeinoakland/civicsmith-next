// The steps of a recipe in words: what each asks of the rows it reads, and, of one that nobody has worked out yet, what
// each reads, since no result stands there to tell it.

import { codeWord } from "@civicsmith/edge-words";
import type { Calculation } from "@civicsmith/substrate-analysis";
import {
  called,
  identifier,
  layout,
  row,
  said,
  strong,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { overSaid } from "./calculation-figures.ts";
import { DAYS_FIELD } from "./calculation-forms.ts";
import { gapless, inLine } from "./parts.ts";

/** How the columns of what is counted, and their values, are told by name; as they are written where nothing tells. */
export type Told = {
  readonly field: (column: string) => View;
  readonly value: (column: string, value: string) => View;
};
const AS_WRITTEN: Told = { field: called, value: (_, value) => called(value) };

type Steps = NonNullable<Calculation["recipe"]>["steps"];
/** A field of what a step reads. What a grouping measured goes by the column it measured, never by the grammar's name. */
// canon:07x2fv — The member works it out, with the method shown and the share with its denominator
function fieldSaid(steps: Steps, from: string, name: string, told = AS_WRITTEN): View {
  const read = steps.find(({ as }) => as === from);
  if (read?.op === "select" || read?.op === "span" || read?.op === "sort")
    return fieldSaid(steps, read.from, name, told);
  if (read?.op !== "group" || read.measure.op !== name) return told.field(name);
  return read.measure.op === "count"
    ? said(codeWord("calc", "count"))
    : fieldSaid(steps, read.from, read.measure.field, told);
}
/** What a step asked of a row, as its recipe has it. */
export const conditionsOf = (
  { recipe }: Pick<Calculation, "recipe">,
  step: string,
  told = AS_WRITTEN,
): readonly ViewPart[] => {
  const steps = recipe?.steps ?? [];
  const one = steps.find(({ as }) => as === step);
  if (one?.op === "select")
    return one.where.map(({ field: name, test, value }) =>
      inLine(
        name === DAYS_FIELD ? said("screen.calculation.days-between") : fieldSaid(steps, one.from, name, told),
        said(`screen.calculation.test-${test}`),
        together(
          ...(Array.isArray(value) ? value : [value]).map((each, nth) =>
            nth === 0
              ? told.value(name, String(each))
              : together(called(test === "between" ? " – " : ", "), told.value(name, String(each))),
          ),
        ),
      ),
    );
  if (one?.op === "span") return [inLine(called(one.start), called(one.end), said(codeWord("calc", one.unit)))];
  if (one?.op === "group")
    return [
      inLine(
        one.measure.op === "count" ? null : fieldSaid(steps, one.from, one.measure.field, told),
        said(codeWord("calc", one.measure.op)),
        together(
          said("screen.calculation.group-by"),
          gapless,
          inLine(one.over === undefined ? null : overSaid(one.over), ...one.by.map((name) => told.field(name))),
        ),
      ),
    ];
  return one?.op === "sum" ? [fieldSaid(steps, one.from, one.field, told)] : [];
};

type Step = Steps[number];
/** What a step reads, by the names that its recipe gives them. */
function readBy(one: Step): readonly string[] {
  switch (one.op) {
    case "difference":
    case "compare":
      return [one.a, one.b];
    case "ratio":
      return [one.numerator, one.denominator];
    case "share":
      return [one.part, one.whole];
    case "round":
      return [one.of];
    case "join":
      return [one.left, one.right];
    default:
      return [one.from];
  }
}
/** To how many places a step rounds, and how. */
const roundingOf = (one: { readonly places?: number; readonly mode?: string }): ViewPart =>
  one.places === undefined
    ? null
    : inLine(
        said({ key: "screen.calculation.step-places", values: { places: one.places } }),
        one.mode === undefined ? null : said(codeWord("calc", one.mode as "half_up")),
      );
/** What else a step does with what it reads, where `conditionsOf` leaves it to the result to tell. */
function restOf(steps: Steps, one: Step): readonly ViewPart[] {
  if (one.op === "share")
    return [one.field === undefined ? null : fieldSaid(steps, one.part, one.field), roundingOf(one)];
  if (one.op === "ratio" || one.op === "round") return [roundingOf(one)];
  if (one.op === "group") return [one.measure.op === "average" ? roundingOf(one.measure) : null];
  if (one.op === "sort") return [inLine(fieldSaid(steps, one.from, one.by), said(codeWord("calc", one.order)))];
  if (one.op === "span") return [one.into === undefined || one.into === DAYS_FIELD ? null : called(`= ${one.into}`)];
  if (one.op !== "join") return [];
  const { space, crosswalk } = one;
  return [
    called(`${one.left}: ${one.on.left} = ${one.right}: ${one.on.right}`),
    space === undefined ? null : together(said("screen.calculation.matched-through"), gapless, identifier(space)),
    crosswalk === undefined ? null : called(`${crosswalk.input}: ${crosswalk.left} = ${crosswalk.right}`),
  ];
}
/** Every step of a recipe that is only proposed, by its name, which a later one reads it by. */
// canon:07x2fv — The member works it out, with the method shown and the share with its denominator
export const stepsSaid = (recipe: NonNullable<Calculation["recipe"]>): View =>
  layout(
    "sheet",
    ...recipe.steps.map((one) =>
      row({
        key: one.as,
        mark: withIcon("finding"),
        words: strong(said(codeWord("calc", one.op))),
        end: one.as === recipe.output ? said("screen.calculation.step-result") : identifier(one.as),
        beneath: [
          together(
            said("screen.calculation.step-reads"),
            gapless,
            inLine(...readBy(one).map((name) => identifier(name))),
          ),
          ...conditionsOf({ recipe }, one.as),
          ...restOf(recipe.steps, one),
        ],
      }),
    ),
  );
