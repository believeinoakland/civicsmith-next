// Detectors: data-defined patterns the machine runs on its own over the facts held, each a population, a condition in
// `found/calc`'s closed grammar answering a comparison of a ratio or share, cited parameters, a denominator and a
// derivation, versioned and never changed. A joined participant holding contribute switches one off or on for a project,
// and an administrator records each version's gate.
import { checkRecipe, type Figure, parseFigure, type Recipe, type RecipeFault } from "@civicsmith/found-calc";
import { canonicalJson, type Id, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { append, type Row, sql } from "@civicsmith/kernel-store";
import { type AsJson, entityOf } from "@civicsmith/substrate-entities";
import { type CitationRefused, hypothesisNamed } from "@civicsmith/substrate-money";
import type { CheckParameter, Detector, DetectorId, Population } from "../contract.ts";
import { inTransaction, isMember } from "./acts.ts";
import { citesSeen, documentsInUse, type HeldCites, isStated, parameterRemoved, readCites } from "./citations.ts";
import {
  MONEY_KINDS,
  oneOf,
  PHASES,
  parseDefineDetector,
  parseNothing,
  parseRecordGate,
  parseSwitchDetector,
} from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { asJson, idText, isObject, json, keysAre, memberText, NAME_MAX, stringsIn, text } from "./shapes.ts";
import { runIn, type SumsState } from "./state.ts";
import { DETECTOR_GATE, DETECTOR_SWITCH, DETECTOR_VERSION, DETECTORS_RUN } from "./tables.ts";
import { calcFault, type Field, fault, field, tells, textTold } from "./told.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The tables a detector's recipe reads beside its parameters: the subject's facts, and the whole population. */
const TABLE_INPUTS: ReadonlySet<string> = new Set(["facts", "population"]);
const SUBJECTS: ReadonlySet<string> = new Set(["fact", "set", "contract", "pattern"]);

// ---- reading what is held ----

/** A detector's current version's row, or a version named, or `null`. */
export function versionRow(state: SumsState, detector: string, version: number | null = null): Row | null {
  const [row] =
    version === null
      ? state.rows(sql`SELECT * FROM ${DETECTOR_VERSION} WHERE detector = ${detector} ORDER BY version DESC LIMIT 1`)
      : state.rows(sql`SELECT * FROM ${DETECTOR_VERSION} WHERE detector = ${detector} AND version = ${version}`);
  return row ?? null;
}

/** The latest gate recorded for a version, or `null`. */
export function gateOf(state: SumsState, detector: string, version: number): Detector["gate"] {
  const [row] = state.rows(
    sql`SELECT * FROM ${DETECTOR_GATE} WHERE detector = ${detector} AND version = ${version} ORDER BY seq DESC LIMIT 1`,
  );
  return row === undefined
    ? null
    : { goldSet: text(row.gold_set), falseAlarmRate: Number(row.rate), by: text(row.author) as never };
}

/** Whether a detector is on for a project: the latest switch there governs, and with none it is on. */
// canon:wj61f9 — Detectors run on their own in every project; a member taking part may switch one off
export function switchedOn(state: SumsState, detector: string, project: string): boolean {
  const [row] = state.rows(
    sql`SELECT switched_on FROM ${DETECTOR_SWITCH} WHERE detector = ${detector} AND project = ${project} ORDER BY seq DESC LIMIT 1`,
  );
  return row === undefined || Number(row.switched_on) === 1;
}

/** A parameter as a version's row holds it. */
export type HeldParameter = Omit<CheckParameter, "cites" | "removed"> & { readonly cites: HeldCites };

/** Whether each parameter of a version still states what it did. One that doesn't leaves the version no threshold, and
 *  what was noticed by it nothing to rest on. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
export const isStatedWhole = (state: SumsState, version: Row): boolean =>
  json<readonly HeldParameter[]>(version.parameters).every((one) => isStated(state, one));

/** A detector's version as the call sees it: whoever may not see the document that a parameter cites isn't told of it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const detectorView = (state: SumsState, ctx: CallContext, row: Row): Detector => ({
  id: text(row.detector) as DetectorId,
  version: Number(row.version),
  label: text(row.label),
  population: json<Population>(row.population),
  condition: json<AsJson<Recipe>>(row.condition),
  parameters: json<HeldParameter[]>(row.parameters).map((one) => ({
    ...one,
    value: isStated(state, one) ? one.value : null,
    cites: citesSeen(state, ctx, one),
    removed: parameterRemoved(state, ctx, text(row.detector), one),
  })),
  denominator: text(row.denominator),
  derivation: text(row.derivation),
  shipped: Number(row.shipped) === 1,
  by: text(row.author) as Detector["by"],
  at: text(row.made_at) as Instant,
  gate: gateOf(state, text(row.detector), Number(row.version)),
});

/** Every detector's current version, by id. */
export function currentVersions(state: SumsState): readonly Row[] {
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
function idFor(state: SumsState, label: string): DetectorId {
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
  state: SumsState,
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
  const fence = hypothesisNamed(state.money, args.value as unknown as JsonValue);
  if (!fence.ok) return fence;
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
  const parameters: Omit<HeldParameter, "check" | "at">[] = [];
  const judged: (() => boolean)[] = [];
  for (const one of args.value.parameters) {
    if (!isObject(one) || !keysAre(one, ["name", "value", "cites"])) return refuse("arguments_malformed");
    if (typeof one.name !== "string" || !/^[a-z][a-z0-9_]{0,63}$/.test(one.name) || TABLE_INPUTS.has(one.name))
      return refuse("arguments_malformed");
    if (parameters.some((p) => p.name === one.name) || typeof one.value !== "string")
      return refuse("arguments_malformed");
    const parsed = parseFigure(one.value);
    if (!parsed.ok) return refuse("arguments_malformed");
    const { ok: _ok, ...figure } = parsed;
    const cited = await readCites(state, ctx, one.cites);
    if (!cited.ok) return cited;
    judged.push(cited.value.isOfNow);
    parameters.push({
      name: one.name,
      value: figure as AsJson<Figure>,
      cites: cited.value.cites,
      contract: null,
      by: ctx.caller as CheckParameter["by"],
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
  if (!judged.every((isOfNow) => isOfNow())) return defineDetectorRun(state, ctx, given);
  const cites = parameters.flatMap((p) => ("passage" in p.cites ? [p.cites.passage.document] : []));
  const at = state.nowOf(cites);
  // Read only now, after the last wait: another version may have been defined while the citations were judged.
  const held = named === null ? null : versionRow(state, named);
  const detector = held === null ? idFor(state, label) : (text(held.detector) as DetectorId);
  const version = held === null ? 1 : Number(held.version) + 1;
  const stated = parameters.map((p) => ({ ...p, check: detector, at }));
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
    runIn(
      tx,
      sql`INSERT INTO ${DETECTORS_RUN} (one, moved, defined) VALUES (1, NULL, 1) ON CONFLICT (one) DO UPDATE SET defined = 1`,
    );
    return accept(true);
  });
  return done.ok ? accept({ detector, version }) : done;
}

/** Switches a detector off or on for a project, as the caller's act: a participant who has joined it, by their own
 *  position, and holds contribute. An administrator's sight of a project they never joined is not joining. */
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export async function switchDetectorRun(
  state: SumsState,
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
  const position = state.position;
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
  state: SumsState,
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
  state: SumsState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly Detector[], never> {
  parseNothing(given);
  return accept(currentVersions(state).map((row) => detectorView(state, ctx, row)));
}
