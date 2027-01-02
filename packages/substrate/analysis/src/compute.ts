// The one computation behind creating, trying and accepting a calculation: its arguments read, its inputs bound, its
// threshold judged, its recipe given or composed and checked, the evaluator run over the bound inputs, and the results,
// the target's reading and the grade facts made from what the evaluator answered, with what it read besides its inputs.
// Nothing here writes.
import {
  addDecimals,
  type Combining,
  checkRecipe,
  compareDecimals,
  type Decimal,
  decimalText,
  evaluate,
  type Figure,
  figureReading,
  type GroupMeasure,
  type Hashing,
  type MethodVersion,
  type PeriodOver,
  parseDecimal,
  type Ratio,
  type Recipe,
  ratioDefault,
  relate,
  resultKey,
  type Step,
  type TableInput,
  type TraceStep,
  type Undetermined,
} from "@civicsmith/found-calc";
import { bounds, type DateTime, localDay } from "@civicsmith/found-civil-time";
import { canonicalJson, type JsonValue, type Sha256Hex, sha256, startSha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import type { AsJson, CitedPassage, EntityId } from "@civicsmith/substrate-entities";
import { binds } from "@civicsmith/substrate-norm-binding";
import { inForce, isMeasure, limitReadsOf, type NormId, normOf, portionOf } from "@civicsmith/substrate-norms";
import { type PassageUndetermined, ruleStands } from "@civicsmith/substrate-obligations";
import { policyDetail } from "@civicsmith/substrate-policies";
import type {
  Calculation,
  CalculationKind,
  FiguresChosen,
  GradeFacts,
  Input,
  InputFigures,
  Results,
  TargetReading,
  Terms,
  Threshold,
  Value,
} from "../contract.ts";
import { choiceOf, doesAsChosen, overOf } from "./chosen.ts";
import { type CitationCode, judgePassage } from "./citations.ts";
import { BUILT_IN_KINDS, CALCULATION_KINDS, oneOf, USES_KINDS } from "./declare.ts";
import { type FiguresGiven, figuresTold, LISTED, nothingCounted } from "./figures.ts";
import {
  type Bound,
  bindInput,
  factTold,
  figureOf,
  type InputGiven,
  inputsOf,
  THRESHOLD_NAME,
  weakest,
  weakestParties,
} from "./inputs.ts";
import { judgeFigures } from "./judged.ts";
import {
  about,
  CODES_OF,
  faultsOf,
  inputNamed,
  operandsOf,
  part,
  passedOn,
  reasonOf,
  stepNamed,
  textRefused,
} from "./refusals.ts";
import { oneEach } from "./removed.ts";
import { type EvaluationRead, identifierReader, type Kept, noting, settingsOf } from "./settings.ts";
import { asJson, dateTimeOf, idText, isObject, keysAre, memberText, passage } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import type { BoundBy } from "./stated.ts";
import { nothingTold, waitsTold } from "./states.ts";

/** The one hash and canonical JSON of the record, given to the evaluator. */
export const HASHING: Hashing = {
  sha256: (text) => sha256(text),
  startSha256: () => {
    const stream = startSha256();
    return { update: (chunk: Uint8Array) => stream.update(chunk), digest: () => stream.digest() };
  },
  canonicalJson: (value) => canonicalJson(value as JsonValue),
};

/** A recipe's terms, which always say what was chosen of its figures, were it nothing. */
type TermsRead = Terms & { readonly figures: FiguresChosen };

/** A computation's arguments, read from outside. */
export type Asked = {
  readonly question: string;
  readonly terms: TermsRead;
  readonly period: AsJson<DateTime>;
  readonly kind: CalculationKind;
  readonly inputs: readonly InputGiven[];
  readonly recipe: unknown;
  readonly threshold: Threshold | null;
  /** Whether it is a calculation held, worked out again as it was: its recipe keeps the version it was made in. */
  readonly again?: true;
  /** Whether it is one made before anything was chosen of its figures: none of them is judged, as then. */
  readonly before?: true;
};

/** What a computation answers: what creation stores, with what a target's reading rests on (`null` for no reading),
 *  from which creation keeps what states it. */
export type Computed = {
  readonly recipe: Recipe;
  readonly inputs: readonly Input[];
  /** Without `figures` for a calculation made before they were told, whose results are held so. */
  readonly results: Omit<Results, "figures"> & { readonly figures?: readonly InputFigures[] };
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
  | "ranking_refused"
  | "figures_wait"
  | "choice_unknown";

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

/** The terms from outside, or their refusal. */
function termsOf(value: unknown): TermsRead | Refusal {
  if (!isObject(value) || !keysAre(value, ["counts", "population", "definition", "measuresOn"], ["figures"]))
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
  const figures = choiceOf(value.figures);
  if ("fault" in figures) {
    const { fault } = figures;
    if (typeof fault === "string") return no(fault);
    return "field" in fault ? about(fault.code, "field", fault.field) : about(fault.code, "reason", fault.reason);
  }
  return { counts, population, definition, measuresOn, figures };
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

/** The local day of a moment, or `null`. */
function dayAt(ms: number, { zone }: AsJson<DateTime>): string | null {
  const day = localDay(new Date(ms).toISOString().replace(/\.\d+Z$/, "Z"), zone);
  return typeof day === "string" ? day : null;
}
/** The first local day a date-time covers, in its own zone, or `null` where it is open. */
function firstDay(period: AsJson<DateTime>): string | null {
  const read = bounds(period as unknown as DateTime);
  return "refused" in read || read.earliest === null ? null : dayAt(Date.parse(read.earliest), period);
}
/** The last, likewise. */
export function lastDay(period: AsJson<DateTime>): string | null {
  const read = bounds(period as unknown as DateTime);
  return "refused" in read || read.latest === null ? null : dayAt(Date.parse(read.latest) - 1, period);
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
  // A portion that was withdrawn, or never held, gives no limit.
  const portion = threshold.path === null ? null : portionOf(state.norms, ctx, threshold.norm, threshold.path);
  if (portion !== null && !portion.ok) return passedOn("threshold_refused", portion.code, CODES_OF.norms);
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

/** The method version of the recipes composed here that add no figures: it has every step they take. */
const COUNTED_IN: MethodVersion = "bio-calc/1";
/** That of those that add figures or combine them over a period: it finds the rows' periods by their column's role, and
 *  adds two amounts only where they are surely of one period. */
const ADDED_IN: MethodVersion = "bio-calc/2";

/** A step of the closed grammar, named. */
const step = (one: Step): Step => one;

/** A recipe given, in the version that keeps it from adding rows of different periods: the older one can't tell them
 *  where their column has another name than `period`, nor past a grouping or a join, nor two of one approximate month.
 *  The later one has all its steps. */
// canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
function heldToPeriods(recipe: Recipe, bound: ReadonlyMap<string, Bound>): Recipe {
  const adds = recipe.steps.some(
    (one) =>
      one.op === "sum" ||
      (one.op === "group" && one.measure.op === "sum") ||
      (one.op === "share" && one.field !== undefined),
  );
  const isOfPeriods = [...bound.values()].some(
    (one) => "fields" in one.bound && one.bound.fields.some(({ role }) => role === "period"),
  );
  return adds && isOfPeriods ? { ...recipe, method: ADDED_IN } : recipe;
}

/** The steps that combine a table's figures over the period chosen, and the field that then holds them: a row for each
 *  such period, which whoever adds the rows up again can do only where there is one. An average states its rounding,
 *  that of a ratio with none stated. */
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
// canon:nc5nfq — Rounding states its mode, and rounding with no stated mode is refused
function combinedOver(over: PeriodOver, from: string, as: string, field: string | null, way: Combining | null) {
  const measure: GroupMeasure =
    field === null || way === null
      ? { op: "count" }
      : way === "average"
        ? { op: way, field, ...ratioDefault }
        : { op: way, field };
  return { step: step({ as, op: "group", from, by: [], over, measure }), field: measure.op };
}

/** The recipe a built-in kind composes over its inputs when none is given: a count of one table's rows; the total of
 *  one table's amount column, or its one number column; and the share (the ratio of the counts), ratio or difference
 *  of the first input to the second, each a table counted or a figure. Where a period was chosen, a total's figures are
 *  combined over it in the way chosen, and rows counted are those that lie whole in it. */
// canon:xx49fh — Checking a claim: terms and period first, a table, a recipe, a result with its denominator, then acceptance
function defaultRecipe(
  kind: CalculationKind,
  inputs: readonly InputGiven[],
  bound: ReadonlyMap<string, Bound>,
  chosen: FiguresChosen,
): Recipe | Refusal | null {
  const over = overOf(chosen);
  const isTable = (name: string) => "fields" in (bound.get(name)?.bound ?? {});
  const declared = inputs.map(({ name }) => ({ name, kind: isTable(name) ? ("table" as const) : ("figure" as const) }));
  const recipe = (steps: readonly Step[], output: string, method = over === null ? COUNTED_IN : ADDED_IN): Recipe => ({
    method,
    inputs: declared,
    steps,
    output,
  });
  const [first, second] = inputs;
  if (first === undefined) return null;
  const counts = (from: string, as: string): readonly Step[] => {
    if (over === null) return [step({ as, op: "count", from })];
    const combined = combinedOver(over, from, `${as}_combined`, null, null);
    return [combined.step, step({ as, op: "sum", from: `${as}_combined`, field: combined.field })];
  };
  if (kind === "count" && inputs.length === 1 && isTable(first.name))
    return recipe(counts(first.name, "count"), "count");
  if (kind === "total" && inputs.length === 1 && isTable(first.name)) {
    const table = bound.get(first.name)?.bound as TableInput;
    const numbers = table.fields.filter((field) => field.type === "number");
    const field = table.fields.find((one) => one.name === "amount") ?? (numbers.length === 1 ? numbers[0] : undefined);
    if (field === undefined) return null;
    // canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
    if (over === null)
      return recipe([step({ as: "total", op: "sum", from: first.name, field: field.name })], "total", ADDED_IN);
    if (chosen.combining === null) return about("recipe_refused", "reason", "combining_needed");
    const combined = combinedOver(over, first.name, "combined", field.name, chosen.combining);
    const total = step({ as: "total", op: "sum", from: "combined", field: combined.field });
    return recipe([combined.step, total], "total");
  }
  if (second === undefined || inputs.length !== 2) return null;
  const value = (name: string, as: string): readonly Step[] => (isTable(name) ? counts(name, as) : []);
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
 *  undetermined is refused, never placed by a guess): their two totals, the facts of each combined over the period
 *  chosen where one was, and how the actual stands to the adopted, each
 *  total selected by its basis so the bases are stated in the recipe beside the result. */
// canon:e7mmdx — A unit cost is a ratio with its unit, and budget against actuals compares two totals per fiscal period within one phase and basis
// canon:8ghvb1 — Undetermined is a first-class answer
function budgetRecipe(
  inputs: readonly InputGiven[],
  bound: ReadonlyMap<string, Bound>,
  period: AsJson<DateTime>,
  chosen: FiguresChosen,
): Recipe | Refusal {
  const over = overOf(chosen);
  if (over !== null && chosen.combining === null) return about("recipe_refused", "reason", "combining_needed");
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
  const total = (as: string, from: string): readonly Step[] => {
    if (over === null) return [step({ as, op: "sum", from, field: "amount" })];
    const combined = combinedOver(over, from, `${as}_combined`, "amount", chosen.combining);
    return [combined.step, step({ as, op: "sum", from: `${as}_combined`, field: combined.field })];
  };
  return {
    method: ADDED_IN,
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
      ...total("adopted_total", "adopted_basis"),
      ...total("actual_total", "actual_basis"),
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

/** How a target's norm stands to the body measured over the period: it bound the body and stood for it as its limit
 *  (`ruleStands`) on every day of it; it is a benchmark; or why neither can be said. With it, what that rests on. */
type LimitStanding = {
  readonly stands: "binds" | "benchmark" | Extract<TargetReading["reading"], { readonly binds: "undetermined" }>["why"];
  readonly bound: BoundBy;
  /** The call may not see the norm or the body, so nothing was asked. */
  readonly isUnread?: true;
};
// canon:7knp8b — Where it is undetermined whether a target binds the body, the result is the comparison with the reason
// canon:v1158f — No result says nonconforming, violated, breach or not met against a norm that does not bind the body measured
// canon:yb0qf8 — A norm not in force for the calculation's period is refused as a threshold, or stated undetermined with the reason
export function limitStanding(
  state: AnalysisState,
  ctx: CallContext,
  { norm, body }: Pick<TargetReading, "norm" | "body">,
  period: AsJson<DateTime>,
): LimitStanding {
  const [first, last] = [firstDay(period), lastDay(period)];
  // Nothing shows that the target stands in the portion named, so the whole is asked.
  const boundOn = (date: string) => {
    const read = binds(state.bindings, ctx, { norm, path: null, body, date });
    return read.ok ? read.value : null;
  };
  const answer = last === null ? null : boundOn(last);
  const restsOn = answer?.restsOn ?? [];
  const said = (stands: LimitStanding["stands"], more: Partial<BoundBy> = {}): LimitStanding => ({
    stands,
    bound: { norm, on: last, restsOn, limit: [], ...more },
  });
  if (last === null) return said("date_undetermined");
  if (answer === null) return { ...said("date_undetermined"), isUnread: true };
  if (answer.answer === "undetermined") return said(answer.why);
  if (answer.answer === "benchmark") {
    const before = first !== null && first < last ? boundOn(first) : null;
    if (first === null || before?.answer !== "binds") return said("benchmark");
    // What ended its binding is told by no ground of either day.
    const { on = [] } = ruleStands(state.obligations, ctx, { norm, body, first, last, wide: true }) ?? {};
    return said("not_throughout", { restsOn: [...restsOn, ...before.restsOn], limit: on });
  }
  if (first === null) return said("date_undetermined");
  const limit = ruleStands(state.obligations, ctx, { norm, body, first, last });
  const more = { limit: limit?.on ?? [] };
  if (limit?.answer.answer !== "in_force") {
    const isDisplaced = limit !== null && "overriddenBy" in limit.answer.reason;
    return said(isDisplaced ? "displacement_undetermined" : "in_force_undetermined", more);
  }
  return said(limit.throughout ? "binds" : "not_throughout", more);
}

/** All by which how a target's norm stands to the body over the period may be read otherwise, as the call sees it. */
export function limitTurnsOn(
  state: AnalysisState,
  ctx: CallContext,
  { norm, body }: Pick<TargetReading, "norm" | "body">,
  period: AsJson<DateTime>,
): readonly string[] {
  const last = lastDay(period);
  if (last === null) return [];
  return (
    ruleStands(state.obligations, ctx, { norm, body, first: firstDay(period) ?? last, last, wide: true })?.on ?? []
  );
}

/** The reading of whether a target was met: met or not met only where the target bound the body measured and stood for it
 *  as its limit through the period (`limitStanding`); else the comparison, labeled not binding on the body, or with the
 *  reason. With it, what its answer rests on. */
// canon:m8xvcm — Whether a target was met is a calculation: met or not met where it binds, a labeled comparison where it is a benchmark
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
  const { norm, body } = threshold;
  const { stands, bound } = limitStanding(state, ctx, { norm, body }, period);
  const reading: TargetReading["reading"] =
    stands === "binds"
      ? { binds: true, met }
      : stands === "benchmark"
        ? { binds: false, comparison, notBindingOn: body }
        : { binds: "undetermined", comparison, why: stands };
  return { target: { norm, body, definition, reading }, bound };
}

/** Whether the words cited for a norm's limit have it, where they don't or that can't be told: then whether the target was
 *  met isn't known (`isLimitOpen`), since nothing shows that the limit is the norm's; but where it can't be told and a
 *  member says that they read it there, it counts as what they read. Nothing where no norm is the threshold, or the norm
 *  says nothing of it. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:8ghvb1 — Undetermined is a first-class answer
export function targetInText(
  state: AnalysisState,
  ctx: CallContext,
  threshold: Threshold | null,
): Pick<Calculation, "targetInText"> {
  if (threshold === null || !("norm" in threshold)) return {};
  const norm = normOf(state.norms, ctx, threshold.norm);
  const found = norm.ok ? norm.value.targetInText : undefined;
  if (found === false) return { targetInText: found };
  if (found !== null) return {};
  const reads = limitReadsOf(state.norms, ctx, threshold.norm);
  const isRead = reads.ok && reads.value.some(({ withdrawn }) => withdrawn === null);
  return { targetInText: isRead ? "member" : null };
}

/** Whether nothing shows that a norm's limit is its own, so that it isn't known whether its target was met. */
export const isLimitOpen = ({ targetInText: found }: Pick<Calculation, "targetInText">): boolean =>
  found === false || found === null;

/** What the call is told went of what a threshold's norm being in force rests on, and of what makes the target bind the
 *  body it was read for, or bore on whether another rule displaced it, as each is answered now: a result and a reading
 *  are kept as they were made, alike for every reader. Nothing where no norm is the threshold. */
// canon:tnxf4b — The removal of cited material is never silent
export function targetRemoved(
  state: AnalysisState,
  ctx: CallContext,
  { target, threshold, period }: Pick<Calculation, "target" | "threshold" | "period">,
): Pick<Calculation, "targetRemoved"> {
  const date = threshold !== null && "norm" in threshold ? lastDay(period) : null;
  const first = firstDay(period);
  if (threshold === null || !("norm" in threshold) || date === null) return {};
  if (bundlesGaveWay(state.record, ctx).size === 0) return { targetRemoved: [] };
  const force = inForce(state.norms, ctx, { ...threshold, date });
  const bound =
    target === null ? null : binds(state.bindings, ctx, { norm: target.norm, path: null, body: target.body, date });
  const limit =
    target !== null && first !== null && bound?.ok && bound.value.answer === "binds"
      ? ruleStands(state.obligations, ctx, { norm: target.norm, body: target.body, first, last: date })
      : null;
  const [ofForce = [], ofBound = []] = [force.ok ? force.value.removed : [], bound?.ok ? bound.value.removed : []];
  return { targetRemoved: oneEach([...ofForce, ...ofBound, ...(limit?.answer.removed ?? [])]) };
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

/** Refuses a recipe that needs an input left out whole, another state of the same being counted. */
const leftOutNeeded = (name: string): Refusal =>
  no("recipe_refused", [part("reason", "input_left_out"), inputNamed(name)]);

/** Computes what creation stores, or refuses in the order the inputs, which of their figures count, the threshold, the
 *  recipe and the evaluation are judged. Only the evaluator computes: no number is taken from the caller. */
// canon:ryy53v — Only the evaluator computes, and no stored number comes from a caller or a model
// canon:jfn9af — A result is keyed by recipe, inputs and method version together
// canon:z0mxf9 — Each evaluation yields a trace of every step, what it set aside and why, and the method version
// canon:q19h04 — Recipe arithmetic is not a weakening step: the method is disclosed, not graded
export function compute(state: AnalysisState, ctx: CallContext, asked: Asked): Computed | Refusal {
  const chosen = asked.before === true ? null : asked.terms.figures;
  const bound = new Map<string, Bound>();
  for (const input of asked.inputs) {
    const one = bindInput(state, ctx, input, chosen);
    if (one === "unknown") return no("input_unknown", [inputNamed(input.name)]);
    if (one === "passage") return no("passage_unknown", [inputNamed(input.name)]);
    bound.set(input.name, one);
  }
  const judged = chosen === null ? null : judgeFigures(state, ctx, asked.inputs, chosen, bound);
  if (judged !== null && judged.unknown.length > 0)
    return no(
      "choice_unknown",
      judged.unknown.map((value) => ({ name: "chosen", value })),
    );
  // canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
  if (judged !== null && judged.waits.length > 0) return no("figures_wait", waitsTold(judged.waits));
  const isOut = (name: string): boolean => judged?.out.has(name) ?? false;
  const counting = asked.inputs.filter(({ name }) => !isOut(name));
  const threshold = asked.threshold === null ? null : judgeThreshold(state, ctx, asked.threshold, asked.period);
  if (threshold !== null && "ok" in threshold) return threshold;
  if (asked.kind === "target" && (threshold === null || threshold.norm === null))
    return about("threshold_refused", "reason", "no_target");
  let recipe: Recipe;
  if (asked.recipe === null) {
    const composed = BUILT_IN_KINDS.includes(asked.kind)
      ? defaultRecipe(asked.kind, counting, bound, asked.terms.figures)
      : asked.kind === "budget_against_actuals"
        ? budgetRecipe(counting, bound, asked.period, asked.terms.figures)
        : null;
    const left = asked.inputs.find(({ name }) => isOut(name));
    if (composed === null && left !== undefined) return leftOutNeeded(left.name);
    if (composed === null) return about("recipe_refused", "reason", "recipe_required");
    if ("ok" in composed) return composed;
    recipe = composed;
  } else {
    const checked = checkRecipe(asked.recipe);
    if (!checked.ok) return no("recipe_refused", faultsOf(checked.errors));
    recipe = asked.again ? checked.recipe : heldToPeriods(checked.recipe, bound);
    const left = recipe.inputs.find(({ name }) => isOut(name));
    if (left !== undefined) return leftOutNeeded(left.name);
  }
  const dated = new Set(
    [...bound].flatMap(([name, one]) =>
      "fields" in one.bound && one.bound.fields.some(({ role }) => role === "period") ? [name] : [],
    ),
  );
  if (chosen !== null && !doesAsChosen(recipe, chosen, dated))
    return about("recipe_refused", "reason", "resolution_differs");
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
  for (const { name } of counting) bindings[name] = (bound.get(name) as Bound).bound;
  if (threshold !== null && recipe.inputs.some((input) => input.name === THRESHOLD_NAME))
    bindings[THRESHOLD_NAME] = threshold.figure;
  const people = counting.map(({ name }) => name).filter((name) => bound.get(name)?.people === true);
  const jurisdiction = state.jurisdiction();
  const options = { jurisdiction, resolveId: identifierReader(jurisdiction), peopleInputs: people };
  const readings = new Map<string, Map<string, string | null>>();
  const evaluation = evaluate(recipe, bindings, {
    ...options,
    resolveId: noting(options.resolveId, readings),
    cells: RECIPE_CELLS,
  });
  const tables = new Map(
    counting.flatMap(({ name }) => {
      const table = (bound.get(name) as Bound).bound;
      return "fields" in table ? [[name, table] as const] : [];
    }),
  );
  const given = asked.inputs.map(({ name }): FiguresGiven => {
    const { as, money } = bound.get(name) as Bound;
    const leftOut = (money?.leftOut ?? []).map(({ fact, why }) => ({ ...factTold(fact), why }));
    return { name, as, leftOut, out: judged?.out.get(name) ?? null, isMoney: money !== undefined };
  });
  const evaluated = { recipe, tables, trace: evaluation.trace, options };
  // What was computed is worked out again as it was, and what differs from it is told by its results.
  const nothing = judged === null || asked.again ? null : nothingCounted(given, evaluated);
  if (nothing !== null) return no("recipe_refused", nothingTold(nothing.step, nothing.figures));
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
  const results: Computed["results"] = {
    value,
    denominator,
    apart: { undetermined: evaluation.undeterminedRows, outOfView: 0, withdrawn },
    transfersBetweenFunds: counting.some(({ name }) => bound.get(name)?.transfers === true),
    ...(judged !== null && { figures: figuresTold(given, evaluated) }),
    // The figures name those left out of the inputs, with how many; a step's own are as many as there are rows.
    trace: evaluation.trace.map((one) =>
      one.leftOut === undefined ? one : { ...one, leftOut: one.leftOut.slice(0, LISTED) },
    ) as unknown as readonly AsJson<TraceStep>[],
  };
  let read: { readonly target: TargetReading; readonly bound: BoundBy } | null = null;
  if (asked.kind === "target" && threshold !== null) {
    const reading = targetReading(state, ctx, value, threshold, asked.period);
    if ("ok" in reading) return reading;
    read = reading;
  }
  const inputs: Input[] = asked.inputs.map((input) => ({
    name: input.name,
    ref: input.ref,
    fingerprint: (bound.get(input.name) as Bound).fingerprint,
  }));
  const kept = [...tables].flatMap(([name, table]) => (bound.get(name)?.changes === true ? [{ name, table }] : []));
  const hashes: Record<string, string> = Object.fromEntries(
    asked.inputs.map(({ name }) => [name, (bound.get(name) as Bound).fingerprint]),
  );
  if (asked.threshold !== null) hashes[THRESHOLD_NAME] = sha256(canonicalJson(asked.threshold as unknown as JsonValue));
  // What is left out whole is no part of the result, and weakens nothing.
  const graded = counting.map((input) => {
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
      settings: settingsOf(recipe, tables, people, jurisdiction, readings),
      threshold: threshold?.figure ?? null,
      normText: threshold?.normText ?? [],
      ...answeredOf(evaluation.result),
      ...(judged !== null && { judged: judged.kept }),
      fields: Object.fromEntries(kept.map(({ name, table }) => [name, table.fields])),
    },
    bound: read?.bound ?? null,
    kept,
  };
}

export type { Refusal as ComputeRefusal };
