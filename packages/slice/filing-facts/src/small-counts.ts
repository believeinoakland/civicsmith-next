// The numbers under ten that a calculation tells of people by race, ethnicity, sex, age or the like, from a list that
// isn't known to have been public: no sentence that leaves the team says one of them. Which columns a calculation goes by
// is told by `whatItTells` of `substrate/like-cases`, and no recipe is followed a second time for that; here it is only
// asked which of its steps give a number that goes by one. What follows from two larger numbers isn't looked for.
import { evaluate, type Recipe, type Step, type TableInput } from "@civicsmith/found-calc";
import { personHeading } from "@civicsmith/found-jurisdictions";
import type { Id } from "@civicsmith/kernel-grammar";
import { wasPublic } from "@civicsmith/slice-renditions";
import { type CalculationForCase, calculationForCase, gradeFactsOf } from "@civicsmith/substrate-analysis";
import { whatItTells } from "@civicsmith/substrate-like-cases";
import type { Eyes } from "./sight.ts";

type Calculation = Id<"CALC">;
const NONE = new Set<never>();

/** The headings by which a calculation goes that tell of people their race, ethnicity, sex, age or the like, as the call
 *  sees it: of a table of acts by what the column is, of a declared one by what its heading says. */
function goesBy(eyes: Eyes, id: Calculation): ReadonlySet<string> {
  const { likeCases, profiles } = eyes.state.given;
  const told = whatItTells(likeCases, eyes.ctx, id);
  if (!told.ok) return new Set();
  const reads = personHeading(profiles().view);
  const isFact = (heading: string): boolean => ["fact", "both"].includes(reads?.(heading) ?? "");
  const declared = told.value.declared.filter(({ column }) => isFact(column));
  return new Set([...told.value.people, ...declared].map(({ column }) => column));
}
/** Whether all that a calculation was made of was public, down through those that it takes in, by the record alone: nobody
 *  is asked about a letter. What can't be told is no. Only what the call sees is asked about. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
function isOfPublic(eyes: Eyes, id: Calculation): boolean {
  const { analysis, renditions } = eyes.state.given;
  const facts = gradeFactsOf(analysis, eyes.ctx, id);
  return (
    facts.ok &&
    renditions !== undefined &&
    facts.value.restsOn().every(({ whole, documents }) => whole && documents.every((one) => wasPublic(renditions, one)))
  );
}

/** A unit by which a number counts no people. */
const MEASURED = /^(?:percent|%|(?:business )?days?|hours?|minutes?|weeks?|months?|years?)$/i;
type Told = {
  readonly value?: string;
  readonly unit?: string | undefined;
  readonly currency?: string | undefined;
};
const countOf = ({ value = "", unit = "", currency }: Told): readonly number[] => {
  const count = Math.abs(Number(value));
  const isSmall = Number.isInteger(count) && count >= 1 && count <= 9;
  return isSmall && currency === undefined && !MEASURED.test(unit) ? [count] : [];
};
const namesIn = (value: unknown): readonly string[] =>
  typeof value === "string"
    ? [value]
    : typeof value === "object" && value !== null
      ? Object.values(value).flatMap(namesIn)
      : [];
/** The inputs and the earlier steps that a step is made of, by their names. */
const madeOf = (step: Step): readonly string[] => [
  ...Object.entries(step).flatMap(([part, name]) => (MADE_OF.has(part) && typeof name === "string" ? [name] : [])),
  ...(step.op === "join" && step.crosswalk !== undefined ? [step.crosswalk.input] : []),
];
const MADE_OF: ReadonlySet<string> = new Set("from a b numerator denominator part whole of left right".split(" "));

/** What the steps of a recipe give that go by such a column, or by an input that does: of a figure its number, of rows of
 *  the list how many there are, and of a grouping that is the answer what each group comes to. */
function countsIn(
  { calculation, inputs, settings }: CalculationForCase,
  recipe: Recipe,
  headings: ReadonlySet<string>,
  from: ReadonlySet<string>,
): readonly number[] {
  const isHeading = (name: string): boolean =>
    headings.has(name) || [...headings].some((heading) => name.endsWith(`.${heading}`));
  const by = new Set(from);
  // The steps whose rows are groups, and no people: how many there are counts nobody.
  const grouped = new Set<string>();
  const ofGroups = new Set<string>();
  for (const step of recipe.steps) {
    const { as } = step;
    const over = madeOf(step);
    const overGroups = over.some((name) => grouped.has(name));
    if (over.some((name) => by.has(name)) || namesIn(step).some(isHeading)) by.add(as);
    if (step.op === "group" || (overGroups && ["select", "sort", "span", "join"].includes(step.op))) grouped.add(as);
    if (step.op === "count" && overGroups) ofGroups.add(as);
  }
  const steps = calculation.results.trace.flatMap(({ step, output }): readonly number[] => {
    if (!by.has(step) || ofGroups.has(step) || typeof output !== "object") return [];
    // The parts of a ratio are steps, or inputs; those of a share of a field stand nowhere else.
    if ("numerator" in output) {
      const made = recipe.steps.find(({ as }) => as === step);
      if (made?.op !== "share") return [];
      const { numerator, denominator } = output;
      return [
        ...(by.has(made.part) ? countOf(numerator as Told) : []),
        ...(by.has(made.whole) ? countOf(denominator as Told) : []),
      ];
    }
    if ("rows" in output) return grouped.has(step) ? [] : countOf({ value: String(output.rows) });
    return "value" in output && typeof output.value === "string" ? countOf(output as Told) : [];
  });
  // People of whom the list doesn't say it, or not so that it can be read, are a group too.
  const aside = by.size > 0 ? countOf({ value: String(calculation.results.apart.undetermined) }) : [];
  return by.has(recipe.output) && grouped.has(recipe.output)
    ? [...steps, ...aside, ...cellsOf(recipe, { inputs, settings })]
    : [...steps, ...aside];
}
/** What each group of an answer comes to. The record keeps of a table how many rows it has, so the recipe is run again
 *  over what it was computed over; no week, fiscal year or business day is placed there, and groups by one are none. */
function cellsOf(recipe: Recipe, { inputs, settings }: Pick<CalculationForCase, "inputs" | "settings">) {
  const over = inputs.map((one) => [one.name, "table" in one ? (one.table as unknown as TableInput) : one.figure]);
  const normals = new Map(
    settings.spaces.map(({ space, readings }) => [
      space,
      new Map(readings.map(({ written, normal }) => [written, normal] as const)),
    ]),
  );
  const made = evaluate(recipe, Object.fromEntries(over), {
    peopleInputs: settings.people,
    resolveId: (space, value) => normals.get(space)?.get(value) ?? null,
  });
  if (!made.ok || typeof made.result !== "object" || !("fields" in made.result)) return [];
  const { fields, rows } = made.result;
  if (typeof rows === "function") return [];
  const measures = new Set(recipe.steps.flatMap((step) => (step.op === "group" ? [step.measure.op, "count"] : [])));
  return fields
    .filter(({ name }) => measures.has(name.split(".").at(-1) ?? ""))
    .flatMap(({ name, unit, currency }) =>
      rows.flatMap((row) => {
        const cell = row[name];
        return typeof cell === "string" || typeof cell === "number"
          ? countOf({ value: String(cell), unit, currency })
          : [];
      }),
    );
}
/** The numbers of a calculation and of each that it takes in. Of a workbook nobody can tell which cell goes by which
 *  column, so each cell that its results stand in counts. */
function countsOf(eyes: Eyes, id: Calculation, headings: ReadonlySet<string>): readonly number[] {
  const read = calculationForCase(eyes.state.given.analysis, eyes.ctx, id);
  if (!read.ok) return [];
  const { calculation, workbook } = read.value;
  if (workbook !== null) return workbook.results.cells.flatMap(({ value }) => countOf({ value }));
  const beneath = calculation.inputs.flatMap(({ name, ref }) => {
    const its = "calculation" in ref ? goesBy(eyes, ref.calculation) : NONE;
    return "calculation" in ref && its.size > 0 ? [{ name, counts: countsOf(eyes, ref.calculation, its) }] : [];
  });
  const from = new Set(beneath.map(({ name }) => name));
  const own =
    calculation.recipe === null ? [] : countsIn(read.value, calculation.recipe as unknown as Recipe, headings, from);
  return [...beneath.flatMap(({ counts }) => counts), ...own];
}

/** Each number from one to nine that a calculation tells of people by such a column, where what it was made of isn't known
 *  to have been public; none of one that the call may not see whole. */
// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
// canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
export function smallCounts(eyes: Eyes, id: Calculation): ReadonlySet<number> {
  const headings = goesBy(eyes, id);
  return headings.size === 0 || isOfPublic(eyes, id) ? NONE : new Set(countsOf(eyes, id, headings));
}
