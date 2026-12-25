// The one computation behind creating, trying and accepting a calculation: its arguments read, its inputs bound, its
// threshold judged, its recipe given or composed and checked, the evaluator run over the bound inputs, and the results,
// the target's reading and the grade facts made from what the evaluator answered, with what it read besides its inputs.
// Nothing here writes.
import {
  addDecimals,
  checkRecipe,
  compareDecimals,
  type Decimal,
  decimalText,
  evaluate,
  type Figure,
  figureReading,
  type Hashing,
  type MethodVersion,
  parseDecimal,
  type Ratio,
  type Recipe,
  relate,
  resultKey,
  type Step,
  type TableField,
  type TableInput,
  type TraceStep,
  type Undetermined,
} from "@civicsmith/found-calc";
import { bounds, type DateTime, localDay } from "@civicsmith/found-civil-time";
import { canonicalJson, type JsonValue, type Sha256Hex, sha256, startSha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import type { AsJson, CitedPassage, EntityId } from "@civicsmith/substrate-entities";
import { binds } from "@civicsmith/substrate-norm-binding";
import { inForce, isMeasure, type NormId, normOf } from "@civicsmith/substrate-norms";
import type { PassageUndetermined } from "@civicsmith/substrate-obligations";
import { policyDetail } from "@civicsmith/substrate-policies";
import type {
  CalculationKind,
  GradeFacts,
  Input,
  Results,
  TargetReading,
  Terms,
  Threshold,
  Value,
} from "../contract.ts";
import { type CitationCode, judgePassage } from "./citations.ts";
import { BUILT_IN_KINDS, CALCULATION_KINDS, oneOf, USES_KINDS } from "./declare.ts";
import {
  type Bound,
  bindInput,
  figureOf,
  type InputGiven,
  inputsOf,
  THRESHOLD_NAME,
  weakest,
  weakestParties,
} from "./inputs.ts";
import {
  about,
  CODES_OF,
  faultsOf,
  inputNamed,
  operandsOf,
  passedOn,
  reasonOf,
  stepNamed,
  textRefused,
} from "./refusals.ts";
import { type EvaluationRead, identifierReader, type Kept, settingsOf } from "./settings.ts";
import { asJson, idText, isObject, keysAre, memberText, passage } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import type { BoundBy } from "./stated.ts";

/** The one hash and canonical JSON of the record, given to the evaluator. */
export const HASHING: Hashing = {
  sha256: (text) => sha256(text),
  startSha256: () => {
    const stream = startSha256();
    return { update: (chunk: Uint8Array) => stream.update(chunk), digest: () => stream.digest() };
  },
  canonicalJson: (value) => canonicalJson(value as JsonValue),
};

/** A computation's arguments, read from outside. */
export type Asked = {
  readonly question: string;
  readonly terms: Terms;
  readonly period: AsJson<DateTime>;
  readonly kind: CalculationKind;
  readonly inputs: readonly InputGiven[];
  readonly recipe: unknown;
  readonly threshold: Threshold | null;
  /** Whether it is a calculation held, worked out again as it was: its recipe keeps the version it was made in. */
  readonly again?: true;
};

/** What a computation answers: what creation stores, with what a target's reading rests on (`null` for no reading),
 *  from which creation keeps what states it. */
export type Computed = {
  readonly recipe: Recipe;
  readonly inputs: readonly Input[];
  readonly results: Results;
  readonly target: TargetReading | null;
  readonly grade: GradeFacts;
  readonly resultKey: Sha256Hex;
  readonly refs: readonly string[];
  readonly read: EvaluationRead;
  readonly bound: BoundBy | null;
  readonly kept: readonly Kept[];
};

export type ComputeCode =
  | "arguments_malformed"
  | "text_malformed"
  | "vocabulary_unknown"
  | "date_malformed"
  | "input_unknown"
  | CitationCode
  | "recipe_refused"
  | "threshold_refused"
  | "population_missing"
  | "ranking_refused";

type Refusal = { readonly ok: false; readonly code: ComputeCode } & OffendingItems;
const no = (code: ComputeCode, facts: readonly RefusalFact[] = []): Refusal =>
  facts.length === 0 ? { ok: false, code } : { ok: false, code, facts };

/** The most cells one evaluation reads and makes, all its steps together, past which it is refused: a recipe comes from
 *  outside, and a join can make many times the rows it is given. It is as many as the checker of a published case
 *  allows, so no calculation is made that whoever holds the case could not make again. */
const RECIPE_CELLS = 2 ** 28;

/** Words that stand for a judgment, which no ranking's quantity is. */
// canon:85vdrb — No result is worded as a breach, a violation, a diversion, a misuse or a score
const JUDGMENT_WORDS =
  /\b(score|importance|important|suspicion|suspicious|significance|significant|severity|severe|risk|corruption|performance|breach|violation|misuse|diverted)\b/i;

// ---- reading what is given ----

/** A date-time from outside, or `null`: a value civil time places at its precision in its zone. */
export function dateTimeOf(value: unknown): AsJson<DateTime> | null {
  if (!isObject(value) || !keysAre(value, ["value", "precision", "zone"])) return null;
  if (typeof value.value !== "string" || typeof value.zone !== "string") return null;
  if (!["day", "minute", "second", "edtf"].includes(String(value.precision))) return null;
  const read = bounds(value as unknown as DateTime);
  return "refused" in read ? null : (value as unknown as AsJson<DateTime>);
}

/** The terms from outside, or their refusal. */
function termsOf(value: unknown): Terms | Refusal {
  if (!isObject(value) || !keysAre(value, ["counts", "population", "definition", "measuresOn"]))
    return no("arguments_malformed");
  const counts = memberText(value.counts);
  if (counts === null) return textRefused("counts", value.counts);
  const [population, definition] = [value.population, value.definition].map((one) =>
    one === null ? null : (memberText(one) ?? undefined),
  );
  if (population === undefined) return textRefused("population", value.population);
  if (definition === undefined) return textRefused("definition", value.definition);
  const measuresOn = value.measuresOn === null ? null : dateTimeOf(value.measuresOn);
  if (value.measuresOn !== null && measuresOn === null) return about("date_malformed", "field", "measures_on");
  return { counts, population, definition, measuresOn };
}

/** A threshold from outside: `null`, `undefined` where it is not one. */
function thresholdOf(value: unknown): Threshold | null | undefined {
  if (value === null) return null;
  if (!isObject(value)) return undefined;
  if (keysAre(value, ["value", "cites"])) {
    const figure = figureOf(value.value);
    const cites = passage(value.cites);
    return figure === null || cites === null ? undefined : { value: figure as AsJson<Figure>, cites };
  }
  if (keysAre(value, ["norm", "path"]) && idText(value.norm) !== null)
    if (value.path === null || (typeof value.path === "string" && value.path.length > 0))
      return { norm: value.norm as NormId, path: value.path as Threshold extends { path: infer P } ? P : never };
  return undefined;
}

/** A computation's arguments from outside, or the code refusing them, in the order they are judged. */
export function askedOf(given: {
  readonly question: string;
  readonly terms: unknown;
  readonly period: unknown;
  readonly kind: string;
  readonly inputs: readonly unknown[];
  readonly recipe: unknown;
  readonly threshold: unknown;
}): Asked | Refusal {
  const question = memberText(given.question);
  if (question === null) return textRefused("question", given.question);
  const terms = termsOf(given.terms);
  if ("ok" in terms) return terms;
  if (!oneOf(CALCULATION_KINDS, given.kind)) return about("vocabulary_unknown", "field", "calculation_kinds");
  const period = dateTimeOf(given.period);
  if (period === null) return about("date_malformed", "field", "period");
  const inputs = inputsOf(given.inputs);
  if (inputs === null || inputs.length === 0) return no("arguments_malformed");
  const threshold = thresholdOf(given.threshold);
  if (threshold === undefined) return no("arguments_malformed");
  if (given.recipe !== null && asJson(given.recipe) === undefined) return no("arguments_malformed");
  return { question, terms, period, kind: given.kind, inputs, recipe: given.recipe, threshold };
}

/** The last local day a date-time covers, in its own zone, or `null` where it is open. */
export function lastDay(period: AsJson<DateTime>): string | null {
  const read = bounds(period as unknown as DateTime);
  if ("refused" in read || read.latest === null) return null;
  const day = localDay(new Date(Date.parse(read.latest) - 1).toISOString().replace(/\.\d+Z$/, "Z"), period.zone);
  return typeof day === "string" ? day : null;
}

// ---- the threshold ----

type JudgedThreshold = {
  readonly figure: Figure;
  readonly norm: NormId | null;
  readonly comparator: "at_least" | "at_most" | "within" | null;
  readonly body: EntityId | null;
  readonly definitionStated: boolean;
  readonly normText: readonly string[];
};

/** A threshold judged for the period: a value whose passage the call may see, or a held norm that is a measure for the
 *  call, not out of force on the period's last day, carrying a target whose threshold gives the figure. */
// canon:34dfr0 — A threshold is a value, or a held norm cited at its version
// canon:yb0qf8 — A norm not in force for the calculation's period is refused as a threshold, or stated undetermined with the reason
// canon:wsgf7m — A norm whose text is not held is not a measure, and a threshold or a policy comparison resting on it is refused
function judgeThreshold(
  state: AnalysisState,
  ctx: CallContext,
  threshold: Threshold,
  period: AsJson<DateTime>,
): JudgedThreshold | Refusal {
  if ("value" in threshold) {
    if (!state.sees(ctx, threshold.cites.document)) return no("passage_unknown", [inputNamed(THRESHOLD_NAME)]);
    return {
      figure: threshold.value as unknown as Figure,
      norm: null,
      comparator: null,
      body: null,
      definitionStated: false,
      normText: [],
    };
  }
  const norm = normOf(state.norms, ctx, threshold.norm);
  if (!norm.ok) return about("threshold_refused", "reason", "norm_unknown");
  const measure = isMeasure(state.norms, ctx, threshold.norm);
  if (!measure.ok) return about("threshold_refused", "reason", "norm_unknown");
  if (!measure.value.measure) return passedOn("threshold_refused", measure.value.why, CODES_OF.norms);
  const day = lastDay(period);
  if (day !== null) {
    const answer = inForce(state.norms, ctx, { norm: threshold.norm, path: threshold.path, date: day });
    if (answer.ok && answer.value.answer === "not_in_force")
      return about("threshold_refused", "reason", "not_in_force");
    if (!answer.ok) return passedOn("threshold_refused", answer.code, CODES_OF.norms);
  }
  const detail = policyDetail(state.policies, ctx, threshold.norm);
  const target = detail.ok ? (detail.value?.target ?? null) : null;
  if (target === null) return about("threshold_refused", "reason", "no_target");
  const owner = detail.ok ? (detail.value?.owner ?? null) : null;
  const issuer = owner ?? norm.value.issuer;
  return {
    figure: target.threshold.figure as unknown as Figure,
    norm: threshold.norm,
    comparator: target.threshold.comparator,
    body: "entity" in issuer ? issuer.entity : null,
    definitionStated: "cites" in target.definition,
    normText: [...new Set(norm.value.held.state === "text" ? norm.value.held.text.map((one) => one.document) : [])],
  };
}

// ---- the recipe ----

/** The method version of the recipes composed here, whatever newer one there is: it has every step they take. A total of
 *  a table whose column of periods has another name than `period` alone needs the later one, which finds it by its role. */
const COMPOSED_IN: MethodVersion = "bio-calc/1";

/** A step of the closed grammar, named. */
const step = (one: Step): Step => one;

/** Whether a column holds the rows' periods under another name than `period`, by which alone the older version finds it. */
const isPeriodByRole = ({ name, role }: TableField): boolean => role === "period" && name !== "period";

/** A recipe given, in the version that keeps it from adding rows of different periods: the older one can't tell them where
 *  their column has another name than `period`, nor past a grouping or a join. The later one has all its steps. */
// canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
function heldToPeriods(recipe: Recipe, bound: ReadonlyMap<string, Bound>): Recipe {
  const columns = [...bound.values()].flatMap((one) => ("fields" in one.bound ? one.bound.fields : []));
  const isPast = (name: string): boolean => {
    const from = recipe.steps.find((one) => one.as === name);
    if (from === undefined) return false;
    return from.op === "group" || from.op === "join" || ("from" in from && isPast(from.from));
  };
  const added = recipe.steps.flatMap((one) =>
    one.op === "sum" || (one.op === "group" && one.measure.op === "sum")
      ? [one.from]
      : one.op === "share" && one.field !== undefined
        ? [one.whole]
        : [],
  );
  const isMissed =
    (added.length > 0 && columns.some(isPeriodByRole)) ||
    (added.some(isPast) && columns.some(({ role }) => role === "period"));
  return isMissed ? { ...recipe, method: "bio-calc/2" } : recipe;
}

/** The recipe a built-in kind composes over its inputs when none is given: a count of one table's rows; the total of
 *  one table's amount column, or its one number column; and the share (the ratio of the counts), ratio or difference
 *  of the first input to the second, each a table counted or a figure. */
// canon:xx49fh — Checking a claim: terms and period first, a table, a recipe, a result with its denominator, then acceptance
function defaultRecipe(
  kind: CalculationKind,
  inputs: readonly InputGiven[],
  bound: ReadonlyMap<string, Bound>,
): Recipe | null {
  const isTable = (name: string) => "fields" in (bound.get(name)?.bound ?? {});
  const declared = inputs.map(({ name }) => ({ name, kind: isTable(name) ? ("table" as const) : ("figure" as const) }));
  const recipe = (steps: readonly Step[], output: string, method = COMPOSED_IN): Recipe => ({
    method,
    inputs: declared,
    steps,
    output,
  });
  const [first, second] = inputs;
  if (first === undefined) return null;
  if (kind === "count" && inputs.length === 1 && isTable(first.name))
    return recipe([step({ as: "count", op: "count", from: first.name })], "count");
  if (kind === "total" && inputs.length === 1 && isTable(first.name)) {
    const table = bound.get(first.name)?.bound as TableInput;
    const numbers = table.fields.filter((field) => field.type === "number");
    const field = table.fields.find((one) => one.name === "amount") ?? (numbers.length === 1 ? numbers[0] : undefined);
    if (field === undefined) return null;
    // canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
    const byRole = table.fields.some(isPeriodByRole);
    return recipe(
      [step({ as: "total", op: "sum", from: first.name, field: field.name })],
      "total",
      byRole ? "bio-calc/2" : COMPOSED_IN,
    );
  }
  if (second === undefined || inputs.length !== 2) return null;
  const value = (name: string, as: string): readonly Step[] =>
    isTable(name) ? [step({ as, op: "count", from: name })] : [];
  const ref = (name: string, as: string) => (isTable(name) ? as : name);
  const a = ref(first.name, "a_count");
  const b = ref(second.name, "b_count");
  const counted = [...value(first.name, "a_count"), ...value(second.name, "b_count")];
  // A share of one table's rows in another's is the ratio of their counts: the grammar's share step takes a part
  // selected from its whole, which two declared tables are not.
  if (kind === "ratio" || kind === "share")
    return recipe([...counted, step({ as: kind, op: "ratio", numerator: a, denominator: b })], kind);
  if (kind === "difference")
    return recipe([...counted, step({ as: "difference", op: "difference", a, b })], "difference");
  return null;
}

/** Whether a period lies within the calculation's: its instants inside the calculation's, both ends known. */
function inside(period: AsJson<DateTime>, within: AsJson<DateTime>): boolean {
  const a = bounds(period as unknown as DateTime);
  const b = bounds(within as unknown as DateTime);
  if ("refused" in a || "refused" in b) return false;
  if (a.earliest === null || a.latest === null || b.earliest === null || b.latest === null) return false;
  return Date.parse(a.earliest) >= Date.parse(b.earliest) && Date.parse(a.latest) <= Date.parse(b.latest);
}

/** Budget against actuals over two money inputs named adopted and actual, each of one phase and one basis, every fact
 *  of both placed within the calculation's period, the one fiscal period compared (a fact whose period is
 *  undetermined is refused, never placed by a guess): their two totals and how the actual stands to the adopted, each
 *  total selected by its basis so the bases are stated in the recipe beside the result. */
// canon:e7mmdx — A unit cost is a ratio with its unit, and budget against actuals compares two totals per fiscal period within one phase and basis
// canon:8ghvb1 — Undetermined is a first-class answer
function budgetRecipe(
  inputs: readonly InputGiven[],
  bound: ReadonlyMap<string, Bound>,
  period: AsJson<DateTime>,
): Recipe | Refusal {
  const adopted = bound.get("adopted")?.bound;
  const actual = bound.get("actual")?.bound;
  if (
    inputs.length !== 2 ||
    adopted === undefined ||
    actual === undefined ||
    !("fields" in adopted) ||
    !("fields" in actual)
  )
    return about("recipe_refused", "reason", "budget_inputs");
  for (const [table, phase] of [
    [adopted, "adopted"],
    [actual, "actual"],
  ] as const) {
    const rows = table.rows as readonly { readonly [key: string]: JsonValue }[];
    if (!Array.isArray(rows) || rows.some((row) => row.phase !== phase))
      return about("recipe_refused", "reason", "budget_phase");
    if (new Set(rows.map((row) => row.basis)).size > 1) return about("recipe_refused", "reason", "budget_basis");
  }
  for (const name of ["adopted", "actual"]) {
    const periods = bound.get(name)?.periods;
    if (periods === undefined || periods.some((one) => one === null || !inside(one, period)))
      return about("recipe_refused", "reason", "budget_period");
  }
  const basis = (table: TableInput) => {
    const [first] = table.rows as readonly { readonly [key: string]: JsonValue }[];
    return typeof first?.basis === "string" ? first.basis : "";
  };
  return {
    method: COMPOSED_IN,
    inputs: [
      { name: "adopted", kind: "table" },
      { name: "actual", kind: "table" },
    ],
    steps: [
      step({
        as: "adopted_basis",
        op: "select",
        from: "adopted",
        where: [{ field: "basis", test: "eq", value: basis(adopted) }],
      }),
      step({
        as: "actual_basis",
        op: "select",
        from: "actual",
        where: [{ field: "basis", test: "eq", value: basis(actual) }],
      }),
      step({ as: "adopted_total", op: "sum", from: "adopted_basis", field: "amount" }),
      step({ as: "actual_total", op: "sum", from: "actual_basis", field: "amount" }),
      step({ as: "comparison", op: "compare", a: "actual_total", b: "adopted_total" }),
    ],
    output: "comparison",
  };
}

/** The step a recipe names as its output. */
const outputStep = (recipe: Recipe): Step | undefined => recipe.steps.find((one) => one.as === recipe.output);

// ---- the results ----

const isRatio = (value: unknown): value is Ratio => isObject(value) && "numerator" in value && "denominator" in value;
const isUndetermined = (value: unknown): value is Undetermined => isObject(value) && value.undetermined === true;

/** What the evaluator answered, as a value: a figure, undetermined, a labeled comparison, or a table's row count. */
// canon:5jqvyt — A comparison gives a labeled computed fact: lower, equal, higher or undetermined
function valueOf(result: unknown): Value {
  if (result === "lower" || result === "equal" || result === "higher") return { comparison: result };
  if (isUndetermined(result)) return { undetermined: result as AsJson<Undetermined> };
  if (isRatio(result)) return valueOf(result.value);
  if (isObject(result) && "fields" in result) {
    const rows = (result as unknown as TableInput).rows;
    let count = 0;
    if (Array.isArray(rows)) count = rows.length;
    else for (let it = (rows as () => Iterator<unknown>)(), next = it.next(); !next.done; next = it.next()) count++;
    return { rows: count };
  }
  return { figure: result as AsJson<Figure> };
}

/** The digest of a table answered, of which the results hold the count of rows alone; nothing for any other answer. */
function answeredOf(result: unknown): Pick<EvaluationRead, "answered"> {
  if (!isObject(result) || !("fields" in result)) return {};
  const { fields, rows } = result as unknown as TableInput;
  const digest = (value: unknown) => sha256(canonicalJson(value as JsonValue));
  // Row by row, so that a large table is never one text.
  return { answered: digest([fields, ...(rows as readonly unknown[]).map(digest)]) };
}

/** Whether a figure meets a target that is a range: met where all it may stand for lies in the range, whatever a bound
 *  rounded in print stands for; not met where none does; else undetermined. */
// canon:m8xvcm — Whether a target was met is a calculation: met or not met where it binds, a labeled comparison where it is a benchmark
// canon:8ghvb1 — Undetermined is a first-class answer
function isWithin(figure: Figure, range: Figure): "met" | "not_met" | "undetermined" {
  const relation = relate(figure, range);
  if (relation === "equal") return "met";
  if (relation === "lower" || relation === "higher") return "not_met";
  const [one, all] = [figureReading(figure), figureReading(range)];
  if (!("why" in relation) || relation.why !== "readings_overlap" || !one.ok || !all.ok) return "undetermined";
  const [low, high] =
    range.precision === "range"
      ? [range.low, range.high]
      : [`${range.sign === "-" ? "-" : ""}${range.value}`, `${range.sign === "-" ? "-" : ""}${range.value}`];
  // A bound rounded in print reads as far either side of what is printed: what is surely inside lies past both.
  const inner = (printed: string, outer: Decimal): Decimal | null => {
    const at = parseDecimal(printed);
    const away = decimalText(outer);
    const back = parseDecimal(away.startsWith("-") ? away.slice(1) : `-${away}`);
    return at === null || back === null ? null : addDecimals(addDecimals(at, at), back);
  };
  const [from, to] = [inner(low, all.lo), inner(high, all.hi)];
  if (from === null || to === null) return "undetermined";
  return compareDecimals(one.lo, from) >= 0 && compareDecimals(one.hi, to) <= 0 ? "met" : "undetermined";
}

/** The reading of whether a target was met: met or not met only where the target binds the body measured on the
 *  period's last day; else the comparison, labeled not binding on the body, or with the reason `substrate/norm-binding`
 *  gives. With it, what its answer rests on. */
// canon:m8xvcm — Whether a target was met is a calculation: met or not met where it binds, a labeled comparison where it is a benchmark
// canon:7knp8b — Where it is undetermined whether a target binds the body, the result is the comparison with the reason
// canon:v1158f — No result says nonconforming, violated, breach or not met against a norm that does not bind the body measured
// canon:92cya3 — Where a measure's definition differs from the target's own, that is said beside the result
function targetReading(
  state: AnalysisState,
  ctx: CallContext,
  value: Value,
  threshold: JudgedThreshold,
  period: AsJson<DateTime>,
): { readonly target: TargetReading; readonly bound: BoundBy } | Refusal {
  if (threshold.norm === null || threshold.body === null) return about("threshold_refused", "reason", "no_target");
  const figure = "figure" in value ? (value.figure as unknown as Figure) : null;
  const relation = figure === null ? null : relate(figure, threshold.figure);
  const settled = relation === "lower" || relation === "equal" || relation === "higher" ? relation : null;
  const comparison = settled === null ? "undetermined" : settled === "lower" ? "below" : "at_or_above";
  const met =
    threshold.comparator === "within" && figure !== null
      ? isWithin(figure, threshold.figure)
      : settled === null
        ? "undetermined"
        : threshold.comparator === "at_least"
          ? settled === "lower"
            ? "not_met"
            : "met"
          : settled === "higher"
            ? "not_met"
            : "met";
  // Two definitions are never judged equal: a stated one is said to differ.
  const definition: TargetReading["definition"] = !threshold.definitionStated ? "no_definition_stated" : "differs";
  const day = lastDay(period);
  const answer =
    day === null ? null : binds(state.bindings, ctx, { norm: threshold.norm, body: threshold.body, date: day });
  const { norm, body } = threshold;
  const read = (reading: TargetReading["reading"]) => ({
    target: { norm, body, definition, reading },
    bound: { norm, on: day, restsOn: answer?.ok ? answer.value.restsOn : [] },
  });
  if (answer !== null && answer.ok && answer.value.answer === "binds") return read({ binds: true, met });
  if (answer !== null && answer.ok && answer.value.answer === "benchmark")
    return read({ binds: false, comparison, notBindingOn: body });
  const why =
    answer !== null && answer.ok && answer.value.answer === "undetermined" ? answer.value.why : "date_undetermined";
  return read({ binds: "undetermined", comparison, why });
}

// ---- the passages ----

/** The passages a computation cites that the record could not place, or its refusal of the first cited figure or
 *  threshold value whose passage may not be cited. The evaluator's computation asks nothing of a passage, so creation
 *  and a trial ask this first. */
export async function passagesOf(
  state: AnalysisState,
  ctx: CallContext,
  asked: Asked,
): Promise<{ readonly undetermined: readonly PassageUndetermined[] } | Refusal> {
  const undetermined: PassageUndetermined[] = [];
  const cited: { readonly passage: CitedPassage; readonly by: string }[] = asked.inputs.flatMap(({ name, ref }) =>
    "figure" in ref ? [{ passage: ref.cites, by: name }] : [],
  );
  if (asked.threshold !== null && "value" in asked.threshold)
    cited.push({ passage: asked.threshold.cites, by: THRESHOLD_NAME });
  for (const { passage, by } of cited) {
    const judged = await judgePassage(state, ctx, passage);
    if (!judged.ok) return { ...judged, facts: [inputNamed(by)] };
    undetermined.push(...judged.value);
  }
  return { undetermined };
}

// ---- the computation ----

/** Computes what creation stores, or refuses in the order the inputs, the threshold, the recipe and the evaluation
 *  are judged. Only the evaluator computes: no number is taken from the caller. */
// canon:ryy53v — Only the evaluator computes, and no stored number comes from a caller or a model
// canon:jfn9af — A result is keyed by recipe, inputs and method version together
// canon:z0mxf9 — Each evaluation yields a trace of every step, what it set aside and why, and the method version
// canon:q19h04 — Recipe arithmetic is not a weakening step: the method is disclosed, not graded
export function compute(state: AnalysisState, ctx: CallContext, asked: Asked): Computed | Refusal {
  const bound = new Map<string, Bound>();
  for (const input of asked.inputs) {
    const one = bindInput(state, ctx, input.ref);
    if (one === "unknown") return no("input_unknown", [inputNamed(input.name)]);
    if (one === "passage") return no("passage_unknown", [inputNamed(input.name)]);
    bound.set(input.name, one);
  }
  const threshold = asked.threshold === null ? null : judgeThreshold(state, ctx, asked.threshold, asked.period);
  if (threshold !== null && "ok" in threshold) return threshold;
  if (asked.kind === "target" && (threshold === null || threshold.norm === null))
    return about("threshold_refused", "reason", "no_target");
  let recipe: Recipe;
  if (asked.recipe === null) {
    const composed = BUILT_IN_KINDS.includes(asked.kind)
      ? defaultRecipe(asked.kind, asked.inputs, bound)
      : asked.kind === "budget_against_actuals"
        ? budgetRecipe(asked.inputs, bound, asked.period)
        : null;
    if (composed === null) return about("recipe_refused", "reason", "recipe_required");
    if ("ok" in composed) return composed;
    recipe = composed;
  } else {
    const checked = checkRecipe(asked.recipe);
    if (!checked.ok) return no("recipe_refused", faultsOf(checked.errors));
    recipe = asked.again ? checked.recipe : heldToPeriods(checked.recipe, bound);
  }
  const out = outputStep(recipe);
  const ratioOut = out?.op === "ratio" || out?.op === "share";
  // canon:3m3nmn — A measure of what an office does shows what it counted and out of how many
  // canon:k1agqy — Every measure over uses of powers states its denominator, its population and its derivation
  // A target reading sets its measure beside a norm as every threshold on a norm does.
  if (USES_KINDS.includes(asked.kind) || (threshold !== null && threshold.norm !== null))
    if (asked.terms.population === null || asked.terms.definition === null || !ratioOut)
      return no("population_missing");
  // canon:fvwqew — A ranking names its quantity or formula, scope and period, cites its inputs and states what it could not count
  // canon:j8r8nb — A combined measure with a stated formula and cited inputs is a computed fact, never a grade, a judgment or an ordering of people
  if (asked.kind === "ranking" && (out?.op !== "sort" || JUDGMENT_WORDS.test(asked.terms.counts)))
    return no("ranking_refused");
  if (asked.kind === "unit_cost" && out?.op !== "ratio") return about("recipe_refused", "reason", "unit_cost_ratio");
  if (asked.kind === "estimate" && !asked.inputs.some((input) => "draw" in input.ref))
    return about("recipe_refused", "reason", "draw_required");
  const bindings: Record<string, TableInput | Figure> = {};
  for (const [name, one] of bound) bindings[name] = one.bound;
  if (threshold !== null && recipe.inputs.some((input) => input.name === THRESHOLD_NAME))
    bindings[THRESHOLD_NAME] = threshold.figure;
  const people = [...bound].filter(([, one]) => one.people).map(([name]) => name);
  const jurisdiction = state.jurisdiction();
  const evaluation = evaluate(recipe, bindings, {
    jurisdiction,
    resolveId: identifierReader(jurisdiction),
    peopleInputs: people,
    cells: RECIPE_CELLS,
  });
  if (!evaluation.ok) {
    if (evaluation.code === "sort_not_quantity") return no("ranking_refused", stepNamed(evaluation.step));
    if (evaluation.errors !== undefined) return no("recipe_refused", faultsOf(evaluation.errors));
    return no("recipe_refused", [
      reasonOf(evaluation.code, CODES_OF.calc),
      ...stepNamed(evaluation.step),
      ...operandsOf(evaluation.operands ?? []),
    ]);
  }
  const value = valueOf(evaluation.result);
  const denominator =
    isRatio(evaluation.result) && !isUndetermined(evaluation.result.denominator)
      ? (evaluation.result.denominator as AsJson<Figure>)
      : null;
  const withdrawn = [...bound.values()].reduce((sum, one) => sum + one.withdrawn, 0);
  const results: Results = {
    value,
    denominator,
    apart: { undetermined: evaluation.undeterminedRows, outOfView: 0, withdrawn },
    transfersBetweenFunds: [...bound.values()].some((one) => one.transfers),
    trace: evaluation.trace as unknown as readonly AsJson<TraceStep>[],
  };
  let read: { readonly target: TargetReading; readonly bound: BoundBy } | null = null;
  if (asked.kind === "target" && threshold !== null) {
    const judged = targetReading(state, ctx, value, threshold, asked.period);
    if ("ok" in judged) return judged;
    read = judged;
  }
  const inputs: Input[] = asked.inputs.map((input) => ({
    name: input.name,
    ref: input.ref,
    fingerprint: (bound.get(input.name) as Bound).fingerprint,
  }));
  const tables = new Map(
    [...bound].flatMap(([name, one]) => ("fields" in one.bound ? [[name, one.bound] as const] : [])),
  );
  const kept = [...tables].flatMap(([name, table]) => (bound.get(name)?.changes === true ? [{ name, table }] : []));
  const hashes: Record<string, string> = Object.fromEntries(inputs.map((input) => [input.name, input.fingerprint]));
  if (asked.threshold !== null) hashes[THRESHOLD_NAME] = sha256(canonicalJson(asked.threshold as unknown as JsonValue));
  const graded = asked.inputs.map((input) => {
    const one = bound.get(input.name) as Bound;
    return { name: input.name, grade: one.grade, why: one.why, parties: one.parties };
  });
  return {
    recipe,
    inputs,
    results,
    target: read?.target ?? null,
    grade: {
      grade: weakest(graded.map((one) => one.grade)),
      parties: weakestParties(graded.map((one) => one.parties)),
      inputs: graded,
      method: recipe.method,
    },
    resultKey: resultKey(recipe, hashes, HASHING) as Sha256Hex,
    refs: [...new Set([...bound.values()].flatMap((one) => one.refs))],
    read: {
      settings: settingsOf(recipe, tables, people, jurisdiction),
      threshold: threshold?.figure ?? null,
      normText: threshold?.normText ?? [],
      ...answeredOf(evaluation.result),
      fields: Object.fromEntries(kept.map(({ name, table }) => [name, table.fields])),
    },
    bound: read?.bound ?? null,
    kept,
  };
}

export type { Refusal as ComputeRefusal };
