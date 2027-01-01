// The form of a calculation's facts and of the inputs it carries, checked where they enter.

import {
  type Combining,
  checkRecipe,
  combinings,
  type FieldType,
  type Figure,
  type FigureResolution,
  type FigureStanding,
  fieldTypes,
  figureReading,
  figureStandings,
  type LeftOutCode,
  type MethodVersion,
  methodVersions,
  type PeriodOver,
  type Recipe,
  type Step,
  type TableField,
  type Undetermined,
  type UndeterminedCode,
} from "@civicsmith/found-calc";
import { isCalendarDate, type Office, type Weekday } from "@civicsmith/found-civil-time";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type {
  CalculationInput,
  CalculationKind,
  CalculationOutput,
  CalculationResults,
  CalculationSettings,
  CalculationStep,
  CalculationTerms,
  CaseCalculation,
  FigureLeftOutWhy,
  FigurePeriod,
  FiguresChosen,
  FigureTold,
  FiscalYearRead,
  IdentifierReadings,
  InputFigures,
  MoneyFactsGiven,
  RecipeCalculation,
  WorkbookBinding,
  WorkbookCalculation,
  WorkbookCheck,
  WorkbookMethodNote,
  WorkbookRecompute,
  WorkingCalendar,
} from "../contract.ts";
import {
  anyJson,
  chosen,
  count,
  dateTime,
  digest,
  flag,
  id,
  isRow,
  list,
  matching,
  moment,
  none,
  object,
  oneOf,
  orAbsent,
  orNull,
  type Shape,
  tagged,
  text,
  word,
  yes,
} from "./shape.ts";

/** An object that may leave out any of these fields, each a text or a flag, and has no other. */
const some = (value: unknown, fields: Readonly<Record<string, "string" | "boolean">>): boolean =>
  isRow(value) &&
  Object.entries(value).every(([name, one]) => Object.hasOwn(fields, name) && typeof one === fields[name]);

const SINGLE = {
  value: "string",
  sign: "string",
  precision: "string",
  unit: "string",
  currency: "string",
  asRead: "string",
} as const;
const { value: _, ...ENDS } = SINGLE;
const RANGE = {
  ...ENDS,
  low: "string",
  high: "string",
  lowPrecision: "string",
  highPrecision: "string",
  approximate: "boolean",
} as const;

/** A figure as the engine reads one, with nothing stated that it would not read. */
export const figure: Shape<Figure> = (value, at) =>
  isRow(value) &&
  some(value, value["precision"] === "range" ? RANGE : SINGLE) &&
  figureReading(value as unknown as Figure).ok
    ? null
    : at;

const COMPOSED: readonly unknown[] = [undefined, "combined_measure", "other"];
const ROLES: readonly unknown[] = [undefined, "period"];
const FIELD = {
  name: "string",
  type: "string",
  composed: "string",
  unit: "string",
  currency: "string",
  locale: "string",
  zone: "string",
  role: "string",
} as const;
const field: Shape<TableField> = (value, at) =>
  isRow(value) &&
  some(value, FIELD) &&
  typeof value["name"] === "string" &&
  fieldTypes.includes(value["type"] as FieldType) &&
  COMPOSED.includes(value["composed"]) &&
  ROLES.includes(value["role"]) &&
  !Object.values(value).includes("")
    ? null
    : at;

type Table = { readonly fields: readonly TableField[]; readonly rows: readonly (readonly JsonValue[])[] };
const tableForm = { fields: list(field), rows: list(list(anyJson)) };
/** A table whose fields are each named once, one of them at most holding the rows' periods, and whose every row has a
 *  cell for each. */
const even =
  <T extends Table>(shape: Shape<T>): Shape<T> =>
  (value, at) => {
    const bad = shape(value, at);
    if (bad !== null) return bad;
    const { fields, rows } = value as T;
    if (
      new Set(fields.map(({ name }) => name)).size !== fields.length ||
      fields.filter(({ role }) => role === "period").length > 1
    )
      return `${at === "" ? "" : `${at}.`}fields`;
    const uneven = rows.findIndex((row) => row.length !== fields.length);
    return uneven === -1 ? null : `${at === "" ? "" : `${at}.`}rows[${uneven}]`;
  };
export const table: Shape<Table> = even(object<Table>(tableForm));

const why = oneOf<UndeterminedCode>({
  division_by_zero: true,
  divisor_spans_zero: true,
  approximate_unsettled: true,
  readings_overlap: true,
  cell_empty: true,
  cell_mistyped: true,
  locale_ambiguous: true,
  condition_undecided: true,
  range_unordered: true,
  time_undetermined: true,
  resolver_absent: true,
  identifier_unresolved: true,
  crosswalk_unmatched: true,
  total_undetermined: true,
  input_undetermined: true,
});
const amount: Shape<Figure | Undetermined> = (value, at) =>
  isRow(value) && Object.hasOwn(value, "undetermined")
    ? object({ undetermined: yes, why })(value, at)
    : figure(value, at);

const outputs = {
  figure: object({ is: word("figure"), figure }),
  ratio: object({ is: word("ratio"), value: amount, numerator: amount, denominator: amount }),
  comparison: object({
    is: word("comparison"),
    stands: oneOf<"lower" | "equal" | "higher">({ lower: true, equal: true, higher: true }),
  }),
  undetermined: object({ is: word("undetermined"), why }),
};
const output: Shape<CalculationOutput> = tagged<CalculationOutput, "is">("is", {
  ...outputs,
  table: even(object<Extract<CalculationOutput, { is: "table" }>>({ is: word("table"), ...tableForm })),
});
const leftOut = oneOf<LeftOutCode>({ period_crosses_edge: true, period_coarser: true });
const step: Shape<CalculationStep> = object<CalculationStep>({
  step: text,
  op: oneOf<Step["op"]>({
    select: true,
    count: true,
    sum: true,
    difference: true,
    ratio: true,
    share: true,
    group: true,
    span: true,
    compare: true,
    round: true,
    join: true,
    sort: true,
  }),
  inputRows: orNull(count),
  output: tagged<CalculationStep["output"], "is">("is", {
    ...outputs,
    rows: object({ is: word("rows"), rows: count }),
  }),
  apart: list(
    object<CalculationStep["apart"][number]>({
      why,
      side: orNull(oneOf<"left" | "right">({ left: true, right: true })),
      rows: count,
    }),
  ),
  leftOut: orAbsent(list(object<NonNullable<CalculationStep["leftOut"]>[number]>({ why: leftOut, rows: count }))),
});
const results: Shape<CalculationResults> = object({ output, undeterminedRows: count, steps: list(step) });

type Carried<Is> = Extract<CalculationInput, { readonly is: Is; readonly carried: true }>;
type NotCarried = Extract<CalculationInput, { readonly sha256: null }>;
const anyInput = { name: text, readFrom: list(digest), people: flag };
const tableCarried = object<Carried<"table">>({
  ...anyInput,
  is: word("table"),
  figure: none,
  sha256: digest,
  carried: yes,
});
const figureCarried = object<Carried<"figure">>({
  ...anyInput,
  is: word("figure"),
  figure,
  sha256: digest,
  carried: yes,
  inText: orAbsent(
    object<NonNullable<Carried<"figure">["inText"]>>({ amount: orNull(flag), period: orAbsent(orNull(flag)) }),
  ),
});
const notCarried = object<NotCarried>({
  ...anyInput,
  is: oneOf<CalculationInput["is"]>({ table: true, figure: true }),
  figure: none,
  sha256: none,
  carried: object({ notCarried: digest }),
});
const input: Shape<CalculationInput> = chosen<CalculationInput>((row) =>
  row["carried"] !== true
    ? (notCarried as Shape<CalculationInput>)
    : ((row["is"] === "figure" ? figureCarried : tableCarried) as Shape<CalculationInput>),
);

const office: Shape<Office> = (value, at) => (typeof value === "string" ? null : object({ venue: text })(value, at));
const weekday = oneOf<Weekday>({ sun: true, mon: true, tue: true, wed: true, thu: true, fri: true, sat: true });
/** A year with days of its own and no other's. */
const year: Shape<WorkingCalendar["years"][number]> = (value, at) => {
  const bad = object<WorkingCalendar["years"][number]>({
    year: count,
    closed: list(matching<string>((day) => isCalendarDate(day))),
  })(value, at);
  if (bad !== null) return bad;
  const { year: of, closed } = value as WorkingCalendar["years"][number];
  const other = closed.findIndex((day) => Number(day.slice(0, 4)) !== of);
  return other === -1 ? null : `${at}.closed[${other}]`;
};
/** A day of a leap year: a fiscal year may begin on February 29, and does on the 28th where there is none. */
const yearDay = matching<string>((written) => /^\d\d-\d\d$/.test(written) && isCalendarDate(`2000-${written}`));
const settings: Shape<CalculationSettings> = object<CalculationSettings>({
  calendar: orNull(object<WorkingCalendar>({ office: orNull(office), weekend: list(weekday), years: list(year) })),
  identifiers: list(object<IdentifierReadings>({ space: text, version: text, sha256: orNull(digest) })),
  weekBegins: orAbsent(orNull(weekday)),
  fiscalYears: orAbsent(list(object<FiscalYearRead>({ body: text, start: orNull(yearDay) }))),
});

const kind = oneOf<CalculationKind>({
  count: true,
  total: true,
  share: true,
  ratio: true,
  difference: true,
  comparison: true,
  span: true,
  unit_cost: true,
  budget_against_actuals: true,
  ranking: true,
  estimate: true,
  target: true,
  outcome_share: true,
  consistency: true,
  before_after: true,
  reasons_missing: true,
  reasons_repeated: true,
  waiver_share: true,
});

const method: Shape<MethodVersion> = (value, at) => (methodVersions.includes(value as MethodVersion) ? null : at);
const recipe: Shape<Recipe> = (value, at) => (checkRecipe(value).ok ? null : at);

const calendarDay = matching<string>((value) => isCalendarDate(value));
/** Two days, the first no later than the last. */
const twoDays = <A extends string, B extends string>(first: A, last: B) =>
  ((value, at) => {
    const bad = object<Record<A | B, string>>({ [first]: calendarDay, [last]: calendarDay } as never)(value, at);
    if (bad !== null) return bad;
    const days = value as Record<A | B, string>;
    return days[first] <= days[last] ? null : `${at}.${last}`;
  }) as Shape<{ readonly [K in A | B]: string }>;
const named: Shape<Extract<PeriodOver, { unit: "named" }>> = (value, at) => {
  if (!isRow(value)) return at;
  const { unit, ...days } = value;
  return word("named")(unit, `${at}.unit`) ?? twoDays("start", "end")(days, at);
};
const unit = <U extends PeriodOver["unit"]>(is: U) => object({ unit: word(is) });
const over: Shape<PeriodOver> = tagged<PeriodOver, "unit">("unit", {
  day: unit("day"),
  week: unit("week"),
  month: unit("month"),
  quarter: unit("quarter"),
  year: unit("year"),
  fiscal_year: object({ unit: word("fiscal_year"), body: text }),
  named,
});
const among =
  <T extends string>(all: readonly T[]): Shape<T> =>
  (value, at) =>
    all.includes(value as T) ? null : at;
const standing = among<FigureStanding>(figureStandings);
const figuresChosen: Shape<FiguresChosen> = object<FiguresChosen>({
  resolution: tagged<FigureResolution, "by">("by", {
    natural: object({ by: word("natural") }),
    asked: object({ by: word("asked"), over }),
    accepted: object({ by: word("accepted"), over }),
  }),
  combining: orNull(among<Combining>(combinings)),
  states: orNull(
    tagged<NonNullable<FiguresChosen["states"]>, "by">("by", {
      latest: object({ by: word("latest") }),
      standing: object({ by: word("standing"), standing }),
    }),
  ),
  named: list(text),
});
const figurePeriod: Shape<FigurePeriod> = chosen<FigurePeriod>(
  (row) =>
    ("written" in row
      ? object<{ written: string }>({ written: text })
      : "start" in row
        ? twoDays("start", "end")
        : dateTime) as Shape<FigurePeriod>,
);
const told = {
  of: orNull(
    chosen<NonNullable<FigureTold["of"]>>(
      (row) =>
        ("fact" in row ? object({ fact: id("MNY") }) : object({ row: count })) as Shape<NonNullable<FigureTold["of"]>>,
    ),
  ),
  period: orNull(figurePeriod),
  standing,
  amountEntered: orAbsent(orNull(yes)),
  periodEntered: orAbsent(orNull(yes)),
};
type LeftOutFigure = InputFigures["leftOut"]["listed"][number];
const inputFigures: Shape<InputFigures> = object<InputFigures>({
  input: text,
  count,
  standings: object<InputFigures["standings"]>(
    Object.fromEntries(figureStandings.map((one) => [one, orAbsent(count)])) as never,
  ),
  span: orNull(twoDays("from", "to")),
  unplaced: count,
  listed: list(object<FigureTold>(told)),
  leftOut: object<InputFigures["leftOut"]>({
    count,
    listed: list(
      object<LeftOutFigure>({
        ...told,
        why: oneOf<FigureLeftOutWhy>({
          earlier_state: true,
          other_standing: true,
          other_state: true,
          period_crosses_edge: true,
          period_coarser: true,
          counted_once: true,
          adjusted_left_out: true,
          period_outside: true,
        }),
      }),
    ),
  }),
  chosen: orNull(figuresChosen),
  workedOut: orAbsent(yes),
});

const termsForm = { counts: text, population: orNull(text), definition: orNull(text), measuresOn: orNull(dateTime) };
const calculationFields = {
  calculation: id("CALC"),
  question: text,
  period: dateTime,
  kind: orNull(kind),
  inputs: list(input),
  method,
  recomputed: oneOf<CaseCalculation["recomputed"]>({ agrees: true, differs: true, unbound: true }),
  disclosed: orNull(text),
  countsUnfound: orAbsent(yes),
};
const recipeForm = object<RecipeCalculation>({
  ...calculationFields,
  terms: object<CalculationTerms>({ ...termsForm, figures: orAbsent(figuresChosen) }),
  recipe,
  methodNote: orNull(text),
  settings,
  moneyFacts: orNull(object<MoneyFactsGiven>({ withdrawn: count, transfers: flag })),
  results,
  figures: orAbsent(list(inputFigures)),
  resultKey: digest,
  workbook: none,
});
/** Where what is stated of periods isn't what the recipe's groupings over them read and answer: the day a week begins
 *  on, each body's fiscal year once, and the rows left out, each with the grouping that has it and with no other. */
function periodsAmiss({ recipe, settings: { weekBegins, fiscalYears }, results }: RecipeCalculation): string | null {
  const over = new Map(
    recipe.steps.flatMap((one) => (one.op === "group" && one.over !== undefined ? [[one.as, one.over]] : [])),
  );
  const asked = [...over.values()];
  if (asked.some(({ unit }) => unit === "week") !== (weekBegins !== undefined)) return "settings.weekBegins";
  const bodies = new Set(asked.flatMap((one) => (one.unit === "fiscal_year" ? [one.body] : [])));
  if (bodies.size > 0 !== (fiscalYears !== undefined)) return "settings.fiscalYears";
  // Each body is struck off as it is met, so one stated again, or never read, is not there.
  const other = (fiscalYears ?? []).findIndex(({ body }) => !bodies.delete(body));
  if (other !== -1) return `settings.fiscalYears[${other}].body`;
  if (bodies.size > 0) return "settings.fiscalYears";
  const step = results.steps.findIndex((one) => over.has(one.step) !== (one.leftOut !== undefined));
  return step === -1 ? null : `results.steps[${step}].leftOut`;
}
/** The most figures an input lists on either side. */
const FIGURES_LISTED = 100;
/** Where the figures told aren't what their type says of them together: an input stated twice, more listed than there
 *  are, or any listed of an input that is not carried, whose rows no one else is shown; or one said to be what a member
 *  entered that is no money fact, the only ones that are held to the words cited for them. */
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
function figuresAmiss({ inputs, figures = [] }: RecipeCalculation): string | null {
  const met = new Set<string>();
  for (const [place, { input, count, listed, leftOut }] of figures.entries()) {
    const at = `figures[${place}]`;
    if (met.has(input)) return `${at}.input`;
    met.add(input);
    const most = inputs.some(({ name, carried }) => name === input && carried !== true) ? 0 : FIGURES_LISTED;
    if (listed.length > Math.min(count, most)) return `${at}.listed`;
    if (leftOut.listed.length > Math.min(leftOut.count, most)) return `${at}.leftOut.listed`;
    for (const [list, its] of [
      ["listed", listed],
      ["leftOut.listed", leftOut.listed],
    ] as const)
      for (const [n, { of, amountEntered, periodEntered }] of its.entries())
        if ((of === null || !("fact" in of)) && (amountEntered !== undefined || periodEntered !== undefined))
          return `${at}.${list}[${n}].${amountEntered === undefined ? "periodEntered" : "amountEntered"}`;
  }
  return null;
}
const byRecipe: Shape<RecipeCalculation> = (value, at) => {
  const bad = recipeForm(value, at);
  if (bad !== null) return bad;
  const amiss = periodsAmiss(value as RecipeCalculation) ?? figuresAmiss(value as RecipeCalculation);
  return amiss === null ? null : `${at === "" ? "" : `${at}.`}${amiss}`;
};

const engine = object<Extract<WorkbookRecompute, { engine: unknown }>["engine"]>({
  name: text,
  version: text,
  agreement: orNull(object({ cells: text, workbooks: text, measuredOn: text })),
});
const recomputed = <O extends WorkbookRecompute["outcome"]>(outcome: O) =>
  object({ at: moment, outcome: word(outcome), engine });
const recompute: Shape<WorkbookRecompute> = tagged<WorkbookRecompute, "outcome">("outcome", {
  agrees: recomputed("agrees"),
  differs: recomputed("differs"),
  partial: recomputed("partial"),
  not_recomputed_here: object({
    at: moment,
    outcome: word("not_recomputed_here"),
    why: oneOf<Extract<WorkbookRecompute, { why: unknown }>["why"]>({
      no_worker: true,
      worker_refused: true,
      over_bound: true,
    }),
  }),
});
const CELL = "[A-Z]{1,3}[1-9]\\d{0,6}";
const matchingAll = (form: string): Shape<string> => {
  const whole = new RegExp(`^${form}$`);
  return matching<string>((value) => whole.test(value));
};
const sheet = matching<string>((name) => name !== "");
const cell = matchingAll(CELL);
const range = matchingAll(`${CELL}(?::${CELL})?`);
// canon:ttgdfy — Binding, of a workbook
const byWorkbook: Shape<WorkbookCalculation> = object<WorkbookCalculation>({
  ...calculationFields,
  // Nobody is asked which figures a workbook combines, and so none is said to have chosen.
  terms: object<Omit<CalculationTerms, "figures">>(termsForm),
  recipe: none,
  workbook: object({
    copy: digest,
    original: digest,
    nothingToClean: flag,
    bindings: list(object<WorkbookBinding>({ sheet, range, input: text, inputRange: orNull(range), agreed: flag })),
    results: list(object({ sheet, cell, value: text })),
    recompute,
    checks: list(
      object<WorkbookCheck>({
        outcome: oneOf<WorkbookCheck["outcome"]>({ agrees: true, disagrees: true, could_not_check: true }),
        at: moment,
      }),
    ),
  }),
  // Told after the workbook, so that a calculation of two engines or of none is refused as that.
  methodNote: orNull(object<WorkbookMethodNote>({ purpose: text, sources: text, steps: text, limitations: text })),
});

/** A calculation by a recipe or by a workbook, never both and never neither. */
// canon:jqkcph — A calculation is one record object, with recipes and workbooks as its two engines
export const calculation: Shape<CaseCalculation> = chosen<CaseCalculation>((row) =>
  row["recipe"] === null ? (byWorkbook as Shape<CaseCalculation>) : (byRecipe as Shape<CaseCalculation>),
);

export const isFigure = (value: unknown): value is Figure => figure(value, "") === null;
