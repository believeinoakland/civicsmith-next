// What analysis declares: its package and id kind, its closed lists, and its ops with the parsers their
// arguments enter by from outside. A parser checks only each argument's type; what each holds is judged by the op.
import { combinings, figureStandings } from "@civicsmith/found-calc";
import { civilPeriodUnits } from "@civicsmith/found-civil-time";
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type Weight,
} from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type { ArgumentsMalformed } from "@civicsmith/substrate-datasets";
import type * as C from "../contract.ts";
import { type Lists, modelUses, recipeShape } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-analysis");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// canon:jqkcph — A calculation is one record object, with recipes and workbooks as its two engines
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export const CALCULATION_ID: IdKind<"CALC"> = must(
  declareIdKind("CALC", "opaque", "sequential", false),
  "the calculation id kind",
);

/** A staling's id: opaque, so a position in the feed tells nothing of how many were marked, withheld ones included. */
// canon:m3nb22 — A count is a disclosure
export const STALING_ID: IdKind<"STL"> = must(declareIdKind("STL", "opaque", null, false), "the staling id kind");

// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export const ANALYSIS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([CALCULATION_ID, STALING_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-authority"),
    named("@civicsmith/kernel-dimension"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/substrate-datasets"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-time"),
    named("@civicsmith/substrate-money"),
    named("@civicsmith/substrate-obligations"),
    named("@civicsmith/substrate-norms"),
    named("@civicsmith/substrate-norm-binding"),
    named("@civicsmith/substrate-policies"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// ---- closed lists ----

// canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
// canon:9pqt3j — What is measured over uses of powers: outcome shares, consistency, change after a norm changed, reasons missing or repeated, waivers
export const CALCULATION_KINDS: readonly C.CalculationKind[] = Object.freeze([
  "count",
  "total",
  "share",
  "ratio",
  "difference",
  "comparison",
  "span",
  "unit_cost",
  "budget_against_actuals",
  "ranking",
  "estimate",
  "target",
  "outcome_share",
  "consistency",
  "before_after",
  "reasons_missing",
  "reasons_repeated",
  "waiver_share",
]);

/** The kinds that compose a default recipe when none is given. */
// canon:xx49fh — Checking a claim: terms and period first, a table, a recipe, a result with its denominator, then acceptance
export const BUILT_IN_KINDS: readonly C.CalculationKind[] = Object.freeze([
  "count",
  "total",
  "share",
  "ratio",
  "difference",
]);

/** The measures over uses of powers. */
// canon:k1agqy — Every measure over uses of powers states its denominator, its population and its derivation
export const USES_KINDS: readonly C.CalculationKind[] = Object.freeze([
  "outcome_share",
  "consistency",
  "before_after",
  "reasons_missing",
  "reasons_repeated",
  "waiver_share",
]);

// canon:e6px83 — Lint
export const LINT_KINDS: readonly C.LintKind[] = Object.freeze([
  "range_short",
  "constant_in_formula",
  "hidden_input",
  "number_as_text",
  "error_value",
  "totals_not_cross_footed",
  "formula_unread",
]);

export const CHECK_OUTCOMES: readonly C.SecondCheck["outcome"][] = Object.freeze([
  "agrees",
  "disagrees",
  "could_not_check",
]);

/** Whether a value is one of a closed list. */
export const oneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  typeof value === "string" && (list as readonly string[]).includes(value);

// ---- parsers ----

/** How one argument is typed: text, or that or `null`, a number, a list of anything, or anything (an absent nullable or
 *  `unknown` argument reads `null`). */
type FieldType = "text" | "text?" | "number" | "list" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "text?":
      return value === null || typeof value === "string";
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "list":
      return Array.isArray(value);
    case "any":
      return true;
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
export function parser<A>(
  fields: Readonly<Record<string, FieldType>>,
): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
    if (Object.keys(input).some((key) => !(key in fields))) return { ok: false, code: "arguments_malformed" };
    const out: Record<string, unknown> = {};
    for (const [key, type] of Object.entries(fields)) {
      const optional = type.endsWith("?") || type === "any";
      const given = input[key] === undefined && optional ? null : input[key];
      if (!fieldOk(given, type)) return { ok: false, code: "arguments_malformed" };
      out[key] = given;
    }
    return { ok: true, value: out as A };
  };
}

/** An act to which no rung is assigned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const REASONED: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };
/** An act that another act of this package, or the same one again, takes back; or that adds to the record and ends
 *  nothing. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };
/** An act that records what was observed, and that no act takes back. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const OBSERVATION: Weight = { rung: null, ground: "observation", neverUndone: false, effectOutside: false };

/** Declares an authored op, admitted to the classes given (a member's own session unless said otherwise). */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  weight: Weight = REASONED,
  classes: readonly CallerClass[] = ["interface"],
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes,
      applies: "one",
      target: null,
      dryRun: false,
      nature: "authored",
      weight,
      parse,
    }),
    `the op ${name}`,
  );
}

const LISTS: Lists = {
  calculationKinds: CALCULATION_KINDS,
  standings: figureStandings,
  combinings,
  periodUnits: civilPeriodUnits.filter((one) => one !== "fiscal_year"),
};
const MODEL_USES = modelUses(LISTS);

// canon:mm1ddk — The assistant produces no figure from its own knowledge
export const RECIPE_SHAPE = recipeShape(LISTS);

/** Declares a look, which members in their session and the assistant reach. */
function lookOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface", "assistant"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse,
      model: MODEL_USES[name],
    }),
    `the op ${name}`,
  );
}

type Args<O> = O extends Op<infer A, JsonValue, string, "look" | "authored"> ? A : never;

// ---- calculations ----

export const parseTrial = parser<Args<typeof C.trialEvaluation>>({
  question: "text",
  terms: "any",
  period: "any",
  kind: "text",
  inputs: "list",
  recipe: "any",
  threshold: "any",
});
export const parseCreate = parser<Args<typeof C.createCalculation>>({
  question: "text",
  terms: "any",
  period: "any",
  kind: "text",
  inputs: "list",
  recipe: "any",
  threshold: "any",
  methodNote: "text?",
  evidenceOf: "list",
  focus: "text?",
});
export const createCalculation: typeof C.createCalculation = authoredOp("create_calculation", parseCreate, REVERSIBLE);
export const trialEvaluation: typeof C.trialEvaluation = lookOp("trial_evaluation", parseTrial);

export const parseSuggest = parser<Args<typeof C.suggestResolution>>({ inputs: "list" });
export const suggestResolution: typeof C.suggestResolution = lookOp("suggest_resolution", parseSuggest);

export const parseCalculation = parser<{ readonly calculation: string }>({ calculation: "text" });
export const parseAcceptCalculation = parser<Args<typeof C.acceptCalculation>>({ calculation: "text", reason: "text" });
export const acceptCalculation: typeof C.acceptCalculation = authoredOp("accept_calculation", parseAcceptCalculation);
export const readCalculation: typeof C.readCalculation = lookOp("read_calculation", parseCalculation);
export const exportCalculation: typeof C.exportCalculation = lookOp("export_calculation", parseCalculation);

export const parseCalculationsOf = parser<Args<typeof C.calculationsOf>>({
  focus: "text?",
  input: "any",
  after: "text?",
  limit: "number",
});
export const calculationsOf: typeof C.calculationsOf = lookOp("calculations_of", parseCalculationsOf);

// ---- workbooks ----

export const parseAddWorkbook = parser<Args<typeof C.addWorkbook>>({
  capture: "text",
  question: "text",
  period: "any",
  focus: "text?",
});
export const addWorkbook: typeof C.addWorkbook = authoredOp("add_workbook", parseAddWorkbook, OBSERVATION);

export const parseBindInput = parser<Args<typeof C.bindWorkbookInput>>({
  calculation: "text",
  sheet: "text",
  range: "text",
  source: "any",
});
export const bindWorkbookInput: typeof C.bindWorkbookInput = authoredOp(
  "bind_workbook_input",
  parseBindInput,
  REVERSIBLE,
);

export const parseUnbindInput = parser<Args<typeof C.unbindWorkbookInput>>({
  calculation: "text",
  binding: "text",
  reason: "text",
});
export const unbindWorkbookInput: typeof C.unbindWorkbookInput = authoredOp("unbind_workbook_input", parseUnbindInput);

export const recomputeWorkbook: typeof C.recomputeWorkbook = authoredOp(
  "recompute_workbook",
  parseCalculation,
  OBSERVATION,
);
export const readWorkbook: typeof C.readWorkbook = lookOp("read_workbook", parseCalculation);

export const parseNoteLint = parser<Args<typeof C.noteLint>>({
  calculation: "text",
  kind: "text",
  sheet: "text",
  cell: "text",
  note: "text",
});
export const noteLint: typeof C.noteLint = authoredOp("note_lint", parseNoteLint);

export const parseMethodNote = parser<Args<typeof C.recordMethodNote>>({
  calculation: "text",
  purpose: "text",
  sources: "text",
  steps: "text",
  limitations: "text",
});
export const recordMethodNote: typeof C.recordMethodNote = authoredOp("record_method_note", parseMethodNote);

export const parseSecondCheck = parser<Args<typeof C.recordSecondCheck>>({
  calculation: "text",
  outcome: "text",
  note: "text?",
});
export const recordSecondCheck: typeof C.recordSecondCheck = authoredOp("record_second_check", parseSecondCheck);
