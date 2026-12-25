// Detectors: data-defined patterns the machine runs on its own over the facts held, each a population, a condition in
// `found/calc`'s closed grammar answering a comparison of a ratio or share, cited parameters, a denominator and a
// derivation, versioned and never changed. A joined participant holding contribute switches one off or on for a project;
// an administrator records each version's gate. The consumer `money-detectors` runs them and holds their results
// apart, and a project reads them only as "Noticed", from a version measured at most 20%, where every input is seen.
import {
  checkRecipe,
  evaluate,
  type Figure,
  parseFigure,
  type Recipe,
  type RecipeFault,
  type TableInput,
} from "@civicsmith/found-calc";
import { canonicalJson, type Id, type Instant, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { append, type Row, sql, transact } from "@civicsmith/kernel-store";
import { type AsJson, entityOf, type Page } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import type {
  CheckParameter,
  CitationRefused,
  Detector,
  DetectorId,
  MoneyFactId,
  Noticed,
  Population,
} from "../contract.ts";
import { inTransaction, isMember } from "./acts.ts";
import { documentsInUse, readCites } from "./citations.ts";
import {
  MONEY_KINDS,
  oneOf,
  PHASES,
  PRODUCED_BY,
  parseDefineDetector,
  parseDetectorResults,
  parseNothing,
  parseRecordGate,
  parseSwitchDetector,
} from "./declare.ts";
import { factRow, factSeen, withdrawnOf } from "./facts.ts";
import { hypothesisFence, markDetectorsDue } from "./judge.ts";
import { accept, must, refuse } from "./outcome.ts";
import { rowNow, rowUndetermined } from "./period.ts";
import { latestActs, seesProject } from "./sets.ts";
import { asJson, idText, isObject, json, keysAre, memberText, NAME_MAX, pageLimit, stringsIn, text } from "./shapes.ts";
import { type MoneyState, runIn } from "./state.ts";
import {
  CONCERN,
  DETECTOR_GATE,
  DETECTOR_RESULT,
  DETECTOR_SWITCH,
  DETECTOR_VERSION,
  DETECTORS_DUE,
  DETECTORS_READ,
  FACT,
  MONEY_SET,
} from "./tables.ts";
import { calcFault, type Field, fault, field, tells, textTold } from "./told.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most false-alarm rate a version may have measured for its results to be shown. */
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
export const GATE_MAX = 0.2;

/** The consumer's phase, after the kernel's own, and its budget for one run. */
const PHASE = 60;
const BUDGET_MS = 1000;

/** The tables a detector's recipe reads beside its parameters: the subject's facts, and the whole population. */
const TABLE_INPUTS: ReadonlySet<string> = new Set(["facts", "population"]);
const SUBJECTS: ReadonlySet<string> = new Set(["fact", "set", "contract", "pattern"]);

/** The fields each fact is bound to a recipe with. */
const FACT_FIELDS: TableInput["fields"] = [
  { name: "fact", type: "string" },
  { name: "amount", type: "number" },
  { name: "currency", type: "string" },
  { name: "kind", type: "string" },
  { name: "phase", type: "string" },
  { name: "stage", type: "string" },
  { name: "basis", type: "string" },
  { name: "period", type: "string" },
  { name: "payer", type: "string" },
  { name: "payee", type: "string" },
];

// ---- reading what is held ----

/** A detector's current version's row, or a version named, or `null`. */
function versionRow(state: MoneyState, detector: string, version: number | null = null): Row | null {
  const [row] =
    version === null
      ? state.rows(sql`SELECT * FROM ${DETECTOR_VERSION} WHERE detector = ${detector} ORDER BY version DESC LIMIT 1`)
      : state.rows(sql`SELECT * FROM ${DETECTOR_VERSION} WHERE detector = ${detector} AND version = ${version}`);
  return row ?? null;
}

/** The latest gate recorded for a version, or `null`. */
function gateOf(state: MoneyState, detector: string, version: number): Detector["gate"] {
  const [row] = state.rows(
    sql`SELECT * FROM ${DETECTOR_GATE} WHERE detector = ${detector} AND version = ${version} ORDER BY seq DESC LIMIT 1`,
  );
  return row === undefined
    ? null
    : { goldSet: text(row.gold_set), falseAlarmRate: Number(row.rate), by: text(row.author) as never };
}

/** Whether a detector is on for a project: the latest switch there governs, and with none it is on. */
// canon:wj61f9 — Detectors run on their own in every project; a member taking part may switch one off
function switchedOn(state: MoneyState, detector: string, project: string): boolean {
  const [row] = state.rows(
    sql`SELECT switched_on FROM ${DETECTOR_SWITCH} WHERE detector = ${detector} AND project = ${project} ORDER BY seq DESC LIMIT 1`,
  );
  return row === undefined || Number(row.switched_on) === 1;
}

const detectorView = (state: MoneyState, row: Row): Detector => ({
  id: text(row.detector) as DetectorId,
  version: Number(row.version),
  label: text(row.label),
  population: json<Population>(row.population),
  condition: json<AsJson<Recipe>>(row.condition),
  parameters: json<CheckParameter[]>(row.parameters),
  denominator: text(row.denominator),
  derivation: text(row.derivation),
  shipped: Number(row.shipped) === 1,
  by: text(row.author) as Detector["by"],
  at: text(row.made_at) as Instant,
  gate: gateOf(state, text(row.detector), Number(row.version)),
});

/** Every detector's current version, by id. */
function currentVersions(state: MoneyState): readonly Row[] {
  return state.rows(
    sql`SELECT v.* FROM ${DETECTOR_VERSION} v WHERE v.version = (SELECT MAX(x.version) FROM ${DETECTOR_VERSION} x WHERE x.detector = v.detector) ORDER BY v.detector`,
  );
}

// ---- defining ----

/** A population from outside, or `null` where it is not one: its subject, and kinds and phases from their lists. */
// canon:qqdv3m — A detector's subject is never a person, and no result says "violation", "breach", "conflict" or "suspicious"
function readPopulation(value: unknown): Population | null {
  if (!isObject(value) || !keysAre(value, ["subject", "kinds", "phases"])) return null;
  if (typeof value.subject !== "string" || !SUBJECTS.has(value.subject)) return null;
  const list = <T extends string>(given: unknown, of: readonly T[]): readonly T[] | null | undefined =>
    given === null
      ? null
      : Array.isArray(given) && given.length > 0 && given.every((one) => oneOf(of, one))
        ? (given as T[])
        : undefined;
  const kinds = list(value.kinds, MONEY_KINDS);
  const phases = list(value.phases, PHASES);
  if (kinds === undefined || phases === undefined) return null;
  return { subject: value.subject as Population["subject"], kinds, phases };
}

/** What is wrong with a recipe that `found/calc` did not read, each of its faults in their order: the fault, the step it
 *  is in, by its name or its place counted from one, and the field, as the recipe writes them. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
const recipeFaults = (errors: readonly RecipeFault[]): readonly RefusalFact[] =>
  errors.flatMap(({ code, step, field: at }) => [
    calcFault(code),
    ...(step === null ? [] : [{ name: "step", value: typeof step === "number" ? step + 1 : step }]),
    ...(at === null ? [] : [{ name: "field", value: at }]),
  ]);

/** What is wrong with a recipe of the closed grammar that no detector may run, or `null` for one that may: it reads only
 *  the two tables and the stated parameters as figures, and its output is a comparison whose first operand is a ratio or
 *  a share. */
function misfit(recipe: Recipe, parameters: ReadonlySet<string>): readonly RefusalFact[] | null {
  for (const input of recipe.inputs) {
    if (TABLE_INPUTS.has(input.name) ? input.kind !== "table" : !parameters.has(input.name) || input.kind !== "figure")
      return [fault("input_unstated"), { name: "value", value: input.name }];
  }
  const output = recipe.steps.find((step) => step.as === recipe.output);
  if (output === undefined || output.op !== "compare") return [fault("output_no_share")];
  const first = recipe.steps.find((step) => step.as === output.a);
  return first?.op === "ratio" || first?.op === "share" ? null : [fault("output_no_share")];
}

/** The words no detector's label, denominator or derivation says, in any form, each matched whole: a result raises a
 *  question, never one of these. */
// canon:qqdv3m — A detector's subject is never a person, and no result says "violation", "breach", "conflict" or "suspicious"
const FORBIDDEN = /[\p{L}\p{M}]*(violat|breach|conflict|suspicio)[\p{L}\p{M}]*/iu;

/** A detector's id from its label: lower-case words joined by hyphens, numbered where another holds it. */
function idFor(state: MoneyState, label: string): DetectorId {
  const base =
    label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "detector";
  let id = base;
  for (let n = 2; versionRow(state, id) !== null; n++) id = `${base}-${n}`;
  return id as DetectorId;
}

/** Defines a detector, or its next version, as the member's act. */
// canon:wj61f9 — Detectors run on their own in every project; a member taking part may switch one off
// canon:7078en — A detector is data-defined and carries its denominator and its cited derivation
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
export async function defineDetectorRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly detector: DetectorId; readonly version: number },
  | "arguments_malformed"
  | "not_a_member"
  | "text_malformed"
  | "detector_unknown"
  | "population_refused"
  | "recipe_malformed"
  | CitationRefused
  | "hypothesis_cited"
  | "hypotheses_unreadable"
> {
  const args = parseDefineDetector(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const fence = hypothesisFence(state, Object.values(args.value));
  if (fence !== null) return fence;
  const label = memberText(args.value.label, NAME_MAX);
  if (label === null) return refuse("text_malformed", textTold("label", args.value.label, NAME_MAX));
  const denominator = memberText(args.value.denominator);
  if (denominator === null) return refuse("text_malformed", textTold("denominator", args.value.denominator));
  const derivation = memberText(args.value.derivation);
  if (derivation === null) return refuse("text_malformed", textTold("derivation", args.value.derivation));
  for (const [of, words] of Object.entries({ label, denominator, derivation }) as [Field, string][]) {
    const word = FORBIDDEN.exec(words)?.[0];
    if (word !== undefined) return refuse("text_malformed", tells(field(of), { name: "forbidden_word", value: word }));
  }
  const named = args.value.detector;
  if (named !== null && versionRow(state, named) === null) return refuse("detector_unknown");
  const population = readPopulation(args.value.population);
  if (population === null) return refuse("population_refused");
  const at = state.now();
  const parameters: CheckParameter[] = [];
  for (const one of args.value.parameters) {
    if (!isObject(one) || !keysAre(one, ["name", "value", "cites"])) return refuse("arguments_malformed");
    if (typeof one.name !== "string" || !/^[a-z][a-z0-9_]{0,63}$/.test(one.name) || TABLE_INPUTS.has(one.name))
      return refuse("arguments_malformed");
    if (parameters.some((p) => p.name === one.name) || typeof one.value !== "string")
      return refuse("arguments_malformed");
    const parsed = parseFigure(one.value);
    if (!parsed.ok) return refuse("arguments_malformed");
    const { ok: _ok, ...figure } = parsed;
    const cited = await readCites(state.record, ctx, one.cites);
    if (!cited.ok) return cited;
    parameters.push({
      check: "",
      name: one.name,
      value: figure as AsJson<Figure>,
      cites: cited.value,
      contract: null,
      by: ctx.caller as CheckParameter["by"],
      at,
    });
  }
  const checked = checkRecipe(args.value.condition);
  const wrong = checked.ok
    ? misfit(checked.recipe, new Set(parameters.map((p) => p.name)))
    : recipeFaults(checked.errors);
  if (!checked.ok || wrong !== null) return refuse("recipe_malformed", tells(...(wrong ?? [])));
  const person = stringsIn([args.value.condition, args.value.parameters]).find((one) => {
    if (idText(one) === null || !one.startsWith("ENT-")) return false;
    const entity = entityOf(state.entities, ctx, one);
    return entity.ok && entity.value.kind === "person";
  });
  if (person !== undefined) return refuse("population_refused", { items: [person as Id<string>] });
  // Read only now, after the last wait: another version may have been defined while the citations were judged.
  const held = named === null ? null : versionRow(state, named);
  const detector = held === null ? idFor(state, label) : (text(held.detector) as DetectorId);
  const version = held === null ? 1 : Number(held.version) + 1;
  const stated = parameters.map((p) => ({ ...p, check: detector }));
  const cites = parameters.flatMap((p) => ("passage" in p.cites ? [p.cites.passage.document] : []));
  const done = inTransaction(state, ctx, (tx) => {
    const used = documentsInUse(state.record, ctx, cites);
    if (!used.ok) return used;
    must(
      append(tx, DETECTOR_VERSION, {
        detector,
        version,
        label,
        population: canonicalJson(population as unknown as JsonValue),
        condition: canonicalJson(asJson(checked.recipe) ?? null),
        parameters: canonicalJson(stated as unknown as JsonValue),
        denominator,
        derivation,
        shipped: 0,
        author: ctx.caller,
        made_at: at,
      }),
      "a detector's version",
    );
    markDetectorsDue(state, tx);
    return accept(true);
  });
  return done.ok ? accept({ detector, version }) : done;
}

/** Switches a detector off or on for a project, as the caller's act: a participant who has joined it, by their own
 *  position, and holds contribute. An administrator's sight of a project they never joined is not joining. */
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export async function switchDetectorRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly detector: DetectorId; readonly project: Id<string>; readonly on: boolean },
  "arguments_malformed" | "detector_unknown" | "not_a_contributor" | "positions_unreadable"
> {
  const args = parseSwitchDetector(given);
  if (!args.ok) return args;
  const version = versionRow(state, args.value.detector);
  if (version === null) return refuse("detector_unknown");
  const project = idText(args.value.project);
  if (project === null) return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_contributor");
  const position = state.slots.position;
  if (position === null) return refuse("positions_unreadable");
  const held = position(ctx, project as Id<string>);
  if ((held !== "joined" && held !== "owner") || !state.contribute(ctx)) return refuse("not_a_contributor");
  const detector = text(version.detector) as DetectorId;
  const done = inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${DETECTOR_SWITCH} (detector, project, switched_on, author, made_at) VALUES (${detector}, ${project}, ${args.value.on ? 1 : 0}, ${ctx.caller}, ${state.now()})`,
    );
    return accept(true);
  });
  return done.ok ? accept({ detector, project: project as Id<string>, on: args.value.on }) : done;
}

/** Records a version's gate, the false-alarm rate measured on a named gold set, as an administrator's act. */
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
// canon:wt8fms — No detector is shown before its false-alarm rate is measured
export async function recordGateRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly detector: DetectorId; readonly version: number },
  "arguments_malformed" | "not_an_administrator" | "detector_unknown" | "gate_malformed"
> {
  const args = parseRecordGate(given);
  if (!args.ok) return args;
  if (!isMember(ctx) || !ctx.sight.administers) return refuse("not_an_administrator");
  const held = Number.isInteger(args.value.version) ? versionRow(state, args.value.detector, args.value.version) : null;
  if (held === null) return refuse("detector_unknown");
  const goldSet = memberText(args.value.goldSet, NAME_MAX);
  const rate = args.value.falseAlarmRate;
  if (goldSet === null || !(rate >= 0 && rate <= 1)) return refuse("gate_malformed");
  const detector = text(held.detector) as DetectorId;
  const version = Number(held.version);
  const done = inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${DETECTOR_GATE} (detector, version, gold_set, rate, author, made_at) VALUES (${detector}, ${version}, ${goldSet}, ${rate}, ${ctx.caller}, ${state.now()})`,
    );
    return accept(true);
  });
  return done.ok ? accept({ detector, version }) : done;
}

/** Every detector's current version. */
export async function detectorsRun(
  state: MoneyState,
  _ctx: CallContext,
  given: unknown,
): Answer<readonly Detector[], never> {
  parseNothing(given);
  return accept(currentVersions(state).map((row) => detectorView(state, row)));
}

// ---- running ----

/** A held figure as the amount cell a recipe reads: the figure itself, already read and held as canonical decimals,
 *  so it is never read again as text in any locale; its currency stands in its own field, as before. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
function amountCell(figure: Figure): JsonValue {
  const { asRead: _read, unit: _unit, currency: _currency, ...amount } = figure;
  return amount as unknown as JsonValue;
}

/** A fact as a row of the table a recipe reads. */
function boundFact(row: Row): { readonly [field: string]: JsonValue } {
  const amount = amountCell(json<Figure>(row.figure));
  const end = (party: string) => {
    const held = json<{ stated: boolean; entity?: string | null; fund?: string | null }>(party);
    return held.stated ? (held.entity ?? held.fund ?? "") : "";
  };
  return {
    fact: text(row.id),
    amount,
    currency: text(row.currency),
    kind: text(row.kind),
    phase: text(row.phase),
    stage: row.stage === null ? "" : text(row.stage),
    basis: text(row.basis),
    period: rowUndetermined(row) ? "undetermined" : `${String(row.period_start)}/${String(row.period_end)}`,
    payer: end(text(row.payer)),
    payee: end(text(row.payee)),
  };
}

/** The standing facts of a population's kinds and phases, each with its period read afresh. */
function populationRows(state: MoneyState, ctx: CallContext, population: Population): readonly Row[] {
  return state
    .rows(sql`SELECT * FROM ${FACT} ORDER BY id`)
    .filter((row) => population.kinds === null || population.kinds.includes(text(row.kind) as never))
    .filter((row) => population.phases === null || population.phases.includes(text(row.phase) as never))
    .filter((row) => withdrawnOf(state, text(row.id)) === null)
    .map((row) => rowNow(state, ctx, row));
}

/** The summation rule's axes a row holds, as one key: facts are evaluated together only within one kind, phase or
 *  stage, basis, currency and period, as a sum must be; a period held undetermined is its own key. */
// canon:hjgryg — A total is given only within one kind, phase or stage, basis, currency and period
const axesOf = (row: Row): string =>
  JSON.stringify([
    ...otherAxesOf(row),
    ...(rowUndetermined(row) ? ["undetermined", text(row.id)] : [row.period_start, row.period_end]),
  ]);
const otherAxesOf = (row: Row) => [row.kind, row.phase, row.stage, row.basis, row.currency];

/** Whether a row may lie in a group's population: within the same axes, or within the same axes but the period, its
 *  period undetermined, so it cannot be shown to lie outside the group's period. */
// canon:8ghvb1 — Undetermined is a first-class answer
const mayLieIn = (row: Row, axes: string, others: string): boolean =>
  axesOf(row) === axes || (rowUndetermined(row) && JSON.stringify(otherAxesOf(row)) === others);

/** The population's subjects, each with the facts it groups within one set of the summation rule's axes, and that
 *  part of the population: each fact; each set's included facts; each contract's facts; or the pattern of facts paid
 *  to each payee, a payee that is a person never a subject. */
function subjectsOf(
  state: MoneyState,
  ctx: CallContext,
  population: Population,
  rows: readonly Row[],
): readonly { readonly subject: string; readonly rows: readonly Row[]; readonly population: readonly Row[] }[] {
  const groups = new Map<string, { subject: string; axes: string; others: string; rows: Row[] }>();
  const put = (subject: string, row: Row) => {
    const key = JSON.stringify([subject, axesOf(row)]);
    const group = groups.get(key) ?? { subject, axes: axesOf(row), others: JSON.stringify(otherAxesOf(row)), rows: [] };
    group.rows.push(row);
    groups.set(key, group);
  };
  const byId = new Map(rows.map((row) => [text(row.id), row]));
  if (population.subject === "fact") for (const row of rows) put(text(row.id), row);
  else if (population.subject === "set") {
    for (const set of state.rows(sql`SELECT id FROM ${MONEY_SET} ORDER BY id`))
      for (const act of latestActs(state, null, text(set.id)).values()) {
        const row = byId.get(text(act.fact));
        if (act.act === "include" && row !== undefined) put(text(set.id), row);
      }
  } else if (population.subject === "contract") {
    for (const row of rows)
      for (const one of state.rows(sql`SELECT target FROM ${CONCERN} WHERE fact = ${text(row.id)}`)) {
        const entity = entityOf(state.entities, ctx, text(one.target));
        if (entity.ok && entity.value.kind === "contract") put(entity.value.id, row);
      }
  } else
    for (const row of rows) {
      const payee = row.payee_entity ?? row.payee_fund;
      if (payee === null) continue;
      const entity = entityOf(state.entities, ctx, text(payee));
      if (entity.ok && entity.value.kind !== "person") put(entity.value.id, row);
    }
  return [...groups.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([, group]) => ({
      subject: group.subject,
      rows: group.rows,
      population: rows.filter((row) => mayLieIn(row, group.axes, group.others)),
    }));
}

/** A result as its row holds it: the version and when it was found stand in columns of their own. */
type HeldNoticed = Omit<Noticed, "version" | "found">;

/** A result as answered, from its row. */
const noticedView = (row: Row): Noticed => ({
  ...json<HeldNoticed>(row.noticed),
  version: Number(row.version),
  found: text(row.made_at) as Instant,
});

/** A subject's result under a version: noticed where the comparison answers "higher" and its ratio or share has a
 *  denominator that is a figure other than zero; undetermined, with why, where `found/calc` refuses the evaluation or
 *  cannot settle it; `null` where the condition raises nothing. Pure over what it is given. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
function evaluateSubject(
  version: Row,
  subject: string,
  facts: readonly Row[],
  population: readonly Row[],
): { readonly key: string; readonly noticed: HeldNoticed; readonly undetermined: string | null } | null {
  const recipe = json<Recipe>(version.condition);
  const parameters = json<CheckParameter[]>(version.parameters);
  const bindings: Record<string, TableInput | Figure> = {
    facts: { fields: FACT_FIELDS, rows: facts.map(boundFact) },
    population: { fields: FACT_FIELDS, rows: population.map(boundFact) },
  };
  for (const parameter of parameters) bindings[parameter.name] = parameter.value as Figure;
  const reads = recipe.inputs.some((input) => input.name === "population") ? [...facts, ...population] : facts;
  const inputs = [...new Set(reads.map((row) => text(row.id)))].sort();
  const detector = text(version.detector);
  const key = sha256(canonicalJson({ detector, version: Number(version.version), subject, inputs }));
  const shown = (figure: unknown) => canonicalJson(asJson(figure) ?? null);
  const result = (derivation: string, undetermined: string | null) => ({
    key,
    noticed: {
      check: detector,
      subject: subject as Id<string>,
      derivation: `${text(version.derivation)};${derivation}`,
      denominator: text(version.denominator),
      facts: inputs as MoneyFactId[],
      level: "meaning" as const,
    },
    undetermined,
  });
  const undetermined = (why: string) => result(`undetermined=${why}`, why);
  if (reads.some(rowUndetermined)) return undetermined("period_undetermined");
  const evaluated = evaluate(recipe, bindings, {});
  if (!evaluated.ok) return undetermined(evaluated.code);
  if (typeof evaluated.result === "object" && "undetermined" in evaluated.result)
    return undetermined(evaluated.result.why);
  if (evaluated.result !== "higher") return null;
  const output = recipe.steps.find((step) => step.as === recipe.output);
  const first = output?.op === "compare" ? output.a : null;
  const ratio = evaluated.trace.find((step) => step.step === first)?.output;
  if (ratio === undefined || typeof ratio !== "object" || !("denominator" in ratio)) return null;
  const denominator = ratio.denominator;
  if ("undetermined" in denominator) return undetermined(denominator.why);
  if ("value" in denominator && /^0*\.?0*$/.test(denominator.value)) return undetermined("division_by_zero");
  return result(
    `ratio=${shown(ratio.value)};numerator=${shown(ratio.numerator)};denominator=${shown(denominator)}`,
    null,
  );
}

/** Whether a fact is held with its period undetermined, so that the fiscal years read now bear on the results. */
const yearsBear = (state: MoneyState): boolean =>
  state
    .rows(
      sql`SELECT period FROM ${FACT} WHERE fiscal_label IS NOT NULL AND period_start IS NULL AND period_end IS NULL`,
    )
    .some(rowUndetermined);

/** What a fiscal label is placed by now, as a digest: the team's own statement, the profiles' years and the zone. */
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
const yearsRead = (state: MoneyState): string => {
  const years = (state.jurisdiction().view.fiscal_year ?? null) as JsonValue;
  return sha256(canonicalJson({ team: state.fiscalYear(), years, zone: state.zone() }));
};

/** Whether the detectors must run: a fact, a set act, a detector or a switch changed since their last run; or a fiscal
 *  year that bears on it is stated otherwise now; or detectors are held and have never run in this copy. */
function mustRun(state: MoneyState): boolean {
  if (state.rows(sql`SELECT 1 AS due FROM ${DETECTORS_DUE}`).length > 0) return true;
  const [last] = state.rows(sql`SELECT years FROM ${DETECTORS_READ}`);
  if (last === undefined) return state.rows(sql`SELECT 1 AS held FROM ${DETECTOR_VERSION} LIMIT 1`).length > 0;
  return last.years !== null && last.years !== yearsRead(state);
}

/** Runs every detector's current version over the facts held and holds each result once, from when it was first raised;
 *  one that answers otherwise now over the same facts is held anew. A result its subject no longer raises, or of a
 *  version no longer current, is removed. Stops at its budget, leaving the run due. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function runDetectors(state: MoneyState, ctx: CallContext, began: number): boolean {
  const kept = new Set<string>();
  const years = yearsBear(state) ? yearsRead(state) : null;
  for (const version of currentVersions(state)) {
    if (state.nowMs() - began > BUDGET_MS) return false;
    const population = json<Population>(version.population);
    const rows = populationRows(state, ctx, population);
    for (const { subject, rows: facts, population: within } of subjectsOf(state, ctx, population, rows)) {
      const result = evaluateSubject(version, subject, facts, within);
      if (result === null) continue;
      kept.add(result.key);
      must(
        transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
          runIn(
            tx,
            sql`INSERT INTO ${DETECTOR_RESULT} (result_key, detector, version, subject, noticed, undetermined, made_at) VALUES (${result.key}, ${text(version.detector)}, ${Number(version.version)}, ${subject}, ${canonicalJson(result.noticed as unknown as JsonValue)}, ${result.undetermined}, ${state.now()}) ON CONFLICT (result_key) DO UPDATE SET noticed = excluded.noticed, undetermined = excluded.undetermined, made_at = excluded.made_at WHERE noticed IS NOT excluded.noticed`,
          );
          return accept(true);
        }),
        "a detector's result",
      );
    }
  }
  must(
    transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
      for (const row of runIn(tx, sql`SELECT result_key FROM ${DETECTOR_RESULT}`))
        if (!kept.has(text(row.result_key)))
          runIn(tx, sql`DELETE FROM ${DETECTOR_RESULT} WHERE result_key = ${text(row.result_key)}`);
      runIn(tx, sql`DELETE FROM ${DETECTORS_DUE}`);
      runIn(
        tx,
        sql`INSERT INTO ${DETECTORS_READ} (one, years) VALUES (1, ${years}) ON CONFLICT (one) DO UPDATE SET years = excluded.years`,
      );
      return accept(true);
    }),
    "the detectors' run",
  );
  return true;
}

/** The consumer `money-detectors`: due while the detectors must run (`mustRun`). */
export function detectorsConsumer(state: MoneyState): ConsumerSpec {
  const due = (now: Instant) => (mustRun(state) ? now : null);
  return {
    name: "money-detectors",
    phase: must(parsePhase(PHASE), "the detectors' phase"),
    wake: due,
    due,
    run: async (ctx) => {
      runDetectors(state, ctx, state.nowMs());
      return { endedRows: false };
    },
    holdsItself: false,
  };
}

/** Whether a version's results are shown for a project: its latest gate measured at most 20%, and the detector on. */
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
function versionShown(state: MoneyState, detector: string, version: number, project: string): boolean {
  const gate = gateOf(state, detector, version);
  return gate !== null && gate.falseAlarmRate <= GATE_MAX && switchedOn(state, detector, project);
}

/** Whether the call may see every fact a result read. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
const resultSeen = (state: MoneyState, ctx: CallContext, row: Row): boolean =>
  json<HeldNoticed>(row.noticed).facts.every((fact) => {
    const held = factRow(state, fact);
    return held !== null && factSeen(state, ctx, held);
  });

/** A page of what the detectors switched on for a project noticed, with how many of their evaluations were
 *  undetermined, counted apart: only from a version whose latest gate measured at most 20%, only where the call may see
 *  every fact read; every other result withheld and not counted. */
// canon:9pp8x7 — A detector's results are held apart and reach members only as "Noticed", the machine's, as a hypothesis
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export async function detectorResultsRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<Noticed> & { readonly undetermined: number }, "arguments_malformed" | "position_malformed"> {
  const args = parseDetectorResults(given);
  if (!args.ok) return args;
  const limit = pageLimit(args.value.limit);
  const project = idText(args.value.project);
  if (limit === null || project === null) return refuse("arguments_malformed");
  const { after } = args.value;
  // A project the call may not see answers as one with nothing noticed, which no position is one of.
  if (!seesProject(ctx, project))
    return after === null ? accept({ items: [], next: null, undetermined: 0 }) : refuse("position_malformed");
  const passing = state
    .rows(sql`SELECT * FROM ${DETECTOR_RESULT} ORDER BY seq`)
    .filter((row) => versionShown(state, text(row.detector), Number(row.version), project))
    .filter((row) => resultSeen(state, ctx, row));
  const noticed = passing.filter((row) => row.undetermined === null);
  // A position is a result's own key, a digest, never its number, which would tell how many
  // were withheld before it.
  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  const from = after === null ? 0 : noticed.findIndex((row) => row.result_key === after) + 1;
  if (after !== null && from === 0) return refuse("position_malformed");
  const shown = noticed.slice(from);
  const page = shown.slice(0, limit);
  const last = page.at(-1);
  return accept({
    items: page.map(noticedView),
    next: shown.length > limit && last !== undefined ? text(last.result_key) : null,
    undetermined: passing.filter((row) => row.undetermined !== null).length,
  });
}

/** How many results a page of one version's reads from storage at a time. */
const NOTICED_BATCH = 200;

/** A page of what one version noticed that `detectorResults` answers the call for the project, the latest found first,
 *  read in that order from the index and no further than the page. A position is the last result's key, as there. */
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function detectorNoticedByRead(
  state: MoneyState,
  ctx: CallContext,
  { project, detector, version, after, limit: asked }: Parameters<typeof C.detectorNoticedBy>[2],
): Outcome<Page<Noticed>, "arguments_malformed" | "detector_unknown" | "position_malformed"> {
  const limit = pageLimit(asked);
  if (limit === null || idText(project) === null) return refuse("arguments_malformed");
  if (!Number.isInteger(version) || versionRow(state, detector, version) === null) return refuse("detector_unknown");
  const isShown = seesProject(ctx, project) && versionShown(state, detector, version, project);
  let last: Row | null = null;
  if (after !== null) {
    const [row] = state.rows(
      sql`SELECT * FROM ${DETECTOR_RESULT} WHERE result_key = ${after} AND detector = ${detector} AND version = ${version} AND undetermined IS NULL`,
    );
    if (!isShown || row === undefined || !resultSeen(state, ctx, row)) return refuse("position_malformed");
    last = row;
  }
  const seen: Row[] = [];
  while (isShown && seen.length <= limit) {
    const rows: readonly Row[] =
      last === null
        ? state.rows(
            sql`SELECT * FROM ${DETECTOR_RESULT} WHERE detector = ${detector} AND version = ${version} AND undetermined IS NULL ORDER BY made_at DESC, result_key DESC LIMIT ${NOTICED_BATCH}`,
          )
        : state.rows(
            sql`SELECT * FROM ${DETECTOR_RESULT} WHERE detector = ${detector} AND version = ${version} AND undetermined IS NULL AND (made_at, result_key) < (${text(last.made_at)}, ${text(last.result_key)}) ORDER BY made_at DESC, result_key DESC LIMIT ${NOTICED_BATCH}`,
          );
    for (const row of rows) {
      if (seen.length > limit) break;
      if (resultSeen(state, ctx, row)) seen.push(row);
    }
    last = rows.at(-1) ?? null;
    if (rows.length < NOTICED_BATCH) break;
  }
  const page = seen.slice(0, limit);
  const end = page.at(-1);
  return accept({
    items: page.map(noticedView),
    next: seen.length > limit && end !== undefined ? text(end.result_key) : null,
  });
}
