// What an evaluation reads besides its inputs, and what of its inputs may change after it: how an identifier is read in
// its space; the settings kept with a calculation, so that it can be made again as it was; and the rows kept of an input
// whose own may change.
import type { EvaluateOptions, Figure, Recipe, TableField, TableInput } from "@civicsmith/found-calc";
import {
  civilPeriod,
  fiscalPeriod,
  isCalendarDate,
  type Jurisdiction,
  span,
  type Weekday,
} from "@civicsmith/found-civil-time";
import { recognize } from "@civicsmith/found-id-spaces";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { append, sql, type Transaction } from "@civicsmith/kernel-store";
import type { MoneyFactId } from "@civicsmith/substrate-money";
import type { ComputedRow, EvaluationSettings } from "../contract.ts";
import { must } from "./outcome.ts";
import { isObject, json, text } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import type { Rests } from "./stated.ts";
import { COMPUTED_ROW } from "./tables.ts";

/** What is kept of an evaluation beside its results: its settings; the threshold's figure, which its norm may state
 *  otherwise later (`null` for no threshold); the documents that norm's text is in, by which a calculation measured
 *  against it is seen (absent where it was made before they were kept); for a target's reading, what the answer whether
 *  it binds the body rests on, by which it is seen too; for a table answered, its digest, since the results hold its
 *  count of rows alone (absent for any other answer, and where it was made before it was kept); how its figures were
 *  judged (absent for one made before they were); and the fields of each input whose rows are kept, by its name. */
export type EvaluationRead = {
  readonly settings: EvaluationSettings;
  readonly threshold: Figure | null;
  readonly normText?: readonly string[];
  readonly binding?: Rests;
  readonly answered?: string;
  readonly judged?: FiguresJudged;
  readonly fields: Readonly<Record<string, readonly TableField[]>>;
};

/** How the figures of a calculation were judged, as whoever made it could read them: the inputs left out whole; those
 *  that another input is a state of (`states`); by an input's name, the money facts it counted or left out that it
 *  doesn't name (`beside`), and the digest of what is told of its figures: which count, which don't and why, and of what
 *  standing each is (`told`); and the documents that say how settled they are (`saidIn`), by which, with `beside`, the
 *  calculation is seen. */
export type FiguresJudged = {
  readonly out: readonly string[];
  readonly states: readonly string[];
  readonly beside: Readonly<Record<string, readonly MoneyFactId[]>>;
  readonly told: Readonly<Record<string, string>>;
  readonly saidIn: readonly string[];
};

/** An input whose rows are kept as computed over. */
export type Kept = { readonly name: string; readonly table: TableInput };

/** How many of an input's rows one row here keeps, which holds it far under the most one may. */
const RUN = 200;

// ---- identifiers ----

/** The reader of identifiers a join through a space is given: a value's form and normal form, so that two forms of one
 *  space never meet unless a crosswalk joins them; or `null` where the value is none of the space's, or is the number
 *  of an enactment whose kind isn't named. */
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
export const identifierReader =
  (jurisdiction: Jurisdiction): NonNullable<EvaluateOptions["resolveId"]> =>
  (space, value) => {
    const read = recognize(jurisdiction, space as Parameters<typeof recognize>[1], value);
    if (read === null || read.kind === null) return null;
    return canonicalJson([read.form, read.kind ?? "", read.normal]);
  };

/** What a join read of each value it asked of, by space. */
export type Readings = ReadonlyMap<string, ReadonlyMap<string, string | null>>;

/** A reader of identifiers that notes in `readings` what it answers, so that a case carries just what was read. */
// canon:fp4kz9 — What the case file holds
export const noting =
  (
    read: NonNullable<EvaluateOptions["resolveId"]>,
    readings: Map<string, Map<string, string | null>>,
  ): NonNullable<EvaluateOptions["resolveId"]> =>
  (space, value) => {
    const normal = read(space, value);
    const known = readings.get(space) ?? new Map<string, string | null>();
    readings.set(space, known.set(value, normal));
    return normal;
  };

/** The profiles a section of the view was read from, as its facts name them. */
function profilesOf(value: unknown, out: Set<string> = new Set()): Set<string> {
  if (Array.isArray(value)) for (const one of value) profilesOf(one, out);
  else if (isObject(value))
    for (const [key, one] of Object.entries(value)) {
      if (key === "profile" && typeof one === "string") out.add(one);
      else profilesOf(one, out);
    }
  return out;
}

/** A space as the profiles stand: which of them say anything of it, the digest of what they say, and what was read. */
function spaceRead(
  jurisdiction: Jurisdiction,
  space: string,
  readings: Readings,
): EvaluationSettings["spaces"][number] {
  const { spaces, profiles } = jurisdiction.view;
  const said = isObject(spaces) && Object.hasOwn(spaces, space) ? (spaces[space] as JsonValue) : null;
  const from = profilesOf(said);
  return {
    space,
    profiles: profiles.filter((one) => from.has(one)),
    version: sha256(canonicalJson(said)),
    readings: [...(readings.get(space) ?? [])].map(([written, normal]) => ({ written, normal })),
  };
}

// ---- business days ----

/** The years the date cells of the tables fall in, the first and the last; `null` with none. */
function yearsOf(tables: readonly TableInput[]): readonly [first: number, last: number] | null {
  let years: readonly [number, number] | null = null;
  for (const { fields, rows } of tables)
    for (const row of rows as readonly ComputedRow[])
      for (const { name, type } of fields) {
        if (type !== "date" && type !== "datetime") continue;
        const day = String(row[name] ?? "")
          .trim()
          .slice(0, 10);
        if (!isCalendarDate(day)) continue;
        const year = Number(day.slice(0, 4));
        years = years === null ? [year, year] : [Math.min(years[0], year), Math.max(years[1], year)];
      }
  return years;
}

/** The days that were not working days in the years the tables' dates fall in, each as `found/civil-time` counts it:
 *  a year is counted whole, from the day before it, since a count leaves out the day it starts on. */
function businessDays(
  jurisdiction: Jurisdiction,
  tables: readonly TableInput[],
): NonNullable<EvaluationSettings["businessDays"]> {
  const { weekend } = jurisdiction.view;
  const years = yearsOf(tables);
  const closures: { readonly day: string; readonly name: string | null }[] = [];
  const unsettled: { readonly year: number; readonly why: string }[] = [];
  const endOf = (year: number) => ({
    value: `${String(year).padStart(4, "0")}-12-31`,
    precision: "day" as const,
    zone: "UTC",
  });
  if (years !== null)
    for (let year = years[0]; year <= years[1]; year++) {
      const counted = span(endOf(year - 1), endOf(year), { unit: "business days", jurisdiction });
      if ("refused" in counted) unsettled.push({ year, why: counted.refused });
      else if ("undetermined" in counted) unsettled.push({ year, why: counted.why.code });
      else
        for (const skipped of counted.trace.skipped)
          if (skipped.why === "closure") closures.push({ day: skipped.day, name: skipped.name });
    }
  return {
    office: null,
    weekend: isObject(weekend) && Array.isArray(weekend.days) ? (weekend.days as readonly Weekday[]) : null,
    from: years?.[0] ?? null,
    to: years?.[1] ?? null,
    closures,
    unsettled,
  };
}

// ---- weeks and fiscal years ----

/** Any day does: what is asked is the fact each answer was read from, which is of no one day. */
const ANY_DAY = "2000-01-01";

/** The day a week begins on as the jurisdiction says it, or `null` where it doesn't settle it. */
function weekRead(jurisdiction: Jurisdiction): NonNullable<EvaluationSettings["week"]> {
  const found = civilPeriod({ date: ANY_DAY, unit: "week", jurisdiction });
  return { begins: ("trace" in found ? found.trace?.weekStart?.day : undefined) ?? null };
}

/** A body's fiscal year as the jurisdiction says it, or `null` where it doesn't settle it. */
function fiscalYearRead(jurisdiction: Jurisdiction, body: string): EvaluationSettings["fiscalYears"][number] {
  const found = fiscalPeriod({ date: ANY_DAY, body, jurisdiction });
  const trace = "trace" in found ? found.trace : undefined;
  return { body, year: trace === undefined ? null : { start: trace.start, namedBy: trace.namedBy } };
}

// ---- the settings ----

/** The inputs whose rows a step's or an input's are, by name. */
function inputsUnder(recipe: Recipe, name: string): readonly string[] {
  const step = recipe.steps.find((one) => one.as === name);
  if (step === undefined) return [name];
  if (step.op === "join") return [...inputsUnder(recipe, step.left), ...inputsUnder(recipe, step.right)];
  return "from" in step ? inputsUnder(recipe, step.from) : [];
}

/** What evaluating the recipe read besides its inputs, each only where a step read it. */
// canon:fp4kz9 — What the case file holds
export function settingsOf(
  recipe: Recipe,
  tables: ReadonlyMap<string, TableInput>,
  people: readonly string[],
  jurisdiction: Jurisdiction,
  readings: Readings,
): EvaluationSettings {
  const sorted = new Set(recipe.steps.flatMap((one) => (one.op === "sort" ? inputsUnder(recipe, one.from) : [])));
  const counted = new Set(
    recipe.steps.flatMap((one) =>
      one.op === "span" && one.unit === "business days" ? inputsUnder(recipe, one.from) : [],
    ),
  );
  const counts = recipe.steps.some((one) => one.op === "span" && one.unit === "business days");
  const spaces = new Set(
    recipe.steps.flatMap((one) => (one.op === "join" && one.space !== undefined ? [one.space] : [])),
  );
  const over = recipe.steps.flatMap((one) => (one.op === "group" && one.over !== undefined ? [one.over] : []));
  const bodies = new Set(over.flatMap((one) => (one.unit === "fiscal_year" ? [one.body] : [])));
  return {
    people: people.filter((name) => sorted.has(name)),
    businessDays: counts
      ? businessDays(
          jurisdiction,
          [...tables].flatMap(([name, one]) => (counted.has(name) ? [one] : [])),
        )
      : null,
    week: over.some(({ unit }) => unit === "week") ? weekRead(jurisdiction) : null,
    fiscalYears: [...bodies].map((body) => fiscalYearRead(jurisdiction, body)),
    spaces: [...spaces].map((space) => spaceRead(jurisdiction, space, readings)),
  };
}

// ---- the rows kept ----

/** Keeps the rows of a calculation's inputs that may change, in the transaction that makes it. */
export function keepRows(tx: Transaction, calculation: string, kept: readonly Kept[]): void {
  for (const { name, table } of kept) {
    const rows = table.rows as readonly ComputedRow[];
    for (let seq = 0; seq * RUN < rows.length; seq++)
      must(
        append(tx, COMPUTED_ROW, {
          calculation,
          input: name,
          seq,
          rows: JSON.stringify(rows.slice(seq * RUN, (seq + 1) * RUN)),
        }),
        "an input's rows",
      );
  }
}

/** The rows kept of a calculation's input, in order. */
export const keptRows = (state: AnalysisState, calculation: string, input: string): readonly ComputedRow[] =>
  state
    .rows(sql`SELECT rows FROM ${COMPUTED_ROW} WHERE calculation = ${calculation} AND input = ${input} ORDER BY seq`)
    .flatMap((row) => json<readonly ComputedRow[]>(text(row.rows)));
