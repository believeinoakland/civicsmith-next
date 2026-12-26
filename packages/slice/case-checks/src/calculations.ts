// The calculations a case rests on, as it states each: everything a stranger needs to make it again, but for an input
// that would publish what the case does not. Each is made again here, from what the case states and by the same
// functions a stranger uses, so that what it says of that is what they find.
import { type Evaluation, evaluate, type Figure, type TableInput } from "@civicsmith/found-calc";
import { ADDRESS_LEFT_OUT, PHONE_LEFT_OUT } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import {
  type CalculationInput,
  type CalculationResults,
  type CalculationSettings,
  calculationKey,
  calculationResults,
  evaluationOptions,
  type RecipeCalculation,
  writeCalculationInput,
} from "@civicsmith/slice-case-facts";
import { coveredText } from "@civicsmith/slice-renditions";
import {
  type CalculationForCase,
  type ComputedOver,
  calculationForCase,
  type EvaluationSettings,
  gradeFactsOf,
  standingMark,
} from "@civicsmith/substrate-analysis";
import { citeKey, type Making } from "./making.ts";
import { asJson } from "./values.ts";

type Calculation = Id<"CALC">;
type Held = CalculationForCase["calculation"];
type Over = TableInput | Figure;

/** Every calculation of the case, or `null` where one can't be stated. */
// canon:fp4kz9 — What the case file holds
export async function calculationsStated(making: Making): Promise<CaseDocument["calculations"] | null> {
  const stated: CaseDocument["calculations"][number][] = [];
  let isWhole = true;
  for (const { calculation } of making.reach.calculations) {
    const one = calculationStated(making, calculation);
    if (one === null) isWhole = false;
    else stated.push(one);
  }
  return isWhole ? stated : null;
}

function calculationStated(making: Making, id: Calculation): RecipeCalculation | null {
  const { analysis } = making.state.given;
  const read = calculationForCase(analysis, making.ctx, id);
  const facts = gradeFactsOf(analysis, making.ctx, id);
  if (!read.ok || !facts.ok) return null;
  const { calculation, inputs: given, settings: under } = read.value;
  const recipe = calculation.recipe as RecipeCalculation["recipe"] | null;
  // Of a workbook nothing says in which of its cells its results stand, and a case names them (the unit's page).
  if (recipe === null) return null;

  const over = new Map(given.map((input) => [input.name, overOf(input)]));
  const documents = new Map(facts.value.restsOn().map((one) => [one.name, one.documents]));
  const inputs: CalculationInput[] = [];
  for (const [name, value] of over) {
    const from = (documents.get(name) ?? []) as readonly Id<string>[];
    if (from.some((document) => making.stated(document) === null)) return null;
    inputs.push(inputStated(making, name, value, from, under.people.includes(name)));
  }
  const isCarried = inputs.every(({ carried }) => carried === true);
  const readings = new Map(under.spaces.map((space) => [space.space, readingsTable(space.readings)]));
  const settings = settingsStated(under, readings);
  const results = resultsStated({ calculation, recipe, inputs, settings, over, readings });
  if (results === null) return null;

  for (const { name, sha256: digest } of inputs)
    if (digest !== null) making.files.push({ sha256: digest, calculation: id, is: "input" });
  if (isCarried)
    for (const { sha256: digest } of settings.identifiers)
      if (digest !== null) making.files.push({ sha256: digest, calculation: id, is: "readings" });
  if (calculation.methodNote !== null) making.notes.push({ calculation: id, by: calculation.by });
  making.places.set(citeKey({ to: "calculation", calculation: id }), { to: "calculation", calculation: id });
  making.rests.calculations.push({
    calculation: id,
    mark: standingMark(analysis, id),
    stale: calculation.status === "stale",
  });

  const { counts, population, definition, measuresOn, figures: chosen } = calculation.terms;
  const { figures, transfersBetweenFunds: transfers, apart } = calculation.results;
  const carries = new Set(inputs.flatMap(({ name, carried }) => (carried === true ? [name] : [])));
  return {
    calculation: id,
    question: calculation.question,
    terms: { counts, population, definition, measuresOn, ...(chosen === null ? {} : { figures: chosen }) },
    period: calculation.period,
    kind: calculation.kind,
    inputs,
    method: calculation.method,
    recomputed: results.agrees ? "agrees" : "differs",
    disclosed: results.agrees ? null : disclosedOf(making, id),
    recipe,
    methodNote: calculation.methodNote,
    settings: {
      ...settings,
      identifiers: isCarried ? settings.identifiers : settings.identifiers.map((one) => ({ ...one, sha256: null })),
    },
    moneyFacts: isOverMoney(making, id) ? { withdrawn: apart.withdrawn, transfers } : null,
    results: results.stated,
    ...(figures === null
      ? {}
      : {
          // Of an input the case doesn't carry, one left out whole among them, no figure is listed.
          figures: figures.map((one) =>
            carries.has(one.input) ? one : { ...one, listed: [], leftOut: { ...one.leftOut, listed: [] } },
          ),
        }),
    resultKey: calculationKey(recipe, inputs, calculation.method),
    workbook: null,
  } as RecipeCalculation;
}

/** The publisher's words on a calculation that didn't come to the same again. */
// canon:s6dgdk — Checks other parts assign to publication run with these
const disclosedOf = (making: Making, id: Calculation): string | null =>
  making.asked.draft.parts.disclosures.words?.find(({ of }) => "calculation" in of && of.calculation === id)?.says ??
  null;

/** Whether a calculation was given money facts, by itself or through another it takes a result from. */
// canon:1mzf2x — A total across funds that includes interfund transfers is answered with a flag saying so
function isOverMoney(making: Making, id: Calculation, seen: readonly string[] = []): boolean {
  if (seen.includes(id)) return false;
  const read = calculationForCase(making.state.given.analysis, making.ctx, id);
  return (
    read.ok &&
    read.value.calculation.inputs.some(
      ({ ref }) => "moneyFacts" in ref || ("calculation" in ref && isOverMoney(making, ref.calculation, [...seen, id])),
    )
  );
}

// ---- its inputs ----

const overOf = (input: ComputedOver): Over =>
  "table" in input ? (input.table as unknown as TableInput) : (input.figure as Figure);

/** An input as the case states it. A table read from something of which the case doesn't show the rows is not carried,
 *  nor stated by its digest: it is named by what it was read from. */
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
function inputStated(
  making: Making,
  name: string,
  over: Over,
  documents: readonly Id<string>[],
  people: boolean,
): CalculationInput {
  const digestOf = (document: Id<string>) => making.stated(document)?.stated as Sha256Hex;
  const alike = { name, readFrom: [...new Set(documents.map(digestOf))], people };
  const digest = sha256(writeCalculationInput(over));
  if (!("fields" in over)) return { ...alike, is: "figure", figure: over, sha256: digest, carried: true };
  const keeps = documents.find((document) => !showsRows(making, document, over));
  return keeps === undefined
    ? { ...alike, is: "table", figure: null, sha256: digest, carried: true }
    : { ...alike, is: "table", figure: null, sha256: null, carried: { notCarried: digestOf(keeps) } };
}
/** Whether the case shows, of a document a table was read from, all that the table tells. Of a copy in which something
 *  is covered it does where the cells of each row stand together in one line of the copy's own text, but for what the
 *  table left out itself; of one that still waits for something, how it will travel isn't known, and it does not. */
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
function showsRows(making: Making, document: Id<string>, table: TableInput): boolean {
  const travels = making.travelling.get(document);
  if (travels === undefined) return false;
  if (travels.as === "whole" || travels.as === "cleaned_copy") return true;
  if (travels.as === "photo_copy") return !travels.covered;
  if (travels.as !== "covered_copy") return false;
  const read = coveredText(making.state.given.renditions, making.ctx, document, travels.copy);
  if (!read.ok) return false;
  const lines = read.value.units.flatMap(({ text }) => text.split("\n"));
  const rows = table.rows as readonly Readonly<Record<string, unknown>>[];
  return rows.every((row) => {
    const told = Object.values(row).flatMap((cell): readonly unknown[] =>
      typeof cell === "string" ? piecesOf(cell) : [cell],
    );
    return lines.some((line) => told.every((piece) => piece === null || line.includes(String(piece))));
  });
}
/** What a cell says around a number or an address that was left out of it. */
const piecesOf = (cell: string): readonly string[] =>
  cell.split(PHONE_LEFT_OUT).flatMap((part) => part.split(ADDRESS_LEFT_OUT));

// ---- what it was evaluated under ----

/** How a join read the identifiers of a space, as the table a case carries: as each is written, and the one form it
 *  stands for, empty for none. `bytesOf` of `slice/case-evidence` gives its file by the digest of these very bytes. */
const readingsTable = (readings: EvaluationSettings["spaces"][number]["readings"]): TableInput => ({
  fields: ["written", "normal"].map((name) => ({ name, type: "string" as const })),
  rows: readings.map(({ written, normal }) => ({ written, normal: normal ?? "" })),
});

/** The settings, with the digest of each space's readings, whether or not the case may state it. */
function settingsStated(
  { businessDays, week, fiscalYears, spaces }: EvaluationSettings,
  readings: ReadonlyMap<string, TableInput>,
): CalculationSettings {
  return {
    calendar:
      businessDays === null || businessDays.weekend === null
        ? null
        : { office: businessDays.office, weekend: businessDays.weekend, years: yearsOf(businessDays) },
    identifiers: spaces.map(({ space, profiles, version }) => ({
      space,
      version: [...profiles, version].join(", "),
      sha256: sha256(writeCalculationInput(readings.get(space) as TableInput)),
    })),
    ...(week === null ? {} : { weekBegins: week.begins }),
    ...(fiscalYears.length === 0
      ? {}
      : { fiscalYears: fiscalYears.map(({ body, year }) => ({ body, start: year?.start ?? null })) }),
  };
}
/** The closed days of each year counted over, but of one whose closed days the record could not settle. */
function yearsOf({ from, to, closures, unsettled }: NonNullable<EvaluationSettings["businessDays"]>) {
  if (from === null || to === null) return [];
  return Array.from({ length: to - from + 1 }, (_, place) => from + place)
    .filter((year) => !unsettled.some((one) => one.year === year))
    .map((year) => ({
      year,
      closed: closures.map(({ day }) => day).filter((day) => day.startsWith(`${year}-`)),
    }));
}

// ---- made again ----

/** How many of the rows that a period left out the record keeps of each step. */
const LEFT_OUT_KEPT = 100;
type Trace = Evaluation["trace"];
const kept = (trace: Trace): Trace =>
  trace.map((step) => (step.leftOut === undefined ? step : { ...step, leftOut: step.leftOut.slice(0, LEFT_OUT_KEPT) }));
const stepsOf = (trace: Trace): string =>
  canonicalJson(
    asJson(calculationResults({ ok: true, result: "equal", undeterminedRows: 0, trace: kept(trace) }).steps),
  );

type Made = {
  readonly calculation: Held;
  readonly recipe: RecipeCalculation["recipe"];
  readonly inputs: readonly CalculationInput[];
  readonly settings: CalculationSettings;
  readonly over: ReadonlyMap<string, Over>;
  readonly readings: ReadonlyMap<string, TableInput>;
};
/** The results as the case states them, and whether the recipe gave them again. Those that it gave otherwise are stated
 *  as the record has them, and can't be where it kept them in part: a table, by its count of rows alone, or more rows
 *  left out than it lists. */
// canon:jcjy2y — Results are recomputed at acceptance, at publication and in the checker, never on a read
function resultsStated(made: Made): { readonly agrees: boolean; readonly stated: CalculationResults } | null {
  const { calculation, recipe, inputs, settings, over, readings } = made;
  const byDigest = new Map(settings.identifiers.map((one) => [one.sha256, readings.get(one.space) ?? null]));
  const options = evaluationOptions(
    { inputs, settings } as unknown as RecipeCalculation,
    (digest) => byDigest.get(digest) ?? null,
  );
  const again = evaluate(recipe, Object.fromEntries(over), options);
  const trace = calculation.results.trace as unknown as Trace;
  if (again.ok && stepsOf(again.trace) === stepsOf(trace)) return { agrees: true, stated: calculationResults(again) };
  const last = trace.find(({ step }) => step === recipe.output)?.output;
  const isInPart = trace.some(({ leftOut }) => (leftOut?.length ?? 0) >= LEFT_OUT_KEPT);
  if (last === undefined || isInPart || (typeof last === "object" && "rows" in last)) return null;
  const { undetermined: undeterminedRows } = calculation.results.apart;
  return { agrees: false, stated: calculationResults({ ok: true, result: last, undeterminedRows, trace }) };
}
